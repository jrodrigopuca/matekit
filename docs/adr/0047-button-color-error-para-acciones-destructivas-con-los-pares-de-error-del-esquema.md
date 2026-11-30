# ADR-0047: `Button color="error"` para acciones destructivas, armado solo con los pares de error del esquema

- Status: accepted (2026-11-30)
- Contexto: hallazgo M23 de mk-mail (`mk-mail/docs/matekit-findings.md` § 22): "Sign out" (en una tarjeta, Outlined, y
  en un diálogo de alerta, Text) pide el color de error. `Button` no tenía `color` y sus únicas variables públicas eran
  las del toggle (`--mk-button-selected-*`, `--mk-button-unselected-*`); la app pisó las privadas `--_content` y
  `--_outline` (`app/app.css`, `.mk-button.danger-button`).
- Fuentes:
  - **Kit de Figma** (`docs/research/05-medidas.md` § Button): estilos Filled, Tonal, Outlined, Elevated y Text, sin
    variante de error ni destructiva.
  - **Compose** (`androidx/androidx`, `compose/material3/.../Button.kt` y `tokens/`): ningún `*ButtonTokens.kt` usa
    `Error` ni `ErrorContainer`, y `ButtonDefaults` no trae colores de error; lo que sí tiene es `buttonColors(
    containerColor, contentColor, …)` (y los de cada estilo), con los que una app arma un botón destructivo
    (`containerColor = colorScheme.error`). Es decir: Material 3 no define el botón destructivo, deja los colores
    abiertos.
  - **`@material/web`** (`docs/components/button.md`): sin variante de error.
  - No verificado: la guía de m3.material.io sobre roles de error en acciones destructivas (no se leyó en esta tanda).
- Drivers: no inventar un estilo que Material no tiene sin decirlo; que el resultado cumpla contraste en las 4 paletas,
  los 3 niveles y los 2 temas sin que la app elija pares (ADR-0008); seguir los nombres de ADR-0034 (`color` es un rol,
  `variant` un estilo); no tocar los toggles; universal (CSS).
- Opciones consideradas:
  1. **Variables públicas de color** (`--mk-button-container`, `--mk-button-content`, `--mk-button-outline`), el
     equivalente de `ButtonColors`. Fiel a Compose y sin inventar, pero la app elige los pares (y su contraste en
     medio y alto), tiene que repetirlos por estilo y tocar el deshabilitado y los estados con cuidado.
  2. **`color="error"`** (elegida): el mismo estilo con el rol de error en lugar del suyo, solo con pares de contraste
     garantizado. Es de matekit (Material no lo nombra) y se dice en el JSDoc.
  3. **`variant="danger"`**: mezcla estilo y color (ADR-0034) y no deja un Tonal o un Text destructivo.
- Decision:
  - `ButtonColor = 'default' | 'error'`, prop `color` (por defecto `default`), en el DOM `data-color` (solo si se pasa).
  - Con `error`: **Filled** `error`/`on-error`; **Tonal** `error-container`/`on-error-container`; **Outlined** contenido
    `error` y borde `error` (el que distingue al destructivo del común, a 3:1 de la página, medido); **Elevated** y
    **Text** contenido `error` sobre su fondo (`error` va sobre las superficies como `primary`). La capa de estado y la
    onda siguen al contenido (`currentColor`).
  - **Solo botones comunes y enlaces.** Un toggle (`selected`) conserva sus colores (error es para una acción, no para
    un estado) y el deshabilitado se ve como cualquier deshabilitado: la regla de error lleva
    `:not([aria-pressed], :disabled, [aria-disabled='true'])`.
  - Alto contraste: sin cambio; el botón ya se dibuja con colores del sistema (contorno `ButtonText`), también el
    Outlined destructivo.
  - No se suman variables públicas de color por ahora (la opción 1 queda para cuando haga falta otro rol).
  - `IconButton` no lo recibe en esta tanda (mk-mail no lo pidió); queda como pregunta abierta.
- Tradeoff accepted: una prop que Material 3 no tiene. Se acota a los pares del esquema, así que no puede romper el
  contraste ni la coherencia de los estados; un rol nuevo (por ejemplo `tertiary`) sería otra decisión.
- Evidencia: 9 pruebas nuevas en `Button.test.tsx` ("color error (M23)"; 7 fallaban antes: los cinco estilos, el
  `data-color` y el enlace; el toggle y el deshabilitado son las guardas), el destructivo de cada estilo en
  `contrast.test.tsx` (texto a 4,5:1 y el borde del Outlined a 3:1, 24 combinaciones), en la galería de axe y en
  `forced-colors.test.tsx`. Falsificado: sin la regla del Tonal, falla su prueba de colores y la de contraste no (el
  par sigue siendo válido): la prueba de colores es la que lo cubre.
- Rodeo de mk-mail que se puede quitar: `.mk-button.danger-button` (`app/app.css:575-580`) y la clase en
  `components/settings/SettingsPane.tsx:125` (Outlined, `color="error"`) y `:328` (Text, `color="error"`). Ojo: el
  Outlined de matekit pinta el borde en `error` como hacía el rodeo.
- Revisit if: Material 3 publica un botón destructivo o colores de error en `ButtonDefaults`; o las apps necesitan otro
  rol de color (entonces evaluar las variables públicas de la opción 1).
