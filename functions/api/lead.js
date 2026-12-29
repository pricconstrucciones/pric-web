/* POST /api/lead — registro de consultas comerciales (Cloudflare Pages Function).
 *
 * Solo confirma recepción si la consulta quedó guardada (D1) o el aviso por correo fue aceptado (Resend).
 * Variables (Cloudflare Pages → Settings): LEADS_DB (binding D1), IP_HASH_SALT, RESEND_API_KEY,
 * LEAD_NOTIFY_TO, LEAD_FROM. Ver docs/LEADS.md. No se registran datos personales en los logs.
 */
const MAX_BODY = 12000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const UTM = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
const LIMITS = { name: 120, phone: 40, email: 160, company: 120, province: 60, locality: 120, model: 80, use: 60, land: 20, budget: 60, timeframe: 40, activity: 80, capacity: 40, project_type: 80, interest: 80, message: 1000, page: 200, form_id: 60 };
const REQUIRED = {
  general: ['interest'],
  viviendas: ['province', 'locality', 'land'],
  empresas: ['company', 'province', 'project_type'],
  urbanizaciones: ['company', 'email', 'province', 'locality', 'activity', 'capacity'],
};

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } });
const clean = (v, max, multiline) => (typeof v === 'string' ? v : '')
  .replace(multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/g : /[\u0000-\u001F\u007F]+/g, ' ').trim().slice(0, max);
const sha = async (text) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');
const emailConfigured = (env) => !!(env.RESEND_API_KEY && env.LEAD_NOTIFY_TO && env.LEAD_FROM);

export function validate(input) {
  const lead = {};
  for (const [k, max] of Object.entries(LIMITS)) lead[k] = clean(input[k], max, k === 'message');
  lead.vertical = Object.hasOwn(REQUIRED, input.vertical) ? input.vertical : '';
  lead.utm = {};
  for (const k of UTM) { const v = clean(input.utm?.[k], 100); if (v && !v.includes('@')) lead.utm[k] = v; }
  const errors = {};
  if (!lead.vertical) errors.vertical = 'Tipo de consulta no válido.';
  if (lead.name.length < 2) errors.name = 'Ingresá tu nombre.';
  const digits = lead.phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 20 || !/^[+\d\s().-]+$/.test(lead.phone)) errors.phone = 'Ingresá un teléfono con característica.';
  if (lead.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) errors.email = 'Revisá el formato del email.';
  for (const k of REQUIRED[lead.vertical] || []) if (!lead[k]) errors[k] = 'Este campo es obligatorio.';
  if (input.consent !== true) errors.consent = 'Necesitamos tu aceptación para registrar la consulta.';
  return { lead, errors };
}

