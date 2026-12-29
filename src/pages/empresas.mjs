import * as h from '../lib/html.mjs';
import { HOUSES, SUMS, SURFACES, TIERS, usd, perM2, minPrice } from '../data/products.mjs';
import { RUBROS, ACCESOS, PROJECT_TYPES } from '../data/rubros.mjs';
import { FAQ_EMPRESAS } from '../data/faq.mjs';

const HOME = ['Inicio', '/'];
const EMP = ['Emprendimientos y empresas', '/empresas/'];
const HEADER = { active: 'empresas', quoteHref: '#cotizar' };
const PRICE_NOTE = 'Precios en USD por la unidad. Traslado, instalación, bases y conexiones se cotizan aparte.';

const FAMILIES = [
  { id: 'multipurpose', models: SUMS, title: 'Espacios comunes y SUM', singular: 'el Salón de Espacios Múltiples',
    desc: 'Salones de espacios múltiples para recepción, oficinas, áreas sociales o comerciales, con una distribución que se define según cada proyecto.',
    uses: ['Recepción', 'Oficinas', 'Salas de reunión', 'SUM', 'Áreas sociales', 'Espacios comerciales'] },
  { id: 'housing', models: HOUSES, title: 'Viviendas modulares', singular: 'la Vivienda Modular',
    desc: 'Unidades habitacionales en 37 y 74 m² para alojar equipos, huéspedes o residentes, que se agrupan y amplían según la escala del proyecto.',
    uses: ['Alojamiento de personal', 'Renta temporaria', 'Desarrollos inmobiliarios'] },
];

function productCard(m) {
  const housing = m.url !== undefined;
  const singular = housing ? 'la Vivienda Modular' : 'el Salón de Espacios Múltiples';
  const attrs = `data-model-name="${h.esc((housing ? 'Vivienda ' : 'SUM ') + m.name)}" data-model-size="${m.surface}" data-model-version="${m.tier}" data-has-gallery="${m.gallery ? 'si' : 'no'}"`;
  const msg = `Hola PRIC HOUSE, quiero información sobre ${singular} de ${m.name}, ${housing ? 'publicada' : 'publicado'} a ${usd(m.price)}.`;
  return `<article class="model-card">
  ${h.modelMedia(m, { sizes: '(max-width:640px) 84vw, (max-width:1240px) 50vw, 25vw' })}
  <div class="model-body">
    <div class="model-tags"><span class="model-tag${m.tier === 'deluxe' ? ' model-tag--deluxe' : ''}">${TIERS[m.tier]}</span>${m.gallery ? '<span class="model-tag">+ Galería y cubierta</span>' : ''}</div>
    <h4 class="model-title">${housing ? 'Vivienda' : 'SUM'} ${m.surface} m²</h4>
    <span class="m2">${m.tagline}</span>
    <p>${m.description}</p>
    <div class="model-price"><span class="total">${usd(m.price)}</span><span class="per">${usd(perM2(m))} / m²</span></div>
    <div class="model-actions">
      ${housing ? `<a href="${m.url}" class="btn-secondary">Ver ficha ${h.ARROW}</a>` : ''}
      <a href="${h.esc(h.wa(msg))}" class="btn-secondary wa-text" target="_blank" rel="noopener" data-track="model_inquiry" data-model-value="${m.price}" ${attrs}>Consultar configuración</a>
    </div>
  </div>
</article>`;
}

const respaldo = () => `<section class="respaldo" id="respaldo">
  <div class="wrap"><div class="respaldo-grid">
    <div><div class="respaldo-num">+20<span class="u">años de<br/>trayectoria</span></div></div>
    <div class="respaldo-text">
      ${h.eyebrow('El respaldo')}
      <h2 class="display-title h-section">Respaldada por PRIC Construcciones.</h2>
      <p>PRIC HOUSE cuenta con el respaldo de PRIC&nbsp;Construcciones y su experiencia ejecutando proyectos para clientes corporativos de alto estándar. Las obras de su portfolio son de PRIC Construcciones.</p>
      ${h.btn2('https://www.pricconstrucciones.com.ar/works.html', 'Ver obras de PRIC Construcciones', 'target="_blank" rel="noopener noreferrer"')}
    </div>
    <div class="respaldo-media"><div class="media-frame media-frame--4-5">${h.image({ src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Módulo descendiendo con grúa sobre sus bases, con operarios guiando la instalación', w: 1164, h: 1600 }, { sizes: '(max-width:980px) 100vw, 30vw' })}</div></div>
  </div></div>
</section>`;

