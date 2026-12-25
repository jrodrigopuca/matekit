# ADR-0061: Acciones al deslizar un elemento de la `List`

- Status: proposed (2026-12-25; el autor aprobó el diseño, con el deslizamiento completo; el prototipo,
  `playground/prototypes/swipe/`, anda en Android; falta el iPhone)
- Complementa: [ADR-0018](0018-list-semantica-por-caso-y-partes.md) (dejó el Swipe del kit para un ítem propio),
  [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md) (`computeTarget`)
- Fuentes (2026-12-25):
  - **Kit**, `List Item - Swipe` (`docs/research/05-medidas.md` § List: deslizar): revela hasta tres botones al final de la
    fila y, si se sigue, el principal se estira y se ejecuta. Los tokens de Compose (`RevealListTokens`) dan los mismos colores.
  - **Compose**: ningún componente usa esos tokens. `SwipeToDismissBox` es otro modelo: descarta la fila hacia cualquiera de
    los dos lados, sin botones (umbral 56 dp, 125 dp/s; en Jetcaster, solo hacia el inicio).
    `SwipeToReveal` de Wear une los dos, como el kit, con hasta dos acciones y desde un solo lado para no chocar con el gesto
    del sistema.
  - **`@material/web`**: no tiene.
  - **WCAG 2.2**, 2.5.7 (AA): lo que se hace arrastrando necesita otra forma con un solo puntero, sin arrastrar, y otro
    gesto no sirve (2.5.1).
- Sonda (2026-12-25, Playwright; táctil emulado solo en Chrome):

  | | Desplazamiento nativo (`scroll-snap`) | Arrastre con eventos de puntero |
  |---|---|---|
  | Deslizar 130 de costado | revela | revela |
  | Deslizar en vertical | desplaza la página | desplaza la página (`touch-action: pan-y`) |
  | Tocar el enlace sin querer | no | no |
  | Panel táctil de la notebook | revela (Chrome y Firefox) | no |
  | Al salir con Tab | queda abierta en los tres | lo decide el componente |
  | Tab | Firefox para también en la fila (`tabindex="-1"` lo saca) | sin cambios |
  | Recorte | `overflow-y` pasa a `auto`: corta el anillo de foco hacia afuera | sin recorte obligado |
  | Seguir para ejecutar | no hay forma de cancelar un impulso; un gesto del panel táctil podría borrar | se decide al soltar |

- Propuesta:
  1. **El modelo del kit**: `ListItemSwipeActions`, última parte del `ListItem`, con uno a tres `IconButton`. El último es el
     principal. Solo desde el final de la fila.
  2. **Eventos de puntero**, solo con dedo o lápiz, con `computeTarget` y los umbrales que ya usan los sheets. La List sigue
     universal: lo nuevo es una parte cliente.
  3. **Seguir deslizando activa el botón principal** (su mismo `onClick`), y `fullSwipe={false}` lo apaga.
  4. **Una fila abierta por lista.** Se cierra al elegir una acción, tocar afuera, desplazar o con Escape.
     Tocar una fila de la lista con otra abierta solo la cierra: no abre el enlace (prueba en Android).
  5. **Cerrada, los botones están `inert`**: ni Tab ni el lector los encuentran. Por eso, y por WCAG 2.5.7, la app tiene que
     ofrecer la misma acción a la vista: un menú, una barra de selección o el detalle. Va en el JSDoc y en la página.
- Descartado: descartar la fila hacia los dos lados (choca con el gesto de volver, y el kit no lo tiene); el desplazamiento
  nativo (por ejecutar sin poder arrepentirse y por el recorte).
- Prueba del autor en Android (2026-12-25): revelar, ejecutar, arrepentirse y desplazar en vertical andan. Deslizar pegado al
  borde movió la fila sin cambiar de página, también en RTL.
- Resuelto en el prototipo: la fila es el `<li>` corrido con `translate` y los botones cuelgan de su borde final, así que la
  estructura del `ListItem` no cambia.
- Sin comprobar: el iPhone (gesto de adelantar en Safari, que nace en el borde final; en RTL, el de volver). Si el gesto del
  sistema gana seguido, se vuelve a este ADR.
