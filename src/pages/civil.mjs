import * as h from '../lib/html.mjs';
import { HOUSES, SURFACES, TIERS, usd, perM2, minPrice, visual, photos, waModelMessage } from '../data/products.mjs';
import { FAQ_VIVIENDAS } from '../data/faq.mjs';

const CIVIL = ['Viviendas', '/civil/'];
const HOME = ['Inicio', '/'];
const HEADER = { active: 'viviendas', quoteHref: '#cotizar' };
const QUOTE_NOTE = 'El traslado y la instalación se cotizan según la ubicación y el terreno.';
const STEPS = [
  ['Consulta', 'Dónde está tu terreno, qué necesitás y con qué plazos.'],
  ['Propuesta', 'Modelo, plazo estimado, flete, instalación y condiciones de pago.'],
  ['Traslado e instalación', 'Coordinamos el transporte y el montaje en tu terreno.'],
  ['Entrega', 'Tu casa instalada, con acompañamiento posterior ante consultas.'],
];
const PAYMENT = 'Facilidad de pago con un cronograma de montos y fechas acordado desde el inicio. No es un crédito ni una financiación bancaria.';
const quote = (form, title = 'Contanos dónde la imaginás.', waMsg = 'Hola PRIC HOUSE, quiero cotizar una casa modular.') =>
  h.contactSection({ id: 'cotizar', title, text: 'Con estos datos preparamos tu propuesta, con el flete y la instalación para tu ubicación.', form, waMsg });

const COPY = {
  37: 'La escala justa para una primera casa, un refugio de fin de semana o una unidad para alquilar.',
  74: 'El doble de superficie de módulo, para familias y proyectos que necesitan más lugar.',
};
const versionLabel = (m) => `${TIERS[m.tier]}${m.gallery ? ' con galería' : ''}`;

// ------------------------------------------------------------------ /civil/
function family(surface, i) {
  const list = HOUSES.filter((m) => m.surface === surface);
  const data = h.variantData(list);
  const first = data[0];
  return `<article class="family${i % 2 ? ' family--flip' : ''}" data-picker id="casa-${surface}">
    <div class="family-media">${h.pickerImage(first, '(max-width:900px) 100vw, 60vw')}</div>
    <div class="family-info">
      <h3>PRIC HOUSE ${surface}</h3>
      <p class="family-meta">${surface} m² · desde ${usd(minPrice(list))}</p>
      <p>${COPY[surface]}</p>
      ${h.controls(`f${surface}`)}
      <p class="price" data-out="price" aria-live="polite">${first.price}</p>
      ${h.btn(first.url, 'Conocer el modelo', 'data-link="ficha"')}
      <p class="versions">${list.map((m) => `<a href="${m.url}">${versionLabel(m)}<span class="sr-only"> ${m.surface} m²</span></a>`).join('')}</p>
    </div>
    ${h.pickerData(data)}
  </article>`;
}

