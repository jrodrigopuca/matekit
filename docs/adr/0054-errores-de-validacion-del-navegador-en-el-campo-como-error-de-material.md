# ADR-0054: Los errores de validación del navegador se muestran en el campo, como error de Material, y no en la burbuja nativa

- Status: accepted (2026-12-05, por el autor, con las tres decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0004](0004-fuentes-de-verdad-y-especificacion-de-color.md) (material-web como fuente de
  comportamiento), [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (textos por defecto),
  [ADR-0052](0052-date-picker-calendario-con-grilla-apg-valor-yyyy-mm-dd-entrada-de-texto-con-mascara-e-intl-despues-de-hidratar.md)
  (el `DateInput`, que ya valida con mensajes propios y `setCustomValidity`), y los ADR de `TextField`, `Select` y
  `TimeInput`.
- Drivers:
  - **M47, punto 2 de la `0.5.0`** (revisión de UX/UI de mk-mail, 2026-12-05): en Redactar y en New event aparecen a la
    vez la burbuja de error del navegador y el error de Material del campo de fecha. La burbuja no sigue el tema, tapa
    contenido, no respeta la tipografía ni el contraste de matekit y, en el `DateInput`, se ancla a un input oculto.
  - Hoy matekit no hace nada con la validación nativa del `TextField`: un `required` o un `type="email"` muestran la
    burbuja, y el estado de error del campo depende de que la app lo calcule a mano con `error`.
- Fuentes:
  - **Compose:** no tiene validación de formularios. El error es `isError` y el mensaje va en `supportingText`, a cargo de
    la app (`OutlinedTextField`).
  - **Kit:** el estado Error del Text field pinta en `Error` la etiqueta, el texto de ayuda y el icono final (`error`), con
    borde de 1 (outlined) o indicador de 1 (filled) (`docs/research/05-medidas.md` § Text field). No dibuja la burbuja.
  - **material-web** (`docs/components/text-field.md` § Validation, `0683207aea`, 2026-11-16): dos formas. **Constraint
    validation:** el campo valida con la API del navegador (`required`, `pattern`, `type`, `min`/`max`,
    `setCustomValidity`); al enviar el formulario o con `reportValidity()`, el error se muestra **en el texto de ayuda del
    campo**, no en la burbuja. **Manual validation:** la app pone `error` y `errorText`, que ganan a lo anterior. Su
    consejo: preferir la primera, porque conserva el formulario nativo y el evento `invalid`.

## Decisión propuesta

1. **Al recibir el evento `invalid`** (envío del formulario, `requestSubmit()`, `reportValidity()`), el campo cancela la
   burbuja (`preventDefault()`) y entra en error: los colores del kit, `aria-invalid` y el `validationMessage` del
   control en lugar del texto de ayuda (en `TextFieldSupporting` si está; si no, en una línea de ayuda debajo, como hace
   el `DateInput`). El mensaje es el del navegador, en su idioma, o el que la app fije con `setCustomValidity`.
2. **El foco va al primer campo inválido del formulario** al enviar, como haría el navegador con la burbuja (con
   `preventDefault()` algunos motores no lo mueven: lo hace matekit si hace falta, comprobado en los tres).
3. **Cuándo se va el error:** después de mostrado, el campo se vuelve a validar mientras se escribe. Válido, el error se
   va; todavía inválido, el mensaje se actualiza. `form.reset()` lo limpia. Antes del primer envío no hay error: escribir
   no marca nada (como el `DateInput`, que espera a que se salga del campo).
4. **El `error` de la app gana** (la "manual validation" de material-web): con `error`, el campo está en error y el texto
   de ayuda es el de la app, haya o no error nativo.
5. **Por defecto, sin prop nueva:** es lo que hace material-web, y lo que ya hace el `DateInput`. Una app que quiera la
   burbuja nativa usa un `<input>` común para ese campo (se documenta). *(Corregido al implementar, ver abajo: con
   `noValidate` y `reportValidity()` propio no se recupera, porque `reportValidity()` también despacha el `invalid`.)*

## Alcance

El mismo comportamiento en los controles de formulario de matekit que tienen un control nativo (visible u oculto):
`TextFieldInput` y `TextFieldTextarea`, `DateInput`, `TimeInput` y `Select`. Los de selección (`Checkbox`, `RadioGroup`,
`Switch`) quedan fuera: su burbuja se ancla al control visible, y su error con texto ya existe (`CheckboxGroup`,
`RadioGroup`, M29).

## Opciones descartadas

- **Una prop para activarlo** (`validation="constraint"`): dos comportamientos para el mismo campo y la burbuja como
  opción por defecto, que es justo lo que se quiere evitar. material-web no la tiene.
- **Textos propios para cada `ValidityState`** (`valueMissing`, `typeMismatch`, …) en los `strings.ts`: los del
  navegador ya están traducidos al idioma de quien usa la app y cubren cada tipo de input. Si una app necesita otro texto,
  `setCustomValidity` o `error`. Se puede sumar después sin romper nada.

## Consecuencias

- Cambio de comportamiento: la burbuja deja de aparecer en esos campos. Va en el CHANGELOG (`### Changed`).
- mk-mail: Redactar y New event muestran un solo error, el del campo; los formularios no necesitan `noValidate`.
- El texto del error viene del navegador: su idioma puede no coincidir con el de la app (el mismo caso que la burbuja).

## Decisiones abiertas (para el autor)

1. **Por defecto, sin prop.** Recomiendo esto, como material-web y el `DateInput`.
2. **El alcance:** `TextField`, `DateInput`, `TimeInput` y `Select` juntos, o solo `TextField` y `DateInput` (los del
   hallazgo). Recomiendo los cuatro, para que la regla sea una.
3. **El texto:** el `validationMessage` del navegador, sin textos propios por ahora. Recomiendo esto.

## Pruebas previstas

- Un `required` vacío al enviar: sin burbuja (el `invalid` cancelado), el campo en error con `aria-invalid` y el mensaje
  en la ayuda, y el foco en el primer campo inválido, en los tres motores.
- Escribir un valor válido después del envío quita el error; uno todavía inválido actualiza el mensaje; `form.reset()`
  limpia.
- `setCustomValidity` muestra su texto; el `error` de la app gana con su ayuda.
- Lo mismo en `DateInput`, `TimeInput` y `Select` (si se acepta el alcance de los cuatro).
- Galerías de axe, contraste y alto contraste con el estado de error nativo.

## Actualización (2026-12-05): implementación

Hecho con el alcance de los cuatro componentes (cinco controles: `TextFieldInput`, `TextFieldTextarea`, `DateInput`,
`TimeInput` y `Select`). Lo que quedó resuelto al implementar:

- **Un hook común, `useNativeValidation`** (`src/internal/native-validation.ts`): la lógica es la misma sobre un control
  nativo, visible u oculto. El `TextField` guarda el estado en el contenedor, que es el que pinta el error; sin
  `TextFieldSupporting`, una línea de ayuda propia entra en el `aria-describedby`.
- **El foco lo mueve matekit:** con el `invalid` cancelado, **ningún motor** enfoca el control (Chrome, Firefox y WebKit,
  con `requestSubmit()`, el botón de enviar y `form.reportValidity()`; `docs/motores.md`, 2026-12-05). Va al primer
  inválido de `form.elements` (con `willValidate && !validity.valid`: `:invalid` lo cumple también un `<fieldset>`), y
  también con el `reportValidity()` del propio control, como material-web. El mensaje se pinta antes de enfocar
  (`flushSync`), así el lector lo lee como descripción al llegar.
- **`checkValidity()` no marca nada:** su `invalid` es confiable y cancelable, indistinguible del de un envío. El hook
  envuelve `checkValidity()` del control y del formulario (una vez por elemento, en la instancia y no en el prototipo,
  devolviendo lo mismo), como material-web; sin esto, una app que lo llama para habilitar su botón marcaría los campos
  antes del primer envío.
- **Revalidación:** en cada render (el valor de un control oculto llega por props), después del `onChange` de la app (que
  puede llamar a `setCustomValidity`), ante cualquier `invalid` del formulario (escuchado en captura) y en `submit`. Así
  un campo que ya es válido limpia su error cuando otro campo frena el envío, una limitación que material-web documenta.
- **El `onInvalid` de la app se llama siempre, antes;** si la app cancela el evento, matekit igual muestra el error.
- **El punto 5 se corrigió:** la burbuja no se recupera en un campo de matekit con `noValidate` y `reportValidity()`
  (el campo cancela también ese `invalid`, como material-web); la forma es un `<input>` común. Decidido con el autor el
  2026-12-05 (la alternativa, no cancelar con `noValidate`, rompía el uso de `reportValidity()` para mostrar el error en
  el campo).
- **Fuera del alcance en esta entrega:** `TimeScroll` y `DatePicker`, sumados después (ver la actualización del
  2026-12-06).
- **Pruebas:** `TextFieldValidation.test.tsx` (10), 3 en cada uno de `DateInput`, `TimeInput` y `Select`,
  `src/test/form-validation.test.tsx` (2: formulario mixto con el foco en el primer inválido de cualquier tipo, y un
  control nativo ajeno que conserva su burbuja) y las galerías de axe, contraste y alto contraste. Falsificado quitando
  `preventDefault`, el foco, el `reset`, la revalidación en el render, el envoltorio de `checkValidity()` y la búsqueda
  del primer inválido: falla alguna prueba en cada caso.

## Actualización (2026-12-06): `TimeScroll` y `DatePicker`

Sumados en la `0.5.0` (decisión del autor) con el mismo hook (`useNativeValidation`): sin burbuja, foco al primer
inválido del formulario, el error se va al elegir un valor, `form.reset()` lo limpia y el `onInvalid` de la app se llama
antes. Sin API nueva.

- **`TimeScroll`**, como `TimeInput`: ya tenía estado de error (el borde de 2 en Error de las ruedas, ADR-0043). El error
  del navegador pone `data-error` y `aria-invalid` en las dos ruedas, y el `validationMessage` va en
  `TimeScrollSupporting` o, sin ella, en una línea de ayuda propia en su `aria-describedby`. El `error` de la app gana.
- **`DatePicker`**: no tenía estado de error, y ni el kit (`05-medidas.md` § Date picker) ni Compose lo dibujan; Compose
  pone el error solo en el `supportingText` del modo de texto. Se resolvió con lo más chico: una línea de ayuda propia
  debajo de la grilla, como la de `TimeInput` sin su parte (Body Small en `error`, 4 arriba y 16 a los lados). Existe
  solo con el error y no aporta ancho al calendario (`fit-content`: un mensaje largo lo ensanchaba de 360 a 414 y ahora
  se parte). Describe solo la parada de Tab (el día o el año que recibe el foco), para no repetirse en cada flecha. Sin
  borde ni color de error en los días, sin `aria-invalid` (ni `grid` ni `button` lo admiten en ARIA 1.3), sin prop
  `error` ni parte de ayuda: un texto propio de la app va con `setCustomValidity` sobre `inputRef`.
- **Pruebas:** 3 en `TimeScroll.test.tsx`, 3 en `DatePicker.test.tsx`, los dos en el formulario mixto de
  `form-validation.test.tsx` más una prueba del foco entre ellos, y las galerías de axe, contraste y alto contraste
  (30 pruebas en rojo antes del cambio). Falsificado cambiando el color de la línea, quitando la descripción de las
  ruedas y quitando el `inline-size: 0`: falla alguna prueba en cada caso.

