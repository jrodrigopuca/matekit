# ADR-0058: El calendario pegado al campo de fecha (el "docked" del kit): `DateInputCalendar` y `DatePicker variant="docked"`

- Status: accepted (2026-12-06, por el autor, con las cinco decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0052](0052-date-picker-calendario-con-grilla-apg-valor-yyyy-mm-dd-entrada-de-texto-con-mascara-e-intl-despues-de-hidratar.md)
  (`DatePicker`, `DateInput` y `DatePickerDialog`; el docked quedó "para después"),
  [ADR-0056](0056-dateinputtrailing-un-icono-o-boton-al-final-del-campo-de-fecha.md) (`DateInputTrailing`; su punto 3
  dejó el docked con su propio ADR), [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes),
  [ADR-0007](0007-menu-popover-y-anchor-positioning.md) y
  [ADR-0021](0021-tooltip-nombre-descripcion-y-rich-con-acciones.md) (capas ancladas: Popover API, anchor positioning y su respaldo).
- Drivers:
  - Pedido del autor del 2026-12-06, después de cerrar la `0.5.0` (M47 lo anotó en "Después"): el patrón completo de una
    fecha en un formulario de escritorio, el campo con el calendario debajo. Hoy la app lo arma con `DateInputTrailing`
    y un `DatePickerDialog` modal (el ejemplo "With a calendar button").
- Fuentes:
  - **Kit** (`Docked input date picker [desktop]`, `51954:18567`, extraído el 2026-12-06 en
    `docs/research/05-medidas.md` § Date picker): un `Text field` delineado con el formato como ayuda y un icon button
    estándar con `calendar_today` al final; debajo (7 por debajo de la ayuda), una tarjeta de 360, radio 16, `Surface
    Container High`, **sin elevación**. Tres vistas:
    - **Day:** una fila de selección de 64 con dos selectores, el del mes (‹ "Aug ▾" ›) al inicio y el del año
      (‹ "2025 ▾" ›) al final; la grilla del modal (seis semanas de 48); Cancel y OK.
    - **Month y Year:** la fila de selección con solo el selector activo (el otro al 38 %) y un borde inferior
      `Outline Variant`; una lista que se desplaza, con ítems de 48 (Body Large, un lugar de 24 al inicio) y el elegido con
      `check` y la capa `On Surface` al 8 %.
    - Lleva la marca **[desktop]**: el kit no lo propone para el teléfono, donde está el modal.
  - **Compose** (`material3`, leído el 2026-12-06): **no tiene un date picker docked.** `DatePicker` solo tiene los modos
    `DisplayMode.Picker` e `Input`, y su vista de años es una grilla (`LazyVerticalGrid`), no una lista; ninguna fuente
    del paquete menciona "docked". No hay comportamiento que copiar: lo visual sale del kit y lo demás de matekit (capas
    ancladas) y de APG.
  - **APG** (Date Picker Dialog): el calendario es un diálogo con la grilla de fechas; el foco entra a la fecha elegida al
    abrir y vuelve al botón que lo abrió al cerrar; Escape cierra sin cambiar el valor.

## Decisión propuesta

1. **`DatePicker variant="docked"`:** la variante del calendario que dibuja el kit para el docked, reusable sola.
   - La fila de selección del docked: el mes y el año con su propio anterior y siguiente, y cada uno con un "menu button"
     que abre su lista.
   - Las vistas de meses y de años como **listas** (ítems de 48, el elegido con `check`), en lugar de la grilla de años del
     modal.
   - Sin encabezado, como en el kit. El resto (valor, `min`/`max`, `isDateDisabled`, teclado de la grilla, idioma) es el
     del `DatePicker` de hoy.
