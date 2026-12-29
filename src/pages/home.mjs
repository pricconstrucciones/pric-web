import * as h from '../lib/html.mjs';
import { SITE } from '../data/site.mjs';
import { HOUSES, usd, minPrice } from '../data/products.mjs';

const access = [
  { n: 'Viviendas', d: `37 y 74 m² desde ${usd(minPrice(HOUSES))}. Para vivir, escaparte o alquilar.`, href: '/civil/', cta: 'Ver modelos',
    img: { src: '/imagenes/opt/vertical-civil.webp', alt: 'Vivienda modular con revestimiento símil madera en un jardín (render)', w: 1200, h: 675 } },
  { n: 'Emprendimientos y empresas', d: 'Gastronomía, deportes, turismo y oficinas, con configuraciones y precios.', href: '/empresas/', cta: 'Ver configuraciones',
    img: { src: '/imagenes/aplicaciones/gastronomia-cafeteria-modular.webp', alt: 'Cafetería modular con mesas exteriores al atardecer (render)', w: 1400, h: 1050 } },
  { n: 'Urbanizaciones', d: 'Campamentos, bases operativas y alojamiento de personal a gran escala.', href: '/urbanizaciones/', cta: 'Ver escalas',
    img: { src: '/imagenes/urbanizaciones/campamento-100-personas.webp', alt: 'Urbanización modular para 100 personas en un entorno energético (render conceptual)', w: 1536, h: 1024 } },
];

export default () => {
  const body = `
<section class="home-hero on-dark" id="top">
  <div class="hero-visual" data-hero-rotate="1,2,3,4,5,6"><div class="hero-bg"></div><div class="hero-bg hero-bg--photo is-visible is-first"></div><div class="hero-bg hero-bg--photo"></div><div class="hero-vignette"></div></div>
  <div class="wrap home-hero-content">
    <h1>Soluciones <span class="accent">modulares</span> para cada proyecto.</h1>
    <p class="sub">Planificación, traslado e instalación en todo el país.</p>
    <div class="access-grid">
      ${access.map((a) => `<a class="access" href="${a.href}">
        <div class="media-frame">${h.image(a.img, { sizes: '(max-width:760px) 130px, 33vw', eager: true })}</div>
        <div class="access-body"><h2>${a.n}</h2><p>${a.d}</p><span class="access-cta">${a.cta} ${h.ARROW}</span></div>
      </a>`).join('')}
    </div>
  </div>
</section>
${h.respaldoStrip()}

<section class="quien" id="nosotros">
  <div class="wrap"><div class="quien-grid">
    <div class="quien-text">
      ${h.eyebrow('Nosotros')}
      <h2 class="display-title">Una solución integral detrás de cada proyecto.</h2>
      <p>Seleccionamos, trasladamos e instalamos unidades modulares pensadas para vivir, trabajar o generar renta. Vos elegís dónde; nosotros coordinamos la planificación y la logística para que tengas claridad en cada etapa.</p>
      <p class="small">PRIC HOUSE cuenta con el respaldo de PRIC&nbsp;Construcciones, que desde hace más de 20 años ejecuta proyectos para clientes corporativos de alto estándar en todo el país.</p>
      <div class="quien-attrs">
        ${['Arquitectura', 'Planificación', 'Traslado', 'Instalación'].map((t, i) => `<div class="quien-attr"><div class="n">0${i + 1}</div><div class="t">${t}</div></div>`).join('')}
      </div>
      <p>${h.btn2(SITE.works, 'Conocé PRIC Construcciones', 'target="_blank" rel="noopener noreferrer"')}</p>
    </div>
    <div class="quien-img"><div class="media-frame media-frame--4-5">${h.image({ src: '/imagenes/opt/instalacion-grua-lateral.webp', alt: 'Módulo descendiendo con grúa sobre sus bases, con operarios guiando la instalación', w: 1164, h: 1600 })}</div></div>
  </div></div>
</section>
${h.marquee()}
${h.contactSection({
    title: 'Contanos qué necesitás.',
    text: 'Dejanos tus datos y el tipo de proyecto. Te respondemos para armar la propuesta.',
    form: h.leadForm({ kind: 'general', formId: 'home_contacto' }),
  })}`;

  return h.page({
    path: '/', type: 'home', active: null,
    title: 'PRIC HOUSE | Casas y soluciones modulares en Argentina',
    description: 'Casas modulares transportables, espacios para emprendimientos y empresas y campamentos modulares. Planificación, traslado e instalación en todo el país.',
    ogAlt: 'PRIC HOUSE: vivienda modular con revestimiento símil madera y el texto «Arquitectura modular»',
    preload: ['desktop', 'mobile'].map((v) => `<link rel="preload" as="image" type="image/webp" href="/imagenes/hero/imagen-hero-1-${v}.webp" media="(${v === 'desktop' ? 'min-width: 1201px' : 'max-width: 1200px'})" fetchpriority="high" />`).join('\n'),
    body,
  });
};
