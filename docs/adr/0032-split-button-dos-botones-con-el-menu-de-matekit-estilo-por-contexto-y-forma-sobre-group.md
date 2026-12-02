# ADR-0032: `SplitButton` como dos botones con el `Menu` de matekit, estilo y tamaño por contexto y forma sobre `Group`

- Status: accepted (2026-11-28)
- Drivers:
  - Ítem 26 del plan: split button de Material 3 Expressive (Tanda D), con la forma por posición y el foco
    como riesgo.
  - Fuentes: kit (`docs/research/05-medidas.md` § Split button), Compose (`SplitButton.kt` y los tokens de
    los cinco tamaños) y, como tercera fuente, labs de `@material/web` (`labs/gb/components/splitbutton`);
    detalle en `docs/research/07-jetpack-compose.md` § Split button.
  - Reutilizar lo que existe: `Menu` (ADR-0007; popover, anchor positioning, teclado APG y foco devuelto),
    `Button` universal (ADR-0003) y `Group` con las esquinas que el Button ya lee (ADR-0017, ADR-0031).
  - API por composición con nombres planos (ADR-0002).
- Decision:
  - **Tres partes**: `SplitButton` (raíz: `variant` filled, tonal, elevated u outlined; `size` xs a xl;
    `disabled` para las dos partes; dibuja un `Group` sin rol), `SplitButtonAction` (la acción, un Button
    `<button>`) y `SplitButtonTrigger` (el botón de la flecha), que va **dentro de un `Menu` que escribe el
    uso** junto con su `MenuContent`:

    ```tsx
    <SplitButton variant="tonal">
      <SplitButtonAction onClick={send}><ShareIcon />Enviar</SplitButtonAction>
      <Menu>
        <SplitButtonTrigger label="Más opciones de envío" />
        <MenuContent><MenuItem onSelect={schedule}>Programar envío</MenuItem></MenuContent>
      </Menu>
    </SplitButton>
    ```

    `SplitButtonTrigger` es un `MenuTrigger` con un Button adentro: recibe `aria-haspopup="menu"`,
    `aria-expanded`, `aria-controls` y los eventos del Menu sin código nuevo de popover ni de foco. El
    `Menu` explícito deja todas sus props (`open`, `onOpenChange`, `defaultOpen`, la variante de
    `MenuContent`) sin repetirlas. Se descartó un `SplitButtonMenu` que envolviera `Menu` y `MenuContent`
    (habría que reexponer sus props y el disparador quedaría escondido) y las props de contenido
    (`menu={…}`, contra ADR-0002). Fuera de un `SplitButton` o de un `Menu`, el disparador lanza
    `MK_PART_OUTSIDE_PARENT` con su propio nombre (`useMenu` se exporta desde `Menu.tsx` para eso; no está en
    el índice público).
  - **Nombre del disparador**: `label`, por defecto `"More options"` (`strings.ts`, ADR-0028), que también
    nombra al menú (`aria-labelledby` del Menu). El JSDoc pide uno propio si hay varios en la pantalla.
    `children` cambia la flecha (`ExpandMoreIcon`, el `KeyboardArrowDown` de Compose) por otro icono.
  - **Dos paradas de Tab, no una barra con flechas**: son dos controles con funciones distintas, la acción
    (un botón) y un "menu button" de APG (Enter, Espacio y flecha abajo abren y enfocan el primero; flecha
    arriba, el último; Escape, elegir y volver a tocar devuelven el foco al disparador). APG no define un
    patrón compuesto para los dos; Compose los hace dos botones independientes en `SplitButtonLayout` y labs
    de `@material/web`, dos `<button>`. Con un `role="toolbar"` (una parada y flechas, como el ButtonGroup),
    el menú quedaría detrás de una flecha que nadie espera en un botón y se perdería la flecha abajo para
    abrir. La raíz no tiene rol; el uso le pasa `role="group"` y un nombre si quiere agruparlos.
  - **Cliente solo para el contexto** (excepción acotada al ADR-0003): la raíz reparte `variant`, `size` y
    `disabled` por contexto y las partes dibujan un Button con esos valores. Un componente universal no
    puede leer contexto, y las alternativas eran peores: repetir `size` y `variant` en cada parte (se
    desincronizan), clonar hijos (el disparador está dentro del `Menu`, un nivel más abajo) o duplicar en
    `split-button.css` la tabla de tamaños y colores del Button según el `data-size` de la raíz. El árbol
    es cliente de todos modos (el `Menu` lo es y un split button sin menú no tiene sentido); el estado
    abierto, la forma, los estados y la flecha siguen siendo CSS (`aria-expanded`, `:hover`, `:active`), sin
    estado ni efectos propios. Button sigue universal.
  - **Forma sobre Group, con las interiores que crecen (como el kit)**: cada parte define las entradas de
    Group (`--mk-group-outer-radius` la mitad del alto; `--mk-group-inner-radius` 4 / 4 / 4 / 8 / 12), que
    con hover o presionado pasan a 8 / 12 / 12 / 20 / 20 solo en el botón tocado; foco no cambia la forma.
    Abierto, el disparador queda redondo entero con la capa al 10 %; presionado gana sobre abierto (Compose)
    y abierto sobre hover. **El conflicto del ButtonGroup no se repite**: ahí Compose y labs achicaban las
    interiores al presionar (ADR-0031); acá los tokens de Compose (hover = presionado, más grandes) y labs
    (`:hover` y `:active`) coinciden con el kit, así que se sigue al kit.
  - **Rellenos**: acción con el relleno del Button salvo el lado interior en XS y S (10 y 12, Compose y labs
    contra la descripción general del kit; ver 07-jetpack-compose.md). Disparador de 48 / 48 / 56 / 96 / 136
    (13, 13, 15, 29 y 43 a cada lado de un icono de 22 / 22 / 26 / 38 / 50) con el centrado óptico de Compose
    sin redondear: el contenido se corre 0,11 × (radio del inicio − radio del final), calculado en CSS con
    las mismas variables de los radios, así sigue a la forma en cada estado (abierto, sin corrimiento).
    Todo con propiedades lógicas: RTL espeja esquinas y rellenos sin reglas propias.
  - **Flecha girada 180° al abrir** (muestra de Compose y labs), con el resorte espacial por defecto: con
    movimiento reducido dura 0 por los tokens. La forma y el relleno se animan con FastSpatial, como el
    Button.
  - **Alto contraste**: cada parte conserva el contorno ButtonText del Button, que sigue las esquinas; el
    disparador abierto se marca con Highlight, como un toggle elegido. Sin diagnósticos nuevos.
