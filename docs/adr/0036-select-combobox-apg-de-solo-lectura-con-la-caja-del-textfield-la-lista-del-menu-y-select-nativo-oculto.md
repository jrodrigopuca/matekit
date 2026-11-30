# ADR-0036: Select como combobox APG de solo lectura con `aria-activedescendant`, la caja del TextField, la lista con el CSS del Menu y un `<select>` nativo oculto para el formulario

- Status: accepted (2026-11-29)
- Actualización (2026-11-29, decidido con el autor: partes, como el TextField): la primera versión
  llevaba `label`, `supportingText` y `leadingIcon` como props del `Select` (una excepción al
  ADR-0002, con las opciones como hijos directos). Se cambió a partes con los nombres y la conducta de
  las del TextField (`SelectLabel`, `SelectLeading`, `SelectSupporting`) y la lista como parte
  (`SelectContent`), sin excepción al ADR-0002. Con el mismo cambio, el texto del valor se calcula en
  el render desde los hijos (antes se leía del DOM y el HTML del servidor salía vacío).
- Actualización (2026-11-29, revisión del autor del ADR-0039): el título del grupo deja de ser la prop
  `label` del `SelectGroup` y pasa a ser la parte `SelectGroupLabel`, por la misma decisión de "partes,
  como el TextField" (y como `MenuGroupLabel`); la prop se quitó sin período de transición (el paquete no
  está publicado). `SelectGroupLabel` y `MenuGroupLabel` se construyen sobre una base interna común
  (`src/internal/group-label.tsx`, clase `mk-group-label` en `src/internal/group-label.css`), que no es
  pública: ver el ADR-0039.
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes con nombres planos,
  como el TextField), [ADR-0003](0003-componentes-universales-e-interactivos.md)
  (cliente), [ADR-0007](0007-menu-popover-y-anchor-positioning.md) (popover anclado y su respaldo),
  [ADR-0026](0026-search-combobox-apg-con-activedescendant-vista-docked-o-pantalla-completa-por-ventana.md)
  (el otro combobox, con `aria-activedescendant`), [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md)
  y [ADR-0035](0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md) (reutiliza
  `MK_FIELD_UNNAMED`), [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (nombres de la API).
- Drivers:
  - Ítem 32 del plan, de la revisión de UX/UI (`docs/research/12-revision-ux-ui.md` § T1): no había
    campo para elegir de una lista cerrada; `#examples` lo imitaba con un Button y un Menu (no se veía
    como los campos de al lado, sin ayuda ni error, "Consulta, botón" para el lector y sin `name`).
  - El kit no trae Select (`docs/research/05-medidas.md` § "Select (sin componente en el kit)"): caja
    del Text field y elemento de menú Expressive. Compose: `ExposedDropdownMenu.kt` (commit
    `76990c62ac`, 2026-11-24): `TrailingIcon` (ArrowDropDown girada 180° abierta), `matchAnchorWidth`,
    `ItemContentPadding` de 16 y `calculateMaxHeight` (el lado con más lugar menos 48 de margen).
  - `@material/web` `docs/components/select.md` (commit `12ec8884a6`, 2026-08-03): `required`,
    participación en el formulario, `reset()`, `validity`/`setCustomValidity`, `error` que la app pone.
  - WAI-ARIA APG, "Select-Only Combobox" (consultado el 2026-11-29).
- Decision:
  - **API por partes, como el TextField** (ADR-0002): `Select` es la caja (props nativas, `id` y `ref`
    al combobox; `className` y `style` a la caja) y sus hijos son las partes, ubicadas por clase en la
    grilla (el orden no importa): `SelectLabel` (como `TextFieldLabel`: etiqueta flotante y corte del
    outlined), `SelectLeading` (como `TextFieldLeading`, universal en `SelectSlots.tsx`),
    `SelectSupporting` (como `TextFieldSupporting`: descripción; con `error` en el `Select` toma el
    color de error y el mensaje se pone cambiando su contenido) y `SelectContent`, la lista, con
    `SelectOption` (`value`, `textValue`, `disabled`) y `SelectGroup` con su `SelectGroupLabel` (antes la prop `label`: ver la actualización de arriba). Props del `Select`:
    `variant` `filled`/`outlined`; `value`/`defaultValue`/`onValueChange(value, event)` (`''` es sin
    valor, como el `<select>` nativo; avisa solo si el valor cambia, y no en `form.reset()`, como el
    `change` nativo); `open`/`defaultOpen`/`onOpenChange(open, reason)` con `SelectOpenChangeReason` =
    `trigger` | `select` | `escape` | `tab` | `outside` | `focus-out` (el vocabulario del ítem 30);
    `error`, `disabled`, `required`, `name`, `form`, `placeholder` (como el de `TextFieldInput`, que
    es una prop), `onInvalid` e `inputRef` (el `<select>` oculto, para `setCustomValidity`). Las partes
    con contexto fuera de un `Select` lanzan `MK_PART_OUTSIDE_PARENT`; `SelectLeading`, universal, no
    (como `TextFieldLeading`).
    ```tsx
    <Select variant="outlined" name="subject" required value={v} onValueChange={setV}>
      <SelectLabel>Asunto</SelectLabel>
      <SelectContent>
        <SelectOption value="general">Consulta general</SelectOption>
        <SelectGroup>
          <SelectGroupLabel>Ventas</SelectGroupLabel>
          <SelectOption value="billing">Facturación</SelectOption>
        </SelectGroup>
      </SelectContent>
      <SelectSupporting>Respondemos en 48 horas</SelectSupporting>
    </Select>
    ```
  - **`SelectContent`** y no `SelectOptions` ni `SelectList`: es el nombre de la lista desplegable del
    Menu (`MenuContent`), cuyo CSS, anclaje y salida usa; también la parte que agrupa las opciones en
    Radix (`Select.Content`). La lista vive dentro de la caja en el DOM (un popover en la capa
    superior): los clics que suben desde ella se ignoran en la caja, y el hover de la caja excluye un
    `[popover]` hijo (`text-field.css`), porque Firefox pasa el `:hover` del popover a sus ancestros
    del DOM (Chrome y WebKit no; comprobado el 2026-11-29).
  - **Ids de las partes en el render**: el `Select` recorre sus hijos (y los de `SelectContent` y
    `SelectGroup`, a través de fragmentos) con `Children` e `isValidElement`; si encuentra
    `SelectLabel` o `SelectSupporting`, pone `aria-labelledby` y `aria-describedby` ya en el HTML del
    servidor. Una parte envuelta en un componente propio no se ve en el recorrido: registra su id al
    montar (como `TextFieldSupporting`).
  - **Combobox de solo lectura de APG con `aria-activedescendant`**: el foco se queda en el combobox
    (un `<div role="combobox" tabindex="0">`, como el ejemplo de APG) también con la lista abierta; la
    activa es `aria-activedescendant` más `aria-selected` (APG lo pone en la activa) y el foco visual
    del elemento de menú (capa al 10 % y anillo). Es lo que pide el patrón combobox (APG: "DOM focus
    remains on the combobox"), lo que hace Search (ADR-0026) y lo que deja el lector en el campo con su
    nombre; mover el foco a la lista sería el patrón menu button del Menu, que anuncia "menú" y
    elementos de acción, no una elección de valor. Un `<div>` y no un `<button>`: un `<input>` editable
    con `role="combobox"` se anuncia como editable (y con `readonly` queda fuera de la validación), y
    un `<div>` con `tabindex` se enfoca con clic y con Tab en los tres motores (WebKit de macOS no
    enfoca botones). El elegido se marca con `data-selected` (no `aria-checked`: el listbox es de
    selección simple).
  - **Teclado (APG)**: cerrado, Flecha abajo y arriba, Enter, Espacio y Alt+Flecha abajo abren en la
    elegida (o la primera), Inicio y Fin en los extremos, una letra en la que coincide. Abierto, las
    flechas recorren **sin dar la vuelta** (APG; el Menu sí la da, como pide APG para menús), Inicio,
    Fin, Re Pág y Av Pág (10) saltan, la búsqueda por letra (`src/internal/typeahead.ts`, sacada del
    Menu para compartirla) busca y un Espacio dentro de una búsqueda es parte del texto; Enter, Espacio
    y Alt+Flecha arriba eligen y cierran; Escape cierra sin cambiar (con `stopPropagation`, como el
    Menu dentro de un Dialog). Las deshabilitadas se saltean (como el `<select>` nativo y Search).
  - **Tab elige la activa y sigue** (APG, `tab`): el ejemplo de APG lo hace así y lo anota como
    diferencia con el `<select>` nativo, que cierra sin elegir. Se sigue a APG: es la guía de teclado
    del proyecto (CLAUDE.md), y quien recorrió con flechas hasta una opción espera quedarse con ella.
  - **Puntero**: un clic en la caja (etiqueta, iconos, borde) abre o cierra (`trigger`), en una opción
    la elige sin sacar el foco del combobox (se cancela el `mousedown` de la lista, como Search), afuera
    cierra (`outside`); el puntero sobre una opción la vuelve la activa (no quedan dos resaltadas).
  - **La lista no es un `MenuContent`**: usa su CSS (`.mk-menu`, `.mk-menu-item`: contenedor,
    filas de 48, Label Large, elegido en Tertiary Container con radio 12, animación de entrada y salida,
    alto contraste) y su posicionamiento (`placeNextTo`, `followAnchor`, `settleAnimations`), pero no su
    componente: `MenuContent` es `role="menu"`, mueve el foco a sus elementos y su teclado da la vuelta,
    y `MenuItem` es un `<button>` con `menuitem*`. Un `listbox` con `option` que no se enfocan necesita
    otra lógica, y compartirla con flags hubiera mezclado dos patrones de APG en un componente. Para el
    elegido, `menu.css` acepta también `[data-selected]`.
  - **Caja**: las clases del TextField sin copiar su CSS: `text-field.css` suma ganchos neutros para un
    control que no es un `<input>` (`.mk-text-field-control` con `:focus`, la raíz con
    `data-populated` para la etiqueta flotante y `data-disabled` para el deshabilitado). La etiqueta y
    el corte del outlined son el mismo marcado (un `<span>`, no un `<label>`: un `<div>` no es
    etiquetable, y el nombre va por `aria-labelledby`). El TextField no cambia.
  - **Lista anclada a la caja de 56** (no al campo con la ayuda), del mismo ancho: `position-area:
    block-end center` estirada, como la vista docked de Search (los tres motores coinciden, también en
    RTL). Alto máximo: lo que queda hasta el borde menos 48 (Compose), con un mínimo de cuatro filas
    (192): si abajo no entran, se da vuelta hacia arriba. `position-try-order: most-block-size` copiaría
    a Compose (el lado con más lugar), pero WebKit lo acepta y no lo aplica (sonda del 2026-11-29: lista
    de 46 px abajo con 698 libres arriba; Chrome y Firefox subían): el mínimo da lo mismo en los tres.
    La activa se mantiene a la vista moviendo `scrollTop` (`scrollIntoView` desplazaría también la
    página).
  - **Flecha**: `ArrowDropDownIcon` en el área final del TextField, girada 180° abierta con el resorte
    espacial por defecto, como el SplitButton (ADR-0032; Compose la gira sin animar); con movimiento
    reducido dura 0.
  - **Formulario con un `<select>` nativo oculto**: dentro de la caja, invisible (`opacity: 0`, sin
    puntero, debajo de todo), `aria-hidden` y `tabindex="-1"`, con `name`, `form`, `required`,
    `disabled` y dos opciones (vacía y el valor). Sonda del 2026-11-29 en Chrome, Firefox y WebKit
    (CLAUDE.md, "Motores"; desde el 2026-11-30, `docs/motores.md`), con tres candidatos:
    - `<input type="hidden">` + `setCustomValidity`: `willValidate` falso y el formulario se envía
      vacío en los tres (un `hidden` no participa de la validación). Descartado.
    - `<select>` y `<input>` de texto invisibles con `required`: los dos validan (`:invalid`,
      `checkValidity()` falso, evento `invalid`, envío frenado), dan el valor en `FormData`, quedan
      fuera si están deshabilitados, y el navegador los enfoca al fallar el envío: un `onFocus` que pasa
      el foco al combobox lo deja ahí en los tres. Se eligió el `<select>` por el mensaje: "Please select
      an item in the list." (Chrome, Firefox) / "Select an item in the list" (WebKit), en lugar de
      "Please fill out this field.", que no corresponde a una elección.
    - `form.reset()` lleva el `<select>` a su opción por defecto; el evento `reset` llega antes, así que
      el Select espera el reinicio (`setTimeout`) y vuelve a `defaultValue` (sin controlar) o deja el de
      la app (controlado, como un `<input>` controlado de React), y reescribe el `<select>`.
    - Sin validación propia: como el TextField, el aviso es el globo del navegador y el aspecto de error
      lo pone la app con `error` (por ejemplo en `onInvalid`). El globo aparece sobre el `<select>`
      invisible que cubre la caja; que siga visible después de pasar el foco al combobox **no se
      comprobó** (no se ve en una captura).
  - **Nombre accesible**: `SelectLabel` (por `aria-labelledby`), o `aria-label`/`aria-labelledby` de la app;
    la lista se llama igual. Sin ninguno, `MK_FIELD_UNNAMED` (componente `Select`), medido en el DOM un
    cuadro después de montar, como el TextField. La ayuda es la descripción (`aria-describedby`).
  - **Texto del campo en el render** (para que el HTML del servidor ya lo muestre): el recorrido de los
    hijos busca el `SelectOption` con el valor y toma su `textValue` o, si sus hijos son solo textos y
    números, ese texto. El `<select>` oculto recibe el mismo `value`, así que React marca su opción
    `selected` también en el servidor (`FormData` correcto antes de hidratar). Si el texto no se puede
    sacar de las props (la opción está envuelta en un componente propio, o su contenido tiene
    elementos y no hay `textValue`), se lee de la opción en el DOM después de montar (seguida con un
    `MutationObserver`) y se avisa en desarrollo con `MK_OPTION_TEXT_UNRESOLVED` (en el servidor el
    campo saldría vacío). Se eligió derivar y avisar, no exigir `textValue` siempre: el caso común
    (`<SelectOption value="ar">Argentina</SelectOption>`) no necesita nada más.
  - **Sin textos por defecto**: el placeholder es de la app (no hay `strings.ts`).
- Tradeoff accepted: más líneas que con props (`SelectLabel` y `SelectContent` en cada uso), como el
  TextField. El recorrido de los hijos en cada render cuesta lo que la cantidad de opciones (una lista
  de cientos se recorre entera), y no ve a través de componentes propios: ahí el texto del servidor
  queda vacío y avisa. El valor es un `string` (`''` = ninguno; una opción con valor vacío no se puede elegir
  como valor). Sin selección múltiple, sin buscar escribiendo en el campo (eso es un combobox editable,
  como Search) y sin divisores (un `listbox` solo admite opciones y grupos). El aspecto de error ante un
  envío fallido queda a cargo de la app, como en el TextField.
- Revisit if: un proyecto necesita selección múltiple, autocompletar o valores que no son texto; el
  recorrido de los hijos se nota en listas muy largas (pasar a una lista de datos o a un registro); se comprueba a mano que el globo de validación desaparece al pasar el foco al combobox en
  algún motor (entonces, mostrar `validationMessage` en la ayuda con `error`); WebKit aplica
  `position-try-order` (usarlo y quitar el mínimo); o un campo necesita un final propio (un contador, un
  icono final además de la flecha).
