# ADR-0006: Átomo `Icon` como contenedor y un set acotado de Material Symbols en SVG

- Status: accepted (2026-11-24)
- Drivers:
  - Los componentes necesitan iconos propios (marca del Checkbox, cruz y marca del Switch,
    borrar y error del TextField, flecha de submenú) y los proyectos del autor necesitan
    algunos de uso común sin depender de otra librería.
  - Material Symbols tiene miles de iconos: incluirlos todos inflaría el paquete. El paquete
    comunitario `@material-symbols/svg-400` pesa unos 13 MB y trae la variante de 48 px de
    tamaño óptico (trazo de 60 unidades), más fina que la de 24 px (80 unidades) que
    corresponde a iconos de 20 a 24 px.
  - Materialize CSS, tomado como referencia, no incluía iconos propios: pedía cargar la fuente
    Material Icons desde Google Fonts (`<i class="material-icons">add</i>`).
- Decision:
  - **`Icon`** es un átomo universal que solo da tamaño (`--mk-icon-size`, 24 px por defecto,
    o el que defina el componente que lo contiene), color (`currentColor`) y accesibilidad
    (oculto por defecto; con `label`, `role="img"` y `aria-label`). Acepta cualquier SVG.
  - **Set acotado:** 32 iconos de Material Symbols, estilo Outlined, peso 400, tamaño óptico
    24 px, listados en `icons/icons.json`. Todos aceptan `filled` (versión rellena, para el
    estado activo o seleccionado); en los que no tienen superficie que rellenar (búsqueda,
    cerrar, flechas), no cambia nada y `ICONS` los marca con `fillable: false`.
    Se descargan del repositorio oficial `google/material-design-icons` en un commit fijo
    (`pnpm icons:fetch`) y se generan como componentes (`AddIcon`, `StarIcon`…) con
    `pnpm icons`. Los trazos se versionan en `icons/material-symbols.json`.
  - La licencia Apache-2.0 de los trazos se distribuye en `icons/LICENSE-material-symbols`.
  - **Grado según el tema** (agregado el 2026-11-25). La guía de Material ("Applying icons",
    § Grade, leída en m3.material.io) pide grado 0 para un icono oscuro sobre fondo claro y
    -25 para uno claro sobre fondo oscuro, para compensar el "visual bleed" (un trazo claro
    sobre fondo oscuro se ve más grueso). Cada icono incluido trae los dos trazos (archivos
    `_gradN25` del mismo repositorio y commit) y `icon.css` pinta uno y deja transparente el
    otro con `light-dark()`, según el `color-scheme` del elemento. Funciona con `data-theme`
    anidado, sin JavaScript y en el servidor. Es una aproximación: un icono claro sobre un
    contenedor oscuro en tema claro (por ejemplo, un botón primario) queda en grado 0.
  - Lo que se vio en m3.material.io y motivó esto: el icono de la sección activa de la
    navegación se rellena (`FILL 1`); el sitio no cambia el grado entre tema claro y oscuro.
  - La fuente tipográfica de Material Symbols no se soporta por ahora.
- Tradeoff accepted: un icono que no esté en la lista se agrega editando `icons.json` y
  regenerando, o se usa desde otra fuente envuelto en `<Icon>`. El estilo Outlined queda
  fijo para los iconos incluidos. Cada icono lleva dos trazos (unos 42 KB de código fuente
  para los 32; cada aplicación incluye solo los que usa). Un SVG propio dentro de `<Icon>` no
  cambia de grado.
- Revisit if: los proyectos necesitan con frecuencia iconos fuera de la lista, o la animación
  de contorno a relleno de la fuente variable se vuelve necesaria (por ejemplo, en toggles);
  entonces evaluar soporte para la fuente de Material Symbols.
- Actualización (2026-11-29, ítem 36 del plan, [ADR-0040](0040-submenus-del-menu-partes-planas-popover-manual-anidado-al-costado-del-elemento-y-gracia-del-puntero.md)):
  se suma `arrow_right` (grupo Navigation, sin relleno propio), la flecha de submenú que este ADR anticipaba: el
  kit la dibuja en el elemento "Active (submenú abierto)" y el `MenuSubTrigger` la pone sola. El set queda en 34.
- Actualización (2026-11-30, M7 del plan, hallado por mk-mail): se cumple el "Revisit if" para una app de correo y
  chat. El port de Reply tuvo que copiar cuatro trazos (inbox, article, chat_bubble, group) y los dejó sin versión
  rellena para el destino actual. Grupo nuevo **Communication** con 11 iconos del mismo commit y estilo: `inbox`,
  `mail`, `drafts`, `send`, `reply`, `attach_file`, `article`, `chat_bubble`, `group`, `person` y `schedule` (los
  destinos de Reply y las acciones de un correo o un chat: responder, adjuntar, enviar, programar, una cuenta); 9
  tienen relleno propio (`reply` y `attach_file` no). El set pasa de 36 a 47; los trazos de los 36 anteriores no
  cambian (mismo commit). Sigue acotado: se suma un grupo cuando un caso de muestra real lo pide, no un icono suelto
  por pedido. **Descartado:** `filled` en `Icon` para SVG propios: `Icon` no puede saber cuál es la forma rellena de un
  SVG que no conoce, y los destinos de navegación no inyectan `filled` (la app lo pasa con el mismo booleano que
  `current`), así que un icono propio con relleno es un componente de la app que recibe `filled` y elige el trazo,
  como los incluidos. Ejemplo "Your own icon with a filled version" en `#icons`. Prueba nueva en `Icon.test.tsx`
  (el grupo, el relleno de `InboxIcon` y `ChatBubbleIcon`, y `AttachFileIcon` sin relleno).
