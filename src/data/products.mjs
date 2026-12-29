// FUENTE ÚNICA de productos y precios (USD).
// De acá salen: catálogo, comparador, configurador, fichas, mensajes de WhatsApp y datos estructurados.
// Después de cambiar algo: `node scripts/build.mjs` y commitear el resultado.
//
// Regla de imágenes: una foto o render solo se asigna a un modelo si se puede verificar que lo representa.
// Los modelos sin imagen propia muestran un panel gráfico; no reutilizan la foto de otra superficie.

export const TIERS = { standard: 'Standard', deluxe: 'Deluxe' };
export const SURFACES = [37, 74];

const img = (src, alt, w, h) => ({ src: '/imagenes/' + src, alt, w, h });

// ---------------------------------------------------------------- Viviendas
const R37 = {
  standard: img('modelos/standard-frente.webp', 'Vivienda modular PRIC HOUSE 37 m² Standard: frente con revestimiento símil madera, puerta central ciega y dos ventanas (render)', 1448, 1086),
  deluxe: img('modelos/deluxe-frente.webp', 'Vivienda modular PRIC HOUSE 37 m² Deluxe: frente con revestimiento símil madera y puerta doble vidriada (render)', 1448, 1086),
  standardG: img('modelos/standard-galeria-frente.webp', 'Vivienda modular PRIC HOUSE 37 m² Standard con galería frontal con barandas y cubierta a dos aguas (render)', 1400, 788),
  deluxeG: img('modelos/deluxe-galeria-frente.webp', 'Vivienda modular PRIC HOUSE 37 m² Deluxe con galería, cubierta a dos aguas y puerta doble vidriada (render)', 1400, 789),
};

// Imágenes de referencia del sistema: NO representan el modelo. Siempre se publican con su leyenda.
const REF74 = { ...img('opt/instalacion-grua-frente.webp', 'Montaje de un módulo expandible con grúa: imagen de referencia del sistema modular', 1164, 1600), caption: 'Referencia del sistema modular. No representa el modelo de 74 m².' };
const ref = (image, caption) => ({ ...image, caption });
const SUM74 = ref(img('aplicaciones/gastronomia-salon.jpg', 'Salón modular con paños vidriados y mesas exteriores, referencia de uso comercial (render)', 1536, 717), 'Referencia de salón comercial. No representa la configuración exacta.');

const GALERIA_FEATURES = ['Galería frontal con barandas', 'Cubierta exterior a dos aguas'];
const DELUXE37 = ['Módulo expandible', 'Dos dormitorios', 'Área social integrada', 'Cocina en L equipada', 'Baño completo con sector húmedo y seco'];

// entrance: dato observado en los renders propios de 37 m²; no se extrapola a 74 m².
// interior / planos / videos: completar cuando exista el material. Mientras estén vacíos no se publica nada.
function house(surface, tier, gallery, price, extra) {
  const slug = `${surface}-m2-${tier}${gallery ? '-galeria' : ''}`;
  const name = `${surface} m² ${TIERS[tier]}${gallery ? ' + galería y cubierta' : ''}`;
  return {
    slug, id: slug, surface, tier, gallery, price, name,
    fullName: `Casa modular PRIC HOUSE ${name}`,
    url: `/civil/modelos/${slug}/`,
    ref: surface === 74 ? REF74 : null,
    images: [], interior: [], planos: [], videos: [], bedrooms: null, features: [], entrance: null,
    ...extra,
  };
}

export const HOUSES = [
  house(37, 'standard', false, 25100, {
    tagline: 'Vivienda compacta', images: [R37.standard], entrance: 'Puerta central ciega',
    description: 'Vivienda modular diseñada para aprovechar al máximo cada metro cuadrado. Una solución funcional y eficiente, ideal como primera vivienda, casa de fin de semana o unidad para renta.',
    features: ['Revestimiento exterior símil madera', 'Puerta de acceso central y dos ventanas al frente'],
  }),
  house(37, 'deluxe', false, 27600, {
    tagline: '2 dormitorios', images: [R37.deluxe], bedrooms: 2, entrance: 'Puerta doble vidriada',
    description: 'Vivienda modular expandible con dos dormitorios, área social integrada, cocina en L equipada y baño completo con sector húmedo y seco. Incorpora una selección superior de terminaciones y equipamiento.',
    features: [...DELUXE37, 'Revestimiento exterior símil madera', 'Puerta doble vidriada al frente'],
    equipment: ['Cocina en L equipada', 'Baño completo con sector húmedo y seco'],
  }),
  house(37, 'standard', true, 28900, {
    tagline: 'Con expansión exterior', images: [R37.standardG], entrance: 'Puerta central ciega',
    description: 'La funcionalidad del modelo Standard incorporando galería y cubierta exterior para ampliar el uso cotidiano de la vivienda y generar una transición entre interior y exterior.',
    features: ['Revestimiento exterior símil madera', 'Puerta de acceso central y dos ventanas al frente', ...GALERIA_FEATURES],
  }),
  house(37, 'deluxe', true, 31500, {
    tagline: 'Con expansión exterior', images: [R37.deluxeG], bedrooms: 2, entrance: 'Puerta doble vidriada',
    description: 'La configuración Deluxe complementada con galería y cubierta exterior, combinando mayor nivel de terminación con un espacio semicubierto integrado a la vivienda.',
    features: [...DELUXE37, 'Puerta doble vidriada al frente', ...GALERIA_FEATURES],
    equipment: ['Cocina en L equipada', 'Baño completo con sector húmedo y seco'],
  }),
  house(74, 'standard', false, 45800, {
    tagline: 'Mayor amplitud',
    description: 'Una propuesta modular de mayor superficie pensada para familias que necesitan más espacio, conservando la eficiencia constructiva del sistema PRIC HOUSE.',
  }),
  house(74, 'deluxe', false, 49700, {
    tagline: 'Mayor amplitud y equipamiento',
    description: 'Una vivienda modular de mayor escala con una selección superior de terminaciones y equipamiento, diseñada para ofrecer más amplitud y confort.',
  }),
  house(74, 'standard', true, 51300, {
    tagline: 'Con expansión exterior', features: ['Galería y cubierta exterior'],
    description: 'Una vivienda de gran superficie complementada con galería y cubierta exterior, generando nuevos espacios de encuentro y una mayor relación con el terreno.',
  }),
  house(74, 'deluxe', true, 55300, {
    tagline: 'Configuración superior', features: ['Galería y cubierta exterior'],
    description: 'La propuesta más completa de la línea: mayor superficie, terminaciones Deluxe y expansión exterior mediante galería y cubierta.',
  }),
];

