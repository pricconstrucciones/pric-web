import * as h from '../lib/html.mjs';
import { SITE } from '../data/site.mjs';

const VERTICALS = [
  { n: 'Viviendas', d: 'Casas de 37 y 74 m² para habitar todo el año o los fines de semana.', href: '/civil/', cta: 'Ver viviendas',
    img: { src: '/imagenes/opt/vertical-civil.webp', alt: 'Vivienda modular con revestimiento símil madera en un jardín (render)', w: 1200, h: 675, pos: '58% 50%' } },
  { n: 'Emprendimientos y empresas', d: 'Espacios para gastronomía, deporte, turismo y oficinas.', href: '/empresas/', cta: 'Ver soluciones',
    img: { src: '/imagenes/aplicaciones/gastronomia-cafeteria-modular.webp', alt: 'Cafetería modular con mesas exteriores al atardecer (render)', w: 1400, h: 1050 } },
  { n: 'Urbanizaciones', d: 'Alojamiento y servicios para equipos de trabajo a gran escala.', href: '/urbanizaciones/', cta: 'Ver urbanizaciones',
    img: { src: '/imagenes/urbanizaciones/calle-habitacional.webp', alt: 'Calle interna de una urbanización modular al atardecer (render conceptual)', w: 1536, h: 1024 } },
];
const SERVICES = [
  ['Arquitectura', 'Configuración y terminaciones según el uso.'],
  ['Planificación', 'Accesos, base y cronograma antes de empezar.'],
  ['Traslado', 'Transporte coordinado hasta el lugar.'],
  ['Instalación', 'Montaje de la unidad en su destino.'],
];

export default () => {
  const body = `
<section class="hero-x hero-x--home" id="top">
  <div class="hero-x-media"><picture><source media="(max-width:1200px)" srcset="/imagenes/hero/imagen-hero-3-mobile.webp" /><img src="/imagenes/hero/imagen-hero-3-desktop.webp" alt="" width="1672" height="941" fetchpriority="high" /></picture></div>
  <div class="wrap hero-x-content">
    <h1>Arquitectura modular para cada proyecto.</h1>
    <p class="sub">Soluciones integrales para vivir, emprender y desarrollar, con planificación, traslado e instalación en todo el país.</p>
    <div class="hero-x-cta">${h.btn('#soluciones', 'Explorar soluciones')}</div>
  </div>
</section>

<section class="verticals" id="soluciones" aria-label="Soluciones">
  <div class="wrap verticals-grid">
    ${VERTICALS.map((v) => `<a class="vertical" href="${v.href}">
      <div class="media-frame">${h.image(v.img, { sizes: '(max-width:860px) 100vw, 33vw', pos: v.img.pos })}</div>
      <h2>${v.n}</h2><p>${v.d}</p><span class="lnk">${v.cta} ${h.ARROW}</span>
    </a>`).join('')}
  </div>
</section>
${h.respaldoStrip()}

<section class="nosotros" id="nosotros">
  <div class="wrap nosotros-grid">
    <div class="nosotros-media">${h.image({ src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Módulo descendiendo con grúa sobre sus bases, con operarios guiando la instalación', w: 1164, h: 1600 }, { sizes: '(max-width:900px) 100vw, 46vw' })}</div>
    <div class="nosotros-text">
      <h2 class="h2">Una solución integral detrás de cada proyecto.</h2>
      <p class="intro">PRIC HOUSE combina arquitectura modular, planificación, logística e instalación, con el respaldo de una empresa constructora con más de 20&nbsp;años de trayectoria.</p>
      <dl class="services">${SERVICES.map(([t, d]) => `<div><dt>${t}</dt><dd>${d}</dd></div>`).join('')}</dl>
      <p class="attribution">PRIC Construcciones es la constructora detrás de PRIC HOUSE. Su portfolio reúne la trayectoria de la empresa.</p>
      ${h.link(SITE.works, 'Conocer sus obras', 'target="_blank" rel="noopener noreferrer"')}
    </div>
  </div>
</section>
${h.marquee()}
${h.contactSection({
    title: 'Contanos qué necesitás.',
    text: 'Dejanos tus datos y te respondemos para armar la propuesta.',
    form: h.leadForm({ kind: 'general', formId: 'home_contacto' }),
  })}`;

  return h.page({
    path: '/', type: 'home', active: null, overlay: true,
    title: 'PRIC HOUSE | Casas y soluciones modulares en Argentina',
    description: 'Arquitectura modular para vivir, emprender y desarrollar: casas, espacios comerciales y urbanizaciones, con planificación, traslado e instalación en todo el país.',
    ogAlt: 'PRIC HOUSE: vivienda modular con revestimiento símil madera y el texto «Arquitectura modular»',
    preload: ['desktop', 'mobile'].map((v) => `<link rel="preload" as="image" type="image/webp" href="/imagenes/hero/imagen-hero-3-${v}.webp" media="(${v === 'desktop' ? 'min-width: 1201px' : 'max-width: 1200px'})" fetchpriority="high" />`).join('\n'),
    body,
  });
};
