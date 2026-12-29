// Componentes reutilizables del sitio. Todo devuelve HTML como texto.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, NAV, CLIENTS, PROVINCIAS, USOS, TERRENO, PLAZOS, PRESUPUESTOS } from '../data/site.mjs';
import { HOUSES, TIERS, usd, visual, waModelMessage } from '../data/products.mjs';

const ROOT = new URL('../../', import.meta.url);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

// Versión por contenido: evita que el navegador use CSS/JS viejo después de publicar.
const ver = (path) => `${path}?v=${createHash('sha1').update(readFileSync(new URL('.' + path, ROOT), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)}`;

export const ARROW = '<span class="arr" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
const WA_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4l-2-1c-.3-.1-.5-.1-.7.1l-1 1.2c-.2.2-.4.3-.7.1-1-.5-2-1.2-2.8-2.1-.7-.8-1.3-1.6-1.7-2.4-.1-.2-.1-.4.1-.6l.9-1c.2-.2.2-.5.1-.7l-1-2.2c-.2-.3-.5-.5-.9-.4l-1.8.4c-.4.1-.6.4-.6.8 0 4.5 4.6 9.1 9.1 9.1.4 0 .7-.2.8-.6l.4-1.8c.1-.4-.1-.7-.4-.9zM12 2C6.5 2 2 6.5 2 12c0 1.7.4 3.3 1.2 4.7L2 22l5.4-1.2c1.4.7 3 1.2 4.6 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2z"/></svg>';

export const btn = (href, label, attrs = '') => `<a href="${esc(href)}" class="btn-primary" ${attrs}>${label} ${ARROW}</a>`;
/** Acceso secundario: texto con flecha, sin caja. */
export const link = (href, label, attrs = '') => `<a href="${esc(href)}" class="btn-secondary lnk" ${attrs}>${label} ${ARROW}</a>`;
export const waLink = (msg, label = 'Consultar por WhatsApp', attrs = '') =>
  `<a href="${esc(wa(msg))}" class="wa-link" target="_blank" rel="noopener" ${attrs}>${WA_ICON}<span>${label}</span></a>`;
export const eyebrow = (t) => `<span class="eyebrow"><span class="technical-line"></span>${t}</span>`;
export const head2 = (t, label) => `<div class="head">${label ? eyebrow(label) : ''}<h2 class="display-title h2">${t}</h2></div>`;

