import { readFileSync } from 'node:fs';
import * as h from '../lib/html.mjs';

export const privacyPage = () => h.page({
  path: '/privacidad/', type: 'privacidad', css: ['legal'], quoteHref: '/#contacto', bodyClass: 'no-fab',
  title: 'Política de privacidad | PRIC HOUSE',
  description: 'Cómo PRIC HOUSE trata los datos personales de quienes visitan prichouse.com, completan sus formularios o escriben por WhatsApp, y cómo usa las cookies.',
  body: `<div class="legal">${readFileSync(new URL('../content/privacidad.html', import.meta.url), 'utf8')}</div>`,
});

export const notFoundPage = () => h.page({
  path: '/404', type: '404', noindex: true, quoteHref: '/#contacto', bodyClass: 'no-fab',
  title: 'Página no encontrada | PRIC HOUSE',
  description: 'La página que buscás no existe o cambió de dirección.',
  body: `<section class="notfound on-dark"><div class="wrap">
    <h1>No encontramos esta página.</h1>
    <p>Puede que la dirección haya cambiado o que el enlace esté incompleto. Estas son las secciones principales:</p>
    <div class="row-actions">${h.btn('/', 'Ir al inicio')}${h.link('/civil/', 'Viviendas')}${h.link('/empresas/', 'Emprendimientos y empresas')}${h.link('/urbanizaciones/', 'Urbanizaciones')}${h.waLink('Hola PRIC HOUSE, quiero hacer una consulta.', 'Escribinos por WhatsApp')}</div>
  </div></section>`,
});