2. **Una parte nueva del `DateInput`, `DateInputCalendar`:** dibuja el botón de calendario al final del campo (en el lugar
   de `DateInputTrailing`) y, al tocarlo, abre debajo del campo una capa no modal (Popover API, anclada como `Menu` y
   `Tooltip`, ADR-0007) con el `DatePicker variant="docked"` y Cancel y OK.
   ```tsx
   <DateInput name="start" value={date} onValueChange={setDate}>
     <DateInputLabel>Start date</DateInputLabel>
     <DateInputCalendar />
   </DateInput>
   ```
   - **Borrador y confirmación, como el kit:** elegir un día cambia un borrador; OK lo pasa al campo y cierra; Cancel,
     Escape o tocar afuera cierran sin cambiar el valor.
   - **Foco (APG):** al abrir, a la fecha elegida (o a hoy) de la grilla; al cerrar, de vuelta al botón. El calendario es
     un `role="dialog"` no modal con nombre (el del campo).
   - **Textos por defecto** en un `strings.ts` (el nombre del botón, Cancel y OK), cada uno con su prop.
3. **En una ventana compacta, el modal en lugar del docked** (el kit lo marca [desktop]): por debajo de 600 de ancho,
   el mismo botón abre un `DatePickerDialog` con el calendario de siempre, como `Dialog view="auto"` elige entre básico y
   pantalla completa. La app no escribe nada distinto.
4. **Dos entregas:** primero el `DatePicker variant="docked"` (lo visual y el teclado de las listas), después
   `DateInputCalendar` (la capa, el borrador, el foco y el cambio a modal).

## Opciones descartadas

- **Un componente aparte (`DateField`)** que junte campo y calendario: duplica la API del `DateInput` (valor, validación,
  partes) para sumarle una capa. Como parte, el `DateInput` sigue siendo el único campo de fecha.
- **Que la app arme la capa** con `DateInputTrailing`, un `Popover` propio y el `DatePicker`: es lo que pasa hoy con el
  diálogo, y el docked suma lo difícil (anclar, cerrar al tocar afuera, el foco, el cambio a modal) que la librería ya
  resuelve para `Menu`.
- **El docked también en el teléfono:** el kit no lo dibuja ahí, y una tarjeta de 360 debajo de un campo no entra con el
  teclado abierto.
- **Sin Cancel y OK** (elegir y cerrar): el kit los pone, y con ellos navegar meses y años no cambia el campo.

## Consecuencias

- El `DatePicker` suma una variante, y el `DateInput` una parte cliente. `DateInputTrailing` sigue para otros botones.
- mk-mail puede cambiar el `DatePickerDialog` de "New event" por `DateInputCalendar`.
- Los días de los meses vecinos siguen vacíos (decisión del ADR-0052), aunque el kit los dibuje en gris.

## Decisiones abiertas (para el autor)

1. **`DatePicker variant="docked"`** con las listas de meses y años del kit. Recomiendo esto.
2. **`DateInputCalendar` como parte del `DateInput`**, que trae el botón y la capa. Recomiendo esto.
3. **El modal en una ventana compacta** (por debajo de 600). Recomiendo esto, por la marca [desktop] del kit.
4. **Borrador con Cancel y OK**, como el kit. Recomiendo esto.
5. **Dos entregas** (la variante, después la capa). Recomiendo esto.

## Pruebas previstas

- Medidas contra el kit: la tarjeta (360, radio 16, sin sombra, 7 debajo de la ayuda), la fila de 64, los selectores y el
  menu button, las listas (ítems de 48, `check`, la capa al 8 %), en los tres motores.
- Teclado: la grilla como hoy; en las listas, flechas, Inicio, Fin y Enter (APG listbox); el menu button abre y cierra
  su lista.
- La capa: abre debajo del campo (y arriba si no entra), el foco entra a la fecha y vuelve al botón; OK cambia el valor
  y Cancel, Escape y tocar afuera no; por debajo de 600 abre el diálogo modal.
- Galerías de axe, contraste y alto contraste.

## Actualización (2026-12-06): implementación de la entrega A

`DatePicker variant="docked"`, en el mismo componente que el modal: la grilla, su teclado, el foco itinerante, los
anuncios, `Temporal`, `Intl` (suma `monthNames` en `src/internal/date.ts`), la validación nativa y el HTML del servidor
son los de siempre.

- **Superficie:** el calendario docked pone su propia tarjeta (360, radio 16, `Surface Container High`, sin elevación),
  porque se usa suelto; el modal sigue sin superficie (la pone el `Dialog`). La capa de la entrega B será la tarjeta: anula
  la del calendario con su selector (como el `DatePickerDialog` con el modal) y pone Cancel y OK debajo (56; la vista de
  días queda en 404 + 56 = 460, como el kit; las listas, 428, sin acciones, se distinguen por `data-view`).
