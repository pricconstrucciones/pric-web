import * as h from '../lib/html.mjs';
import { HOUSES, SUMS, SURFACES, TIERS, usd, minPrice, visual } from '../data/products.mjs';
import { RUBROS, PROJECT_TYPES } from '../data/rubros.mjs';
import { FAQ_EMPRESAS } from '../data/faq.mjs';

const HOME = ['Inicio', '/'];
const EMP = ['Emprendimientos y empresas', '/empresas/'];
const HEADER = { active: 'empresas', quoteHref: '#cotizar' };
const PRICE_NOTE = 'Precio por la unidad en USD. Traslado, instalación, bases y conexiones se cotizan aparte.';
const img = (src, alt, w, hh, pos) => ({ src: '/imagenes/' + src, alt, w, h: hh, pos });

const FAMILIES = [
  { id: 'housing', sum: false, models: HOUSES, title: 'Viviendas modulares', uses: 'Alojamiento de personal, turismo, desarrollos inmobiliarios y renta.',
    img: img('opt/caso-turismo-cordoba.webp', 'Unidades de alojamiento modular integradas al paisaje (render conceptual)', 1600, 900, '70% 60%') },
  { id: 'multipurpose', sum: true, models: SUMS, title: 'Espacios comunes y Salones de Usos Múltiples', uses: 'Gastronomía, oficinas, recepción, espacios sociales y comerciales.',
    img: img('aplicaciones/gastronomia-salon.jpg', 'Salón modular con paños vidriados y mesas exteriores de noche (render conceptual)', 1536, 717) },
];
const APPLICATIONS = [
  ['Gastronomía', 'Cafeterías, cantinas y paradores.', '/empresas/gastronomia/', img('aplicaciones/gastronomia-cafeteria-modular.webp', 'Cafetería modular al atardecer (render)', 1400, 1050), 'wide'],
  ['Complejos deportivos', 'Recepción, vestuarios y cantina.', '/empresas/deportes/', img('aplicaciones/deportes-cafeteria-padel.webp', 'Módulo con cafetería junto a canchas de pádel (render)', 1400, 788, '70% 50%'), ''],
  ['Turismo y hotelería', 'Alojamiento que crece por etapas.', '/empresas/turismo/', img('opt/caso-turismo-cordoba.webp', 'Complejo turístico modular en las sierras (render conceptual)', 1600, 900, '70% 60%'), ''],
  ['Bodegas y viñedos', 'Degustación, recepción y hospedaje.', '/empresas/turismo/#bodegas', img('aplicaciones/turismo-sendero.webp', 'Sendero iluminado entre unidades modulares al atardecer (render conceptual)', 1600, 900), ''],
  ['Oficinas', 'Administración junto a la operación.', '/empresas/oficinas/', img('modelos/sm-nave-industrial.jpg', 'Oficina modular junto a una nave industrial (render)', 1122, 1402, '50% 62%'), ''],
  ['Proyectos a medida', 'Combinaciones según tu operación.', '#cotizar', img('modelos/sm-conjunto-industrial.jpg', 'Conjunto de módulos en un predio industrial (render)', 1122, 1402, '50% 62%'), 'wide'],
];