export function civilPage() {
  const body = `
${h.heroPage({
    cls: 'hero--civil',
    meta: 'Viviendas modulares',
    title: 'La casa que <span class="accent">soñás</span>, en el lugar que elegiste.',
    sub: `Viviendas modulares de 37 y 74 m² desde ${usd(minPrice(HOUSES))}.`,
    ctas: `${h.btn('#modelos', 'Ver modelos')}<a class="btn-secondary" href="/civil/configurador/">Configurar mi vivienda ${h.ARROW}</a>`,
    img: { src: '/imagenes/hero/civil-hero-desktop.webp', alt: '', w: 1672, h: 941 },
    note: QUOTE_NOTE,
    attrs: ['Arquitectura modular', '37 y 74 m²', 'Traslado', 'Instalación'],
  })}

<section class="families" id="modelos">
  <div class="wrap">
    <header class="section-intro reveal">${h.head2('Dos casas, <span class="accent">a tu manera</span>.', 'Modelos')}<p>Elegí la superficie. Después, la versión y si querés sumar galería y cubierta.</p></header>
    ${SURFACES.map(family).join('')}
    <p class="section-links">${h.link('/civil/comparador/', 'Comparar modelos')}${h.link('#cotizar', 'Consultar un proyecto a medida')}</p>
  </div>
</section>

<section class="photos on-dark" id="galeria">
  <div class="wrap">
    <header class="section-intro reveal">${h.head2('Del taller <span class="accent">al terreno</span>.', 'Fotografías reales')}<p>Fotografías de traslado, montaje y unidades.</p></header>
    ${h.gallery([
      { type: 'image', src: '/imagenes/opt/instalacion-grua-traslado.webp', alt: 'Fotografía de un camión con hidrogrúa descargando una unidad plegada', w: 1200, h: 1600, caption: 'Traslado' },
      { type: 'image', src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Fotografía de operarios guiando una unidad suspendida por la grúa', w: 1164, h: 1600, caption: 'Instalación' },
      { type: 'image', src: '/imagenes/modelos/deluxe-real-frente.jpg', alt: 'Fotografía de una unidad símil madera con puerta doble vidriada', w: 1200, h: 900, caption: 'Unidad terminada' },
    ], 'Fotografías de traslado, instalación y unidades')}
  </div>
</section>

${h.timeline(STEPS, 'De la primera consulta a tu <span class="accent-ink">casa instalada</span>.', PAYMENT)}
${h.faqBlock(FAQ_VIVIENDAS)}
${quote(h.leadForm({ kind: 'vivienda', formId: 'civil_cotizacion' }))}`;

  return h.page({
    ...HEADER, path: '/civil/', type: 'civil', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL], overlay: true,
    title: 'Casas modulares: precios de 37 y 74 m² | PRIC HOUSE',
    description: `Casas modulares transportables de 37 y 74 m² desde ${usd(minPrice(HOUSES))}. Compará modelos, configurá tu vivienda y pedí el flete e instalación para tu terreno en Argentina.`,
    preload: ['desktop', 'mobile'].map((v) => `<link rel="preload" as="image" type="image/webp" href="/imagenes/hero/civil-hero-${v}.webp" media="(${v === 'desktop' ? 'min-width: 761px' : 'max-width: 760px'})" />`).join('\n'),
    waMessage: 'Hola PRIC HOUSE, quiero cotizar una casa modular.',
    ld: [h.itemListLd('Modelos de casas modulares PRIC HOUSE', HOUSES.map((m) => h.productLd(m, m.url))), h.faqLd(FAQ_VIVIENDAS, '/civil/')],
    body,
  });
}

// --------------------------------------------------------- Ficha por modelo
const find = (surface, tier, gallery) => HOUSES.find((o) => o.surface === surface && o.tier === tier && o.gallery === gallery);
// Selector por enlaces: cambia de configuración sin volver al catálogo y conserva una URL por modelo.
function switcher(m) {
  const group = (legend, options) => `<div class="seg seg--links"><span class="seg-legend">${legend}</span><div>${options.map(([label, t]) => `<a href="${t.url}"${t === m ? ' aria-current="true"' : ''}>${label}</a>`).join('')}</div></div>`;
  return `<nav class="switcher" aria-label="Cambiar configuración">
    ${group('Superficie', SURFACES.map((s) => [`${s} m²`, find(s, m.tier, m.gallery)]))}
    ${group('Versión', Object.entries(TIERS).map(([k, label]) => [label, find(m.surface, k, m.gallery)]))}
    ${group('Galería y cubierta', [['Sin galería', find(m.surface, m.tier, false)], ['Con galería', find(m.surface, m.tier, true)]])}
  </nav>`;
}