- **Fila de 64** con dos selectores sin relleno lateral. Cada flecha (`IconButton` de 40) va centrada en una pista
  `minmax(40px, 48px)`: el 48 del kit y, en un contenedor angosto (308 a 390 de ventana), sin salirse de la tarjeta. Por
  debajo de unos 295 de fila las zonas táctiles se superponen (el docked es de escritorio; B pasa al modal por debajo de
  600).
- **Listas:** `role="listbox"` con foco itinerante en las opciones (como la grilla de años), búsqueda por letra con
  `typeahead.ts`, y Escape que vuelve a los días con el foco en el menu button (sin propagarse). El selector inactivo es
  el menu button deshabilitado sin flecha (al 38 % de `On Surface`, la convención de lo deshabilitado; exento de WCAG
  1.4.3 por estar deshabilitado); las flechas quedan con `visibility: hidden`.
- **Límites:** se deshabilitan los meses fuera de `min`/`max` y los que no tienen ningún día elegible (`isDateDisabled`
  se llama solo con la lista de meses abierta, hasta 366 veces). La lista de años va de `min` a `max`, como la grilla del
  modal, y se desplaza para dejar el elegido a la vista; no se le pregunta a `isDateDisabled` por cada año.
- **API:** `variant` (`modal` por defecto); `previousYearLabel`, `nextYearLabel`, `monthsLabel`, `formatMonthMenuLabel`
  y `formatYearMenuLabel` (los dos últimos son funciones, para que el nombre empiece por el texto visible, WCAG 2.5.3);
  `DatePickerMonthChangeReason` suma `previous-year`, `next-year` y `month` (un `switch` exhaustivo de la app necesita
  los casos nuevos: en el CHANGELOG).
- **Diferencias con el kit:** sin Cancel y OK (son de la entrega B); días vecinos vacíos (ADR-0052); ítems a todo el ancho,
  sin el hueco de la barra de desplazamiento propia del kit; la lista de años desde `min` (en el kit empieza en el año
  actual, como ejemplo); el selector inactivo como botón deshabilitado y no texto suelto.
- **Pruebas:** 17 en `DatePicker.test.tsx` (fallaban todas antes) y las galerías de axe, contraste y alto contraste con las
  tres vistas, en los tres motores. Falsificado con el selector en `display: flex` (las flechas pierden sus 4) y la capa
  del elegido al 10 %. Comparado con la captura del kit: "Aug" en x 56, el `check` en 28, el texto de los ítems en 56, el
  borde y el 8 + 336 + 20 de las listas coinciden.

## Actualización (2026-12-06): implementación de la entrega B

`DateInputCalendar`, un organismo que es parte del `DateInput`: el `DateInput` (molécula) no puede importarlo (ADR-0002),
así que su módulo se registra al cargarse (`registerDateInputTrailingPart`) y el campo lo pone justo después del input
en el DOM, como a `DateInputTrailing`, escrito en el orden que sea. Del campo lee, por un contexto interno, el valor, los
límites (`min`, `max`, `isDateDisabled`), `locale`, `today`, `disabled`, el id de la etiqueta y el ancla. El registro
sobrevive al tree shaking: el paquete marca como efectos solo el CSS, pero el módulo entra al bundle cuando la app usa
`DateInputCalendar` y la llamada corre al evaluarlo (comprobado en `dist/`).

- **Botón:** `IconButton` estándar con `calendar_today` en el lugar de 48 de `DateInputTrailing` (su clase: color de error
  incluido), `aria-haspopup="dialog"`, `aria-expanded` y `aria-controls`; un campo deshabilitado lo deshabilita, y si se
  deshabilita con la capa abierta, la cierra.
- **Capa docked:** `popover="manual"` con `role="dialog"`, no modal, nombrada por la etiqueta del campo (`aria-labelledby`;
  el `<label>` del `DateInput` lleva siempre un id). Anclada al contenedor del campo como el `Menu` (`position-area:
  block-end span-inline-end`, `flip-block` y `flip-inline`), con `margin-block-start: 7px` con anchor positioning y, sin
  él, `placeNextTo` con `gap: 7`. La capa es la tarjeta (360, radio 16, `Surface Container High`, sin sombra): anula la
  superficie del calendario docked y pone Cancel y OK (56, relleno 4, 12, separación 8, botones de texto Small), ocultos con
  `:has()` fuera de la vista de días: 460 y 428, como el kit. Un fundido con el resorte rápido de efectos (el kit no dibuja
  movimiento).
