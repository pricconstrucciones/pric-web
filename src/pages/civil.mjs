import * as h from '../lib/html.mjs';
import { PROVINCIAS } from '../data/site.mjs';
import { HOUSES, SURFACES, TIERS, usd, perM2, minPrice, bedroomsText, PENDING, waModelMessage } from '../data/products.mjs';
import { FAQ_VIVIENDAS } from '../data/faq.mjs';

const CIVIL = ['Viviendas', '/civil/'];
const HOME = ['Inicio', '/'];
const SUB = [['Modelos', '/civil/#modelos'], ['Comparador', '/civil/comparador/'], ['Configurador', '/civil/configurador/'], ['Cómo funciona', '/civil/#proceso'], ['Preguntas', '/civil/#faq']];
const HEADER = { active: 'viviendas', css: ['civil'], quoteHref: '#cotizar' };
const QUOTE_NOTE = 'El traslado y la instalación se cotizan según la ubicación y las características del terreno.';
const STEPS = [
  ['Consulta', 'Nos contás dónde está tu terreno, qué necesitás y cuál es tu presupuesto.'],
  ['Propuesta', 'Definimos el modelo y te presentamos plazo estimado, flete e instalación para tu ubicación y condiciones de pago.'],
  ['Traslado e instalación', 'Coordinamos el transporte hasta tu terreno y realizamos la instalación.'],
  ['Entrega', 'Te entregamos tu casa instalada, con acompañamiento posterior ante cualquier consulta.'],
];
const quote = (form, title = 'Contanos sobre tu terreno y tu proyecto.') => h.contactSection({ id: 'cotizar', title, text: 'Con estos datos armamos tu propuesta a medida, con el flete y la instalación para tu ubicación.', form });

