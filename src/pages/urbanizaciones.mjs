import * as h from '../lib/html.mjs';
import { FAQ_URBANIZACIONES } from '../data/faq.mjs';

const img = (file, alt) => ({ src: `/imagenes/urbanizaciones/${file}.webp`, alt, w: 1536, h: 1024 });
const SCALES = [
  [50, 'campamento-50-personas', 'Base operativa o primera etapa de un proyecto.', 'Hasta 50 personas'],
  [100, 'campamento-100-personas', 'Operación estable, con alojamiento y servicios por sectores.', '51 a 100 personas'],
  [300, 'campamento-300-personas', 'Gran escala, planificada como un conjunto y ejecutable por etapas.', '101 a 300 personas'],
];
const CAPABILITIES = [
  ['Planificación integral', 'Implantación, circulaciones, sectores y cronograma resueltos como un solo proyecto.'],
  ['Transporte y logística', 'Orden de salida, accesos e ingreso de equipos según el predio.'],
  ['Bases', 'Se definen según el suelo y las unidades; su alcance queda detallado en la propuesta técnica.'],
  ['Montaje', 'Secuencia por sectores para habilitar el conjunto de forma ordenada.'],
  ['Redes de servicios', 'Agua, energía, desagües y datos, con alcance y responsables definidos por proyecto.'],
  ['Ejecución por etapas', 'La implantación prevé desde el inicio dónde crece el campamento.'],
];
const COMPONENTS = ['Unidades habitacionales', 'Comedores', 'Cocinas', 'Sanitarios y vestuarios', 'Oficinas', 'Áreas comunes', 'Control de acceso', 'Depósitos y estacionamiento'];

export default () => {
  const body = `
${h.heroPage({
    cls: 'hero--urban',
    meta: 'Urbanizaciones y campamentos',
    title: 'Infraestructura modular donde está <span class="accent">la operación</span>.',
    attrs: ['Planificación integral', 'Logística', 'Montaje', 'Ejecución por etapas'],
    sub: 'Campamentos y urbanizaciones para energía, minería y proyectos alejados de los centros urbanos.',
    ctas: h.btn('#cotizar', 'Solicitar propuesta técnica'),
    img: img('implantacion-nocturna', ''),
    note: 'Render conceptual.',
  })}

<section class="capabilities" id="componentes">
  <div class="wrap two-col">
    <div class="sticky">${h.head2('Cuando la operación está lejos, el alojamiento es <span class="accent">parte del proyecto</span>.', 'Energía y minería')}
      <p>Para empresas energéticas, operaciones mineras, bases operativas y alojamiento corporativo.</p></div>
    <dl class="program">${CAPABILITIES.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
  </div>
</section>

<section class="scales on-dark" id="escalas">
  <div class="wrap">
    <header class="section-intro">${h.head2('Tres escalas <span class="accent">de referencia</span>.', 'Implantaciones')}<p>Implantaciones conceptuales: la cantidad de unidades y servicios se define en la propuesta técnica.</p></header>
    ${SCALES.map(([n, file, text, cap]) => `<figure class="scale">
      <div class="media-frame">${h.image(img(file, `Implantación modular para ${n} personas, vista aérea (render conceptual)`), { sizes: '(max-width:1280px) 100vw, 1184px' })}</div>
      <figcaption><h3>${n} personas</h3><p>${text}</p>${h.link('#cotizar', `Consultar por ${n} personas`, `data-capacity="${cap}"`)}</figcaption>
    </figure>`).join('')}
  </div>
</section>

<section class="components">
  <div class="wrap">
    <header class="section-intro">${h.head2('Mucho más que <span class="accent">dormitorios</span>.', 'Infraestructura complementaria')}<p>Alojamiento, servicios e infraestructura complementaria dentro de una misma implantación.</p></header>
    <ul class="component-list">${COMPONENTS.map((c) => `<li>${c}</li>`).join('')}</ul>
    <div class="duo">
      <figure class="pk-figure">${h.image(img('comedor-campamento', 'Comedor vidriado de un campamento con área exterior de noche (render conceptual)'), { sizes: '(max-width:760px) 100vw, 50vw' })}<figcaption>Comedor y área común.</figcaption></figure>
      <figure class="pk-figure">${h.image(img('calle-habitacional', 'Calle interna entre unidades habitacionales al atardecer (render conceptual)'), { sizes: '(max-width:760px) 100vw, 50vw' })}<figcaption>Sector habitacional.</figcaption></figure>
    </div>
  </div>
</section>

<section class="photos on-dark">
  <div class="wrap">
    <header class="section-intro">${h.head2('Transporte <span class="accent">y montaje</span>.', 'Fotografías reales')}<p>Fotografías de traslado e instalación de unidades.</p></header>
    ${h.gallery([
      { type: 'image', src: '/imagenes/opt/instalacion-grua-traslado.webp', alt: 'Fotografía de un camión con hidrogrúa descargando una unidad plegada', w: 1200, h: 1600, caption: 'Traslado' },
      { type: 'image', src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Fotografía de operarios guiando una unidad suspendida por la grúa', w: 1164, h: 1600, caption: 'Montaje' },
    ], 'Fotografías de transporte y montaje')}
  </div>
</section>

${h.timeline([['Relevamiento del predio', 'Ubicación, accesos, suelo, servicios y requisitos de la operadora.'], ['Propuesta técnica', 'Implantación, componentes, etapas y cronograma.'], ['Logística', 'Orden de salida e ingreso de equipos según los accesos.'], ['Montaje', 'Instalación por sectores y puesta en funcionamiento coordinada.']], 'Del predio al campamento <span class="accent-ink">en funcionamiento</span>.')}
${h.respaldo()}
${h.faqBlock(FAQ_URBANIZACIONES, 'Antes de pedir <span class="accent">la propuesta</span>')}
${h.contactSection({ id: 'cotizar', title: 'Solicitá una propuesta técnica.', text: 'Cuanto más precisos sean la ubicación, la capacidad y la fecha, más ajustada será la primera propuesta.', waMsg: 'Hola PRIC HOUSE, quiero una propuesta para un campamento o urbanización modular.', form: h.leadForm({ kind: 'urbanizacion', formId: 'urbanizaciones_propuesta' }) })}`;

  return h.page({
    path: '/urbanizaciones/', type: 'urbanizaciones', active: 'urbanizaciones', quoteHref: '#cotizar', overlay: true,
    og: 'og/prichouse-urbanizaciones.jpg', ogAlt: 'PRIC HOUSE Urbanizaciones: recorrido entre unidades modulares (imagen ilustrativa)',
    trail: [['Inicio', '/'], ['Urbanizaciones', '/urbanizaciones/']],
    title: 'Campamentos modulares para Vaca Muerta y minería | PRIC HOUSE',
    description: 'Urbanizaciones y campamentos modulares para 50, 100 o 300 personas: módulos habitacionales, comedores, oficinas y servicios para energía y minería en Vaca Muerta y todo el país.',
    waMessage: 'Hola PRIC HOUSE, quiero una propuesta para un campamento o urbanización modular.',
    ld: [h.faqLd(FAQ_URBANIZACIONES, '/urbanizaciones/')],
    body,
  });
};