- **Borrador:** arranca en el valor al abrir (el calendario se monta de nuevo en cada apertura); OK lo pasa al campo con el
  `onValueChange` del `DateInput` y el clic (`DateInputChangeEvent` suma `MouseEvent<HTMLButtonElement>`, en el
  CHANGELOG); Cancel, Escape, un clic afuera y Tab fuera de la capa cierran sin cambiarlo. Escape en una lista vuelve a los
  días (no se propaga).
- **Foco:** al abrir, la parada de Tab de la grilla (la fecha elegida o hoy); al cerrar, el botón, salvo que la persona lo
  haya llevado a otro control (Tab fuera, o un clic en un control enfocable), que se respeta: devolverlo le robaría el foco
  a lo que eligió. El botón se enfoca antes de abrir, así el modal le devuelve el foco también en el WebKit de macOS.
- **Ventana compacta:** menos de 600 de ancho **o de 480 de alto** (`WINDOW_WIDTH.medium` y `WINDOW_HEIGHT.medium`, los
  cortes de `Dialog view="auto"` y del `NavigationSuite`; el alto se sumó porque la tarjeta de 460 no entra en un teléfono
  acostado), por media query y decidido al abrir (docked contra modal cambia la estructura, popover o `showModal`, y no
  cambia con la capa abierta para no perder el borrador): un `DatePickerDialog` modal con "Select date", el
  `DatePickerHeadline` del borrador, el calendario `modal`, Cancel y OK; sin el botón de modo de texto (el campo ya lo es).
- **API:** `open`, `defaultOpen`, `onOpenChange(open, reason)` con `DateInputCalendarOpenChangeReason` (`trigger`,
  `confirm`, `cancel`, `escape`, `outside`, `focus-out`, `scrim`, `native`); `firstDayOfWeek`; textos `label`,
  `cancelLabel`, `confirmLabel` y `headline` en `strings.ts`.
- **Ejemplos:** "Docked calendar" es el camino recomendado; el de antes pasa a "Your own calendar button" (mismo id), para
  quien quiere siempre el modal con su modo de texto.
- **Diferencias con el kit:** el campo no queda en su estado Focused mientras la capa está abierta (el foco está en la
  grilla); días vecinos vacíos (ADR-0052); sin Clear (oculto en el kit).
- **Pruebas:** 27 en `DateInputCalendar.test.tsx` y las galerías de axe (docked y modal), contraste y alto contraste con la
  capa abierta, en los tres motores. Se escribieron junto con el código, no antes: contra una versión vacía del componente
  fallaban 24 de las 25 de entonces (la otra comprueba algo que también es cierto sin la parte). Falsificado con el margen
  en 8 y con las acciones visibles en las listas. Comparado con la captura del kit en el sitio construido a 1440 (capa a 7,0
  de la ayuda, 360 × 460) y a 390 (el modal).

## Actualización (2026-12-06): dos arreglos al usarlo en mk-mail (para la 0.6.1)

- **El borrador arranca en el valor solo si se puede elegir:** una fecha del campo fuera de `min`–`max` o rechazada por
  `isDateDisabled` (escrita a mano, con su error) llegaba al borrador; la cabecera del modal la mostraba y el calendario
  abría en un mes sin días elegibles. Ahora abre en el mes de hoy, sin fecha elegida, y OK no escribe nada. Prueba en
  `DateInputCalendar.test.tsx` (fallaba: la cabecera decía "Mon, Jan 5").
- **El modal de la ventana compacta, dentro de un formulario de un `Dialog`, le pedía cerrar al `Dialog` de afuera** al
  cerrarse (React propaga el `onClose` del `<dialog>` por el árbol de componentes). Arreglado en `useModalDialog`
  (`src/internal/modal-dialog.ts`, actualización del ADR-0025), no acá: valía para cualquier diálogo modal anidado.

