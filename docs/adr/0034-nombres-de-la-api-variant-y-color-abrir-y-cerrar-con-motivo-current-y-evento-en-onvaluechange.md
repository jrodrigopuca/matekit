# ADR-0034: Nombres de la API: `variant` y `color`, abrir y cerrar con motivo (`onOpenChange` con disparador, `onClose` sin él), `current` para el destino actual y el evento en `onValueChange`

- Status: accepted (2026-11-28)
- Drivers:
  - Ítem 30 del plan ("Nombres y patrones de la API"), que sale de la revisión de UX/UI
    (`docs/research/12-revision-ux-ui.md` § D1, D2, D4, D6 y detalles menores): la misma prop decía cosas
    distintas según el componente, y abrir y cerrar se escribía de dos maneras sin una regla escrita.
  - La librería no está publicada: los cambios de nombres no rompen a nadie, y no se dejan alias de
    compatibilidad (decidido con el autor el 2026-11-28).
  - El JSDoc es hoy la documentación (no hay sitio): una regla que se pueda decir en una línea y que el
    tipo haga cumplir vale más que una excepción documentada.
- Decision:
  - **`variant` es estilo o ubicación; `color`, rol o esquema de color.** Material llama "variantes" a
    los estilos (filled, tonal, outlined, elevated, text) y a las ubicaciones (docked, floating), y
    "color" a los roles (`primary-container`, `tertiary`) y esquemas (standard, vibrant). Cambian:

    | Antes | Ahora |
    |---|---|
    | `<Fab variant="tertiary">`, `FabVariant` | `<Fab color="tertiary">`, `FabColor` (los mismos seis valores) |
    | `<FabMenu variant="primary">` (dibujaba el FAB cerrado en `primary-container`), `FabMenuVariant` | `<FabMenu color="primary-container">`, `FabMenuColor` = los tres `*-container` de `FabColor`: el valor dice el color que se ve cerrado, y es el mismo que se escribe en un `Fab` |
    | `<MenuContent variant="vibrant">`, `MenuVariant` | `<MenuContent color="vibrant">`, `MenuColor`, como `<Toolbar color="vibrant">` |

    En el DOM, `data-color` en lugar de `data-variant` (Fab, ExtendedFab, el FAB y los elementos del
    FabMenu, Menu); los selectores de `fab.css`, `fab-menu.css` y `menu.css` y las galerías de contraste
    y accesibilidad cambian con ellos. Como `HTMLAttributes` de React trae un `color?: string` (el
    atributo HTML obsoleto), los props que extienden atributos nativos lo omiten.

    Quedan como `variant`, revisados contra la regla: `TabList`/`TabNav` `primary`/`secondary` (Material:
    "primary tabs" y "secondary tabs", dos tipos con otra forma de indicador y otra jerarquía, no un rol
    de color: las dos usan `primary` para el indicador), `NavigationRail` y `Toolbar` `docked`/`floating`
    (ubicación), `IconButton` `standard`/`filled`/`tonal`/`outlined`, `ButtonGroup`
    `standard`/`connected`, `List` `standard`/`segmented`, `PaneScaffold` `list-detail`/`supporting` (el
    caso de disposición) y `ListItemLeading` (el tipo de contenido). `Toolbar` ya tenía `variant` de
    ubicación y `color` de esquema: es el ejemplo de la regla.
  - **Abrir y cerrar: `onOpenChange` si el componente se abre solo, `onClose(reason)` si lo abre la
    app.** La regla, en una línea: *un componente que se abre solo (tiene una parte disparadora) avisa
    los cambios con `onOpenChange`; una superficie que abre la app pide cerrar con `onClose(reason)`*.
    - **Con disparador** (Menu, Tooltip, RichTooltip, y con el Menu el SplitButton y el FabMenu):
      `open`/`defaultOpen`/`onOpenChange(open, reason)`. El componente cambia de estado por su cuenta
      (el disparador lo abre, Escape o un clic afuera lo cierran), así que tiene sentido sin controlar
      (`defaultOpen`) y el aviso es de un estado que va en las dos direcciones. Se suma el motivo.
    - **Sin disparador** (Dialog, BottomSheet modal y standard, SideSheet modal y standard,
      ModalNavigationRail): `open` controlado y `onClose(reason)`, sin `onOpenChange` ni `defaultOpen`.
      Nada adentro las abre: las abre la app (un botón suyo, una ruta, un error), y lo único que la
      superficie puede pedir es cerrarse. `onClose` dice eso mejor que un `onOpenChange` que solo
      llegaría con `false`, y un `defaultOpen` sería una superficie que abre al montar y no se puede
      volver a abrir sin cambiar `key`. `onClose` es un **pedido**: la superficie no se cierra sola; la
      app cierra pasando `open={false}` o **veta** dejando `open` como está, y la superficie sigue
      abierta y modal (sin `data-closing` trabado y con el foco adentro; una prueba por familia lo
      comprueba). El motivo permite decidir; el ejemplo del JSDoc del Dialog:

      ```tsx
      <Dialog
        open={open}
        onClose={(reason) => {
          // Un clic perdido en el scrim no tiene que perder el formulario: preguntar antes.
          if (reason === 'scrim' && dirty) setConfirming(true)
          else setOpen(false)
        }}
      >
      ```

      `onClose()` sin argumentos sigue funcionando (el motivo es un argumento más), así que el cambio
      para estas superficies es de tipos y de documentación, no de forma.
    - **Motivos**, un tipo exportado por familia, con el mismo nombre para lo mismo:

      | Tipo | Motivos |
      |---|---|
      | `MenuOpenChangeReason` (también SplitButton y FabMenu) | `trigger` (abre con clic, Enter, Espacio o flechas; cierra con un clic en el disparador), `escape`, `select`, `tab`, `outside` |
      | `TooltipOpenChangeReason` (Tooltip y RichTooltip) | pasajero: `hover`, `focus`, `focus-out`, `press`, `long-press`, `timeout`, `escape`, `replaced` (otro tooltip ocupó su lugar); con acciones: `trigger`, `outside`, `tab`, `focus-out`, `escape`, `replaced` |
      | `DialogCloseReason` | `escape`, `scrim`, `native` |
      | `BottomSheetCloseReason` | `drag`, `handle`, `escape`, `scrim`, `native` (el standard, solo `drag`) |
      | `SideSheetCloseReason` | `close-button`, `escape`, `scrim`, `native` (el standard, solo `close-button`) |
      | `ModalNavigationRailCloseReason` | `select`, `close-button`, `drag`, `escape`, `scrim`, `native` |
      | `BottomSheetStateChangeReason` (sin cambios) | `drag`, `handle`, `focus`, `resize` |
      | `ToolbarLayoutExpandedChangeReason` (antes `ToolbarLayoutExpandReason`) | `scroll`, `focus` |

      `escape` incluye el pedido de cerrar de la plataforma (el botón atrás de Android llega como
      `cancel`) y el segundo Escape seguido que Chrome no deja cancelar (la base modal lo distingue del
      cierre nativo). `native` es el `<dialog>` cerrado sin pasar por matekit: un `<form
      method="dialog">`, un botón `command="close"` o `close()`. `drag` y `handle` son los mismos en el
      estado y en el cierre del BottomSheet; `focus` es el mismo en el estado del sheet, en el
      `ToolbarLayout` y en el Tooltip. `BottomSheet` (`state`/`onStateChange`) y `ToolbarLayout`
      (`expanded`/`onExpandedChange`) siguen con su eje propio: no son abrir y cerrar. El tipo del
      motivo se llama `<Componente>OpenChangeReason`, `<Componente>CloseReason` o
      `<Componente><Prop>ChangeReason` según el callback, por eso el del ToolbarLayout cambia de nombre.
    - **Código**: `src/internal/open-state.ts` (`useOpenState`) es el estado de los componentes con
      disparador, sacado del Tooltip (el Menu tenía una copia sin motivo). Anota el cambio enseguida
      (dos pedidos en el mismo evento no avisan dos veces) y, controlado, lo deshace al terminar la tarea
      si ningún render lo reemplazó, así un pedido vetado se puede repetir (el segundo Escape en un Menu
      que no deja cerrar vuelve a avisar). `useModalDialog` (`src/internal/modal-dialog.ts`) cambia
      `onClose()` por `onRequestClose(reason)`, con los motivos de la base (`escape`, `scrim`,
      `native`) y los del componente como parámetro de tipo (`requestClose('drag')`). La vista a
      pantalla completa del Search usa la misma base y no necesita el motivo.
  - **`current` para el destino actual.** `NavigationBarItem`, `NavigationRailItem`,
    `NavigationSuiteItem` (los tres por `src/internal/navigation-item.tsx`) y `TabLink` pasan de `active`
    a `current`, como `ListItemAction`: dice lo que hace (`aria-current="page"`) y no choca con el
    `:active` de CSS. `PaneScaffold` libera la palabra: su panel mirado pasa de `current` a **`pane`**
    (`<PaneScaffold pane="detail">`). Se descartó `visiblePane`: con dos o tres paneles son todos
    visibles, y el que se elige es el que el usuario está mirando (el "destino actual" de Compose, un
    `ThreePaneScaffoldDestinationItem` con su `pane`). El atributo interno `data-current` del scaffold
    no cambia (no es API).
  - **El evento en `onValueChange`.** `Search` llama a `onValueChange(value, event)` como `RadioGroup`,
    `Slider`, `ChipGroup`, `ButtonGroup` y `Tabs`. El tipo `SearchChangeEvent` es el `change` del input
    (escribir), el `keydown` (Escape que borra, Enter sobre una sugerencia) o el `click` (el botón de
    borrar, una sugerencia), como `TabsChangeEvent`.
  - **JSDoc** (en inglés, la regla de idioma del 2026-11-28): `PaneScaffold` dice en la primera línea que
    cuenta paneles por su propio ancho y no por la ventana, a diferencia de `NavigationSuite`;
    `FabMenuTrigger` repite que sus tamaños (`sm`/`md`/`lg` = 56/80/96) son los del FAB, no los del
    Button. Todo JSDoc tocado por este ítem quedó en inglés; el resto, en el ítem 33.
  - Las reglas quedan en `CLAUDE.md` ("Cómo se escribe un componente", "Nombres de la API").
