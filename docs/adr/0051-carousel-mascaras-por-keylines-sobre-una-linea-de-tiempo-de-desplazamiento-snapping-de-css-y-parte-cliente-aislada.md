# ADR-0051: Carousel con máscaras por keylines animadas sobre una línea de tiempo de desplazamiento, scroll snapping de CSS, estructura universal y una parte cliente aislada

- Status: accepted (2026-12-02, por el autor, con las siete decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes planas),
  [ADR-0003](0003-componentes-universales-e-interactivos.md) (universal y cliente),
  [ADR-0004](0004-fuentes-de-verdad-y-especificacion-de-color.md) (kit, Compose y sus diferencias),
  [ADR-0024](0024-top-app-bar-sticky-en-su-contenedor-animaciones-por-desplazamiento-y-parte-cliente-aislada.md)
  (parte cliente aislada y animaciones atadas al desplazamiento),
  [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (textos y avisos),
  [ADR-0043](0043-time-picker-rueda-scrollfield-spinbutton-con-scroll-snapping-y-timescroll-con-el-valor-de-timeinput.md)
  (scroll snapping y `scrollend`).
- Drivers:
  - Ítem 29 del plan y **M35** (lo que pidió mk-mail, hallazgo 30): los tipos de Material 3 con sus keylines (ítems que
    cambian de tamaño y recorte al desplazar), radio 28, texto que se oculta en los ítems chicos; una parada de Tab,
    flechas, Inicio y Fin, el foco que lleva el ítem a la vista; `aria-roledescription` "carousel"/"slide" y "n of N"
    traducible, los recortados sin ocultar al lector; anterior y siguiente que se deshabilitan en los extremos y respetan
    RTL; arrastre con el mouse; rueda o trackpad sin capturar el desplazamiento vertical; movimiento reducido; una parte
    cliente aislada como la `TopAppBar`.
  - Kit (`docs/research/05-medidas.md` § Carousel): multi-browse 188 / 120 / 56, uncontained de ítems iguales cortados
    por el borde, hero 316 + 56, hero centrado 56 + 252 + 56, full screen; ítem de radio 28, `Surface Container High`,
    205 de alto; contenedor con relleno 8 / 16 y separación 8.
  - Compose (`docs/research/07-jetpack-compose.md` § Carousel, `a139d58b4e`): todos los ítems miden lo que el grande; lo
    que cambia es una **máscara** centrada y un **corrimiento** que es función del lugar del ítem respecto de los
    keylines; el arreglo sale de un algoritmo de costo mínimo; los bordes corren los keylines para que los últimos ítems
    también sean grandes; cada ítem se ajusta en su propia posición. Diferencias con el kit anotadas allí.
  - APG (Carousel Pattern, leída el 2026-12-02): contenedor `region` o `group` con `aria-roledescription="carousel"` y
    nombre sin la palabra "carousel"; cada ítem `group` con `aria-roledescription="slide"` y nombre propio ("3 of 10"
    solo como respaldo cuando no hay nombres únicos, que en un `group` sí corresponde); anterior y siguiente son botones
    que no mueven el foco; control de rotación solo si rota solo (acá nunca rota).
  - Sondas del 2026-12-02 en los tres motores (`docs/motores.md` § Desplazamiento horizontal y carruseles y §
    Animaciones): `ScrollTimeline` desde JavaScript con keyframes por elemento da los valores exactos en los tres, también
    en RTL; **un elemento con `scroll-snap-align` que lleva `translate` ajusta a lugares distintos en cada motor** y con la
    transformación en un hijo ajustan igual; `scroll-margin-inline-start` por ítem (también negativo) mueve el ajuste
    igual en los tres; la rueda vertical no desplaza una fila horizontal; el mouse no arrastra sin JavaScript; el foco
    desplaza solo por la caja de diseño; `clip-path` no saca nada del árbol de accesibilidad. Firefox estable tiene las
    líneas de tiempo de desplazamiento desde la 159 (2026-10-27; dato de documentación).

## Opciones consideradas

| | A. Solo CSS (snapping, ítems fijos) | B. JavaScript en cada cuadro (`scroll` + rAF) | C. Híbrido: ítems fijos + máscaras con `ScrollTimeline` (recomendada) | D. Solo CSS con `view()` y keyframes compartidos |
|---|---|---|---|---|
| Keylines | No (lo que tiene mk-mail) | Sí, todas | Sí, todas (keyframes por ítem calculados al cambiar el tamaño) | Solo el tramo del medio: los pasos de los bordes dependen del índice |
| Fluidez | Nativa | Un cuadro detrás del desplazamiento asincrónico; trabajo en el hilo principal por cuadro | La anima el motor con el desplazamiento; JavaScript solo al montar y al cambiar el tamaño | Nativa |
| Sin JavaScript (HTML del servidor) | Igual que con JavaScript | Ítems sin máscara | Ítems sin máscara (aspecto uncontained) hasta hidratar | Con máscara si el ancho fuera fijo |
| Costo | Bajo | Medio | Medio a alto (port del algoritmo) | Alto y frágil (arreglo discreto en CSS) |
| Motores | Los tres | Los tres | Los tres estables actuales; sin la API, sin máscaras | Los tres, pero no alcanza |

B se descarta por la fluidez (la técnica que ADR-0024 dejó solo como respaldo). D se descarta porque el arreglo es una
elección discreta según el ancho y los bordes rompen la función compartida. A ya existe en mk-mail y no cumple M35.

## Decisión (propuesta)

1. **Técnica: la de Compose, traducida a la web.**
   - Cada ítem es un `<li>` **quieto** del ancho del ítem grande, con `scroll-snap-align: start`; adentro, la superficie
     del ítem (`.mk-carousel-item-surface`) lleva el radio 28, el fondo `surface-container-high`, el `clip-path:
     inset(0 X 0 X round 28px)` de la máscara y el `translate` que junta los ítems. La transformación nunca va en el
     elemento que ajusta (sonda: Chrome y WebKit ajustarían a la caja transformada).
   - El desplazamiento es nativo (`overflow-x: auto` en el `<ul>`), con el mismo recorrido que el pager de Compose.
   - La parte cliente porta el algoritmo de Compose a TypeScript puro en `src/internal/carousel-keylines.ts`
     (`Arrangement`, `Keylines`, `KeylineList`, `Strategy`, `getSnapPositionOffset`; Apache 2.0 con aviso y commit de
     origen, como `scripts/lib/shapes/`) y, con un `ResizeObserver`, calcula para cada ítem sus keyframes (los puntos de
     quiebre donde su centro cruza un keyline, más el muestreo de los tramos de los bordes) y los anima con
     `el.animate(…, { timeline: new ScrollTimeline({ source, axis: 'inline' }) })`. También escribe por ítem el
     `scroll-margin-inline-start` que da su posición de ajuste de Compose y el ancho del ítem grande en `--_item-size`.
   - Cada superficie anima además `--mk-carousel-item-focus` (registrada, `<number>`, de 0 en el chico a 1 en el
     grande), pública: la usa `CarouselItemText` y la puede usar la app.
2. **Layouts de la primera versión: `multi-browse`, `hero`, `center-aligned-hero` y `uncontained`** (los nombres del
   kit). Uncontained no lleva máscaras: es la fila del kit (relleno solo al inicio, ítems iguales, el último cortado por
   el borde) y se ve igual sin JavaScript. **Full screen queda para después** (ver "Fuera de la primera versión"):
   Material la recomienda vertical, y eso es otro problema (desplazamiento anidado en la página, alto de la ventana).
3. **Partes (ADR-0002) y qué es cliente (ADR-0003):**
   - `Carousel` (universal): `<section>` con `aria-roledescription` y nombre obligatorio (`aria-label` o
     `aria-labelledby`, con el aviso de nombre de ADR-0035), y adentro el `<ul>` que se desplaza. Reparte los hijos por
     tipo: los `CarouselItem` van al `<ul>` (numerados en el render, como cuenta destinos `navigation-count.ts`); el
     resto (un encabezado, los botones) va antes del `<ul>`, en el orden en que se escribieron. Por eso los `CarouselItem` van
     como hijos directos (un arreglo o un fragmento sirven): uno envuelto en un componente de la app no se reconoce, y un aviso
     en desarrollo lo dice (código por definir al implementar, ADR-0028). Dibuja su parte cliente
     `CarouselScroll` (interna, un `<span hidden>`, como `TopAppBarScroll`).
   - `CarouselItem` (universal): `<li role="group" aria-roledescription="slide">` con nombre propio si la app lo da
     (`aria-label`, `aria-labelledby`) y "n of N" si no; adentro la superficie.
   - `CarouselItemText` (universal): texto sobre el ítem que se pega al borde de inicio de la máscara y se desvanece
     cuando el ítem se achica (el patrón de MDC), solo a la vista: sigue en el árbol de accesibilidad.
   - `CarouselPrevious` y `CarouselNext` (cliente): `IconButton` con `chevron_left`/`chevron_right` espejados en RTL,
     nombres por defecto en `strings.ts`, que buscan su carrusel con `closest('.mk-carousel')` y avanzan un ítem. En los
     extremos quedan con `aria-disabled` (APG: el botón no sale del orden de Tab y el foco no se pierde al llegar al
     final; `IconButton` ya dibuja `aria-disabled` igual que `disabled`).
4. **Props de `Carousel`:** `layout` (`'multi-browse'` por defecto); `itemSize` (número en px, el ancho que busca el
   ítem grande; por defecto 186 en multi-browse, 316 en hero, 252 en hero centrado y 154 en uncontained, ver 07);
   `minSmallItemSize` y `maxSmallItemSize` (40 y 56, de Compose); los textos (`roleDescription`, `itemRoleDescription`,
   `formatItemLabel(index, count)`), con sus claves en `src/molecules/Carousel/strings.ts` (o donde caiga por capa). La
   separación (8) y los rellenos (8 / 16) son CSS (`--md-sys-space-*`) y la parte cliente los lee del estilo calculado:
   una app que los cambia con CSS no rompe el cálculo. Sin `orientation` (solo horizontal), sin `snap` ni `fling` en la
   primera versión: multi-browse y los hero ajustan con `mandatory` y `scroll-snap-stop: always` (el avance de a un ítem
   de Compose); uncontained no ajusta (`noSnapFlingBehavior` de Compose).
5. **Contenido:** lo que la app ponga dentro de `CarouselItem` llena la superficie; una imagen va con
   `object-fit: cover` (la regla `.mk-carousel-item-surface > img` lo da) y se ve recortada por los dos lados, como en
   Compose. Si el ítem es un enlace o un botón, la app pone **una** acción por ítem (un `<a>` o un `<button>` que lo
   cubre, como `CardPrimaryAction`); la evaluación de una parte `CarouselItemAction` queda abierta (decisión 4).
6. **Teclado:**
   - **Una parada de Tab** para el carrusel: la parte cliente reparte el foco itinerante entre la primera parada de Tab
     de cada ítem (la del ítem actual con `tabindex="0"`, las de los demás ítems con `-1`); Tab desde ahí sigue por los
     otros controles de ese mismo ítem y sale.
   - **Flechas izquierda y derecha** (invertidas en RTL) van al ítem anterior o siguiente, **Inicio y Fin** al primero y
     al último; el foco se pone con `preventScroll` y la parte cliente desplaza hasta la posición de ajuste del ítem (lo
     deja grande). Sin flechas arriba y abajo: el carrusel no las toma.
   - **El foco que entra a un ítem** (Tab, clic, un lector) lo desplaza a su posición de ajuste: el navegador solo
     desplaza si la caja de diseño asoma por el borde (sonda), y un ítem entero en el diseño puede verse chico.
   - **Sin acciones en los ítems:** el `<ul>` queda con `tabindex="0"` y su nombre, y las flechas lo desplazan de a un
     ítem (nativo, con el ajuste, en los tres).
   - Anterior y siguiente no mueven el foco (APG).
7. **Lector de pantalla:** `section` con `aria-roledescription="carousel"` (texto traducible) y su nombre; ítems `group`
   con `aria-roledescription="slide"` y nombre; ningún ítem queda con `aria-hidden`, `inert` ni `visibility: hidden` por
   estar recortado o fuera de la vista (sonda: `clip-path` no los saca del árbol); sin región viva (decisión 5). El
   texto que `CarouselItemText` oculta a la vista sigue leyéndose.
8. **Puntero:** el dedo y el lápiz desplazan solos. El **mouse** arrastra con la parte cliente: después de 4 px en
   horizontal, captura el puntero, pone `scroll-snap-type: none` y mueve `scrollLeft`; al soltar decide el ítem con la
   velocidad (`VelocityTracker` de `anchored-drag.ts`, de a un ítem como Compose), devuelve el ajuste y desplaza hasta
   él; cancela el `click` que sigue a un arrastre y el arrastre nativo de imágenes y enlaces; ignora los `scrollend`
   propios. La **rueda vertical** pasa a la página (no se toca); la horizontal y el trackpad desplazan solos.
9. **HTML del servidor y JavaScript:** sin JavaScript, la fila se ve con los ítems a `min(itemSize, 100%)`, ajusta y se
   desplaza (aspecto uncontained). Al hidratar, la parte cliente mide y pone las máscaras en un `useLayoutEffect` (antes
   de pintar el primer cuadro del cliente). Es un cambio de recorte y corrimiento, no de diseño. Sin `ScrollTimeline`
   (navegadores anteriores a Chrome 115, Firefox 159, Safari 26) queda igual que sin JavaScript, con el teclado, el
   arrastre y los botones andando; sin respaldo en cada cuadro (decisión 2).
10. **Movimiento reducido:** las máscaras siguen al desplazamiento que hace la persona (como el colapso de la
    `TopAppBar` y el progreso por desplazamiento de M37) y se quedan; los desplazamientos propios (flechas, botones,
    foco, el final del arrastre) son instantáneos. M35 pedía quitar la animación de keylines: decisión 3.
11. **RTL:** la fila sigue al documento; la parte cliente invierte el signo del corrimiento y de `scrollLeft` (sonda:
    el avance de la línea de tiempo cuenta desde el inicio también en RTL); flechas y botones siguen la dirección visual.
12. **Alto contraste:** borde `CanvasText` en cada superficie (el fondo se pierde), foco del sistema; la máscara sigue
    (es `clip-path`, no color).

### Ejemplo

```tsx
<Carousel aria-labelledby="featured-title">
  <Group>
    <h2 id="featured-title">Featured</h2>
    <CarouselPrevious />
    <CarouselNext />
  </Group>
  {articles.map((a) => (
    <CarouselItem key={a.slug} aria-label={a.title}>
      <a href={`/articles/${a.slug}`} className="featured-link">
        <img src={a.cover} alt="" />
        <CarouselItemText>{a.title}</CarouselItemText>
      </a>
    </CarouselItem>
  ))}
</Carousel>

<Carousel layout="center-aligned-hero" aria-label="Albums">…</Carousel>
<Carousel layout="uncontained" itemSize={154} aria-label="Recent">…</Carousel>
```

## Fuera de la primera versión

Full screen (y la orientación vertical), multi-aspect ratio (ítems de anchos distintos, otro algoritmo), el carrusel
de Tablet sin medir del kit, rotación automática (y su botón), indicadores de página o "ver todo", un estado controlado
(`currentItem`/`onCurrentItemChange`, como `CarouselState`) y el efecto de paralaje de Compose
(`carouselParallaxScrollEffect`). Se suman si una app los pide.

## Pruebas (lo que se puede medir en los tres motores)

- **Node:** el port de los keylines contra los números de Compose (07: 186 → 186 / 122 / 56, hero 316 → 316 / 56, hero
  centrado 252 → 56 / 252 / 56, uncontained, anchos chicos sin chicos, pocos ítems) y, si se puede, los casos de las
  pruebas de Compose (`KeylinesTest`, `StrategyTest`).
- **Navegador:** máscara y corrimiento de cada ítem en varias posiciones fijadas con `scrollLeft` y dos o tres cuadros
  (estilo calculado contra el cálculo, `toBeCloseTo`), en LTR y RTL; posiciones de ajuste (`scrollTo`, rueda, flechas)
  y las de los bordes por `scroll-margin`; teclado (Tab entra y sale con una parada, flechas, Inicio, Fin, el foco que
  desplaza; las pruebas de Tab en WebKit de macOS fallan como siempre); anterior y siguiente con `aria-disabled` en los
  extremos; arrastre con `commands.dragThrough` y `pressUp` (el problema conocido de Firefox en paralelo), clic
  cancelado tras arrastrar; hidratación con `renderToString` y `hydrate` (región, grupos y nombres en el HTML del
  servidor; máscaras después); movimiento reducido (desplazamientos instantáneos); `a11y.test.tsx`,
  `contrast.test.tsx` (texto sobre `surface-container-high`) y `forced-colors.test.tsx`.
- **No medible acá:** el lanzamiento con el dedo en un teléfono, la inercia del trackpad, VoiceOver y TalkBack, y la
  fluidez real (que la animación vaya en el compositor de cada motor).

## Esfuerzo y riesgos

- Esfuerzo estimado (inferencia): port del algoritmo con sus pruebas, 2 días; parte cliente (medida, animaciones,
  ajuste por ítem, foco itinerante, arrastre, botones), 3 días; partes, CSS, textos, avisos, página del playground y
  pruebas en los tres motores, 3 días. **Unos 8 días de trabajo**, en dos entregas posibles: multi-browse y uncontained
  primero, hero después.
- Riesgos: (1) los pasos de los bordes de `Strategy` (lo menos lineal: se muestrean, y un error ahí se ve en los
  primeros y últimos ítems); (2) el foco itinerante cambia `tabindex` de elementos de la app, que la app puede volver a
  escribir en un render; (3) el arrastre con el mouse (clic cancelado, selección de texto, imágenes arrastrables) es el
  área con más casos de motor; (4) muchos ítems (una animación por ítem; con cientos, medir); (5) imágenes que cargan
  tarde no cambian la medida (todos los ítems miden el grande), pero un alto distinto por ítem sí: el alto es fijo por
  CSS; (6) la evidencia de Firefox estable es de documentación.

## Decisiones abiertas para el autor

1. **Layouts de la primera versión:** multi-browse, hero, hero centrado y uncontained; full screen después.
   Recomendación: así.
2. **Respaldo sin `ScrollTimeline`:** ninguno (queda como uncontained, usable) o uno por cuadro como ADR-0024.
   Recomendación: ninguno; los tres motores estables la tienen.
3. **Movimiento reducido:** mantener las máscaras atadas al desplazamiento (recomendación, coherente con ADR-0024 y M37)
   o quitarlas (M35, y WCAG 2.3.3, que es AAA, nombra el paralaje por desplazamiento): sin máscaras con movimiento
   reducido, multi-browse se vería como uncontained.
4. **Acción del ítem:** documentar "una acción por ítem que la app escribe" (recomendación para la primera versión) o
   sumar `CarouselItemAction` (enlace, botón o `render`, que cubre el ítem, como `CardPrimaryAction`).
5. **Región viva:** sin `aria-live` (recomendación: con varios ítems a la vista, anunciar al tocar "siguiente" es ruido
   y el lector recorre los ítems) o `polite` como el carrusel básico de APG.
6. **Una parada de Tab** (M35, recomendación) o todas las acciones de los ítems en el orden de Tab (el carrusel básico de
   APG, sin JavaScript para el foco).
7. **Tamaños por defecto:** `itemSize` 186 en multi-browse (Compose; el kit dice 188 / 120 / 56, que el algoritmo no da
   exacto) y los del kit en hero (316), hero centrado (252) y uncontained (154). Recomendación: así.

## Consecuencias

- Revisar si: full screen o la orientación vertical se piden; una app necesita el ítem actual controlado; WebKit y
  Firefox suman los carruseles de CSS de Chrome (`::scroll-button()`, `::scroll-marker`), que podrían reemplazar los
  botones; la prueba en dispositivos muestra que un lector no anuncia el `group` con `aria-roledescription`; o Firefox
  estable no tiene `ScrollTimeline` en alguna versión que las apps soporten.
- Las sondas de esta fase están en el directorio temporal de la sesión (no versionadas); lo que comprobaron está en
  `docs/motores.md` y en 07.

## Actualización (2026-12-02): entrega A, multi-browse y uncontained

Hecha la primera entrega de la fase 2: `Carousel`, `CarouselItem`, `CarouselItemText`, `CarouselPrevious` y
`CarouselNext` con `layout` `multi-browse` y `uncontained` (`src/organisms/Carousel/`), el port en
`src/internal/carousel-keylines.ts` (con `heroKeylines` ya portado y probado para la entrega B) y la página `#carousel`
(grupo Containment). Lo que cambió respecto de lo decidido arriba, con el motivo:

- **Fila y ítems son `<div>`, no `<ul>`/`<li>`.** Un `<li role="group">` deja al `<ul>` con hijos de otro rol y axe lo
  marca (regla `list`); el "n of N" ya da la posición.
- **Modelo del relleno: el del kit.** Leyendo `Carousel.kt` de cerca: Compose no le pasa el relleno horizontal al pager
  (solo arriba y abajo); el ancho de los keylines es el del carrusel entero y el relleno entra como un paso más de
  `Strategy` (los ítems se achican al principio y, desplazados, llegan al borde). Los números del kit (188 / 120 / 56
  en 412) salen de calcular los keylines sobre el ancho sin el relleno (380). matekit calcula sobre `clientWidth` menos
  el relleno de la fila, sin los pasos de relleno de Compose (`createStrategy(…, 0, 0)`), con `scroll-padding-inline` igual
  al relleno: el desplazamiento de la web coincide con el del pager. Como las anclas de los keylines (10 px) caen en el
  relleno y se verían como una franja, la fila de multi-browse recorta lo que se ve al borde del relleno
  (`clip-path: inset(0 16px)`). Anotado en `docs/research/07-jetpack-compose.md` § Carousel.
- **`CarouselItemText` se ve solo en el ítem grande** (`opacity: calc((focus - 0.8) * 5)`): con el desvanecimiento
  proporcional, el texto del ítem mediano quedaba a medio opacar en reposo y axe lo marcaba (1,75:1). Coincide con M35
  ("el título solo en el grande").
- **El nombre acepta `label`** además de `aria-label` y `aria-labelledby` (`AccessibleNameProps`, como los demás
  componentes con nombre obligatorio). Avisos: `MK_REGION_UNNAMED` (nuevo) y `MK_PART_MISPLACED` (ya existía; ahora
  también para un `CarouselItem` dentro de otro componente), los dos medidos en el DOM por la parte cliente.
- **Con acciones en los ítems, la fila lleva `tabindex="-1"`**: Firefox hace parada de Tab a todo contenedor que se
  desplaza aunque tenga elementos enfocables adentro, y Tab entraba a la fila antes que al enlace.
- **El foco desplaza solo si es de teclado** (`:focus-visible`): el foco de un clic (o del principio de un arrastre) no
  mueve la fila.
- **Al terminar un desplazamiento con el foco afuera, la parada de Tab pasa al ítem a la vista**; con el foco adentro,
  queda en el último enfocado.
- **Anterior y siguiente siguen los lugares de ajuste de Compose**, también los de los pasos del final: con 4 ítems en
  380, siguiente lleva a 194, 324 (el tercero, con su `scroll-margin` de 64) y 388.
- **Cancelar el clic tras un arrastre queda de resguardo**: con la captura del puntero en la fila, ningún motor manda
  el `click` al enlace donde empezó el arrastre (probado en los tres; la prueba pasa también sin la cancelación).
- **Sin estados de hover ni elevación en el ítem** (los tokens de `@material/web` tienen hover con elevación 1): la
  acción es contenido de la app; queda para cuando una app lo pida.
- **Alto contraste:** el borde `CanvasText` de la superficie queda recortado a los lados en un ítem achicado (la máscara
  es `clip-path`): se ve arriba y abajo.
- **Cambio de dirección en caliente:** la parte cliente vuelve a calcular las máscaras si cambia el `dir` de `<html>`
  (un selector de idioma, la apariencia del sitio); un `dir` cambiado en otro ancestro no se ve hasta el próximo cambio
  de tamaño.
- Textos por defecto de los botones: "Previous item" y "Next item".

Evidencia: `tests/carousel-keylines.test.ts` (Node, 9 pruebas: los números de `MultiBrowseTest.kt` y `StrategyTest.kt`
de Compose, los del kit, hero, que cada ítem en su lugar de ajuste se ve entero en cinco anchos, que la máscara no salta y
que los keyframes muestreados reproducen la función con menos de 0,5 px); `Carousel.test.tsx` (24 pruebas en Chrome,
Firefox y WebKit: estructura y nombres, medidas del kit, avisos, tamaños 186 / 122 / 56, máscara y corrimiento de cada
ítem en seis posiciones contra el port en LTR y RTL, el cambio de dirección de la página, ajuste, texto, uncontained, HTML del servidor e hidratación,
teclado, rueda vertical, botones, movimiento reducido y arrastre; en Firefox el arrastre corre con `MK_SERIAL=1`, como el
del Slider); y el carrusel en `a11y.test.tsx`, `contrast.test.tsx` y `forced-colors.test.tsx`. Falsificado: el port (el
sentido del corrimiento entre pasos: fallan 7 de 9), el signo del corrimiento en RTL (fallan 2), las flechas en RTL
(falla 1), los `scroll-margin` por ítem (falla 1), el observador de la dirección (falla 1) y el recorte del relleno (fallan las dos comprobaciones). Sin cubrir por
una prueba que falle: la cancelación del clic (ver arriba) y el `MEDIUM_ITEM_FLEX` del port (las pruebas no llegan a un
caso donde el 10 % decida).

Sin verificar: VoiceOver y TalkBack sobre la región y los grupos, el dedo y el trackpad reales (inercia, lanzamiento), y
la fluidez en un teléfono (que la animación corra en el compositor). En WebKit de macOS fallan en local las dos pruebas
que recorren con Tab (no lleva el foco a los enlaces, ajuste del sistema; la referencia es el WebKit de Linux del CI).

## Actualización (2026-12-02): entrega B, hero y hero centrado

`layout="hero"` y `layout="center-aligned-hero"` (los nombres del kit), con los tamaños por defecto decididos (316 y 252).
El autor respondió las dos preguntas de la entrega A: sin hover ni elevación en el ítem (el kit no los dibuja) y el
cambio de `dir` en un ancestro que no sea `<html>` queda como está.

- **Mismo mecanismo, otros keylines.** La parte cliente elige `heroKeylines` (ya portado en la entrega A) con
  `centered` para el centrado; todo lo demás (máscaras sobre el `ScrollTimeline`, `scroll-margin` por ítem, foco,
  flechas, botones, arrastre, RTL) es el de multi-browse sin cambios, porque todo sale de los lugares de ajuste que da el
  port. El recorte de la fila al borde del relleno vale para todos los layouts con máscaras (antes, solo multi-browse).
- **Centrado:** cada ítem del medio se ajusta con su borde 64 px después del relleno (`scroll-margin-inline-start: 64px`,
  el chico de 56 más la separación), y queda 56 + 252 + 56 como en el kit; el primero y el último se ajustan grandes al
  principio y al final (los pasos de `Strategy`: margen 0 y 128). Con menos de 3 ítems se alinea al inicio, como en
  Compose.
- **HTML del servidor:** como en los demás, los ítems al ancho pedido (316 o 252) desde el inicio y sin máscaras; el
  centrado aparece al hidratar.
- **Sin cambios de API** salvo los dos valores nuevos de `CarouselLayout`; `minSmallItemSize` y `maxSmallItemSize`
  valen también para los hero.
- Observado en el port (no es nuevo de esta entrega, también pasa en multi-browse): en contenedores anchos con varios
  ítems grandes, los pasos del final de Compose dan lugares de ajuste repetidos o fuera de orden para los últimos ítems
  (en 1200 con 12 ítems: …, 2272, 2272, 2030, 2272). Cada ítem igual se ve entero en su lugar (lo comprueba
  `tests/carousel-keylines.test.ts`); siguiente y anterior buscan el próximo lugar por valor, no por orden de ítem.

Evidencia: `tests/carousel-keylines.test.ts` (11 pruebas: dos nuevas, cada ítem entero en su lugar en hero y centrado en
cinco anchos y cantidades, y los márgenes del centrado 0, 64 … 64, 128); `Carousel.test.tsx` (39 pruebas, 15 nuevas en
los tres motores: tamaños al principio 316 / 56 y 252 / 56 / 56, máscara y corrimiento contra el port en seis posiciones
en LTR y RTL, lugares de ajuste y `scroll-margin` de cada ítem, flechas y Fin, siguiente hasta `aria-disabled`, HTML del
servidor e hidratación por layout, y el centrado con dos ítems alineado al inicio); el centrado en `a11y.test.tsx`.
Falsificado: el centrado sin centrar (fallan 7) y el hero tratado como centrado (fallan 7). Una falsificación que no
sirvió: dar a hero los keylines de multi-browse no cambia nada en 380 (multi-browse con 316 elige también 316 / 56).
Las pruebas de hidratación ahora sacan su HTML del servidor aunque fallen: el que quedaba en la página hacía fallar
pruebas posteriores que buscan la fila por selector.

## Actualización (2026-12-06, aceptada por el autor con las dos recomendaciones): cuando todos los ítems entran

M47, punto 5 de la `0.5.0` (revisión de UX/UI de mk-mail, 2026-12-05): a 1440, la franja "Featured" de mk-mail muestra
tres ítems que entran enteros y, junto al título, **las dos flechas deshabilitadas**. No hay nada que desplazar, y dos
botones que no hacen nada ocupan lugar y le dicen a la persona que hay más. La app no tiene cómo saberlo para
ocultarlos.

- **Fuentes:** Compose no tiene botones de anterior y siguiente en sus carruseles (se desplazan con el gesto), así que no
  cubre el caso. Los botones vienen de M35 y de APG (Carousel Pattern), que no dice qué hacer cuando todo entra. El kit
  no los dibuja en ese estado.
- **Propuesta:**
  1. **La raíz publica `data-scrollable`** cuando la fila tiene algo que desplazar (`maxScroll(track) > 0`, la misma
     medida que hoy deshabilita los botones en los extremos), y lo actualiza al cambiar el tamaño o la cantidad de ítems.
     La app lo usa para lo propio (un "See all", el título).
  2. **`CarouselPrevious` y `CarouselNext` se ocultan solos** cuando la raíz no tiene `data-scrollable` (con CSS, desde
     ese atributo), en lugar de quedar deshabilitados. En los extremos de una fila que sí se desplaza siguen como hoy:
     visibles, con `aria-disabled`.
  3. **Si un botón tiene el foco y deja de hacer falta** (la ventana se agranda), el foco pasa a la fila, para no perderse
     en el `body`.
  4. **En el HTML del servidor no se sabe:** los botones se ven hasta que la parte cliente mide, antes de la primera
     pintura del cliente (como las máscaras); sin JavaScript se ven, deshabilitado el anterior, como hoy.
- **Decisiones abiertas (para el autor):**
  1. **Que los botones se oculten solos** (recomendado), o solo publicar `data-scrollable` y que la app decida.
  2. **El nombre `data-scrollable`**, presente cuando hay desplazamiento. Recomiendo este.
- **Pruebas previstas:** con todos los ítems a la vista, la raíz sin `data-scrollable` y los botones ocultos; al achicar
  la ventana, el atributo y los botones vuelven; en un extremo de una fila desplazable, el botón visible con
  `aria-disabled`; el foco en un botón que se oculta pasa a la fila. En los tres motores.
- **Implementación (2026-12-06):** un efecto de la parte cliente (`CarouselScroll`), después de las máscaras, mide la
  fila (`maxLogicalScroll(track) > 1`: 1 px de tolerancia para anchos fraccionarios) con un `ResizeObserver` sobre la fila
  y cada ítem, y escribe `data-scrollable` y **`data-measured`**, un atributo interno que no estaba en la propuesta: sin
  él, la regla que oculta las flechas (`:not([data-scrollable])`) las ocultaría también en el HTML del servidor, donde
  ningún atributo está. La regla es `.mk-carousel[data-measured]:not([data-scrollable]) .mk-carousel-button
  { display: none }`. El foco de una flecha que se oculta va a la parada de Tab de la fila. Pruebas en
  `Carousel.test.tsx` (5: todo entra, fila desplazable, cambio de ancho en los dos sentidos, foco, HTML del servidor
  e hidratación sin errores), que fallaban las 5 antes; falsificado quitando la regla de CSS (fallan 3) y el cambio de
  foco (falla 1). En los tres motores.

