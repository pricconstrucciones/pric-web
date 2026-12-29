// Componentes reutilizables del sitio. Todo devuelve HTML como texto.
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { SITE, NAV, CLIENTS, PROVINCIAS, USOS, TERRENO, PLAZOS, PRESUPUESTOS } from '../data/site.mjs';
import { HOUSES, TIERS, usd, perM2, waModelMessage } from '../data/products.mjs';

const ROOT = new URL('../../', import.meta.url);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const wa = (msg) => `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

// Versión por contenido: evita que el navegador use CSS/JS viejo después de publicar.
const ver = (path) => `${path}?v=${createHash('sha1').update(readFileSync(new URL('.' + path, ROOT), 'utf8').replace(/\r\n/g, '\n')).digest('hex').slice(0, 8)}`;

export const ARROW = '<span class="arr" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>';
const WA_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.5 14.4l-2-1c-.3-.1-.5-.1-.7.1l-1 1.2c-.2.2-.4.3-.7.1-1-.5-2-1.2-2.8-2.1-.7-.8-1.3-1.6-1.7-2.4-.1-.2-.1-.4.1-.6l.9-1c.2-.2.2-.5.1-.7l-1-2.2c-.2-.3-.5-.5-.9-.4l-1.8.4c-.4.1-.6.4-.6.8 0 4.5 4.6 9.1 9.1 9.1.4 0 .7-.2.8-.6l.4-1.8c.1-.4-.1-.7-.4-.9zM12 2C6.5 2 2 6.5 2 12c0 1.7.4 3.3 1.2 4.7L2 22l5.4-1.2c1.4.7 3 1.2 4.6 1.2 5.5 0 10-4.5 10-10S17.5 2 12 2z"/></svg>';

export const btn = (href, label, attrs = '') => `<a href="${esc(href)}" class="btn-primary" ${attrs}>${label} ${ARROW}</a>`;
export const btn2 = (href, label, attrs = '') => `<a href="${esc(href)}" class="btn-secondary" ${attrs}>${label} ${ARROW}</a>`;
export const btnWa = (msg, label = 'Hablar por WhatsApp', attrs = '') =>
  `<a href="${esc(wa(msg))}" class="btn-whatsapp" target="_blank" rel="noopener" ${attrs}>${WA_ICON}${label}</a>`;
export const eyebrow = (t) => `<span class="eyebrow"><span class="technical-line"></span>${t}</span>`;
export const head2 = (t, extra = '') => `<h2 class="display-title h-section" ${extra}>${t}</h2>`;

// ------------------------------------------------------------------ Imágenes
export function image({ src, alt, w, h }, { sizes = '(max-width:760px) 100vw, 50vw', eager = false, pos, cls } = {}) {
  const key = src.replace('/imagenes/', '').replace(/\.\w+$/, '').replaceAll('/', '-');
  const variants = [480, 800].filter((v) => existsSync(new URL(`imagenes/r/${key}-${v}.webp`, ROOT))).map((v) => `/imagenes/r/${key}-${v}.webp ${v}w`);
  const set = variants.length && w ? ` srcset="${[...variants, `${src} ${w}w`].join(', ')}" sizes="${sizes}"` : '';
  return `<img src="${src}"${set} alt="${esc(alt)}"${w ? ` width="${w}" height="${h}"` : ''}${pos ? ` style="object-position:${pos}"` : ''}${cls ? ` class="${cls}"` : ''} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" />`;
}
// Imagen del modelo, o panel gráfico cuando todavía no hay material propio verificado.
export function modelMedia(m, opts) {
  return m.images[0]
    ? `<div class="media-frame">${image(m.images[0], opts)}</div>`
    : `<div class="media-frame model-ph"><span class="model-ph-n">${m.surface}<small>m²</small></span><span class="model-ph-t">${TIERS[m.tier]}${m.gallery ? ' · galería y cubierta' : ''}</span><span class="model-ph-s">Imagen de este modelo en preparación</span></div>`;
}

// ------------------------------------------------------------------- Modelos
export const modelAttrs = (m) =>
  `data-model-name="${esc(m.name)}" data-model-size="${m.surface}" data-model-version="${m.tier}" data-has-gallery="${m.gallery ? 'si' : 'no'}"`;