export function modelPage(m) {
  const v = visual(m);
  const real = photos(m);
  const specs = [['Superficie del módulo', `${m.surface} m²`], ...(m.bedrooms ? [['Dormitorios', String(m.bedrooms)]] : []),
    ...(m.entrance ? [['Acceso principal', m.entrance]] : []), ['Galería y cubierta', m.gallery ? 'Incluidas' : 'Opcional'], ['Precio por m² de módulo', usd(perM2(m))]];
  const pending = [!m.images.length && 'renders del modelo', 'plano y dimensiones', 'imágenes interiores', m.tier === 'standard' || !m.equipment ? 'detalle de equipamiento y terminaciones' : 'ficha de terminaciones'].filter(Boolean);
  const body = `
<section class="product">
  <div class="wrap product-grid">
    <figure class="pk-figure${m.images.length ? '' : ' is-ref'}">${h.image(v, { sizes: '(max-width:980px) 100vw, 64vw', eager: true })}<figcaption>${v.caption}</figcaption></figure>
    <div class="product-info on-dark">
      <p class="product-family">PRIC HOUSE ${m.surface}</p>
      <h1>Casa modular de ${m.surface}&nbsp;m² ${versionLabel(m)}</h1>
      ${switcher(m)}
      <p class="price">${usd(m.price)}</p>
      <p class="fine">${QUOTE_NOTE}</p>
      ${h.btn('#cotizar', 'Solicitar cotización')}
      ${h.waLink(waModelMessage(m), 'Consultar por WhatsApp', `data-track="model_inquiry" data-model-value="${m.price}" ${h.modelAttrs(m)}`)}
    </div>
  </div>
</section>

<section class="product-body">
  <div class="wrap two-col">
    <div>
      <h2 class="display-title h2">${m.bedrooms ? 'Dos dormitorios, todo resuelto.' : m.gallery ? 'La casa sigue afuera.' : 'El modelo.'}</h2>
      <p class="intro-p">${m.description}</p>
      ${m.features.length ? `<ul class="plain-list">${m.features.map((f) => `<li>${f}</li>`).join('')}</ul>` : ''}
    </div>
    <div>
      <dl class="specs">${specs.map(([k, val]) => `<div><dt>${k}</dt><dd>${val}</dd></div>`).join('')}</dl>
      <p class="fine">También te enviamos ${pending.join(', ').replace(/, ([^,]*)$/, ' y $1')} junto con el asesoramiento.</p>
      ${h.link(`/civil/comparador/?modelos=${m.slug}`, 'Comparar con otra versión')}
    </div>
  </div>
  ${real.length || m.interior.length || m.planos.length ? `<div class="wrap">${h.gallery([...real, ...m.interior, ...m.planos].map((i) => ({ type: 'image', ...i })), 'Galería del modelo')}</div>` : ''}
</section>

<section class="terms">
  <div class="wrap two-col">
    <div><h2 class="h3">Traslado e instalación</h2><p>PRIC HOUSE coordina el transporte hasta tu terreno y la instalación. Las bases y las conexiones de servicios se definen y cotizan para cada caso.</p></div>
    <div><h2 class="h3">Condiciones comerciales</h2><p>Precio de la unidad en dólares estadounidenses (USD). No incluye flete, instalación, bases ni conexiones. ${PAYMENT} Plazo, vigencia del precio, impuestos y garantía se informan en la propuesta.</p></div>
  </div>
</section>
${quote(h.leadForm({ kind: 'vivienda', formId: 'ficha_cotizacion', preset: { model: m.name } }), `Cotizá la ${m.surface} m² ${versionLabel(m)}.`, waModelMessage(m))}`;

  return h.page({
    ...HEADER, path: m.url, type: 'modelo', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, [m.name, m.url]],
    title: `Casa modular de ${m.surface} m² ${versionLabel(m)}: precio | PRIC HOUSE`,
    description: `Casa modular transportable ${m.name} a ${usd(m.price)}${m.bedrooms ? `, con ${m.bedrooms} dormitorios` : ''}. Traslado e instalación cotizados según tu terreno, en toda Argentina.`,
    ld: [h.productLd(m, m.url)],
    waMessage: waModelMessage(m),
    bodyAttrs: `data-model-view ${h.modelAttrs(m)} data-model-value="${m.price}"`,
    body,
  });
}

