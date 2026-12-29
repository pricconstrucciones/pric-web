# Registro de consultas (leads)

`POST /api/lead` (`functions/api/lead.js`) recibe los formularios del sitio. **Solo confirma la recepción** si la consulta quedó guardada en la base o si el proveedor de correo aceptó el aviso. Mientras no haya nada configurado responde `503 not_configured` y el formulario ofrece enviar el mensaje por WhatsApp.

Estado: `GET /api/lead` devuelve `{"ready":…,"storage":…,"email":…}` (no expone registros).

## Configuración en Cloudflare (pendiente)

1. **Base D1.** Panel de Cloudflare → *Storage & Databases → D1* → crear `pric-leads`. En la consola de la base, ejecutar el contenido de `db/schema.sql`.
2. **Vincularla.** *Workers & Pages → pric-web → Settings → Bindings → Add → D1*: nombre de variable `LEADS_DB`. Configurarlo por separado en **Preview** y en **Production**; para las pruebas conviene una base aparte (`pric-leads-preview`).
3. **Variables** (*Settings → Variables and Secrets*; las claves, como *Secret*):

| Variable | Para qué | Obligatoria |
| --- | --- | --- |
| `IP_HASH_SALT` | Texto aleatorio largo. Permite limitar envíos por origen guardando solo un hash de la IP. | Recomendada |
| `RESEND_API_KEY` | Aviso por correo con [Resend](https://resend.com). | Opcional |
| `LEAD_NOTIFY_TO` | Destinatarios del aviso, separados por coma. | Con Resend |
| `LEAD_FROM` | Remitente de un dominio verificado en Resend, p. ej. `PRIC HOUSE <web@prichouse.com>`. | Con Resend |

4. Volver a desplegar y comprobar `GET /api/lead`.

Sin `LEADS_DB` pero con las tres variables de Resend, la consulta llega solo por correo (sin registro, sin deduplicación ni límite de envíos).

## Consultar los registros

Desde la consola D1 (acceso limitado a quienes entran a la cuenta de Cloudflare):

```sql
SELECT created_at, status, vertical, name, phone, email, province, locality, model, message
FROM leads ORDER BY created_at DESC LIMIT 50;

UPDATE leads SET status = 'contactado' WHERE id = '…';
```

Estados: `nuevo` (inicial), `contactado`, `calificado`, `descartado`, `ganado`. El evento `qualified_lead` está preparado en analítica pero **no se dispara solo**: corresponde enviarlo cuando el equipo comercial califique (requiere definir cómo, p. ej. importación de conversiones).

## Protecciones incluidas

Validación en el navegador y en el servidor, consentimiento obligatorio, mismo origen, límite de tamaño, campo trampa y tiempo mínimo de envío, deduplicación (10 minutos), máximo 5 envíos cada 10 minutos por teléfono u origen, y ningún dato personal en los registros técnicos ni en analítica.

Si aparece spam, sumar en Cloudflare una regla de *Rate limiting* para `/api/lead` o Turnstile.

## Probar en local

```
node scripts/dev-server.mjs 8765                      # base en memoria; se pierde al cerrar
node scripts/dev-server.mjs 8765 --sin-almacenamiento  # simula producción sin configurar
```

Usar siempre datos ficticios. El servidor local no envía correos.
