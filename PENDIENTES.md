# Pendientes de validación — PRIC HOUSE

Información que el sitio **no publica** (o que conviene confirmar antes de publicar en producción).

## Antes de publicar

| Tema | Estado en el sitio | Qué hace falta |
| --- | --- | --- |
| **Certificado de pricconstrucciones.com.ar** | Los enlaces van a `https://www.pricconstrucciones.com.ar/works.html`, cuyo certificado está **vencido**: el navegador muestra una advertencia. Sin `www` el dominio no resuelve. | Renovar el certificado y sumar el registro DNS sin `www`. |
| **Registro de consultas** | Formularios listos; sin base ni correo ofrecen WhatsApp | Configurar D1 y, opcionalmente, Resend (`docs/LEADS.md`) |
| **Política de privacidad** | Se actualizó para el registro de consultas (diciembre de 2026) | **Volver a validar** con el asesor legal y definir plazo de conservación |
| **Qué incluye el precio** | Se indica que no incluye flete, instalación, bases ni conexiones; impuestos se informan en la propuesta | Confirmación comercial (incluidos IVA, validez y tipo de cambio) |
| **Fotografías reales** | La galería de Viviendas y las fichas usan `deluxe-real-frente`, `deluxe-real-taller`, `instalacion-grua-lateral` e `instalacion-grua-traslado` (se ve un transporte de terceros) | Confirmar que son unidades propias y que se pueden publicar |
| **Revestimiento Standard** | Los renders muestran símil madera; las fotos «estándar real» muestran panel blanco | Confirmar cuál corresponde |

## Imágenes e información faltantes

- **Renders de 74 m² que faltan** (hoy se muestra una imagen de referencia rotulada; conviene tratarlos como pendientes de aprobación antes de producción): 74 m² Standard, 74 m² Deluxe, 74 m² Standard con galería, 74 m² Deluxe con galería.
- **Renders propios de SUM**: los ocho usan referencias rotuladas (espacio comercial u operativo, o exterior del sistema con galería).
- Fotos **interiores** de todos los modelos, **planos** y videos.
- Dormitorios: confirmados solo en 37 m² Deluxe.
- Diferencias detalladas Standard vs. Deluxe, ficha técnica (estructura, paneles, piso, instalaciones). `PROPUESTAS-POSLANZAMIENTO.md` menciona paneles de 50 mm y piso SPC en 37 Deluxe: confirmar antes de publicar.
- Plazos, garantía, formas de pago, folletos, showroom, equipo y obras de PRIC HOUSE.
- Urbanizaciones: renders y planos propios por escala (los actuales son ilustrativos).
- IDs de GTM y GA4 y conversiones de Google Ads (`ANALITICA.md`); verificar el Pixel en Events Manager.
- Confirmar `info@prichouse.com` y WhatsApp `+54 9 351 214-2900` como definitivos.
- `og:image` usa `www.prichouse.com` y el canonical `prichouse.com`: elegir un dominio y redirigir el otro.

## SEO — tareas fuera del código (panel de Cloudflare / Google)

Estas configuraciones no se pueden hacer desde el repositorio y no se tocaron:

1. **Redirección de `www.prichouse.com` a `prichouse.com`** (301). Hoy `www` sirve la misma página con estado 200. Se configura en Cloudflare con una regla de redirección (Rules → Redirect Rules o Bulk Redirects). El canonical de cada página ya apunta a `https://prichouse.com/…`, así que mientras tanto los buscadores consolidan igual.
2. **Google Search Console**: verificar `prichouse.com` (registro DNS TXT) y enviar `https://prichouse.com/sitemap.xml` después de publicar.
3. **Ofuscación de emails de Cloudflare** (Scrape Shield): reemplaza `info@prichouse.com` por un script en producción. Funciona, pero agrega un script extra y el email no se ve sin JavaScript. Evaluar desactivarla.
4. **Precios en los datos estructurados**: salen de `src/data/products.mjs`, igual que los visibles.
