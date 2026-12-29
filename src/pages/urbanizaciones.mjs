import * as h from '../lib/html.mjs';
import { FAQ_URBANIZACIONES } from '../data/faq.mjs';

const img = (file, alt) => ({ src: `/imagenes/urbanizaciones/${file}.webp`, alt, w: 1536, h: 1024 });
const RENDER = 'Render conceptual ilustrativo — no es una obra ejecutada.';

const SCALES = [
  [50, 'campamento-50-personas', 'Para una base operativa o la primera etapa de un proyecto.'],
  [100, 'campamento-100-personas', 'Para operaciones estables, con alojamiento y servicios organizados en sectores.'],
  [300, 'campamento-300-personas', 'Para proyectos de gran escala, planificados como un solo conjunto y ejecutables por etapas.'],
];
const COMPONENTS = [
  ['Unidades habitacionales', 'Dormitorios agrupados según turnos y jerarquías.'], ['Comedores', 'Salones dimensionados para la dotación.'],
  ['Cocinas', 'Espacios de producción vinculados al comedor.'], ['Sanitarios y vestuarios', 'Por sector o centralizados.'],
  ['Oficinas', 'Administración, supervisión y reuniones.'], ['Áreas comunes', 'Descanso, recreación y SUM.'],
  ['Infraestructura complementaria', 'Control de acceso, depósitos y estacionamiento.'], ['Redes de servicios', 'Agua, energía, desagües y datos, con alcance definido por proyecto.'],
  ['Ampliación por etapas', 'La implantación prevé dónde crece el conjunto.'],
];
const AUDIENCE = ['Empresas del sector energético', 'Operaciones mineras', 'Campamentos de personal', 'Bases operativas', 'Desarrollos turísticos de gran escala', 'Proyectos de alojamiento corporativo'];

export default () => {
  const body = `
${h.heroPage({
    meta: 'PRIC HOUSE · Urbanizaciones',
    title: 'Campamentos y urbanizaciones <span class="accent">modulares</span>',
    sub: 'Alojamiento y servicios para personal en Vaca Muerta, operaciones mineras y proyectos alejados de los centros urbanos.',
    ctas: `${h.btn('#cotizar', 'Solicitar propuesta técnica')}<a class="btn-ghost" href="#escalas">Ver escalas</a>`,
    img: img('campamento-100-personas', ''),
    note: RENDER,
  })}
${h.subnav([['Escalas', '#escalas'], ['Configuración', '#componentes'], ['Logística', '#proceso'], ['Preguntas', '#faq']])}

<section class="need"><div class="wrap need-grid">
  <div>${h.eyebrow('Para quién')}${h.head2('Cuando la operación está lejos, el alojamiento es parte del proyecto.')}
    <p>Planificamos el conjunto completo —unidades, servicios, circulaciones y redes— y coordinamos transporte, montaje e instalación con el cronograma de la operación.</p></div>
  <ul class="spec-list">${AUDIENCE.map((a) => `<li>${a}</li>`).join('')}</ul>
</div></section>

<section class="scales on-dark" id="escalas"><div class="wrap">
  <div class="section-head">${h.eyebrow('Escalas de referencia')}${h.head2('50, 100 o 300 personas.')}<p class="lead">Las escalas son orientativas. La cantidad de unidades y servicios se define en la propuesta técnica.</p></div>
  ${SCALES.map(([n, file, text]) => `<figure class="scale">
    <div class="media-frame">${h.image(img(file, `Urbanización modular para ${n} personas, vista aérea (render conceptual)`), { sizes: '(max-width:900px) 100vw, 66vw' })}</div>
    <figcaption><h3>${n} personas</h3><p>${text}</p><small>${RENDER}</small>${h.btn2('#cotizar', `Consultar por ${n} personas`, `data-capacity="${n === 50 ? 'Hasta 50 personas' : n === 100 ? '51 a 100 personas' : '101 a 300 personas'}"`)}</figcaption>
  </figure>`).join('')}
</div></section>

<section class="porque" id="componentes"><div class="wrap">
  <div class="section-head">${h.eyebrow('Configuración')}${h.head2('Los componentes que se pueden combinar.')}</div>
  <div class="diff-grid diff-grid--3">${COMPONENTS.map(([t, d], i) => `<div class="diff-item"><div class="n">0${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}</div>
  <div class="gallery-wrap">${h.gallery([
    { type: 'image', ...img('calle-habitacional', 'Calle interna entre unidades habitacionales al atardecer (render conceptual)'), caption: 'Sector habitacional · render conceptual' },
    { type: 'image', ...img('comedor-campamento', 'Comedor vidriado de un campamento con área exterior de noche (render conceptual)'), caption: 'Comedor y área común · render conceptual' },
    { type: 'image', src: '/imagenes/opt/caso-mineria-san-juan.webp', alt: 'Base modular en un entorno minero de montaña (render conceptual)', w: 1600, h: 900, caption: 'Base en altura · render conceptual' },
  ], 'Renders conceptuales')}</div>
</div></section>

${h.timeline([['Relevamiento del predio', 'Ubicación, accesos, suelo, servicios disponibles y requisitos de la operadora.'], ['Propuesta técnica', 'Implantación, componentes, etapas y cronograma.'], ['Logística y transporte', 'Coordinamos el orden de salida y el ingreso de equipos según los accesos.'], ['Montaje e instalación', 'Montaje por sectores y coordinación de la puesta en funcionamiento.']], 'Coordinación logística, transporte, montaje e instalación.')}
${h.respaldoStrip()}
${h.faqBlock(FAQ_URBANIZACIONES, 'Antes de pedir la propuesta.')}
${h.contactSection({ id: 'cotizar', title: 'Solicitá una propuesta técnica.', text: 'Cuanto más precisos sean ubicación, capacidad y fecha, más ajustada será la primera propuesta.', form: h.leadForm({ kind: 'urbanizacion', formId: 'urbanizaciones_propuesta' }) })}`;

  return h.page({
    path: '/urbanizaciones/', type: 'urbanizaciones', active: 'urbanizaciones', quoteHref: '#cotizar', css: ['civil', 'empresas'],
    og: 'og/prichouse-urbanizaciones.jpg', ogAlt: 'PRIC HOUSE Urbanizaciones: recorrido entre unidades modulares (imagen ilustrativa)',
    trail: [['Inicio', '/'], ['Urbanizaciones', '/urbanizaciones/']],
    title: 'Campamentos modulares para Vaca Muerta y minería | PRIC HOUSE',
    description: 'Urbanizaciones y campamentos modulares para 50, 100 o 300 personas: módulos habitacionales, comedores, oficinas y servicios para energía y minería.',
    waMessage: 'Hola PRIC HOUSE, quiero una propuesta para un campamento o urbanización modular.',
    ld: [h.faqLd(FAQ_URBANIZACIONES, '/urbanizaciones/')],
    body,
  });
};
