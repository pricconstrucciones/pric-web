# Analítica, consentimiento y conversiones — PRIC HOUSE

Todo vive en un único archivo, `js/analytics.js`, incluido en el `<head>` de cada página (Home, Civil, Empresas, Privacidad y 404). Es la **única implementación** de eventos y de consentimiento.

## Cómo funciona

| Pieza | Qué hace |
| --- | --- |
| **Aviso de cookies** | Aparece en la primera visita y se recuerda 12 meses. Opciones: *Aceptar todas*, *Rechazar* o *Elegir cuáles* (Medición / Publicidad). Se puede cambiar desde «Configurar cookies» en el pie de cada página. |
| **Medición** (Google) | Solo con consentimiento de *Medición*: se carga Google Tag Manager, que envía los eventos a GA4. |
| **Publicidad** (Meta) | Solo con consentimiento de *Publicidad*: se instala el Pixel de Meta (`1963379867965591`). |
| **Antes de decidir** | No se carga ningún script de Google ni de Meta, no se crean cookies de terceros y los clics no se registran. |
| **Retirar el consentimiento** | Se borran las cookies `_ga*`, `_gid`, `_gcl*`, `_fbp`, `_fbc` y se recarga la página. |
| **Solo en el sitio real** | Los scripts de terceros se cargan **solo en `prichouse.com`**. En previews (`*.pages.dev`) y en local no se envía nada a GA4 ni a Meta, para no ensuciar los datos de campaña. Para probar a propósito, abrir la página con `?ph-test=1`. |

**Los eventos de Meta NO están en GTM.** El contenedor de GTM solo tiene GA4. Si se agregan etiquetas de Meta en GTM, cada conversión se contaría dos veces.

## Eventos

Una acción = **un** evento por herramienta. Ningún evento lleva nombre, teléfono, email, ubicación ni el texto del mensaje.

| Evento | Cuándo | GA4 | Meta |
| --- | --- | --- | --- |
| `model_view` | Se abre la ficha de un modelo | Evento | `ViewContent` |
| `model_inquiry` | WhatsApp desde un modelo | **Evento clave** | `Contact` (con `value` y `currency`) |
| `whatsapp_click` | Cualquier otro enlace a WhatsApp | Conversión secundaria | `Contact` |
| `form_start` | Primera interacción con un formulario | Evento | `FormStart` (personalizado) |
| `generate_lead` | La consulta quedó **registrada** por el servidor (no en duplicados ni errores) | **Evento clave** | `Lead` |
| `configurator_start` | Primera elección en el configurador | Evento | `ConfiguratorStart` |
| `configurator_complete` | Llegada al resumen | Evento | `ConfiguratorComplete` |
| `brochure_download` | Descarga de material (todavía no hay ninguno) | Evento | `BrochureDownload` |
| `qualified_lead` | Reservado: nada lo dispara | — | — |

Parámetros: `page_type`, `model_name`, `model_size`, `model_version`, `has_gallery`, `cta_location`, `business_vertical`, `project_type`, `form_id`, `value`, `currency`. Todo lo demás se descarta. Las etiquetas UTM se conservan durante la visita y se guardan con la consulta.

**Cambio respecto de la versión anterior:** `model_inquiry` ya no cuenta como `Lead` en Meta (ahora es `Contact`), y `generate_lead` solo se dispara con registro confirmado. Revisar los objetivos de las campañas que optimicen por `Lead`: hasta configurar el registro de consultas (`docs/LEADS.md`) no habrá ningún `Lead`.

Además, el Pixel registra `PageView` en cada página y `ViewContent` en las tres verticales (solo con consentimiento de Publicidad).

## Datos que faltan

| Dato | Dónde va | Estado |
| --- | --- | --- |
| ID del contenedor de GTM (`GTM-XXXXXXX`) | `js/analytics.js`, constante `GTM_ID` | **Pendiente.** Con el ID vacío, GA4 no se carga. |
| ID de medición de GA4 (`G-XXXXXXXXXX`) | Variable `Const - GA4 ID` del contenedor de GTM | **Pendiente.** |
| Pixel de Meta | `js/analytics.js`, constante `META_PIXEL_ID` | Cargado: `1963379867965591` (dato entregado por PRIC HOUSE). Falta verificarlo en Events Manager. |
| Acceso a Google Analytics y Tag Manager | Cuenta de PRIC HOUSE | **Pendiente.** No se crearon propiedades ni contenedores. |

## Poner en marcha GA4 (cuando haya acceso)

1. Crear la propiedad GA4 y un flujo web para `prichouse.com`; copiar el ID `G-…`.
2. Crear un contenedor web de GTM para `prichouse.com`; copiar el ID `GTM-…` y pegarlo en `GTM_ID`.
3. En GTM: **Administrar → Importar contenedor** → `gtm/contenedor-prichouse.json` → *Existente → Default Workspace* → *Combinar → Sobrescribir*.
4. Editar la variable `Const - GA4 ID` con el ID `G-…`. El contenedor trae la etiqueta de Google, las etiquetas de evento GA4 (con sus parámetros) y sus activadores.
5. En **Configuración de la etiqueta** de Google: activar *Consent Mode* (las señales ya las envía el sitio). Las etiquetas de GA4 deben exigir `analytics_storage`.
6. **Vista previa de GTM** sobre una página de prueba con `?ph-test=1` (por ejemplo `https://desarrollo-claude.pric-web.pages.dev/?ph-test=1`): aceptar las cookies y comprobar que cada acción dispara una sola etiqueta.
7. Publicar el contenedor.
8. En GA4, cuando cada evento haya llegado al menos una vez (**Administrar → Eventos**): marcar `generate_lead` y `model_inquiry` como **eventos clave** (y registrar también `model_version`, `business_vertical` y `project_type` como dimensiones). `whatsapp_click`: evaluar como conversión secundaria. Registrar `model_name`, `cta_location` y `page_type` como dimensiones personalizadas.
9. Considerar la medición **activa solo después** de verlo en GA4 → *Informes en tiempo real*, no antes.

## Validar el Pixel de Meta

1. Instalar **Meta Pixel Helper** en Chrome y abrir `https://prichouse.com/` (producción, o una página de prueba con `?ph-test=1`).
2. Antes de aceptar cookies, el Helper **no debe detectar ningún píxel**.
3. Aceptar *Publicidad*: debe aparecer el Pixel `1963379867965591` con `PageView`; en Civil y Empresas, también `ViewContent`.
4. Probar un clic en «Consultar este modelo» (`Contact` con valor), un botón de WhatsApp (`Contact`) y un formulario registrado (`Lead`). Cada acción debe verse **una sola vez**.
5. En **Events Manager → Probar eventos** confirmar que llegan y que no figuran duplicados.

## Notas

- Sin consentimiento no se registra ningún evento ni se carga ningún script de terceros.
- El Pixel base de Meta es el código oficial y está condicionado al consentimiento en `js/analytics.js`.
- Verificado en local, sin enviar datos a terceros (se revisaron `dataLayer` y las llamadas a `fbq`). Falta verificar en GA4, GTM y Events Manager cuando haya accesos.
