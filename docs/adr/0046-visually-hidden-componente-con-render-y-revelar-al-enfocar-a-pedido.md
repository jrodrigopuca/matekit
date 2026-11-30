# ADR-0046: `VisuallyHidden` como componente universal con `render`, y mostrar al enfocar solo a pedido

- Status: accepted (2026-11-30)
- Contexto: hallazgo M10 de mk-mail (`mk-mail/docs/matekit-findings.md` § 10): cuando `Search` reemplaza al título
  dentro de la `TopAppBar`, la pantalla se queda sin encabezado visible y la app necesita un `h1` que solo lea el
  lector; usó una clase `.visually-hidden` propia (`app/app.css`). matekit ya escribía ese patrón dos veces por
  dentro (la región viva del `SnackbarHost` y, desde M5, las etiquetas ocultas de la `NavigationSuite`).
- Fuentes: el patrón de siempre (`.visually-hidden` de Bootstrap 5, `sr-only` de Tailwind, `VisuallyHidden` de React
  Aria y de Radix): `position: absolute`, 1 × 1, `margin: -1px`, `overflow: hidden`, `clip-path: inset(50%)`,
  `white-space: nowrap`, sin borde ni relleno. Bootstrap separa `.visually-hidden-focusable` (se ve con el foco
  adentro) para los enlaces para saltar; WCAG 2.4.7 pide que el foco se vea.
- Drivers: lo que la biblioteca hace en el resto (la API pública son componentes y variables `--mk-*`; las clases
  `mk-*` son detalle, ADR-0005); que sirva en un Server Component; elegir el elemento sin envolver (un `h1`, no un
  `span` dentro de un `h1`); no mostrar por sorpresa un encabezado que un enrutador enfoca.
- Opciones consideradas:
  1. **Clase pública documentada en `styles.css`** (`mk-visually-hidden`). Cero JavaScript y sirve fuera de React,
     pero sería la primera clase con contrato público (hoy ninguna lo tiene) y no aparece en los tipos ni en `api.json`.
  2. **Componente universal con `render`** (elegida), como `Stack` y `Group` (ADR-0017): `<span>` por defecto (vale
     dentro de un texto, de un `<a>` o de un `<button>`), o el elemento de `render` (`render={<h1 id="…" />}`), con
     la clase sumada.
  3. **Mostrar siempre con el foco adentro** (`:focus-within`). Arregla el enlace para saltar, pero un `h1` con
     `tabIndex={-1}` que un enrutador enfoca al navegar (para anunciar la página) aparecería en pantalla.
- Decision:
  - **`VisuallyHidden`** en los átomos (`src/atoms/VisuallyHidden/`), universal, sobre `layoutElement` (que suma
    `span` a sus elementos por defecto): props nativas, `ref`, `className`, `style` y `render`, con el error
    `MK_RENDER_NOT_ELEMENT` de siempre. Sigue en el árbol de accesibilidad (sin `display: none`, `visibility: hidden`
    ni `aria-hidden`) y no agrega paradas de Tab.
  - **`revealOnFocus`** (por defecto `false`): solo con ella el contenido se ve mientras el foco está adentro
    (`[data-reveal-on-focus]:focus-within`), para un enlace para saltar; la app lo ubica con su clase.
  - La clase `mk-visually-hidden` no es API. El CSS de la región viva del snackbar y de las etiquetas ocultas de la
    suite queda como está (comparten el patrón, no la clase: son partes internas sin `render`).
- Consecuencias: el JSDoc pide no ocultar controles con él (salvo el enlace para saltar con `revealOnFocus`). Rodeo de
  mk-mail que se puede quitar: la clase `.visually-hidden` de `app/app.css` y su uso en `InboxListPane.tsx` y
  `ComingSoon.tsx`.
- Revisit if: una app necesita la clase fuera de React (por ejemplo en HTML generado por un CMS), o el patrón cambia
  (un `content-visibility` o una propiedad nueva que oculte sin sacar del árbol).
- Evidencia: `src/atoms/VisuallyHidden/VisuallyHidden.test.tsx` (7 pruebas: oculto y en el árbol, `render` con un
  `h1` que nombra una región, sin paradas de Tab, `revealOnFocus` con un enlace, un `h1` enfocado por script que no se
  muestra, el HTML del servidor y el error de `render`), en los tres motores; falsificado mostrando con cualquier foco
  (falla 1). Galería `Layout` de `a11y.test.tsx`.
