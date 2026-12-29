// Portada institucional: marcado original de prichouse.com (src/content/home.html),
// adaptado solo en rutas, categorías y formulario de registro.
import { readFileSync } from 'node:fs';
import * as h from '../lib/html.mjs';

export default () => {
  const body = readFileSync(new URL('../content/home.html', import.meta.url), 'utf8')
    .replace('{{WA}}', h.esc(h.wa('Hola PRIC HOUSE, quiero más información sobre sus soluciones.')))
    .replace('{{FORM}}', h.leadForm({ kind: 'general', formId: 'home_contacto' }));

  return h.page({
    path: '/', type: 'home', active: null, overlay: true,
    title: 'PRIC HOUSE | Casas y soluciones modulares en Argentina',
    description: 'Arquitectura modular para vivir, emprender y desarrollar: casas, espacios comerciales y urbanizaciones, con planificación, traslado e instalación en todo el país.',
    ogAlt: 'PRIC HOUSE: vivienda modular con revestimiento símil madera y el texto «Arquitectura modular»',
    preload: ['desktop', 'mobile'].map((v) => `<link rel="preload" as="image" type="image/webp" href="/imagenes/hero/imagen-hero-1-${v}.webp" media="(${v === 'desktop' ? 'min-width: 1201px' : 'max-width: 1200px'})" fetchpriority="high" />`).join('\n'),
    body,
  });
};