// ------------------------------------------------------------------ Imágenes
export function image({ src, alt, w, h }, { sizes = '(max-width:760px) 100vw, 50vw', eager = false, pos, cls } = {}) {
  const key = src.replace('/imagenes/', '').replace(/\.\w+$/, '').replaceAll('/', '-');
  const variants = [480, 800].filter((v) => existsSync(new URL(`imagenes/r/${key}-${v}.webp`, ROOT))).map((v) => `/imagenes/r/${key}-${v}.webp ${v}w`);
  const set = variants.length && w ? ` srcset="${[...variants, `${src} ${w}w`].join(', ')}" sizes="${sizes}"` : '';
  return `<img src="${src}"${set} alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${pos ? ` style="object-position:${pos}"` : ''}${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;
}

// ------------------------------------------------------------------- Modelos
export const modelAttrs = (m) =>
  `data-model-name="${esc(m.name)}" data-model-size="${m.surface}" data-model-version="${m.tier}" data-has-gallery="${m.gallery ? 'si' : 'no'}"`;

// Selector de configuración: superficie / versión / galería actualizan imagen, precio y enlaces.
export function variantData(list, { sum = false } = {}) {
  return list.map((m) => {
    const v = visual(m);
    const name = sum ? `SUM ${m.name}` : m.name;
    return {
      surface: String(m.surface), tier: m.tier, gallery: m.gallery ? 'si' : 'no', name, slug: m.slug || m.id,
      price: usd(m.price), value: m.price, url: m.url || '',
      img: { src: v.src, alt: v.alt, caption: v.caption, ref: !m.images[0] },
      features: m.features || [], text: m.description,
      wa: wa(sum ? `Hola PRIC HOUSE, quiero información sobre el Salón de Espacios Múltiples de ${m.name}, publicado a ${usd(m.price)}.` : waModelMessage(m)),
    };
  });
}
export const pickerData = (data) => `<script type="application/json" data-variants>${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
export function segmented(name, legend, options, selected) {
  return `<fieldset class="seg"><legend>${legend}</legend><div>${options.map(([v, label]) => `<label><input type="radio" name="${name}" data-opt="${name.split('-').pop()}" value="${v}"${v === selected ? ' checked' : ''} /><span>${label}</span></label>`).join('')}</div></fieldset>`;
}
export const controls = (pid, { surface = false } = {}, sel = {}) =>
  (surface ? segmented(`${pid}-surface`, 'Superficie', [['37', '37 m²'], ['74', '74 m²']], sel.surface || '37') : '')
  + segmented(`${pid}-tier`, 'Versión', Object.entries(TIERS), sel.tier || 'standard')
  + segmented(`${pid}-gallery`, 'Galería y cubierta', [['no', 'Sin galería'], ['si', 'Con galería']], sel.gallery || 'no');

export function pickerImage(v, sizes = '(max-width:900px) 100vw, 60vw', eager = false) {
  return `<figure class="pk-figure${v.img.ref ? ' is-ref' : ''}"><img data-out="img" src="${v.img.src}" alt="${esc(v.img.alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" sizes="${sizes}" /><figcaption data-out="caption">${v.img.caption}</figcaption></figure>`;
}

// -------------------------------------------------------------- Formularios
const field = (id, label, control, { req, opt, full } = {}) =>
  `<div class="cf-field${full ? ' cf-full' : ''}"><label for="${id}">${label}${req ? ' <span class="req">*</span>' : ''}${opt ? ' <span class="opt">(opcional)</span>' : ''}</label>${control}<span class="cf-err" id="${id}-err" data-err-for="${id}" aria-live="polite"></span></div>`;
const input = (id, name, { type = 'text', req, max = 120, auto, extra = '' } = {}) =>
  `<input type="${type}" id="${id}" name="${name}" maxlength="${max}"${req ? ' required' : ''}${auto ? ` autocomplete="${auto}"` : ''} aria-describedby="${id}-err" ${extra}/>`;
const select = (id, name, options, { req, value } = {}) =>
  `<select id="${id}" name="${name}"${req ? ' required' : ''} aria-describedby="${id}-err"><option value="">Seleccionar…</option>${options.map((o) => `<option value="${esc(o)}"${o === value ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;

const MODEL_OPTIONS = () => [...HOUSES.map((m) => m.name), 'Proyecto a medida', 'Todavía no lo sé'];

/**
 * Formulario de consulta. kind: general | vivienda | configurador | empresa | urbanizacion
 * preset: { model, projectType }
 */
export function leadForm({ kind, formId, preset = {}, projectTypes = [] }) {
  const p = formId.replace(/_/g, '-');
  const f = (n) => `${p}-${n}`;
  const name = field(f('name'), 'Nombre y apellido', input(f('name'), 'name', { req: true, auto: 'name' }), { req: true });
  const phone = field(f('phone'), 'Teléfono / WhatsApp', input(f('phone'), 'phone', { type: 'tel', req: true, max: 40, auto: 'tel', extra: 'inputmode="tel" ' }), { req: true });
  const email = (req) => field(f('email'), 'Email', input(f('email'), 'email', { type: 'email', req, max: 160, auto: 'email' }), req ? { req } : { opt: true });
  const province = (req) => field(f('province'), 'Provincia', select(f('province'), 'province', PROVINCIAS, { req }), req ? { req } : { opt: true });
  const locality = (req, label = 'Localidad') => field(f('locality'), label, input(f('locality'), 'locality', { req, max: 120, auto: 'address-level2' }), req ? { req } : { opt: true });
  const message = (label, ph) => field(f('message'), label, `<textarea id="${f('message')}" name="message" rows="3" maxlength="1000" placeholder="${esc(ph)}"></textarea>`, { opt: true, full: true });
  const timeframe = field(f('timeframe'), '¿En qué plazo estimás hacerlo?', select(f('timeframe'), 'timeframe', PLAZOS), { opt: true });
  const row = (a, b) => `<div class="cf-row">${a}${b}</div>`;

  const hidden = (n, v = '') => `<input type="hidden" name="${n}" value="${esc(v)}" />`;
  const land = field(f('land'), '¿Ya tenés terreno?', select(f('land'), 'land', TERRENO), { opt: true });
  const use = field(f('use'), '¿Qué uso le darías?', select(f('use'), 'use', USOS), { opt: true });
  const budget = field(f('budget'), 'Presupuesto orientativo', select(f('budget'), 'budget', PRESUPUESTOS), { opt: true });
  const more = (inner) => `<details class="cf-more"><summary>Sumar detalles para afinar la propuesta <span class="opt">(opcional)</span></summary><div>${inner}</div></details>`;
  const chosen = '<p class="cf-chosen" data-chosen hidden></p>';

  let body = '';
  let vertical = 'general';
  let submit = 'Solicitar cotización';
  if (kind === 'general') {
    body = row(name, phone)
      + field(f('interest'), '¿Qué estás buscando?', select(f('interest'), 'interest', ['Una vivienda modular', 'Soluciones para mi empresa o emprendimiento', 'Una urbanización o campamento', 'Otra consulta'], { req: true }), { req: true })
      + message('Mensaje', 'Contanos brevemente sobre tu proyecto…')
      + more(email(false) + row(province(false), locality(false)));
    submit = 'Enviar consulta';
  } else if (kind === 'vivienda' || kind === 'configurador') {
    vertical = 'viviendas';
    const fixed = preset.model || kind === 'configurador';
    body = (fixed ? hidden('model', preset.model) : '')
      + row(name, phone)
      + row(province(true), land)
      + more(row(locality(false, 'Localidad del terreno'), use)
        + (fixed ? row(timeframe, budget) : row(field(f('model'), 'Modelo de interés', select(f('model'), 'model', MODEL_OPTIONS()), { opt: true }), timeframe) + row(budget, email(false)))
        + (fixed ? email(false) : '')
        + message('Algo más que quieras contarnos', 'Ambientes, accesos al terreno, fechas…'));
  } else if (kind === 'empresa') {
    vertical = 'empresas';
    const type = preset.projectType ? hidden('project_type', preset.projectType)
      : field(f('type'), 'Tipo de proyecto', select(f('type'), 'project_type', [...projectTypes, 'Otro'], { req: true }), { req: true });
    body = hidden('model') + chosen
      + row(name, field(f('company'), 'Empresa o emprendimiento', input(f('company'), 'company', { req: true, auto: 'organization' }), { req: true }))
      + row(phone, email(false))
      + row(province(true), locality(false))
      + (preset.projectType ? type + timeframe : row(type, timeframe))
      + message('¿Qué necesitás resolver?', 'Uso, cantidad de personas o unidades, plazos, accesos al lugar…');
    submit = 'Solicitar propuesta';
  } else if (kind === 'urbanizacion') {
    vertical = 'urbanizaciones';
    body = row(name, field(f('company'), 'Empresa', input(f('company'), 'company', { req: true, auto: 'organization' }), { req: true }))
      + row(phone, email(true))
      + row(province(true), locality(true, 'Localidad o yacimiento'))
      + row(field(f('activity'), 'Actividad de la empresa', select(f('activity'), 'activity', ['Energía / petróleo y gas', 'Minería', 'Construcción e infraestructura', 'Turismo y desarrollos', 'Otra'], { req: true }), { req: true }),
        field(f('capacity'), 'Capacidad de alojamiento', select(f('capacity'), 'capacity', ['Hasta 50 personas', '51 a 100 personas', '101 a 300 personas', 'Más de 300 personas', 'A definir'], { req: true }), { req: true }))
      + field(f('timeframe'), 'Fecha estimada de implementación', input(f('timeframe'), 'timeframe', { type: 'month' }), { opt: true })
      + message('Necesidades adicionales', 'Comedor, oficinas, sanitarios, redes de servicios, etapas, accesos…');
    submit = 'Solicitar propuesta técnica';
  }

  return `<form class="cf lead-form" id="${p}" data-lead-form data-form-id="${formId}" data-vertical="${vertical}" novalidate>
  <div class="hp" aria-hidden="true"><label>No completar este campo<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>
  ${body}
  <div class="cf-final">
    <div class="cf-consent"><input type="checkbox" id="${f('consent')}" name="consent" required aria-describedby="${f('consent')}-err" /><label for="${f('consent')}">Acepto que PRIC HOUSE guarde estos datos para responder mi consulta, según la <a href="/privacidad/">Política de privacidad</a>.</label></div>
    <span class="cf-err" id="${f('consent')}-err" data-err-for="${f('consent')}" aria-live="polite"></span>
    <div class="cf-actions"><button type="submit" class="btn-primary btn-block">${submit} ${ARROW}</button></div>
  </div>
  <div class="lead-result" role="status" tabindex="-1" hidden></div>
  <noscript><p class="cf-note">Este formulario necesita JavaScript. Escribinos por <a href="${wa('Hola PRIC HOUSE, quiero hacer una consulta.')}">WhatsApp</a> o a ${SITE.email}.</p></noscript>
</form>`;
}

export function contactSection({ title, text, form, id = 'contacto', waMsg = 'Hola PRIC HOUSE, quiero hacer una consulta.', label = 'Hablemos' }) {
  return `<section class="contacto on-dark" id="${id}">
  <div class="wrap contacto-grid">
    <div class="contacto-side reveal">
      ${head2(title, label)}
      <p>${text}</p>
      <div class="contacto-alt">
        <a href="${esc(wa(waMsg))}" target="_blank" rel="noopener">WhatsApp: ${SITE.phone}</a>
        <a href="mailto:${SITE.email}">${SITE.email}</a>
        <span>Córdoba, Argentina — operamos en todo el país</span>
      </div>
    </div>
    <div class="reveal delay-1">${form}</div>
  </div>
</section>`;
}

// ------------------------------------------------------------ Bloques comunes
export const faqBlock = (list, title = 'Preguntas <span class="accent">frecuentes</span>') => `<section class="faq" id="faq">
  <div class="wrap faq-grid">
    ${head2(title, 'Antes de decidir')}
    <div class="faq-list">${list.map(([q, a]) => `<details class="faq-item"><summary class="faq-q"><span>${q}</span><span class="plus" aria-hidden="true">+</span></summary><div class="faq-a"><p>${a}</p></div></details>`).join('')}</div>
  </div>
</section>`;

// Sección institucional original: «+20 años», respaldo y foto de instalación.
export const respaldo = () => `<section class="respaldo" id="respaldo">
  <div class="wrap">
    <div class="respaldo-grid">
      <div class="reveal"><div class="respaldo-num">+20<span class="u">años de<br/>trayectoria</span></div></div>
      <div class="respaldo-text reveal delay-1">
        ${eyebrow('El respaldo')}
        <h2 class="display-title h-respaldo">La confianza no empieza con una promesa. Empieza con <span class="accent-ink">experiencia</span>.</h2>
        <p>PRIC HOUSE está respaldada por PRIC&nbsp;Construcciones, que ejecuta proyectos para clientes corporativos de alto estándar en todo el país.</p>
        <p>Esa trayectoria te da certeza: del otro lado hay una empresa que ya demostró que cumple.</p>
        <a href="${SITE.works}" class="btn-secondary respaldo-link" target="_blank" rel="noopener noreferrer">Conocé PRIC Construcciones ${ARROW}</a>
      </div>
      <div class="respaldo-media reveal delay-2"><div class="media-frame media-frame--4-5">${image({ src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Módulo descendiendo con grúa sobre sus bases, con operarios guiando la instalación', w: 1164, h: 1600 })}</div></div>
    </div>
  </div>
</section>`;

export const timeline = (steps, title, note = '') => `<section class="proceso" id="proceso">
  <div class="wrap">
    <div class="section-head reveal">${head2(title, 'Cómo trabajamos')}</div>
    <ol class="timeline reveal delay-1">${steps.map(([t, d], i) => `<li class="timeline-step"><span class="n">${String(i + 1).padStart(2, '0')}</span><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    ${note ? `<p class="steps-note">${note}</p>` : ''}
  </div>
</section>`;

export const marquee = () => {
  const set = (hidden) => CLIENTS.map(([file, n]) => `<span class="cliente-item"${hidden ? ' aria-hidden="true"' : ''}><img src="/imagenes/${file}" alt="${hidden ? '' : 'Logo ' + n}" loading="lazy" decoding="async" /></span>`).join('');
  return `<section class="clientes">
  <div class="wrap">
    <div class="section-head center reveal on-dark">${head2('Trayectoria construida junto a <span class="accent">clientes exigentes</span>.', 'Experiencia')}</div>
    <div class="marquee" aria-label="Clientes de PRIC Construcciones"><div class="marquee-track">${set(false)}${set(true)}</div></div>
    <p class="clientes-note">Parte de la cartera de clientes de PRIC Construcciones, la empresa detrás de PRIC HOUSE.</p>
  </div>
</section>`;
};

// Galería multimedia reutilizable. items: {type:'image', src, alt, w, h, caption} | {type:'video', src, poster, caption}
// Los videos nunca se reproducen solos y no se descargan hasta que la persona los pide.
export function gallery(items, label) {
  if (!items.length) return '';
  return `<div class="gallery" aria-label="${esc(label)}">${items.map((it) => `<figure class="gallery-item">${it.type === 'video'
    ? `<video controls preload="none" playsinline${it.poster ? ` poster="${it.poster}"` : ''}><source src="${it.src}" /></video>`
    : `<button type="button" class="gallery-zoom" data-zoom="${it.src}" aria-label="Ampliar: ${esc(it.alt)}">${image(it, { sizes: '(max-width:640px) 100vw, 33vw' })}</button>`}${it.caption ? `<figcaption>${it.caption}</figcaption>` : ''}</figure>`).join('')}</div>`;
}

// Portada con la composición original: imagen a pantalla completa, viñeta, texto centrado y franja de beneficios.
export const heroPage = ({ title, sub, ctas, img, note, meta, attrs, cls = '' }) => `<section class="hero hero--page${attrs ? ' has-attrs' : ''} ${cls}" id="top">
  <div class="hero-visual"><div class="hero-bg"></div>${img ? image(img, { sizes: '100vw', eager: true, pos: img.pos, cls: 'hero-photo' }) : ''}<div class="hero-grid"></div><div class="hero-vignette"></div></div>
  <div class="hero-content">
    ${meta ? `<span class="hero-meta"><span class="dot"></span> ${meta}</span>` : ''}
    <h1>${title}</h1>
    <p class="sub">${sub}</p>
    ${ctas ? `<div class="hero-cta">${ctas}</div>` : ''}
    ${note ? `<p class="hero-note">${note}</p>` : ''}
  </div>
  ${attrs ? `<div class="hero-attrs">${attrs.map((t, i) => `<div class="hero-attr"><div class="n">0${i + 1}</div><div class="t">${t}</div></div>`).join('')}</div>` : ''}
</section>`;

export const breadcrumbs = (trail) => `<nav class="crumbs" aria-label="Ruta de navegación"><div class="wrap"><ol>${trail.map(([n, u], i) => `<li>${i === trail.length - 1 ? `<span aria-current="page">${n}</span>` : `<a href="${u}">${n}</a>`}</li>`).join('')}</ol></div></nav>`;

// ----------------------------------------------------------- Datos estructurados
export const ORG = {
  '@type': 'Organization', '@id': SITE.url + '/#organization', name: SITE.name, url: SITE.url + '/',
  logo: SITE.url + '/imagenes/logo-pric-house.png', email: SITE.email, telephone: SITE.phone,
  address: { '@type': 'PostalAddress', addressLocality: 'Córdoba', addressRegion: 'Córdoba', addressCountry: 'AR' },
  areaServed: { '@type': 'Country', name: 'Argentina' },
  parentOrganization: { '@type': 'Organization', name: 'PRIC Construcciones' },
  sameAs: [SITE.instagram, SITE.linkedin],
  contactPoint: { '@type': 'ContactPoint', contactType: 'sales', telephone: SITE.phone, email: SITE.email, areaServed: 'AR', availableLanguage: ['Spanish'] },
};
export const productLd = (m, url) => ({
  '@type': 'Product', '@id': SITE.url + url + '#product-' + m.id, name: m.fullName, description: m.description,
  ...(m.images[0] ? { image: SITE.url + m.images[0].src } : {}),
  brand: { '@type': 'Brand', name: SITE.name },
  offers: { '@type': 'Offer', price: m.price, priceCurrency: 'USD', url: SITE.url + url, seller: { '@id': SITE.url + '/#organization' } },
});
export const itemListLd = (name, items) => ({ '@type': 'ItemList', name, itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, item })) });
export const faqLd = (list, url) => ({ '@type': 'FAQPage', '@id': SITE.url + url + '#faq', mainEntity: list.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

function jsonLd({ path, title, description, trail, ld }) {
  const url = SITE.url + path;
  const graph = [
    ORG,
    { '@type': 'WebSite', '@id': SITE.url + '/#website', url: SITE.url + '/', name: SITE.name, inLanguage: 'es-AR', publisher: { '@id': ORG['@id'] } },
    { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, inLanguage: 'es-AR', isPartOf: { '@id': SITE.url + '/#website' }, about: { '@id': ORG['@id'] } },
    ...(trail ? [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE.url + u })) }] : []),
    ...ld,
  ];
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
}

// -------------------------------------------------------------------- Página
function header(active, quoteHref) {
  const links = NAV.map((n) => `<a href="${n.href}"${n.id === active ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');
  return `<a class="skip" href="#main">Saltar al contenido</a>
<header class="nav" id="nav">
  <a class="nav-brand" href="/" aria-label="PRIC HOUSE, inicio"><span class="logo-plate"><img src="/imagenes/opt/logo-pric-house-ui.webp" alt="" width="22" height="26" /></span><span class="brand-text">PRIC HOUSE</span></a>
  <nav class="nav-links" aria-label="Navegación principal">${links}</nav>
  <div class="nav-actions">
    <a href="${quoteHref}" class="nav-cta"><span class="long">Solicitar cotización</span><span class="short">Cotizar</span></a>
    <button class="nav-burger" id="navBurger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu" role="dialog" aria-modal="true" aria-label="Menú">
  <div class="mm-backdrop" data-mclose></div>
  <div class="mm-panel">
    <div class="mm-head"><span class="mm-title">Menú</span><button class="mm-close" type="button" aria-label="Cerrar menú" data-mclose><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
    <nav class="mm-links" aria-label="Navegación móvil"><a href="/" data-mclose>Inicio</a>${NAV.map((n) => `<a href="${n.href}"${n.id === active ? ' aria-current="page"' : ''} data-mclose>${n.label}</a>`).join('')}</nav>
    <div class="mm-actions"><a href="${quoteHref}" class="btn-primary btn-block" data-mclose>Solicitar cotización ${ARROW}</a></div>
    <div class="mm-foot"><a href="${wa('Hola PRIC HOUSE, quiero hacer una consulta.')}" target="_blank" rel="noopener">WhatsApp: ${SITE.phone}</a><a href="mailto:${SITE.email}">${SITE.email}</a></div>
  </div>
</div>`;
}

const footer = () => `<footer class="on-dark">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <div class="lg"><span class="logo-plate"><img src="/imagenes/opt/logo-pric-house-ui.webp" alt="" width="20" height="24" loading="lazy" /></span><span class="t">PRIC HOUSE</span></div>
        <p>Arquitectura modular para personas, empresas y proyectos, con el respaldo de PRIC Construcciones.</p>
      </div>
      <div class="foot-col"><p class="foot-h">Viviendas</p><ul>
        <li><a href="/civil/">Modelos y precios</a></li><li><a href="/civil/comparador/">Comparador</a></li><li><a href="/civil/configurador/">Configurador</a></li></ul></div>
      <div class="foot-col"><p class="foot-h">Empresas y proyectos</p><ul>
        <li><a href="/empresas/">Emprendimientos y empresas</a></li><li><a href="/empresas/gastronomia/">Gastronomía</a></li><li><a href="/empresas/deportes/">Complejos deportivos</a></li><li><a href="/empresas/turismo/">Turismo y bodegas</a></li><li><a href="/empresas/oficinas/">Oficinas</a></li><li><a href="/urbanizaciones/">Urbanizaciones</a></li></ul></div>
      <div class="foot-col"><p class="foot-h">Contacto</p><ul>
        <li><a href="${wa('Hola PRIC HOUSE, quiero hacer una consulta.')}" target="_blank" rel="noopener">WhatsApp</a></li>
        <li><a href="mailto:${SITE.email}">${SITE.email}</a></li>
        <li><a href="${SITE.instagram}" target="_blank" rel="noopener">Instagram</a></li>
        <li><a href="${SITE.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><a href="/privacidad/">Política de privacidad</a></li>
        <li><a href="#" data-cookie-settings>Configurar cookies</a></li></ul></div>
    </div>
    <div class="foot-legal"><span>© 2026 PRIC HOUSE · PRIC Construcciones · Todos los derechos reservados</span><span>Viviendas · Emprendimientos y empresas · Urbanizaciones</span></div>
  </div>
</footer>`;

const FONTS = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Archivo:wght@500;600;700&family=Inter:wght@300;400;500;600;700&display=swap';

export function page({ path, type, title, description, active, og = 'og-cover.jpg', ogAlt = 'PRIC HOUSE, soluciones modulares', css = [], js = [], trail, ld = [], preload = '', quoteHref = '#contacto', waMessage = 'Hola PRIC HOUSE, quiero recibir información.', bodyClass = '', body, noindex = false, bodyAttrs = '', overlay = false }) {
  const url = SITE.url + path;
  const ogUrl = `${SITE.ogBase}/imagenes/${og}`;
  return `<!DOCTYPE html>
<!-- Generado por scripts/build.mjs — no editar a mano: cambiar src/ y volver a generar. -->
<html lang="es-AR" data-page="${type}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
${noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${url}" />`}
<meta property="og:type" content="website" />
<meta property="og:site_name" content="PRIC HOUSE" />
<meta property="og:locale" content="es_AR" />
<meta property="og:url" content="${url}" />
<meta property="og:title" content="${esc(title)}" />
<meta property="og:description" content="${esc(description)}" />
<meta property="og:image" content="${ogUrl}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="${esc(ogAlt)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(title)}" />
<meta name="twitter:description" content="${esc(description)}" />
<meta name="twitter:image" content="${ogUrl}" />
<meta name="twitter:image:alt" content="${esc(ogAlt)}" />
${noindex ? '' : jsonLd({ path, title, description, trail, ld })}
<link rel="icon" href="/favicon.ico" sizes="any" />
<link rel="apple-touch-icon" href="/imagenes/apple-touch-icon.png" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="preload" as="style" href="${FONTS}" onload="this.onload=null;this.rel='stylesheet'" />
<noscript><link rel="stylesheet" href="${FONTS}" /></noscript>
${preload}
<noscript><style>.reveal{opacity:1;transform:none}</style></noscript>
${['base', ...css, 'site'].map((c) => `<link rel="stylesheet" href="${ver(`/assets/css/${c}.css`)}" />`).join('\n')}
<script src="${ver('/js/analytics.js')}"></script>
<script src="${ver('/assets/js/site.js')}" defer></script>
${js.map((s) => `<script src="${ver(s)}" defer></script>`).join('\n')}
</head>
<body class="${bodyClass}" ${overlay ? 'data-overlay ' : ''}${bodyAttrs}>
${header(active, quoteHref)}
<main id="main">
${trail && !overlay ? breadcrumbs(trail) : ''}
${body}
</main>
${footer()}
<div class="fab-bar" data-fab>
  <a class="fab-wa" href="${esc(wa(waMessage))}" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">${WA_ICON}</a>
</div>
<button type="button" class="back-top" id="backTop" aria-label="Volver arriba"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 15l-6-6-6 6"/></svg></button>
</body>
</html>
`;
}