async function notify(env, lead, id, createdAt) {
  const labels = { vertical: 'Vertical', name: 'Nombre', company: 'Empresa', phone: 'Teléfono', email: 'Email', province: 'Provincia', locality: 'Localidad', interest: 'Busca', model: 'Modelo', project_type: 'Tipo de proyecto', activity: 'Actividad', capacity: 'Capacidad', use: 'Uso', land: 'Terreno', timeframe: 'Plazo', budget: 'Presupuesto', message: 'Mensaje', page: 'Página de origen' };
  const lines = [`Consulta ${id}`, createdAt, ''];
  for (const [k, label] of Object.entries(labels)) if (lead[k]) lines.push(`${label}: ${lead[k]}`);
  for (const [k, v] of Object.entries(lead.utm)) lines.push(`${k}: ${v}`);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': id },
    body: JSON.stringify({ from: env.LEAD_FROM, to: env.LEAD_NOTIFY_TO.split(',').map((s) => s.trim()), subject: `Nueva consulta web · ${lead.vertical}`, text: lines.join('\n'), ...(lead.email ? { reply_to: lead.email } : {}) }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error('resend ' + res.status);
}

export async function onRequestPost({ request, env, waitUntil }) {
  const origin = request.headers.get('Origin');
  if (origin && origin !== new URL(request.url).origin) return json(403, { ok: false, code: 'origin' });
  if (!(request.headers.get('Content-Type') || '').startsWith('application/json')) return json(415, { ok: false, code: 'content_type' });
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json(413, { ok: false, code: 'too_large' });
  let input;
  try { input = JSON.parse(raw); } catch { return json(400, { ok: false, code: 'json' }); }
  if (!input || typeof input !== 'object') return json(400, { ok: false, code: 'json' });

  // Antispam: campo trampa y envíos imposiblemente rápidos. Nunca se responde "ok" a algo que no se guardó.
  if (input.website || !(Number(input.elapsed_ms) >= 2500)) return json(400, { ok: false, code: 'rejected' });

  const { lead, errors } = validate(input);
  if (Object.keys(errors).length) return json(400, { ok: false, code: 'validation', errors });
  if (!env.LEADS_DB && !emailConfigured(env)) return json(503, { ok: false, code: 'not_configured' });

  const id = /^[A-Za-z0-9-]{12,64}$/.test(input.submission_id) ? input.submission_id : crypto.randomUUID();
  const now = Date.now();
  const createdAt = new Date(now).toISOString();

  if (!env.LEADS_DB) {
    try { await notify(env, lead, id, createdAt); } catch (e) { console.error('lead: email failed', e.message); return json(502, { ok: false, code: 'delivery' }); }
    return json(201, { ok: true, id, duplicate: false });
  }

  try {
    const db = env.LEADS_DB;
    const since = new Date(now - WINDOW_MS).toISOString();
    const phoneDigits = lead.phone.replace(/\D/g, '');
    const dedupe = await sha([lead.vertical, phoneDigits, lead.model, lead.project_type, lead.capacity, lead.locality, lead.message].join('|'));
    const prior = await db.prepare('SELECT id FROM leads WHERE id = ?1 OR (dedupe_hash = ?2 AND created_at > ?3) LIMIT 1').bind(id, dedupe, since).first();
    if (prior) return json(200, { ok: true, id: prior.id, duplicate: true });

    const ip = request.headers.get('CF-Connecting-IP');
    const ipHash = env.IP_HASH_SALT && ip ? await sha(env.IP_HASH_SALT + ip) : null;
    const recent = await db.prepare('SELECT COUNT(*) AS n FROM leads WHERE created_at > ?1 AND (phone_digits = ?2 OR (?3 IS NOT NULL AND ip_hash = ?3))').bind(since, phoneDigits, ipHash).first();
    if (recent.n >= MAX_PER_WINDOW) return json(429, { ok: false, code: 'rate_limit' });

    await db.prepare(`INSERT INTO leads (id, created_at, status, vertical, name, phone, phone_digits, email, company, province, locality, interest, model, project_type, activity, capacity, use_case, land, budget, timeframe, message, page, form_id, utm_source, utm_medium, utm_campaign, utm_term, utm_content, consent_at, dedupe_hash, ip_hash)
      VALUES (?1, ?2, 'nuevo', ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, ?27, ?2, ?28, ?29)`)
      .bind(id, createdAt, lead.vertical, lead.name, lead.phone, phoneDigits, lead.email, lead.company, lead.province, lead.locality, lead.interest, lead.model, lead.project_type, lead.activity, lead.capacity, lead.use, lead.land, lead.budget, lead.timeframe, lead.message, lead.page, lead.form_id,
        ...UTM.map((k) => lead.utm[k] || ''), dedupe, ipHash).run();

    if (emailConfigured(env)) {
      const task = notify(env, lead, id, createdAt)
        .then(() => db.prepare('UPDATE leads SET notified_at = ?2 WHERE id = ?1').bind(id, new Date().toISOString()).run())
        .catch((e) => console.error('lead: email failed', e.message));
      if (waitUntil) waitUntil(task); else await task;
    }
    return json(201, { ok: true, id, duplicate: false });
  } catch (e) {
    console.error('lead: storage error', e.message);
    return json(500, { ok: false, code: 'storage' });
  }
}

// Diagnóstico: solo informa si hay dónde registrar consultas. No expone registros.
export const onRequestGet = ({ env }) => json(200, { ready: !!(env.LEADS_DB || emailConfigured(env)), storage: !!env.LEADS_DB, email: emailConfigured(env) });