- Alternativas consideradas:
  - **`open`/`defaultOpen`/`onOpenChange(open, reason)` también en las modales**, una sola forma en
    toda la librería. Se implementó primero y el autor lo cambió el mismo día: para algo que solo pide
    cerrarse, `onClose(reason)` es más expresivo, y `defaultOpen` en una superficie sin disparador no
    sirve. La división queda escrita como regla (con disparador o sin él) para que no se lea como
    inconsistencia.
  - **`onClose(reason)` sin regla escrita** (la recomendación mínima de la revisión): no explica por qué
    el Menu y el Dialog difieren, que era el problema.
  - **Alias de compatibilidad** (`variant` y `active` deprecados): sin usuarios, solo agregan ruido.
  - **`FabMenu color` con familias** (`primary`, `secondary`, `tertiary`) documentadas como tales: la
    misma palabra seguiría dibujando otro color que en el `Fab`.
  - **`visiblePane`** para el PaneScaffold: ver arriba.
- Consequences:
  - Cambio que rompe (sin usuarios): `Fab`/`ExtendedFab`/`FabMenu`/`MenuContent` `variant` → `color`;
    `FabVariant` → `FabColor`, `FabMenuVariant` → `FabMenuColor` (otros valores), `MenuVariant` →
    `MenuColor`; `active` → `current` en los destinos y `TabLink`; `PaneScaffold current` → `pane`;
    `ToolbarLayoutExpandReason` → `ToolbarLayoutExpandedChangeReason`. Agregados compatibles: el motivo
    en `onOpenChange` y en `onClose`, y el evento en el `onValueChange` del Search.
  - Tipos nuevos exportados: `MenuOpenChangeReason`, `TooltipOpenChangeReason`, `DialogCloseReason`,
    `BottomSheetCloseReason`, `SideSheetCloseReason`, `ModalNavigationRailCloseReason`, `MenuColor`,
    `FabColor`, `FabMenuColor`, `SearchChangeEvent`.
  - Un componente nuevo elige la forma por la pregunta "¿tiene una parte que lo abre?" y su motivo, del
    vocabulario común.
