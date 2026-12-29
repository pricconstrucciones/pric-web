import { test } from 'node:test';
import assert from 'node:assert/strict';
import { onRequestPost, onRequestGet } from '../functions/api/lead.js';
import { localD1 } from '../scripts/d1-local.mjs';

const URL_ = 'https://preview.test/api/lead';
const base = () => ({ vertical: 'viviendas', name: 'Persona de Prueba', phone: '+54 351 000 0000', province: 'Córdoba', locality: 'Localidad de prueba', land: 'Sí', consent: true, elapsed_ms: 9000, submission_id: crypto.randomUUID(), page: '/civil/', utm: { utm_source: 'test', otro: 'x' } });
const post = async (env, body, headers = {}) => {
  const res = await onRequestPost({ env, request: new Request(URL_, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }) });
  return { status: res.status, ...(await res.json()) };
};

test('sin almacenamiento ni correo no se simula el registro', async () => {
  const r = await post({}, base());
  assert.equal(r.status, 503); assert.equal(r.ok, false); assert.equal(r.code, 'not_configured');
});
test('registra con estado inicial, UTM filtradas y sin IP en claro', async () => {
  const db = localD1();
  const r = await post({ LEADS_DB: db, IP_HASH_SALT: 's' }, base(), { 'CF-Connecting-IP': '203.0.113.9' });
  assert.equal(r.status, 201); assert.equal(r.duplicate, false);
  const row = db.raw.prepare('SELECT * FROM leads').get();
  assert.equal(row.id, r.id); assert.equal(row.status, 'nuevo'); assert.equal(row.utm_source, 'test'); assert.ok(row.created_at && row.consent_at);
  assert.ok(!JSON.stringify(row).includes('203.0.113.9'));
});
test('duplicados: mismo identificador o mismo contenido', async () => {
  const env = { LEADS_DB: localD1() }, lead = base();
  const a = await post(env, lead);
  const b = await post(env, lead);
  const c = await post(env, { ...lead, submission_id: crypto.randomUUID() });
  assert.equal(b.duplicate, true); assert.equal(c.duplicate, true); assert.equal(c.id, a.id);
  assert.equal(env.LEADS_DB.raw.prepare('SELECT COUNT(*) n FROM leads').get().n, 1);
});
test('límite de envíos por teléfono', async () => {
  const env = { LEADS_DB: localD1() };
  for (let i = 0; i < 5; i++) assert.equal((await post(env, { ...base(), message: 'm' + i })).status, 201);
  assert.equal((await post(env, { ...base(), message: 'otro' })).status, 429);
});
test('validaciones por vertical y consentimiento', async () => {
  const env = { LEADS_DB: localD1() };
  const r = await post(env, { ...base(), vertical: 'urbanizaciones', consent: false, phone: '12' });
  assert.equal(r.status, 400);
  for (const k of ['phone', 'email', 'company', 'activity', 'capacity', 'consent']) assert.ok(r.errors[k], k);
});
test('antispam, origen ajeno, formato y tamaño', async () => {
  const env = { LEADS_DB: localD1() };
  assert.equal((await post(env, { ...base(), website: 'spam' })).code, 'rejected');
  assert.equal((await post(env, { ...base(), elapsed_ms: 100 })).code, 'rejected');
  assert.equal((await post(env, base(), { Origin: 'https://otro.example' })).status, 403);
  assert.equal((await post(env, 'no-json')).status, 400);
  assert.equal((await post(env, 'x'.repeat(13000))).status, 413);
  assert.equal(env.LEADS_DB.raw.prepare('SELECT COUNT(*) n FROM leads').get().n, 0);
});
test('solo correo: confirma únicamente si el proveedor acepta', async (t) => {
  const env = { RESEND_API_KEY: 'test', LEAD_NOTIFY_TO: 'ventas@example.com', LEAD_FROM: 'web@example.com' };
  const fetchMock = t.mock.method(globalThis, 'fetch', async () => new Response('{}', { status: 200 }));
  assert.equal((await post(env, base())).status, 201);
  fetchMock.mock.mockImplementation(async () => new Response('{}', { status: 500 }));
  t.mock.method(console, 'error', () => {});
  const r = await post(env, base());
  assert.equal(r.status, 502); assert.equal(r.ok, false);
});
test('diagnóstico sin datos', async () => {
  assert.deepEqual(await onRequestGet({ env: {} }).json(), { ready: false, storage: false, email: false });
});