const matrix = (f) => `<table class="matrix"><caption class="sr-only">Precios: ${f.title}</caption><thead><tr><th scope="col">Versión</th>${SURFACES.map((s) => `<th scope="col">${s} m²</th>`).join('')}</tr></thead><tbody>${[['standard', false], ['standard', true], ['deluxe', false], ['deluxe', true]].map(([t, g]) => `<tr><th scope="row">${TIERS[t]}${g ? ' con galería' : ''}</th>${SURFACES.map((s) => { const m = f.models.find((o) => o.surface === s && o.tier === t && o.gallery === g); return `<td>${m.url ? `<a href="${m.url}">${usd(m.price)}</a>` : usd(m.price)}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;

function familyPanel(f) {
  const data = h.variantData(f.models, { sum: f.sum });
  const first = data[0];
  const attrs = `data-model-name="${h.esc((f.sum ? '' : 'Vivienda ') + first.name)}" data-model-size="37" data-model-version="standard" data-has-gallery="no"`;
  return `<div class="line-panel" id="${f.id}" data-picker data-panel>
    <div class="wrap line-grid">
      <div>${h.pickerImage(first, '(max-width:900px) 100vw, 60vw')}</div>
      <div class="line-info">
        <h3>${f.title}</h3>
        ${h.controls(`e-${f.id}`, { surface: true })}
        <p class="price" data-out="price" aria-live="polite">${first.price}</p>
        ${h.btn('#cotizar', 'Cotizar esta configuración', `data-link="quote" data-set-model="${h.esc(first.name)}"`)}
        ${h.waLink(f.sum ? `Hola PRIC HOUSE, quiero información sobre el Salón de Espacios Múltiples de ${f.models[0].name}.` : `Hola PRIC HOUSE, quiero información sobre la vivienda modular ${f.models[0].name}.`, 'Consultar por WhatsApp', `data-link="wa" data-track="model_inquiry" data-model-value="${first.value}" ${attrs}`)}
        <p class="fine">${PRICE_NOTE}</p>
        <details class="all-prices"><summary>Ver las ocho configuraciones</summary>${matrix(f)}</details>
      </div>
    </div>
    ${h.pickerData(data)}
  </div>`;
}

const respaldo = () => `<section class="respaldo-band" id="respaldo">
  <div class="wrap respaldo-band-grid">
    <p class="big"><b>+20</b><span>años de trayectoria de PRIC Construcciones</span></p>
    <div>
      ${h.head2('Una solución modular con respaldo constructor.')}
      <p>PRIC Construcciones, la empresa detrás de PRIC HOUSE, lleva más de dos décadas ejecutando proyectos para clientes corporativos.</p>
      ${h.link('https://www.pricconstrucciones.com.ar/works.html', 'Obras de PRIC Construcciones', 'target="_blank" rel="noopener noreferrer"')}
    </div>
  </div>
</section>`;

const form = (formId, preset, title, waMsg) => h.contactSection({
  id: 'cotizar', title, waMsg,
  text: 'Con los datos principales definimos configuración, logística y alcance.',
  form: h.leadForm({ kind: 'empresa', formId, projectTypes: PROJECT_TYPES, preset }),
});

// --------------------------------------------------------------- /empresas/
export function empresasPage() {
  const body = `
${h.heroPage({
    title: 'Arquitectura modular para tu proyecto.',
    sub: 'Planificamos, trasladamos e instalamos espacios para empresas, inversores y desarrolladores en todo el país.',
    ctas: h.btn('#configuraciones', 'Ver configuraciones'),
    img: { src: '/imagenes/hero/imagen-hero-4-desktop.webp', alt: '', w: 1672, h: 941 },
  })}

<section class="lines" id="configuraciones">
  <div class="wrap">
    <header class="section-intro">${h.head2('¿Qué tipo de espacio necesitás?')}<p>Dos líneas que pueden combinarse dentro de un mismo proyecto.</p></header>
    <div class="lines-grid">${FAMILIES.map((f) => `<article class="line-card">
      <div class="media-frame">${h.image(f.img, { sizes: '(max-width:860px) 100vw, 50vw', pos: f.img.pos })}</div>
      <h3>${f.title}</h3><p>${f.uses}</p>
      <div class="line-card-foot"><span class="from">Desde <b>${usd(minPrice(f.models))}</b></span><button type="button" class="btn-line-dark" data-toggle="${f.id}" aria-controls="${f.id}" aria-expanded="false">Ver configuraciones</button></div>
    </article>`).join('')}</div>
  </div>
  ${FAMILIES.map(familyPanel).join('')}
</section>

<section class="apps" id="aplicaciones">
  <div class="wrap">
    <header class="section-intro">${h.head2('Un sistema, muchas formas de usarlo.')}<p>Renders ilustrativos de aplicaciones posibles.</p></header>
    <div class="apps-grid">${APPLICATIONS.map(([n, d, href, i, size]) => `<a class="app${size ? ' app--' + size : ''}" href="${href}"${n === 'Proyectos a medida' ? ' id="a-medida"' : ''}>
      ${h.image(i, { sizes: '(max-width:760px) 100vw, 50vw', pos: i.pos })}
      <span class="app-text"><b>${n}</b><span>${d}</span></span></a>`).join('')}</div>
  </div>
</section>

${h.timeline([['Relevamiento', 'Ubicación, uso, capacidad y necesidades.'], ['Configuración', 'Unidades, distribución y alcance.'], ['Logística', 'Accesos, transporte y cronograma.'], ['Instalación', 'Montaje y puesta en funcionamiento coordinada.']], 'De la primera conversación a la puesta en marcha.')}
${respaldo()}
${h.marquee()}
${h.faqBlock(FAQ_EMPRESAS)}
${form('empresas_propuesta', {}, 'Contanos tu proyecto.', 'Hola PRIC HOUSE, quiero conversar sobre una solución modular para mi empresa.')}`;

  return h.page({
    ...HEADER, path: '/empresas/', type: 'empresas', og: 'og/prichouse-empresas.jpg', trail: [HOME, EMP], overlay: true,
    title: 'Soluciones modulares para empresas y emprendimientos | PRIC HOUSE',
    description: 'Espacios modulares para gastronomía, complejos deportivos, turismo, bodegas y oficinas, con configuraciones y precios. Traslado e instalación en Argentina.',
    waMessage: 'Hola PRIC HOUSE, quiero conversar sobre una solución modular para mi empresa.',
    ld: [h.itemListLd('Configuraciones modulares PRIC HOUSE para emprendimientos y empresas', [...SUMS.map((m) => h.productLd(m, '/empresas/')), ...HOUSES.map((m) => h.productLd(m, m.url))])],
    body,
  });
}

// --------------------------------------------------- Landings por rubro
// Cada actividad tiene su propio recorrido: no solo cambian los textos, cambia la composición.
const LAYOUTS = {
  zonas: (r) => `<section class="r-zones"><div class="wrap">
    <div class="two-col two-col--center">
      <div>${h.head2(r.needTitle)}${r.need.map((p) => `<p>${p}</p>`).join('')}</div>
      ${r.gallery[0] ? `<figure class="pk-figure">${h.image(r.gallery[0], { sizes: '(max-width:900px) 100vw, 50vw' })}<figcaption>Render ilustrativo.</figcaption></figure>` : ''}
    </div>
    <h2 class="h2 sub-head">${r.zonesTitle}</h2>
    <div class="zones">${r.zones.map(([t, d]) => `<div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  </div></section>`,
  programa: (r) => `<section class="r-program"><div class="wrap two-col">
    <div class="sticky">${h.head2(r.needTitle)}${r.need.map((p) => `<p>${p}</p>`).join('')}</div>
    <div><h2 class="h3">${r.zonesTitle}</h2><dl class="program">${r.zones.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl></div>
  </div></section>`,
  etapas: (r) => `<section class="r-stages"><div class="wrap">
    <div class="narrow">${h.head2(r.needTitle)}${r.need.map((p) => `<p>${p}</p>`).join('')}</div>
    <figure class="pk-figure wide">${h.image(img('aplicaciones/turismo-sendero.webp', 'Sendero iluminado entre unidades de alojamiento al atardecer (render conceptual)', 1600, 900), { sizes: '100vw' })}<figcaption>Render conceptual.</figcaption></figure>
    <h2 class="h2 sub-head">${r.zonesTitle}</h2>
    <ol class="stages">${r.zones.map(([t, d]) => `<li><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol>
    ${r.extra ? `<div class="bodegas" id="${r.extra.id}"><h2 class="h3">${r.extra.title}</h2><p>${r.extra.text}</p></div>` : ''}
  </div></section>`,
  funcional: (r) => `<section class="r-office"><div class="wrap">
    <div class="two-col"><div>${h.head2(r.needTitle)}</div><div>${r.need.map((p) => `<p>${p}</p>`).join('')}</div></div>
    <h2 class="h3 sub-head">${r.zonesTitle}</h2>
    <dl class="office-table">${r.zones.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  </div></section>`,
};

export function rubroPage(r) {
  const path = `/empresas/${r.slug}/`;
  const products = r.families.map((id) => [...SUMS, ...HOUSES].find((m) => m.id === id));
  const card = (m) => {
    const sum = m.url === undefined, v = visual(m), name = `${sum ? 'SUM' : 'Vivienda'} ${m.name}`;
    const msg = `Hola PRIC HOUSE, quiero información sobre ${sum ? 'el Salón de Espacios Múltiples' : 'la vivienda modular'} ${m.name} para ${r.formType.toLowerCase()}.`;
    return `<article class="start">
      <div class="media-frame${m.images[0] ? '' : ' is-ref'}">${h.image(v, { sizes: '(max-width:760px) 100vw, 33vw' })}</div>
      <p class="ref-note">${v.caption}</p>
      <h3>${name}</h3><p class="price">${usd(m.price)}</p>
      <p class="start-actions">${h.link('#cotizar', 'Cotizar', `data-set-model="${h.esc(name)}"`)}${h.waLink(msg, 'WhatsApp', `data-track="model_inquiry" data-model-value="${m.price}" data-model-name="${h.esc(name)}" data-model-size="${m.surface}" data-model-version="${m.tier}" data-has-gallery="${m.gallery ? 'si' : 'no'}"`)}</p>
    </article>`;
  };
  const body = `
${h.heroPage({ cls: `hero-x--${r.slug}`, title: r.h1.replace(/<[^>]+>/g, ''), sub: r.sub, img: r.hero, ctas: h.btn('#cotizar', 'Pedir una propuesta'), note: 'Render ilustrativo.' })}
${LAYOUTS[r.layout](r)}

<section class="starts" id="configuraciones"><div class="wrap">
  <header class="section-intro">${h.head2('Configuraciones para empezar.')}<p>${PRICE_NOTE}</p></header>
  <div class="starts-grid">${products.map(card).join('')}</div>
  <p class="section-links">${h.link('/empresas/#configuraciones', 'Ver todas las configuraciones')}</p>
</div></section>

${h.timeline(r.steps, 'Cómo se implementa.', r.ask)}
${form(`rubro_${r.slug}`, { projectType: r.formType }, 'Pedí una propuesta.', `Hola PRIC HOUSE, quiero una propuesta modular para: ${r.formType.toLowerCase()}.`)}`;

  return h.page({
    ...HEADER, path, type: 'empresas_rubro', og: r.og, trail: [HOME, EMP, [r.name, path]], overlay: true,
    title: r.title, description: r.description,
    waMessage: `Hola PRIC HOUSE, quiero una propuesta modular para: ${r.formType.toLowerCase()}.`,
    bodyAttrs: `data-project-type="${h.esc(r.formType)}"`,
    body,
  });
}
