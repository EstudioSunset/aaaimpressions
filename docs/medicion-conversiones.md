# Medición de conversiones

Qué mide el sitio, cuándo se dispara cada evento y qué falta configurar a mano en GA4, GTM y Meta.
El código está en `src/assets/js/main.js` y los botones se marcan en el HTML con `data-track`.

## Cómo viaja cada evento

`trackMarketingEvent()` manda el evento directo a GA4 (gtag) y también lo deja en `dataLayer` para GTM.

**No crees etiquetas de evento de GA4 en GTM para los eventos de esta lista: se contarían dos veces.**

Los identificadores no cambiaron: GA4 `G-K9L6QJJH9V`, GTM `GTM-WLV384L3` y Meta Pixel `1566944181625416`.

## Conversión principal

| Evento | Cuándo se dispara | Parámetros |
|---|---|---|
| `generate_lead` | En la página de gracias, una sola vez, y solo si el visitante acaba de enviar un formulario desde este sitio | `form_type` (`marketing_review` o `project_request`), `goal`, `budget`, `service`, `plan` |

- El clic en "Enviar" no cuenta. El servidor solo manda a la página de gracias cuando acepta el formulario.
- Recargar la página de gracias o entrar directo no cuenta.
- En Meta se dispara `Lead` en el mismo momento.

## Contactos directos (conversiones secundarias)

| Evento | Cuándo se dispara |
|---|---|
| `click_to_call` | Clic en el teléfono. Es el `phone_click` del plan: se conservó el nombre anterior para no perder el historial |
| `whatsapp_click` | Clic en WhatsApp |
| `email_click` | Clic en el correo |

Un clic en el teléfono no confirma una llamada. No lo sumes con `generate_lead`.

## Microconversiones (solo para análisis)

| Evento | Cuándo se dispara | Parámetros |
|---|---|---|
| `marketing_review_click` | Clic en un botón de revisión gratis | `cta_location` |
| `pricing_view` | Los planes aparecen en pantalla (una vez por página) | |
| `package_select` | Clic en "Empezar con…" | `plan` |
| `service_interest` | Clic en un servicio | `service`, `cta_location` |
| `portfolio_interaction` | Clic en una muestra de trabajo | `item` |
| `case_study_view` | Se abre un caso publicado. Hoy no hay ninguno, así que no se dispara | `item` |
| `form_start` | Lo manda GA4 solo (medición mejorada). El sitio no lo repite | |
| `form_error` | Falta un campo, falla el anti-spam o el servidor rechaza el envío | `form_type`, `error_type`, `error_fields` |

Ningún evento del sitio incluye nombre, correo, teléfono, dirección web ni texto escrito por el visitante. `error_fields` lleva solo el nombre del campo, por ejemplo `email`.

## Qué configurar a mano

### GA4

1. **Administrar > Eventos clave:** marca `generate_lead`. Aparece después del primer envío real.
2. **Propiedad `G-40F4PVTXLZ`:** quita `form_submit` como evento clave. GA4 lo dispara al intentar enviar, no al confirmar, así que infla los resultados.
3. **Decide qué propiedad usar.** Hoy la misma etiqueta alimenta dos: `G-K9L6QJJH9V` y `G-40F4PVTXLZ`. Conviene dejar una.
4. **Datos proporcionados por el usuario:** la recopilación automática está activada en la etiqueta de Google. Puede enviar a Google correos o teléfonos cifrados que se escriban en un formulario. Revísala y apágala si no la usas en Google Ads.
5. **Dimensiones personalizadas (alcance: evento):** `form_type`, `goal`, `budget`, `service`, `plan`, `cta_location`, `item`, `error_type`.

### Google Ads

Cuando haya campañas, importa solo `generate_lead` como conversión principal. Deja teléfono y WhatsApp como secundarias.

### GTM

Nada obligatorio. El contenedor solo tiene Microsoft Clarity y puede quedarse así.

### Meta

En el Administrador de eventos, comprueba que `Lead` llegue una vez por envío. Úsalo como evento de optimización.

## Cómo probar sin enviar correos reales

El formulario de una copia local envía al servidor real: **manda un correo de verdad**. Para una prueba completa usa tu propio correo y avísate a ti mismo que es prueba. Con GA4 abierto en **Administrar > DebugView**, revisa:

1. El clic en "Enviar" con campos vacíos muestra `form_error` y no `generate_lead`.
2. El envío correcto muestra un solo `generate_lead` en la página de gracias.
3. Al recargar la página de gracias no aparece otro.
