# pric-web

Sitio de PRIC HOUSE (https://prichouse.com/). Estático en Cloudflare Pages, con una función para registrar consultas. Sin dependencias ni paso de compilación en Cloudflare: **el HTML generado se guarda en el repositorio**.

## Editar

| Qué | Dónde |
| --- | --- |
| Precios y modelos (fuente única) | `src/data/products.mjs` |
| Contacto, navegación, opciones de formularios | `src/data/site.mjs` |
| Preguntas frecuentes | `src/data/faq.mjs` |
| Rubros de empresas | `src/data/rubros.mjs` |
| Portada institucional (marcado original) | `src/content/home.html` |
| Páginas | `src/pages/`, plantillas en `src/lib/html.mjs` |
| Política de privacidad | `src/content/privacidad.html` |
| Estilos y scripts | `assets/css/`, `assets/js/`, `js/analytics.js` |

No editar a mano `index.html`, `civil/`, `empresas/`, `urbanizaciones/`, `privacidad/`, `404.html` ni `sitemap.xml`: se sobrescriben.

## Generar, probar y ver

```
node scripts/build.mjs          # escribe las páginas y el sitemap (Node 22 o superior)
node --test tests/*.test.mjs    # precios, enlaces, metadatos, datos estructurados y API de consultas
node scripts/dev-server.mjs 8765
```

Después de cambiar datos, plantillas, CSS o JS hay que volver a generar y confirmar el resultado (una prueba falla si no coinciden). Imágenes responsive: `python scripts/images.py` (requiere Pillow).

## Publicar

`main` es producción. Las demás ramas generan una preview en Cloudflare Pages.

Más: [consultas y configuración](docs/LEADS.md) · [analítica](ANALITICA.md) · [pendientes](PENDIENTES.md)
