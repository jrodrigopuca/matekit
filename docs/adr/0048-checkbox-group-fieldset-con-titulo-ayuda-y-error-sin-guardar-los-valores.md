# ADR-0048: `CheckboxGroup` como `<fieldset>` con título, ayuda y error, sin guardar los valores

- Status: accepted (2026-11-30)
- Contexto: hallazgo M25 de mk-mail (`mk-mail/docs/matekit-findings.md` § 24): para "Accounts that notify" (varias
  `Checkbox`) no hay equivalente de `RadioGroup` + `RadioGroupLabel` con texto de ayuda o de error; la app usó
  `<fieldset>`/`<legend>` nativos, un texto de ayuda que pasa a error y `error` en cada casilla
  (`components/settings/SettingsPane.tsx:273`).
- Fuentes: el kit no tiene un grupo de casillas (página Checkbox: solo la casilla, `docs/research/05-medidas.md`);
  Compose tampoco (`Checkbox` y `TriStateCheckbox`; el grupo se arma con `Column` y `Modifier.selectableGroup()`,
  que es de los radios). Para el comportamiento: `@material/web` (`docs/components/checkbox.md`) solo habla de la
  etiqueta de cada casilla; el ejemplo de casillas de la guía WAI-ARIA APG ("Checkbox") agrupa las casillas en un
  `group` nombrado; React Aria (`CheckboxGroup`, de memoria, sin releer hoy) pone la descripción y el error en el
  grupo y `aria-invalid` en cada casilla. ARIA 1.2 no admite `aria-invalid` en el rol `group`.
- Drivers: coherencia con `RadioGroup` (ADR-0012) y con los textos de ayuda de `TextField`; que `disabled` alcance
  a cualquier casilla de adentro; no inventar medidas ni colores que el kit no trae; no cambiar cómo se maneja el
  estado de una `Checkbox`.
- Opciones consideradas:
  1. **Solo documentación** (`<fieldset>` nativo con clases propias). Sin el error repartido ni el id de la ayuda.
  2. **Grupo que guarda los valores** (`value: string[]`, `onValueChange`, como `CheckboxGroup` de React Aria o
     de MUI). Más API de la que se pidió y una segunda forma de controlar una casilla (su `checked` y el del grupo).
  3. **`<fieldset>` con título, ayuda y error, sin los valores** (elegida).
- Decision:
  - **`CheckboxGroup`** (molécula cliente, `src/molecules/Checkbox/CheckboxGroup.tsx`): un `<fieldset>` (rol
    implícito `group`) con `error`, `disabled` (el nativo del `fieldset`) y `orientation` (`vertical` por defecto,
    `horizontal` en fila que se parte), y `ref` al `fieldset`. Cliente por el contexto: reparte `error` a sus
    casillas (`aria-invalid` y el aspecto de error del `Checkbox`, salvo una casilla con su propio `error`) y recibe
    el id de la ayuda, como `TextField`.
  - **`CheckboxGroupLabel`**: el `<legend>`, que nombra el grupo (sin él, `aria-label` o `aria-labelledby`).
  - **`CheckboxGroupSupporting`**: un `<div>` debajo, que pasa a ser la descripción del grupo (`aria-describedby` en
    el `fieldset`, sumado al que pase la app) y toma el color de error con `error`; el mensaje lo cambia la app. Fuera
    de un grupo, `MK_PART_OUTSIDE_PARENT`.
  - Cada `Checkbox` sigue siendo dueña de su `checked`, `name` y `value` (como casillas del mismo `name` en un
    formulario HTML).
  - Aspecto sin dato del kit: el título como `RadioGroupLabel` (Body Medium, `on-surface-variant`), la ayuda como
    `TextFieldSupporting` (Body Small, `on-surface-variant`; `error` en error), los dos a 4 del inicio (el borde del
    área táctil de las casillas); deshabilitado, `on-surface` al 38 % (en alto contraste, `GrayText`).
- Tradeoff accepted: en el HTML del servidor el `fieldset` sale sin `aria-describedby` hasta que la ayuda registra su
  id (como `TextField`); el nombre por `<legend>` sí está desde el principio. El grupo no valida (por ejemplo "al
  menos una"): la app decide `error`, como en `TextField`.
- Revisit if: una app necesita los valores en el grupo (opción 2), o `RadioGroup` pide ayuda y error: entonces dar al
  `RadioGroup` un `RadioGroupSupporting` con esta misma forma.
- Evidencia: `src/molecules/Checkbox/CheckboxGroup.test.tsx` (9 pruebas: rol, nombre y descripción, ids propios,
  error repartido y su excepción, aspecto, `disabled`, orientación, props y `ref`, parte fuera del grupo; fallaban
  todas antes: el módulo no existía); galerías en `a11y.test.tsx`, contraste del título y de la ayuda (con y sin error)
  en `contrast.test.tsx` y `GrayText` en `forced-colors.test.tsx`. Falsificado dejando el contexto sin el `error`
  del grupo (falla la prueba de error). Rodeo de mk-mail que se puede quitar: el `fieldset`/`legend` propio de
  `components/settings/SettingsPane.tsx:273`.
- Actualización (2026-12-02, M29 del plan): se cumplió la segunda condición del "Revisit if": `RadioGroup` tiene
  `error` y `RadioGroupSupporting` con esta misma forma (ADR-0012, actualización de la 0.3.0), con una diferencia
  justificada: `aria-invalid` va en el `radiogroup` (ARIA 1.2 lo admite ahí) y no en cada radio.