// ------------------------------------------- Salones de Espacios Múltiples
function sum(surface, tier, gallery, price, tagline, description, image) {
  return {
    id: `sum-${surface}-${tier}${gallery ? '-galeria' : ''}`, surface, tier, gallery, price, tagline, description,
    name: `${surface} m² ${TIERS[tier]}${gallery ? ' con galería y cubierta' : ''}`,
    fullName: `Salón de Espacios Múltiples PRIC HOUSE ${surface} m² ${TIERS[tier]}${gallery ? ' con galería y cubierta' : ''}`,
    images: surface === 37 ? [image] : [], ref: surface === 74 ? SUM74 : null,
  };
}

const EXT_GAL = 'Referencia exterior del sistema con galería y cubierta (render).';
export const SUMS = [
  sum(37, 'standard', false, 22900, 'Espacio versátil', 'Espacio modular versátil para áreas comunes, comerciales u operativas, adaptable según las necesidades del proyecto.',
    ref(img('modelos/sm-nave-industrial.jpg', 'Salón de Espacios Múltiples de paneles blancos junto a una nave industrial (render)', 1122, 1402), 'Referencia de espacio operativo (render).')),
  sum(37, 'deluxe', false, 24900, 'Terminación superior', 'Una configuración de mayor nivel de terminación para proyectos donde el diseño y la presencia del espacio tienen un papel central.',
    ref(img('aplicaciones/gastronomia-cafeteria-modular.webp', 'Módulo usado como cafetería, con mesas exteriores al atardecer (render)', 1400, 1050), 'Referencia de uso comercial (render).')),
  sum(37, 'standard', true, 26600, 'Expansión exterior', 'El espacio versátil del SUM Standard con galería y cubierta exterior, para extender el uso hacia un área semicubierta.', ref(R37.standardG, EXT_GAL)),
  sum(37, 'deluxe', true, 28700, 'Expansión exterior', 'Terminación Deluxe con galería y cubierta exterior, para espacios que también se proyectan hacia afuera.', ref(R37.deluxeG, EXT_GAL)),
  sum(74, 'standard', false, 42300, 'Mayor superficie', 'Mayor superficie libre para usos comunes, comerciales u operativos que requieren más capacidad.'),
  sum(74, 'deluxe', false, 45300, 'Mayor superficie y terminación', 'Un espacio amplio con terminaciones de mayor nivel, pensado para recepciones, áreas sociales o espacios de marca.'),
  sum(74, 'standard', true, 47900, 'Expansión exterior', 'Gran superficie complementada con galería y cubierta, integrando el interior con un área semicubierta.'),
  sum(74, 'deluxe', true, 50800, 'Configuración superior', 'La configuración SUM más completa: mayor superficie, terminaciones Deluxe y galería con cubierta exterior.'),
];

/** Imagen a mostrar de una configuración, con su leyenda. */
export const visual = (m) => (m.images[0] ? { caption: 'Render ilustrativo.', ...m.images[0] } : m.ref);
/** Fotografías reales que corresponden a la versión (solo las que coinciden con el modelo). */
export const photos = (m) => (m.surface === 37 && m.tier === 'deluxe' && !m.gallery ? [
  { ...img('modelos/deluxe-real-frente.jpg', 'Fotografía de una unidad símil madera con puerta doble vidriada', 1200, 900), caption: 'Fotografía de unidad' },
  { ...img('modelos/deluxe-real-taller.jpg', 'Fotografía de una unidad símil madera en taller', 894, 472), caption: 'Fotografía en taller' },
] : []);

// ----------------------------------------------------------------- Formatos
export const usd = (n) => 'USD ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const perM2 = (m) => Math.round(m.price / m.surface);
export const minPrice = (list) => Math.min(...list.map((m) => m.price));
export const waModelMessage = (m) =>
  `Hola PRIC HOUSE, quiero recibir información sobre la vivienda modular ${m.name}, publicada a ${usd(m.price)}. ¿Me cuentan el flete y la instalación para mi ubicación?`;