const form = (formId, preset, title) => h.contactSection({
  id: 'cotizar', title,
  text: 'Completá los datos principales para definir configuración, logística y alcance.',
  form: h.leadForm({ kind: 'empresa', formId, projectTypes: PROJECT_TYPES, preset }),
});

// --------------------------------------------------------------- /empresas/
export function empresasPage() {
  const family = (f, i) => `<div class="family-panel" id="${f.id}">
    <div class="family-intro">
      <div><span class="space-n">0${i + 1}</span><h3>${f.title}</h3><p>${f.desc}</p><p class="space-from">Desde <b>${usd(minPrice(f.models))}</b></p></div>
      <div class="family-uses"><span class="app-label">Usos posibles</span><ul>${f.uses.map((u) => `<li>${u}</li>`).join('')}</ul></div>
    </div>
    <div class="models-toolbar"><div class="models-switch" role="tablist" aria-label="Superficie — ${f.title}" data-tabs>${SURFACES.map((s, j) => `<button type="button" role="tab" id="tab-${f.id}-${s}" aria-controls="grid-${f.id}-${s}" aria-selected="${j === 0}">${s} m²</button>`).join('')}</div><span class="models-note">Valores en USD</span></div>
    ${SURFACES.map((s) => `<div class="models-grid" id="grid-${f.id}-${s}" role="tabpanel" aria-labelledby="tab-${f.id}-${s}">${f.models.filter((m) => m.surface === s).map(productCard).join('')}</div>`).join('')}
  </div>`;

  const body = `
${h.heroPage({
    meta: 'PRIC HOUSE · Emprendimientos y empresas',
    title: 'Soluciones modulares para proyectos <span class="accent">que necesitan avanzar.</span>',
    sub: 'Planificamos, trasladamos e instalamos infraestructura modular para empresas, inversores y desarrolladores en todo el país.',
    ctas: `${h.btn('#cotizar', 'Solicitar propuesta')}<a class="btn-ghost" href="#configuraciones">Ver configuraciones</a>`,
    img: { src: '/imagenes/opt/caso-turismo-cordoba.webp', alt: '', w: 1600, h: 900 },
  })}
<section class="rubros" aria-labelledby="rubros-title">
  <div class="wrap">
    <h2 id="rubros-title">Elegí tu rubro</h2>
    <ul>${ACCESOS.map(([n, u]) => `<li><a href="${u}">${n} ${h.ARROW}</a></li>`).join('')}</ul>
  </div>
</section>

<section class="modelos configuraciones on-dark" id="configuraciones">
  <div class="wrap">
    <div class="section-head">${h.eyebrow('Configuraciones')}${h.head2('¿Qué tipo de espacio necesitás?')}
      <p class="lead">Espacios comunes o alojamiento: las dos líneas pueden combinarse dentro de un mismo proyecto. ${PRICE_NOTE}</p>
      <p class="row-actions"><a class="btn-secondary" href="#multipurpose">Espacios comunes y SUM ${h.ARROW}</a><a class="btn-secondary" href="#housing">Viviendas modulares ${h.ARROW}</a></p>
    </div>
    ${FAMILIES.map(family).join('')}
  </div>
</section>

<section class="rubro-cards" id="aplicaciones">
  <div class="wrap">
    <div class="section-head">${h.eyebrow('Aplicaciones')}${h.head2('Un mismo sistema modular, resuelto para cada rubro.')}<p class="lead">Las imágenes son renders ilustrativos, no obras ejecutadas.</p></div>
    <div class="rubro-grid">${RUBROS.map((r) => `<a class="rubro-card" href="/empresas/${r.slug}/"><div class="media-frame">${h.image(r.hero, { sizes: '(max-width:760px) 100vw, 25vw', pos: r.hero.pos })}</div><div><h3>${r.name}</h3><p>${r.needTitle}.</p><span class="access-cta">Ver solución ${h.ARROW}</span></div></a>`).join('')}</div>
  </div>
</section>

<section class="amedida on-dark" id="a-medida">
  <div class="wrap"><div class="amedida-grid">
    <div>${h.eyebrow('A medida')}${h.head2('Si el proyecto es distinto, la solución también puede serlo.')}
      <p class="lead">Podemos combinar unidades habitacionales, sanitarios, oficinas, áreas comunes, espacios gastronómicos y otras configuraciones según la operación, incluidos espacios industriales.</p>
      <div class="amedida-cta">${h.btn('#cotizar', 'Diseñar una solución')}</div></div>
    <ul class="amedida-parts" aria-label="Componentes combinables">${['Unidades habitacionales', 'Sanitarios y vestuarios', 'Oficinas', 'Áreas comunes y SUM', 'Espacios gastronómicos', 'Otras configuraciones'].map((t, i) => `<li><span class="n">${'ABCDEF'[i]}</span>${t}</li>`).join('')}</ul>
  </div></div>
</section>

${h.timeline([['Relevamiento', 'Entendemos ubicación, uso, capacidad y necesidades del proyecto.'], ['Configuración', 'Definimos unidades, distribución y alcance de la solución.'], ['Planificación y traslado', 'Coordinamos logística, accesos y cronograma.'], ['Instalación', 'Ejecutamos el montaje y coordinamos la puesta en funcionamiento.']], 'De la primera conversación a la puesta en funcionamiento.')}
${respaldo()}
${h.marquee()}
${h.faqBlock(FAQ_EMPRESAS)}
${form('empresas_propuesta', {}, 'Solicitá una propuesta para tu proyecto.')}`;

  return h.page({
    ...HEADER, path: '/empresas/', type: 'empresas', css: ['civil', 'empresas'], og: 'og/prichouse-empresas.jpg', trail: [HOME, EMP],
    title: 'Soluciones modulares para empresas y emprendimientos | PRIC HOUSE',
    description: 'Espacios modulares para gastronomía, complejos deportivos, turismo, bodegas y oficinas, con configuraciones y precios. Traslado e instalación en Argentina.',
    waMessage: 'Hola PRIC HOUSE, quiero conversar sobre una solución modular para mi empresa.',
    ld: [h.itemListLd('Configuraciones modulares PRIC HOUSE para emprendimientos y empresas', [...SUMS.map((m) => h.productLd(m, '/empresas/')), ...HOUSES.map((m) => h.productLd(m, m.url))])],
    body,
  });
}