// --------------------------------------------------------------- Comparador
export function comparePage() {
  const data = h.variantData(HOUSES).map((d, i) => ({ ...d, m2: usd(perM2(HOUSES[i])), bedrooms: HOUSES[i].bedrooms, entrance: HOUSES[i].entrance, equipment: HOUSES[i].equipment || null }));
  const body = `
<section class="tool-head on-dark">
  <div class="wrap">
    ${h.eyebrow('Viviendas')}
    <h1>Comparar <span class="accent">casas</span></h1>
    <p>Elegí qué querés poner frente a frente.</p>
  </div>
</section>
<section class="compare" data-compare>
  <div class="wrap">
    <div class="cmp-app" hidden>
      <div class="cmp-mode">${h.segmented('cmp-mode', 'Comparar', [['surface', '37 m² y 74 m²'], ['tier', 'Standard y Deluxe'], ['gallery', 'Sin y con galería']], 'surface')}</div>
      <div class="cmp-fixed">${h.controls('cmp', { surface: true })}</div>
      <div class="cmp-cols" aria-live="polite"></div>
      <dl class="cmp-rows"></dl>
    </div>
    <table class="matrix">
      <caption>Precios de las ocho configuraciones</caption>
      <thead><tr><th scope="col">Versión</th>${SURFACES.map((s) => `<th scope="col">${s} m²</th>`).join('')}</tr></thead>
      <tbody>${[['standard', false], ['standard', true], ['deluxe', false], ['deluxe', true]].map(([t, g]) => `<tr><th scope="row">${TIERS[t]}${g ? ' con galería' : ''}</th>${SURFACES.map((s) => { const m = find(s, t, g); return `<td><a href="${m.url}">${usd(m.price)}</a></td>`; }).join('')}</tr>`).join('')}</tbody>
    </table>
    <p class="fine">Precio de la unidad. ${QUOTE_NOTE}</p>
  </div>
  ${h.pickerData(data)}
</section>
${quote(h.leadForm({ kind: 'vivienda', formId: 'comparador_cotizacion' }), '¿Ya sabés cuál te interesa?')}`;

  return h.page({
    ...HEADER, path: '/civil/comparador/', type: 'comparador', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, ['Comparador', '/civil/comparador/']],
    title: 'Comparador de casas modulares de 37 y 74 m² | PRIC HOUSE',
    description: 'Compará precio, superficie y galería de las casas modulares PRIC HOUSE Standard y Deluxe de 37 y 74 m².',
    js: ['/assets/js/comparador.js'], body,
  });
}

// ------------------------------------------------------------- Configurador
export function configuratorPage() {
  const data = h.variantData(HOUSES);
  const first = data[0];
  const body = `
<section class="config" data-picker data-configurator>
  <div class="wrap config-grid">
    <div class="config-media">${h.pickerImage(first, '(max-width:980px) 100vw, 64vw', true)}</div>
    <div class="config-panel on-dark">
      <h1>Configurá <span class="accent">tu casa</span></h1>
      ${h.controls('cfg', { surface: true })}
      <div class="config-total" aria-live="polite"><p data-out="name">Vivienda modular ${first.name}</p><p class="price" data-out="price">${first.price}</p></div>
      ${h.btn('#cotizar', 'Solicitar cotización', 'data-cfg-quote')}
      ${h.waLink(waModelMessage(HOUSES[0]), 'Consultar por WhatsApp', `data-link="wa" data-track="model_inquiry" data-model-value="${first.value}" ${h.modelAttrs(HOUSES[0])}`)}
      <p class="fine">Precio de la unidad. ${QUOTE_NOTE}</p>
    </div>
  </div>
  <div class="wrap config-detail">
    <p class="intro-p" data-out="text">${first.text}</p>
    <div><ul class="plain-list" data-out="features">${first.features.map((f) => `<li>${f}</li>`).join('')}</ul><p>${h.link(first.url, 'Ver la ficha completa', 'data-link="ficha"')}</p></div>
  </div>
  ${h.pickerData(data)}
</section>
${quote(h.leadForm({ kind: 'configurador', formId: 'configurador_cotizacion', preset: { model: first.name } }), 'Pedí tu cotización.')}`;

  return h.page({
    ...HEADER, path: '/civil/configurador/', type: 'configurador', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, ['Configurador', '/civil/configurador/']],
    title: 'Configurador de casas modulares: armá la tuya | PRIC HOUSE',
    description: 'Elegí superficie, versión y galería, mirá el precio al instante y pedí la cotización de tu casa modular.',
    js: ['/assets/js/configurador.js'], body,
  });
}