- Tradeoff accepted:
  - La acción no puede ser un enlace (`href`/`render`): un split button es una acción con su menú en
    Compose y labs. Si hace falta, se suma la forma de enlace del Button.
  - El disparador no se puede envolver en un `Tooltip` (el `MenuTrigger` está adentro del componente); el
    nombre lo da `label`.
  - El menú se ubica junto al disparador (ADR-0007: debajo y alineado al inicio, o al final si no entra), no
    debajo de todo el split button como el `DropdownMenu` de la muestra de Compose.
  - Centrado óptico 0,76 px distinto del kit en Small (11,24 y 14,76 contra 12 y 14); los rellenos
    fraccionarios se redondean a 1/64 px (Chrome) o 1/60 px (Firefox) en el diseño.
  - La raíz y las partes son cliente aunque no tengan estado propio.
- Revisit if: el kit (o m3.material.io, si se vuelve legible) muestra los rellenos del lado interior de la
  acción y del disparador por tamaño distintos de Compose; una app necesita la acción como enlace o un
  tooltip en el disparador; o las style queries (`@container style(…)`) llegan a Firefox, que permitirían
  repartir tamaño y estilo por CSS y dejar todo universal.
- Evidencia (2026-11-28):
  - `SplitButton.test.tsx` (32 pruebas) en Chrome, Firefox y WebKit: estructura, nombres y ARIA del menu
    button, `label` e icono propio, props nativas y `ref` en las tres piezas, `preventDefault` en el
    disparador, errores fuera de la raíz y del Menu; abrir con clic, elegir y foco devuelto, volver a tocar
    para cerrar, la acción no abre, ubicación; dos paradas de Tab, flecha abajo y arriba, Escape, Espacio,
    flecha abajo en la acción; alto, ancho, separación, radios, icono y rellenos en los cinco tamaños; RTL;
    hover solo en el tocado; foco sin cambio; presionado de cada parte; abierto redondo con la flecha
    girada, la capa al 10 % y sin corrimiento; presionado del abierto; transiciones y movimiento reducido;
    colores de los cuatro estilos; deshabilitado entero y por parte. En WebKit de macOS falla la de las dos
    paradas de Tab (ver CLAUDE.md).
  - Galerías de `a11y.test.tsx`, `contrast.test.tsx` (4 paletas × 3 niveles × 2 temas) y
    `forced-colors.test.tsx` en los tres motores.
  - Prueba de falsación: con el disparador abierto leyendo el radio interior en reposo, falla la prueba
    del abierto.
- Actualización (2026-11-28, ítem 30 del plan, [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)): `onOpenChange` del `Menu` que envuelve al disparador recibe el motivo (`MenuOpenChangeReason`).
- Actualización (2026-12-02, M32 del plan, hallado por mk-mail, para la 0.3.0): **dentro de una `Toolbar`, una parada
  de Tab por tramo.** Las dos paradas de arriba valen fuera de una barra; dentro, los dos botones son elementos del
  foco itinerante de la `Toolbar` (ADR-0027): Tab llega a la acción y el disparador se alcanza con →; con un campo de
  texto (un compositor), Tab va del campo a Enviar y el siguiente sale de la barra. Es el patrón de toolbar de APG y lo
  decidido en M15; queda documentado en las páginas de SplitButton ("In a toolbar") y Toolbar ("With a text field", que
  ahora usa un `SplitButton`). Prueba en `Toolbar.test.tsx` (Tab a la acción, Tab sale, → al disparador, ↓ abre el
  menú); pasaba antes (documenta lo que ya hacía). Falsificada sacando el `SplitButton` del alcance de la barra (falla).