// --------------------------------------------------- Landings por rubro
export function rubroPage(r) {
  const path = `/empresas/${r.slug}/`;
  const products = r.families.map((id) => [...SUMS, ...HOUSES].find((m) => m.id === id));
  const body = `
${h.heroPage({ meta: `Emprendimientos y empresas · ${r.name}`, title: r.h1, sub: r.sub, img: { ...r.hero, alt: r.hero.alt },
    ctas: `${h.btn('#cotizar', 'Pedir una propuesta')}<a class="btn-ghost" href="#configuraciones">Configuraciones y precios</a>`, note: 'Render ilustrativo.' })}

<section class="need"><div class="wrap need-grid">
  <div>${h.eyebrow('La necesidad')}${h.head2(r.needTitle)}${r.need.map((p) => `<p>${p}</p>`).join('')}</div>
  <div><span class="app-label">Espacios que resuelve</span><ul class="spec-list">${r.uses.map((u) => `<li>${u}</li>`).join('')}</ul></div>
</div></section>

<section class="modelos configuraciones on-dark" id="configuraciones"><div class="wrap">
  <div class="section-head">${h.eyebrow('Configuraciones aplicables')}${h.head2('Puntos de partida para tu proyecto.')}<p class="lead">${PRICE_NOTE}</p></div>
  <div class="models-grid models-grid--3">${products.map(productCard).join('')}</div>
  <p class="row-actions">${h.btn2('/empresas/#configuraciones', 'Ver todas las configuraciones')}</p>
</div></section>

<section class="porque"><div class="wrap">
  <div class="section-head">${h.eyebrow('Ventajas')}${h.head2('Qué cambia al resolverlo con módulos.')}</div>
  <div class="diff-grid diff-grid--3">${r.advantages.map(([t, d], i) => `<div class="diff-item"><div class="n">0${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  ${r.extra ? `<div class="callout" id="${r.extra.id}"><h3>${r.extra.title}</h3><p>${r.extra.text}</p></div>` : ''}
  ${r.gallery.length ? `<div class="gallery-wrap">${h.gallery(r.gallery.map((i) => ({ type: 'image', ...i, caption: 'Render ilustrativo' })), 'Imágenes de referencia')}</div>` : ''}
</div></section>

${h.timeline(r.steps, 'Cómo se implementa.')}
<section class="note-band"><div class="wrap"><p><strong>Para tener en cuenta:</strong> ${r.ask}</p></div></section>
${respaldo()}
${form(`rubro_${r.slug}`, { projectType: r.formType }, 'Solicitá una propuesta personalizada.')}`;

  return h.page({
    ...HEADER, path, type: 'empresas_rubro', css: ['civil', 'empresas'], og: r.og, trail: [HOME, EMP, [r.name, path]],
    title: r.title, description: r.description,
    waMessage: `Hola PRIC HOUSE, quiero una propuesta modular para: ${r.formType.toLowerCase()}.`,
    bodyAttrs: `data-project-type="${h.esc(r.formType)}"`,
    body,
  });
}