// ------------------------------------------------------------------ /civil/
export function civilPage() {
  const grid = (s) => `<div class="models-grid" id="models-${s}" role="tabpanel" aria-labelledby="tab-${s}">${HOUSES.filter((m) => m.surface === s).map((m) => h.houseCard(m)).join('')}</div>`;
  const body = `
${h.heroPage({
    meta: 'Casas modulares transportables a toda la Argentina',
    title: 'La casa que soñás, <span class="accent">en el lugar que elegiste</span>',
    sub: `<strong>Viviendas modulares de 37 y 74 m² desde ${usd(minPrice(HOUSES))}.</strong>`,
    ctas: `${h.btn('#modelos', 'Ver modelos')}<a class="btn-ghost" href="/civil/configurador/">Configurar mi vivienda</a><a class="btn-ghost" href="#cotizar">Solicitar cotización</a>`,
    img: { src: '/imagenes/hero/civil-hero-desktop.webp', alt: '', w: 1672, h: 941 },
    note: QUOTE_NOTE,
  })}
${h.subnav(SUB)}

<section class="modelos on-dark" id="modelos">
  <div class="wrap">
    <div class="section-head">${h.eyebrow('Modelos disponibles')}${h.head2('Ocho configuraciones, dos superficies.')}
      <p class="lead">Elegí superficie, versión Standard o Deluxe y, si querés, sumá galería y cubierta. Precios de la unidad; ${QUOTE_NOTE.charAt(0).toLowerCase() + QUOTE_NOTE.slice(1)}</p></div>
    <div class="models-toolbar">
      <div class="models-switch" role="tablist" aria-label="Superficie del modelo" data-tabs>${SURFACES.map((s, i) => `<button type="button" role="tab" id="tab-${s}" aria-controls="models-${s}" aria-selected="${i === 0}">${s} m²</button>`).join('')}</div>
      <a class="btn-secondary" href="/civil/comparador/">Comparar modelos ${h.ARROW}</a>
    </div>
    ${SURFACES.map(grid).join('')}
    <div class="models-custom">
      <div><h3>¿No sabés cuál elegir?</h3><p>Respondé seis preguntas y armá tu configuración con precio, o contanos qué necesitás para un proyecto a medida.</p></div>
      <div class="row-actions">${h.btn('/civil/configurador/', 'Configurar mi vivienda')}${h.btnWa('Hola PRIC HOUSE, quiero diseñar un proyecto a medida para mi terreno.', 'Proyecto a medida')}</div>
    </div>
  </div>
</section>

${h.timeline(STEPS, 'De la consulta a tu casa instalada, en cuatro etapas.')}

<section class="porque" id="por-que">
  <div class="wrap">
    <div class="section-head">${h.eyebrow('Por qué PRIC HOUSE')}${h.head2('La misma seriedad que exige un cliente corporativo, ahora en tu casa.')}</div>
    <div class="diff-grid">
      ${[['Un solo equipo, de principio a fin', 'Vos elegís dónde. Nosotros coordinamos la selección, el traslado y la instalación de tu casa.'],
        ['Facilidad de pago', 'Un cronograma de pagos con montos y fechas claras, acordado desde el inicio. No es un crédito ni una financiación bancaria.'],
        ['Instalación en todo el país', 'Trasladamos e instalamos tu casa donde esté tu terreno. El flete y la instalación se cotizan según la ubicación.'],
        ['Respaldo de PRIC Construcciones', 'Más de 20 años de trayectoria de la empresa que está detrás de PRIC HOUSE.']].map(([t, d], i) => `<div class="diff-item"><div class="n">0${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="media-section on-dark" id="galeria">
  <div class="wrap">
    <div class="section-head">${h.eyebrow('Fotografías')}${h.head2('Unidades e instalación.')}</div>
    ${h.gallery([
      { type: 'image', src: '/imagenes/modelos/deluxe-real-frente.jpg', alt: 'Fotografía de una unidad expandible símil madera con frente vidriado', w: 1200, h: 900, caption: 'Unidad símil madera' },
      { type: 'image', src: '/imagenes/modelos/estandar-real-1.jpg', alt: 'Fotografía de una unidad expandible de paneles blancos con la puerta abierta', w: 781, h: 453, caption: 'Unidad de paneles blancos' },
      { type: 'image', src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Fotografía de una instalación con grúa', w: 1164, h: 1600, caption: 'Instalación con grúa' },
    ], 'Fotografías de unidades e instalación')}
  </div>
</section>

${h.faqBlock(FAQ_VIVIENDAS)}
${quote(h.leadForm({ kind: 'vivienda', formId: 'civil_cotizacion' }))}`;

  return h.page({
    ...HEADER, path: '/civil/', type: 'civil', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL],
    title: 'Casas modulares: precios de 37 y 74 m² | PRIC HOUSE',
    description: `Casas modulares transportables de 37 y 74 m² desde ${usd(minPrice(HOUSES))}. Compará modelos, configurá tu vivienda y pedí el flete e instalación para tu terreno en Argentina.`,
    preload: ['desktop', 'mobile'].map((v) => `<link rel="preload" as="image" type="image/webp" href="/imagenes/hero/civil-hero-${v}.webp" media="(${v === 'desktop' ? 'min-width: 761px' : 'max-width: 760px'})" />`).join('\n'),
    waMessage: 'Hola PRIC HOUSE, quiero cotizar una casa modular.',
    ld: [h.itemListLd('Modelos de casas modulares PRIC HOUSE', HOUSES.map((m) => h.productLd(m, m.url))), h.faqLd(FAQ_VIVIENDAS, '/civil/')],
    body,
  });
}

// --------------------------------------------------------- Ficha por modelo
function related(m) {
  const score = (o) => (o.surface === m.surface ? 2 : 0) + (o.tier === m.tier ? 1 : 0) + (o.gallery === m.gallery ? 1 : 0);
  return HOUSES.filter((o) => o !== m).sort((a, b) => score(b) - score(a)).slice(0, 3);
}
const block = (title, inner) => (inner ? `<section class="spec-block"><h2>${title}</h2>${inner}</section>` : '');
const list = (items) => (items?.length ? `<ul class="spec-list">${items.map((i) => `<li>${i}</li>`).join('')}</ul>` : '');

export function modelPage(m) {
  const exteriors = m.images.map((i) => ({ type: 'image', ...i, caption: 'Render de referencia' }));
  const title = `Casa modular de ${m.surface} m² ${TIERS[m.tier]}${m.gallery ? ' con galería' : ''}: precio | PRIC HOUSE`;
  const rows = [['Superficie del módulo', `${m.surface} m²`], ['Versión', TIERS[m.tier]], ['Galería y cubierta', m.gallery ? 'Incluidas' : 'No incluidas'], ['Dormitorios', bedroomsText(m)],
    ...(m.entrance ? [['Acceso principal', m.entrance]] : []), ['Precio de la unidad', usd(m.price)], ['Precio por m² de módulo', usd(perM2(m))]];
  const body = `
<section class="ficha on-dark">
  <div class="wrap ficha-grid">
    <div class="ficha-media">${m.images[0]
      ? `<div class="media-frame">${h.image(m.images[0], { sizes: '(max-width:900px) 100vw, 60vw', eager: true })}</div><p class="media-note">Imagen ilustrativa (render). Terminaciones y equipamiento según la propuesta.</p>`
      : h.modelMedia(m)}</div>
    <div class="ficha-info">
      <div class="model-tags"><span class="model-tag${m.tier === 'deluxe' ? ' model-tag--deluxe' : ''}">${TIERS[m.tier]}</span>${m.gallery ? '<span class="model-tag">+ Galería y cubierta</span>' : ''}</div>
      <h1>Casa modular de ${m.surface} m² ${TIERS[m.tier]}${m.gallery ? ' con galería y cubierta' : ''}</h1>
      <p>${m.description}</p>
      <div class="ficha-price"><span class="total">${usd(m.price)}</span><span class="per">${usd(perM2(m))} / m²</span></div>
      <p class="ficha-note">${QUOTE_NOTE}</p>
      <div class="ficha-cta">${h.btn('#cotizar', 'Solicitar cotización')}${h.btnWa(waModelMessage(m), 'Consultar por WhatsApp', `data-track="model_inquiry" data-model-value="${m.price}" ${h.modelAttrs(m)}`)}</div>
    </div>
  </div>
</section>

<div class="ficha-body">
  <div class="wrap ficha-body-grid">
    <div>
      ${block('Ficha del modelo', `<dl class="spec-table">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`)}
      ${block('Características diferenciales', list(m.features))}
      ${block('Equipamiento y terminaciones', list(m.equipment) || `<p>El detalle de equipamiento y terminaciones de esta versión se entrega por escrito en la propuesta.</p>`)}
      ${block('Imágenes exteriores', h.gallery(exteriors, 'Imágenes exteriores'))}
      ${block('Imágenes interiores', h.gallery(m.interior.map((i) => ({ type: 'image', ...i })), 'Imágenes interiores'))}
      ${block('Planos de distribución', h.gallery(m.planos.map((i) => ({ type: 'image', ...i })), 'Planos'))}
      ${block('Videos', h.gallery(m.videos.map((v) => ({ type: 'video', ...v })), 'Videos'))}
    </div>
    <div>
      ${block('Traslado e instalación', `<p>PRIC HOUSE coordina el transporte hasta tu terreno y la instalación. ${QUOTE_NOTE} Bases y conexiones de servicios se definen y cotizan para cada caso.</p>`)}
      ${block('Condiciones comerciales', list(['Precio expresado en dólares estadounidenses (USD), por la unidad.', 'No incluye flete, instalación, bases ni conexiones: se cotizan aparte.', 'Facilidad de pago con cronograma acordado en la propuesta. No es una financiación crediticia.', 'Plazo estimado, vigencia del precio, impuestos y garantía: se informan en la propuesta.']))}
      ${block('Seguí comparando', `<p>Mirá este modelo junto a las demás versiones.</p>${h.btn2(`/civil/comparador/?modelos=${related(m).concat(m).map((o) => o.slug).join(',')}`, 'Abrir comparador')}<br />${h.btn2(`/civil/configurador/?modelo=${m.slug}`, 'Configurar a partir de este modelo')}`)}
    </div>
  </div>
</div>

<section class="modelos on-dark related"><div class="wrap">
  <div class="section-head">${h.head2('Modelos relacionados')}</div>
  <div class="models-grid models-grid--3">${related(m).map((o) => h.houseCard(o)).join('')}</div>
</div></section>
${quote(h.leadForm({ kind: 'vivienda', formId: 'ficha_cotizacion', preset: { model: m.name } }), `Cotizá la ${m.surface} m² ${TIERS[m.tier]}${m.gallery ? ' con galería' : ''}.`)}`;

  return h.page({
    ...HEADER, path: m.url, type: 'modelo', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, [m.name, m.url]],
    title,
    description: `Casa modular transportable ${m.name} a ${usd(m.price)}${m.bedrooms ? `, con ${m.bedrooms} dormitorios` : ''}. Traslado e instalación cotizados según tu terreno, en toda Argentina.`,
    ld: [h.productLd(m, m.url)],
    waMessage: waModelMessage(m),
    bodyAttrs: `data-model-view ${h.modelAttrs(m)} data-model-value="${m.price}"`,
    body,
  });
}

// --------------------------------------------------------------- Comparador
export function comparePage() {
  const rows = [
    ['Superficie del módulo', (m) => `${m.surface} m²`],
    ['Versión', (m) => TIERS[m.tier]],
    ['Precio de la unidad', (m) => `<b>${usd(m.price)}</b>`],
    ['Precio por m² de módulo', (m) => usd(perM2(m))],
    ['Dormitorios', bedroomsText],
    ['Acceso principal', (m) => m.entrance || PENDING],
    ['Terminaciones', (m) => (m.tier === 'deluxe' ? 'Selección superior de terminaciones' : 'Línea Standard')],
    ['Equipamiento', (m) => (m.equipment ? m.equipment.join('<br />') : PENDING)],
    ['Galería y cubierta', (m) => (m.gallery ? 'Incluidas' : '—')],
    ['Adicional por galería y cubierta', (m) => {
      if (!m.gallery) return '—';
      const base = HOUSES.find((o) => o.surface === m.surface && o.tier === m.tier && !o.gallery);
      return `+ ${usd(m.price - base.price)} sobre la ${TIERS[m.tier]}`;
    }],
    ['Flete e instalación', () => 'Se cotizan aparte'],
  ];
  const body = `
<section class="tool on-dark">
  <div class="wrap">
    <h1>Comparador de casas modulares</h1>
    <p class="lead">Elegí los modelos que querés ver lado a lado. El precio por m² se calcula sobre la superficie del módulo (la galería no suma metros al cálculo).</p>
    <div class="cmp-controls" hidden>
      <div class="chips" role="group" aria-label="Vistas rápidas">
        <button type="button" data-preset="37">Todos los de 37 m²</button><button type="button" data-preset="74">Todos los de 74 m²</button>
        <button type="button" data-preset="standard">Standard</button><button type="button" data-preset="deluxe">Deluxe</button><button type="button" data-preset="all">Los 8</button>
      </div>
      <fieldset class="cmp-picks"><legend>Modelos a comparar</legend>${HOUSES.map((m) => `<label><input type="checkbox" value="${m.slug}" ${m.surface === 37 ? 'checked' : ''} /> ${m.name}</label>`).join('')}</fieldset>
      <label class="cmp-diff"><input type="checkbox" id="onlyDiff" /> Mostrar solo las diferencias</label>
    </div>
  </div>
</section>
<section class="cmp-section">
  <div class="wrap">
    <p class="cmp-hint" aria-hidden="true">Deslizá la tabla hacia el costado para ver más modelos →</p>
    <div class="cmp-scroll" tabindex="0" role="region" aria-label="Tabla comparativa">
      <table class="cmp">
        <caption class="sr-only">Comparación de modelos de casas modulares PRIC HOUSE</caption>
        <thead><tr><th scope="col">Modelo</th>${HOUSES.map((m) => `<th scope="col" data-col="${m.slug}">${h.modelMedia(m, { sizes: '220px' })}<a href="${m.url}">${m.name}</a></th>`).join('')}</tr></thead>
        <tbody>
          ${rows.map(([label, fn]) => `<tr><th scope="row">${label}</th>${HOUSES.map((m) => `<td data-col="${m.slug}">${fn(m)}</td>`).join('')}</tr>`).join('')}
          <tr data-keep><th scope="row">Ficha y consulta</th>${HOUSES.map((m) => `<td data-col="${m.slug}"><a class="btn-secondary" href="${m.url}">Ver ficha ${h.ARROW}</a><a class="btn-secondary wa-text" href="${h.esc(h.wa(waModelMessage(m)))}" target="_blank" rel="noopener" data-track="model_inquiry" data-model-value="${m.price}" ${h.modelAttrs(m)}>WhatsApp</a></td>`).join('')}</tr>
        </tbody>
      </table>
    </div>
    <p class="cmp-empty" hidden>Elegí al menos un modelo para comparar.</p>
  </div>
</section>
${quote(h.leadForm({ kind: 'vivienda', formId: 'comparador_cotizacion' }), '¿Ya sabés cuál te interesa?')}`;

  return h.page({
    ...HEADER, path: '/civil/comparador/', type: 'comparador', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, ['Comparador', '/civil/comparador/']],
    title: 'Comparador de casas modulares de 37 y 74 m² | PRIC HOUSE',
    description: 'Compará precio, superficie, precio por m², dormitorios y galería de las casas modulares PRIC HOUSE Standard y Deluxe de 37 y 74 m².',
    js: ['/assets/js/comparador.js'], body,
  });
}

// ------------------------------------------------------------- Configurador
export function configuratorPage() {
  const data = HOUSES.map((m) => ({
    slug: m.slug, name: m.name, surface: m.surface, tier: m.tier, gallery: m.gallery, price: usd(m.price), value: m.price, url: m.url,
    image: m.images[0] ? { src: m.images[0].src, alt: m.images[0].alt } : null, features: m.features, description: m.description,
  }));
  const radios = (name, options) => `<div class="opts">${options.map(([v, label, hint]) => `<label class="opt-card"><input type="radio" name="${name}" value="${h.esc(v)}" /><span><b>${label}</b>${hint ? `<small>${hint}</small>` : ''}</span></label>`).join('')}</div>`;
  const step = (n, title, inner) => `<fieldset class="cfg-step" data-cfg-step="${n}"><legend><span>Paso ${n} de 6</span>${title}</legend>${inner}</fieldset>`;
  const body = `
<section class="tool on-dark">
  <div class="wrap">
    <h1>Configurá tu vivienda modular</h1>
    <p class="lead">Seis pasos para ver el precio de la unidad y pedir tu cotización. Podés volver atrás sin perder nada.</p>
    <noscript><p class="lead">El configurador necesita JavaScript. Mirá los <a href="/civil/#modelos">modelos y precios</a> o escribinos por WhatsApp.</p></noscript>
  </div>
</section>
<section class="cfg on-dark" data-configurator>
  <div class="wrap cfg-grid">
    <div class="cfg-main">
      <ol class="cfg-progress" aria-label="Avance">${['Superficie', 'Versión', 'Galería', 'Uso', 'Ubicación', 'Terreno', 'Resumen'].map((t, i) => `<li><button type="button" data-goto="${i + 1}">${t}</button></li>`).join('')}</ol>
      <form id="cfgForm" novalidate>
        ${step(1, '¿Qué superficie?', radios('surface', [['37', '37 m²', 'Vivienda compacta'], ['74', '74 m²', 'Mayor amplitud']]))}
        ${step(2, '¿Qué versión?', radios('tier', [['standard', 'Standard', 'Funcional y eficiente'], ['deluxe', 'Deluxe', 'Selección superior de terminaciones y equipamiento']]))}
        ${step(3, '¿Con galería y cubierta?', radios('gallery', [['no', 'Sin galería'], ['si', 'Con galería y cubierta', 'Espacio semicubierto exterior']]))}
        ${step(4, '¿Qué uso le vas a dar?', radios('use', ['Vivienda personal', 'Casa de fin de semana', 'Inversión para alquiler', 'Alojamiento turístico', 'Otro'].map((u) => [u, u])))}
        ${step(5, '¿Dónde se instalaría?', `<div class="cf"><div class="cf-row"><div class="cf-field"><label for="cfg-province">Provincia</label><select id="cfg-province" name="province"><option value="">Seleccionar…</option>${PROVINCIAS.map((p) => `<option>${p}</option>`).join('')}</select></div><div class="cf-field"><label for="cfg-locality">Localidad</label><input id="cfg-locality" name="locality" maxlength="120" autocomplete="address-level2" /></div></div></div>`)}
        ${step(6, '¿Tenés el terreno?', radios('land', [['Sí', 'Sí, ya lo tengo'], ['En proceso', 'Estoy en proceso'], ['No', 'Todavía no']]))}
        <p class="cfg-error" role="alert" hidden></p>
        <div class="cfg-nav"><button type="button" class="btn-secondary" data-back>Volver</button><button type="submit" class="btn-primary">Continuar ${h.ARROW}</button></div>
      </form>
      <div class="cfg-result" hidden>
        <h2 tabindex="-1">Tu configuración</h2>
        <dl class="spec-table" data-cfg-summary></dl>
        <p>El precio corresponde a la unidad. <strong>Se cotizan aparte:</strong> transporte, instalación, bases, conexiones de servicios e impuestos o permisos que correspondan según la ubicación y el terreno.</p>
        <div class="ficha-cta">${h.btnWa('Hola PRIC HOUSE, quiero consultar por una vivienda modular.', 'Consultar por WhatsApp', 'data-cfg-wa')}<a class="btn-secondary" href="#" data-cfg-ficha>Ver ficha del modelo ${h.ARROW}</a><button type="button" class="btn-secondary" data-back>Modificar</button></div>
        <h3 id="cotizar">Solicitar cotización personalizada</h3>
        ${h.leadForm({ kind: 'configurador', formId: 'configurador_cotizacion' })}
      </div>
    </div>
    <aside class="cfg-preview" aria-live="polite">
      <div class="cfg-image"></div>
      <p class="cfg-name">Elegí tu superficie para empezar</p>
      <p class="cfg-price"></p>
      <ul class="spec-list cfg-features"></ul>
      <p class="media-note"></p>
    </aside>
  </div>
</section>
<script type="application/json" id="catalog">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

  return h.page({
    ...HEADER, path: '/civil/configurador/', type: 'configurador', og: 'og/prichouse-civil.jpg', trail: [HOME, CIVIL, ['Configurador', '/civil/configurador/']],
    title: 'Configurador de casas modulares: armá la tuya | PRIC HOUSE',
    description: 'Elegí superficie, versión y galería, indicá dónde se instalaría y obtené el precio de tu casa modular para pedir una cotización personalizada.',
    js: ['/assets/js/configurador.js'], body,
  });
}
