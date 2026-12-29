// Datos generales del sitio. Fuente única de contacto, dominio y navegación.
export const SITE = {
  url: 'https://prichouse.com',
  // Las imágenes para compartir se publican con www (pedido previo del negocio; ambos dominios sirven lo mismo).
  ogBase: 'https://www.prichouse.com',
  name: 'PRIC HOUSE',
  email: 'info@prichouse.com',
  phone: '+54 9 351 214-2900',
  whatsapp: '5493512142900',
  instagram: 'https://www.instagram.com/pric.house/',
  linkedin: 'https://www.linkedin.com/company/prichouse',
  // El dominio sin www no resuelve y el certificado de www estaba vencido al 29/12/2026 (ver PENDIENTES.md).
  works: 'https://www.pricconstrucciones.com.ar/works.html',
  lastmod: '2026-12-29',
};

export const NAV = [
  { id: 'viviendas', label: 'Viviendas', href: '/civil/' },
  { id: 'empresas', label: 'Emprendimientos y empresas', href: '/empresas/' },
  { id: 'urbanizaciones', label: 'Urbanizaciones', href: '/urbanizaciones/' },
  { id: 'nosotros', label: 'Nosotros', href: '/#nosotros' },
  { id: 'contacto', label: 'Contacto', href: '/#contacto' },
];

export const CLIENTS = [
  ['logo-aeropuertos-argentina.svg', 'Aeropuertos Argentina'], ['logo-assist-card.png', 'Assist Card'],
  ['logo-cnh-industrial.svg', 'CNH Industrial'], ['logo-yenny.png', 'Yenny'], ['logo-shopgallery.png', 'ShopGallery'],
  ['logo-sullair.svg', 'Sullair'], ['logo-andrea-nahas.png', 'Andrea Nahás'], ['logo-dufry.svg', 'Dufry'],
  ['logo-farmacias-red.png', 'Farmacias Red'], ['logo-eana.png', 'EANA'], ['logo-tostado-cafe-club.png', 'Tostado Café Club'],
];

export const PROVINCIAS = ['Buenos Aires', 'Ciudad Autónoma de Buenos Aires', 'Catamarca', 'Chaco', 'Chubut', 'Córdoba',
  'Corrientes', 'Entre Ríos', 'Formosa', 'Jujuy', 'La Pampa', 'La Rioja', 'Mendoza', 'Misiones', 'Neuquén', 'Río Negro',
  'Salta', 'San Juan', 'San Luis', 'Santa Cruz', 'Santa Fe', 'Santiago del Estero', 'Tierra del Fuego', 'Tucumán'];

export const USOS = ['Vivienda personal', 'Casa de fin de semana', 'Inversión para alquiler', 'Alojamiento turístico', 'Otro'];
export const TERRENO = ['Sí', 'En proceso', 'No'];
export const PLAZOS = ['Lo antes posible', 'En 1 a 3 meses', 'En 3 a 6 meses', 'En más de 6 meses', 'Todavía no lo sé'];
export const PRESUPUESTOS = ['Hasta USD 30.000', 'USD 30.000 a 45.000', 'USD 45.000 a 60.000', 'Más de USD 60.000', 'Todavía no lo definí'];