- Verificación: pruebas de cada motivo por componente (Menu: `trigger`, `escape`, `select`, `tab`,
  `outside`; Tooltip: `hover`, `focus`, `focus-out`, `escape`; RichTooltip con acciones: `trigger`,
  `outside`; Dialog: `escape`, `scrim`, `native` y el segundo Escape; BottomSheet: `escape`, `scrim`,
  `handle`, `drag`, y el standard `drag`; SideSheet: `escape`, `scrim`, `close-button`, y el standard;
  ModalNavigationRail: `escape`, `scrim`, `close-button`, `select`, `drag`), del veto en cada familia
  modal (`escape` y `scrim` sin cambiar `open`: sigue abierta, `:modal`, sin `data-closing` y con el
  foco adentro), del evento del Search (`change`, `keydown`, `click`) y de `data-color` en Fab, FabMenu y
  Menu; las de `aria-current` siguen igual con `current`. Prueba de falsación: con el motivo del scrim
  cambiado en la base modal, fallan las pruebas de los cuatro componentes modales.
- Revisit if: aparece una superficie modal que la propia librería abra (con un disparador propio,
  como un `DialogTrigger`): ese componente pasaría a `open`/`defaultOpen`/`onOpenChange` por la misma
  regla; o React o la plataforma estandarizan otro nombre (por ejemplo, si `<dialog closedby>` y
  `requestClose()` cambian qué cuenta como `native`).
- Actualización (2026-11-30, M23, [ADR-0047](0047-button-color-error-para-acciones-destructivas-con-los-pares-de-error-del-esquema.md)):
  `Button color` (`ButtonColor`: `default` | `error`) sigue la regla: el estilo queda en `variant` y `error` es un rol de
  color (en el DOM `data-color`). `ButtonOwnProps` declara `color`, así que el `color` de `HTMLAttributes` queda
  omitido por `ToggleButtonOrLinkProps`.
