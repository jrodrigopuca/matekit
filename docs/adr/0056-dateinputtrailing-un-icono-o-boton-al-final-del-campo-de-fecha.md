# ADR-0056: `DateInputTrailing`, un icono o botón al final del campo de fecha

- Status: accepted (2026-12-06, por el autor, con las tres decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0052](0052-date-picker-calendario-con-grilla-apg-valor-yyyy-mm-dd-entrada-de-texto-con-mascara-e-intl-despues-de-hidratar.md)
  (el `DateInput`, que compone el `TextField` delineado; el "docked" quedó para después),
  [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres planos),
  [ADR-0054](0054-errores-de-validacion-del-navegador-en-el-campo-como-error-de-material.md) (el error en el campo).
- Drivers:
  - **M44, punto 4 de la `0.5.0`** (hallazgo 39 de mk-mail, 2026-12-05): en "New event", el botón que abre el calendario
    no puede ir dentro del campo, porque `DateInput` solo acepta `DateInputLabel` y `DateInputSupporting`. mk-mail lo pone
    al lado, en una fila propia (`components/groups/EventDialog.tsx`, `.event-date` en `app/app.css`), con 4 px de
    margen arriba para alinearlo con los 56 del campo y no con la ayuda.
- Fuentes:
  - **Kit:** el `Text field` tiene iconos a los dos lados: un icon button Small de área 48, visible 40, icono 24
    (`docs/research/05-medidas.md` § Text field); en error, el icono final se pinta en `Error`. Además, la página Date &
    time pickers trae un **`Docked input date picker [desktop]`** (`51954:18567`): un campo de fecha con el icono de
    calendario al final que abre el calendario pegado debajo. Se nombró al leer la página el 2026-12-02, pero sus medidas
    no están extraídas.
  - **Compose** (leído el 2026-12-06): no tiene un campo de fecha con icono. Su `DateInput` es interno
    (`DateInputContent`, `DateInputTextField` en `DateInput.kt`) y solo aparece como el modo de texto de `DatePicker`; los
    ejemplos de la librería (`DatePickerSamples.kt`) no ponen un icono en un campo. La cita de la evaluación técnica (un
    `OutlinedTextField` con icono final que abre el `DatePickerDialog`) no está en la librería: es un patrón de app.
  - **matekit hoy:** el `TextField` ya tiene `TextFieldTrailing` (área de 48, color de error en el icono o el
    `IconButton` estándar, `src/molecules/TextField/TextFieldSlots.tsx`), y el `DateInput` compone ese `TextField`.

## Decisión propuesta

1. **Una parte nueva, `DateInputTrailing`,** con nombre plano como `DateInputLabel` y `DateInputSupporting` (ADR-0002).
   Se ubica como el icono final del `TextField`: el mismo lugar de 48, el mismo color en error y el mismo trato con el
   campo deshabilitado (la app pasa `disabled` al `IconButton`). Es universal, como `TextFieldTrailing`.
   ```tsx
   <DateInput name="date" value={date} onValueChange={setDate}>
     <DateInputLabel>Date</DateInputLabel>
     <DateInputTrailing>
       <IconButton label="Choose from calendar" aria-haspopup="dialog" onClick={openPicker}><TodayIcon /></IconButton>
     </DateInputTrailing>
   </DateInput>
   ```
2. **matekit no trae un "botón de calendario" armado:** la app compone el `IconButton`, el icono y el `DatePickerDialog`,
   como ya hace en el modo de texto del diálogo. La página del Date picker suma un ejemplo con ese armado ("With a
   calendar button").
3. **Solo la parte del campo.** El calendario pegado debajo del campo (el `Docked input date picker` del kit) es otra
   pieza: necesita las medidas del kit, que no están extraídas, y su propio ADR. Queda en el plan para después.
4. **Orden en el DOM:** el botón va después del input, como en el `TextField` (el orden de Tab sigue al visual). El texto
   que escribe la persona no cambia por tener un icono: el campo sigue midiendo 280 y el área del texto se achica.

## Opciones descartadas

- **Aceptar `TextFieldTrailing` como hijo del `DateInput`:** funciona, pero mezcla partes de dos componentes; el resto de
  la API del `DateInput` tiene sus propias partes.
- **Un `DateField` con el calendario incluido:** decide por la app cómo se abre el calendario (diálogo o pegado) y
  duplica lo que ya existe. Se puede reconsiderar junto con el docked.

## Consecuencias

- mk-mail quita la fila `.event-date` y pone el botón dentro del campo.
- La API del `DateInput` suma una parte; nada cambia para quien no la usa.

## Decisiones abiertas (para el autor)

1. **El nombre y la forma:** `DateInputTrailing`, una parte propia. Recomiendo esto.
2. **Sin botón de calendario armado:** la app lo compone, con un ejemplo en la documentación. Recomiendo esto.
3. **El docked (calendario pegado) después,** con sus medidas extraídas del kit y su propio ADR. Recomiendo esto. Extraerlas
   necesita el conector de Figma, que tiene límite de uso.

## Pruebas previstas

- El botón queda en el lugar de 48 al final del campo (medidas contra el `TextField`), después del input en el DOM y en el
  orden de Tab.
- En error (nativo, propio o de la app), el icono o el `IconButton` estándar toma el color de error.
- Con el campo deshabilitado, la documentación pide `disabled` en el botón.
- Galerías de axe, contraste y alto contraste con el icono.

## Actualización (2026-12-06): implementación

Hecho tal como está decidido. Lo que quedó resuelto al implementar:

- **Sin CSS nuevo:** `DateInputTrailing` (`src/molecules/DateInput/DateInputSlots.tsx`, universal) dibuja un `<span>` con la
  clase `mk-text-field-trailing`, así que el lugar de 48, el relleno de 4 del texto y los colores en reposo, error, hover y
  deshabilitado salen de `text-field.css`: un cambio futuro de `TextFieldTrailing` lo hereda. `mk-date-input-trailing` es
  solo un gancho, sin reglas.
- **Reparto:** el `DateInput` toma la parte de sus hijos directos o de dentro de fragmentos (`splitTrailing`, el mismo
  mecanismo que `splitBarParts` del `SearchBar`, M1) y la pone justo después del input, antes de la etiqueta y la ayuda:
  el DOM, el orden de Tab y el HTML del servidor siguen al visual aunque la app la escriba antes. Envuelta en un componente
  propio no se reconoce, pero igual queda después del input. Sin aviso de parte fuera de su padre: es universal y no tiene
  contexto, como `TextFieldTrailing`.
- **Los tres errores** (fecha inválida, `required` vacío al enviar, `error` de la app) pintan el icono sin código propio:
  el `DateInput` ya los pasa al `error` del `TextField`.
- **Pruebas:** `DateInputTrailing.test.tsx` (11: medidas iguales a un `TextField` con `TextFieldTrailing`, orden en el DOM,
  en Tab y en el HTML del servidor, props, y colores con `roleColor` en reposo, en los tres errores y deshabilitado), y las
  galerías de axe, contraste (24 combinaciones) y alto contraste. Fallaban las 11 con un `<span>` sin la clase ni el
  reparto. Falsificado quitando el color de error del bloque `[data-error]` y cambiando el orden del reparto.
- **El docked** queda en el plan (M47, "Después"), con la extracción de sus medidas del kit como requisito.