export function houseCard(m, h = 3) {
  return `<article class="model-card">
  <a href="${m.url}" class="model-media-link" tabindex="-1" aria-hidden="true">${modelMedia(m, { sizes: '(max-width:640px) 84vw, (max-width:1240px) 50vw, 25vw' })}</a>
  <div class="model-body">
    <div class="model-tags"><span class="model-tag${m.tier === 'deluxe' ? ' model-tag--deluxe' : ''}">${TIERS[m.tier]}</span>${m.gallery ? '<span class="model-tag">+ Galería y cubierta</span>' : ''}</div>
    <h${h} class="model-title">${m.surface} m² ${TIERS[m.tier]}</h${h}>
    <span class="m2">${m.tagline}${m.bedrooms && !m.tagline.includes('dormitorio') ? ` · ${m.bedrooms} dormitorios` : ''}</span>
    <p>${m.description}</p>
    <div class="model-price"><span class="total">${usd(m.price)}</span><span class="per">${usd(perM2(m))} / m²</span></div>
    <div class="model-actions">
      <a href="${m.url}" class="btn-secondary">Ver ficha<span class="sr-only"> ${m.name}</span> ${ARROW}</a>
      <a href="${esc(wa(waModelMessage(m)))}" class="btn-secondary wa-text" target="_blank" rel="noopener" data-track="model_inquiry" data-model-value="${m.price}" ${modelAttrs(m)}>WhatsApp<span class="sr-only"> por ${m.name}</span></a>
    </div>
  </div>
</article>`;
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

  let body = '';
  let vertical = 'general';
  let submit = 'Solicitar cotización';
  if (kind === 'general') {
    body = row(name, phone)
      + row(field(f('interest'), '¿Qué estás buscando?', select(f('interest'), 'interest', ['Una vivienda modular', 'Soluciones para mi empresa o emprendimiento', 'Una urbanización o campamento', 'Otra consulta'], { req: true }), { req: true }), email(false))
      + row(province(false), locality(false))
      + message('Mensaje', 'Contanos brevemente sobre tu proyecto…');
    submit = 'Enviar consulta';
  } else if (kind === 'vivienda') {
    vertical = 'viviendas';
    body = `<div class="cf-step" data-step="1">
      <p class="cf-stepline">Paso 1 de 2 · Contacto y terreno</p>
      ${row(name, phone)}
      ${row(province(true), locality(true, '¿En qué localidad está o estaría el terreno?'))}
      ${field(f('land'), '¿Ya tenés terreno?', select(f('land'), 'land', TERRENO, { req: true }), { req: true })}
      <button type="button" class="btn-primary btn-block" data-next hidden>Continuar ${ARROW}</button>
    </div>
    <div class="cf-step" data-step="2">
      <p class="cf-stepline">Paso 2 de 2 · Tu proyecto</p>
      ${row(field(f('use'), '¿Qué uso le darías?', select(f('use'), 'use', USOS), { opt: true }), field(f('model'), 'Modelo de interés', select(f('model'), 'model', MODEL_OPTIONS(), { value: preset.model }), { opt: true }))}
      ${row(timeframe, field(f('budget'), 'Presupuesto orientativo', select(f('budget'), 'budget', PRESUPUESTOS), { opt: true }))}
      ${row(email(false), '<div></div>')}
      ${message('Algo más que quieras contarnos', 'Ambientes, accesos al terreno, fechas…')}
    </div>`;
  } else if (kind === 'configurador') {
    vertical = 'viviendas';
    body = ['model', 'use', 'province', 'locality', 'land'].map((n) => `<input type="hidden" name="${n}" />`).join('')
      + row(name, phone) + row(email(false), timeframe)
      + field(f('budget'), 'Presupuesto orientativo', select(f('budget'), 'budget', PRESUPUESTOS), { opt: true })
      + message('Algo más que quieras contarnos', 'Ambientes, accesos al terreno, fechas…');
    submit = 'Solicitar cotización personalizada';
  } else if (kind === 'empresa') {
    vertical = 'empresas';
    body = row(name, field(f('company'), 'Empresa o emprendimiento', input(f('company'), 'company', { req: true, auto: 'organization' }), { req: true }))
      + row(phone, email(false))
      + row(province(true), locality(false))
      + row(field(f('type'), 'Tipo de proyecto', select(f('type'), 'project_type', [...projectTypes, 'Otro'], { req: true, value: preset.projectType }), { req: true }), timeframe)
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

  return `<form class="cf lead-form" id="${p}" data-lead-form data-form-id="${formId}" data-vertical="${vertical}"${kind === 'vivienda' ? ' data-steps' : ''} novalidate>
  <div class="hp" aria-hidden="true"><label>No completar este campo<input type="text" name="website" tabindex="-1" autocomplete="off" /></label></div>
  ${body}
  <div class="cf-final">
    <div class="cf-consent"><input type="checkbox" id="${f('consent')}" name="consent" required aria-describedby="${f('consent')}-err" /><label for="${f('consent')}">Acepto que PRIC HOUSE guarde estos datos para responder mi consulta, según la <a href="/privacidad/">Política de privacidad</a>.</label></div>
    <span class="cf-err" id="${f('consent')}-err" data-err-for="${f('consent')}" aria-live="polite"></span>
    <div class="cf-actions"><button type="button" class="btn-secondary" data-prev hidden>Volver</button><button type="submit" class="btn-primary">${submit} ${ARROW}</button></div>
    <p class="cf-note">Registramos tu consulta y te ofrecemos continuarla por WhatsApp.</p>
  </div>
  <div class="lead-result" role="status" tabindex="-1" hidden></div>
  <noscript><p class="cf-note">Este formulario necesita JavaScript. Escribinos por <a href="${wa('Hola PRIC HOUSE, quiero hacer una consulta.')}">WhatsApp</a> o a ${SITE.email}.</p></noscript>
</form>`;
}

export function contactSection({ title, text, form, id = 'contacto' }) {
  return `<section class="contacto on-dark" id="${id}">
  <div class="wrap"><div class="contacto-grid">
    <div class="contacto-side">
      ${eyebrow('Contacto')}
      ${head2(title)}
      <p>${text}</p>
      <div class="contacto-alt">
        <a href="${wa('Hola PRIC HOUSE, quiero hacer una consulta.')}" target="_blank" rel="noopener">WhatsApp: ${SITE.phone}</a>
        <a href="mailto:${SITE.email}">${SITE.email}</a>
        <span>Córdoba, Argentina — alcance nacional</span>
      </div>
    </div>
    ${form}
  </div></div>
</section>`;
}

// ------------------------------------------------------------ Bloques comunes
export const faqBlock = (list, title = 'Resolvemos las dudas más frecuentes.') => `<section class="faq" id="faq">
  <div class="wrap">
    <div class="section-head">${eyebrow('Preguntas frecuentes')}${head2(title)}</div>
    <div class="faq-list">${list.map(([q, a]) => `<details class="faq-item"><summary class="faq-q"><span>${q}</span><span class="plus" aria-hidden="true">+</span></summary><div class="faq-a"><p>${a}</p></div></details>`).join('')}</div>
  </div>
</section>`;

export const respaldoStrip = () => `<section class="stats" id="respaldo" aria-label="Respaldo empresarial">
  <div class="wrap">
    <ul class="stats-grid">
      <li><b>+20</b><span>años de trayectoria de PRIC Construcciones</span></li>
      <li><b>Cobertura</b><span>nacional</span></li>
      <li><b>Traslado</b><span>y montaje coordinado</span></li>
      <li><b>Proyectos</b><span>a medida</span></li>
    </ul>
    <p class="stats-note">PRIC HOUSE es la línea modular respaldada por PRIC Construcciones. Las obras de su portfolio son de PRIC Construcciones, no proyectos de PRIC HOUSE. <a href="${SITE.works}" target="_blank" rel="noopener noreferrer">Ver obras de PRIC Construcciones ↗</a></p>
  </div>
</section>`;

export const timeline = (steps, title) => `<section class="proceso" id="proceso">
  <div class="wrap">
    <div class="section-head">${eyebrow('Cómo trabajamos')}${head2(title)}</div>
    <ol class="timeline">${steps.map(([t, d], i) => `<li class="timeline-step"><div class="n">${String(i + 1).padStart(2, '0')}</div><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
  </div>
</section>`;

export const marquee = () => {
  const set = (hidden) => CLIENTS.map(([file, n]) => `<span class="cliente-item"${hidden ? ' aria-hidden="true"' : ''}><img src="/imagenes/${file}" alt="${hidden ? '' : 'Logo ' + n}" loading="lazy" decoding="async" /></span>`).join('');
  return `<section class="clientes">
  <div class="wrap">
    <span class="eyebrow center"><span class="technical-line"></span>Experiencia de PRIC Construcciones</span>
    <p class="lead">Trayectoria construida junto a clientes exigentes.</p>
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

export const heroPage = ({ meta, title, sub, ctas, img, note }) => `<section class="page-hero on-dark" id="top">
  <div class="page-hero-media">${img ? image(img, { sizes: '100vw', eager: true }) : ''}</div>
  <div class="wrap page-hero-content">
    ${meta ? `<span class="hero-chip">${meta}</span>` : ''}
    <h1>${title}</h1>
    <p class="sub">${sub}</p>
    <div class="page-hero-cta">${ctas}</div>
    ${note ? `<p class="page-hero-note">${note}</p>` : ''}
  </div>
</section>`;

export const breadcrumbs = (trail) => `<nav class="crumbs" aria-label="Ruta de navegación"><div class="wrap"><ol>${trail.map(([n, u], i) => `<li>${i === trail.length - 1 ? `<span aria-current="page">${n}</span>` : `<a href="${u}">${n}</a>`}</li>`).join('')}</ol></div></nav>`;
export const subnav = (links) => `<nav class="subnav" aria-label="Secciones de la página"><div class="wrap">${links.map(([n, u]) => `<a href="${u}">${n}</a>`).join('')}</div></nav>`;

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
    <a href="${quoteHref}" class="nav-cta">Solicitar cotización</a>
    <button class="nav-burger" id="navBurger" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobileMenu"><span></span><span></span><span></span></button>
  </div>
</header>
<div class="mobile-menu" id="mobileMenu" role="dialog" aria-modal="true" aria-label="Menú">
  <div class="mm-backdrop" data-mclose></div>
  <div class="mm-panel">
    <div class="mm-head"><span class="mm-title">Menú</span><button class="mm-close" type="button" aria-label="Cerrar menú" data-mclose>✕</button></div>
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
        <p>Soluciones modulares para cada proyecto, con el respaldo de PRIC Construcciones.</p>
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
    <div class="foot-legal"><span>© 2026 PRIC HOUSE · PRIC Construcciones · Todos los derechos reservados</span><span>Córdoba, Argentina</span></div>
  </div>
</footer>`;

const FONTS = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Archivo:wght@500;600&family=Inter:wght@400;500;600&display=swap';

export function page({ path, type, title, description, active, og = 'og-cover.jpg', ogAlt = 'PRIC HOUSE, soluciones modulares', css = [], js = [], trail, ld = [], preload = '', quoteHref = '#contacto', waMessage = 'Hola PRIC HOUSE, quiero recibir información.', bodyClass = '', body, noindex = false, bodyAttrs = '' }) {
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
${['base', ...css, 'site'].map((c) => `<link rel="stylesheet" href="${ver(`/assets/css/${c}.css`)}" />`).join('\n')}
<script src="${ver('/js/analytics.js')}"></script>
<script src="${ver('/assets/js/site.js')}" defer></script>
${js.map((s) => `<script src="${ver(s)}" defer></script>`).join('\n')}
</head>
<body class="${bodyClass}" ${bodyAttrs}>
${header(active, quoteHref)}
<main id="main">
${trail ? breadcrumbs(trail) : ''}
${body}
</main>
${footer()}
<div class="fab-bar" data-fab>
  <a class="fab-quote" href="${quoteHref}">Solicitar cotización</a>
  <a class="fab-wa" href="${esc(wa(waMessage))}" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">${WA_ICON}<span>WhatsApp</span></a>
</div>
<button type="button" class="back-top" id="backTop" aria-label="Volver arriba">↑</button>
</body>
</html>
`;
}
