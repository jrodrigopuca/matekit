# ADR-0043: Time picker, fase 2 (la rueda): `ScrollField` como `spinbutton` dibujado con scroll snapping de CSS, y `TimeScroll` con el valor y las props de `TimeInput`

- Status: accepted (2026-11-30, por el autor)
- Complementa: [ADR-0042](0042-time-picker-entrada-por-teclado-valor-hh-mm-spinbuttons-de-texto-e-input-oculto.md)
  (valor `"HH:mm"`, `hourCycle`/`locale`, formulario: todo se reutiliza),
  [ADR-0002](0002-api-por-composicion-con-capas-atomicas.md) (partes planas),
  [ADR-0003](0003-componentes-universales-e-interactivos.md) (las dos son cliente),
  [ADR-0004](0004-fuentes-de-verdad-y-especificacion-de-color.md) (el kit no tiene la rueda: Compose) y
  [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md)
  (`onValueChange(value, event)`).
- Drivers:
  - Ítem 28b del plan, decidido con el autor: la rueda como componente propio y genérico (`ScrollField`, como el de
    Compose) expuesto como `role="spinbutton"` y dibujado con scroll snapping de CSS; la rueda de la hora la arma con
    varias ScrollField; **sin vuelta infinita por ahora** (mejora futura de prioridad baja). El autor: "lo importante
    es tener la rueda de selección".
  - Compose (`ScrollField.kt` en `a7db202ce7`, `TimePicker.kt` y `TimePickerDialog.kt` en `5e7904ae97`; datos y
    diferencias en `docs/research/07-jetpack-compose.md` § Time picker, rueda): 100 × 120, lugares de 52, forma
    Large, Surface Container Lowest, número elegido en Display Large Emphasized On Surface y los demás en Display
    Medium Outline, sin degradé ni banda; `TimeScroll` comparte el `TimePickerState` con `TimeInput` y el diálogo
    cambia de modo con `ScrollDisplayModeToggle`.
  - Una app tiene que poder cambiar `TimeInput` por la rueda con las mismas props (ADR-0042, punto 11).
  - Sonda en los tres motores de Playwright (Chrome 158, Firefox 159, WebKit 27.2; 2026-11-30): `scrollend` existe
    en los tres; un `scrollTop` (o `scrollTo` suave) termina en un punto de ajuste también con `overflow: hidden`; la
    rueda del mouse (60 px) avanza un número en Chrome y Firefox y dos en WebKit.

## Decisión

1. **Dos componentes públicos**, moléculas cliente: `ScrollField` (la rueda genérica: `min`, `max`, `value: number |
   null`, `defaultValue`, `onValueChange(value, event)`, `pageStep`, `wrap`, `formatValue`, `formatValueText`,
   `disabled`, nombre obligatorio por `label`, `aria-label` o `aria-labelledby`) y `TimeScroll` (hora y minuto, y el
   período en 12 horas) con las partes `TimeScrollLabel` y `TimeScrollSupporting`. `TimeScroll` y no "TimeWheel":
   es el nombre de Compose y rima con `TimeInput`.
2. **Accesibilidad: el contenedor que se desplaza es el `spinbutton`** (una parada de Tab, `aria-valuenow`,
   `aria-valuemin`, `aria-valuemax`, `aria-valuetext` opcional), y la lista de números va dentro con
   `aria-hidden`: el lector anuncia un valor, no 60 opciones. No hay un elemento sustituto: un contenedor que se
   desplaza dentro de un `spinbutton` aparte podría ser otra parada de Tab en Chrome (los contenedores que se
   desplazan sin hijos enfocables son enfocables por teclado; razonado, no probado) y, con `tabindex="-1"`, se
   llevaría el foco del clic. El anillo de foco es hermano del contenedor (se desplazaría con la
   lista) y se enciende con `:has(> …:focus-visible)`.
3. **Teclado de APG**: flecha arriba suma 1 (Compose suma con flecha abajo; el rol y TimeInput mandan), Re Pág y Av
   Pág `pageStep` (2 horas y 15 minutos en `TimeScroll`, los de TimeInput), Inicio y Fin, dígitos que eligen el
   número (como TimeInput: un número fuera de rango empieza de nuevo con la tecla), Espacio no desplaza, y en
   `TimeScroll` la inicial de AM o PM elige el período. **Vuelta:** `wrap` (falso por defecto en `ScrollField`,
   verdadero en `TimeScroll`, como los campos de TimeInput) da la vuelta solo con el teclado, con un salto sin
   animar; la rueda no gira infinita.
4. **Desplazamiento → valor**: el valor cambia cuando el desplazamiento termina (`scrollend`; donde no exista,
   150 ms sin `scroll`), una vez, con ese evento. El teclado, el clic en un número y un valor nuevo desde afuera
   mueven la rueda con un desplazamiento **propio**, marcado con su destino, que no vuelve a avisar; la rueda, el
   puntero o el dedo lo cancelan y el usuario manda. Si una app controlada no acepta lo elegido, la rueda vuelve a
   su valor después del render. Los casos de motor encontrados (un `scrollend` de WebKit antes de que arranque uno
   suave; Firefox que abandona uno suave si la lista se achica; Chrome que corta uno redirigido sin ajustar) se
   resuelven esperando a que la rueda quede quieta (200 ms) y llevándola al valor.
5. **Posición inicial sin salto y con el HTML del servidor**: hasta montar (y mientras está oculta, por ejemplo en
   un diálogo cerrado) la lista no se desplaza: se corre con `translate` por `--_index`, así el HTML del servidor ya
   muestra el valor en el medio. Al montar, antes de pintar, pasa al desplazamiento real en la misma posición
   (`data-ready` y `scrollTop`); un `ResizeObserver` repite el paso cuando vuelve a tener tamaño. No se usó
   `scroll-initial-target` (solo Chrome).
6. **Sin valor** (`null` en `ScrollField`, `''` en `TimeScroll`): la rueda descansa en su primer número sin
   resaltarlo y sin `aria-valuenow`; mover una rueda de `TimeScroll` da una hora completa con lo que muestra la otra
   (en 12 horas, "01" del período elegido y "00"), y elegir solo el período no cambia el valor. Así `required` sigue
   frenando un envío sin hora.
7. **`TimeScroll` reutiliza todo lo de TimeInput** (`src/internal/time.ts`): valor, `hourCycle` y `locale` después
   de hidratar, nombres de AM/PM de `Intl`, `aria-valuetext` "7 PM" en la hora de 12 horas, el mismo `<input>` de
   texto oculto (`name`, `form`, `required`, `reset`; el envío fallido enfoca la rueda de la hora), `error`,
   `disabled`, los mismos nombres de props y de textos (`strings.ts` propio con las mismas claves: "Hour", "Minute",
   "AM or PM"). El selector de AM/PM pasa a `src/internal/time-period.tsx` y `.css`, común a los dos. Lo que cambia
   al cambiar de modo: el nombre de las partes (`TimeScrollLabel` en lugar de `TimeInputLabel`) y el tipo de
   `hourRef` (`HTMLDivElement`).
8. **Medidas y colores de Compose** (sección "Datos" de 07), con tres diferencias anotadas ahí: el período es el
   de TimeInput (kit) con el alto de la rueda, 52 × 120 a 12, y no el vibrant; el interlineado del número es el del
   lugar (52) en los dos estilos; sin botón de modo dentro de la rueda. Error (que ni el kit ni Compose dibujan):
   borde de 2 en Error sobre cada rueda y la ayuda en Error, como TimeInput. A 320 px las ruedas se achican sin
   mínimo y el reloj de 12 horas (280) entra en el diálogo (272).
9. **Movimiento reducido**: los desplazamientos propios son instantáneos y el cambio de tamaño del número elegido
   no se anima. **RTL**: la fila de la hora es `dir="ltr"`, el período sigue al documento. **Alto contraste**:
   contorno CanvasText en la rueda, números en CanvasText (el elegido se distingue por el tamaño), deshabilitado en
   GrayText, error con contorno de 2.
10. **Diálogo: lo compone la app.** `TimePickerDialog` sigue sin API propia (ADR-0042): la app pone `TimeScroll` o
    `TimeInput` con el mismo borrador y, si quiere los dos modos, un `IconButton` al inicio de `DialogActions` con
    los iconos `keyboard` y `swipe_vertical` (sumados a `icons/icons.json`) y los textos de Compose ("Switch to text
    input mode", "Switch to scroll mode"). Una prop `mode` en el diálogo ataría el diálogo a dos componentes y a un
    botón con textos propios para lo que la app arma en diez líneas (ejemplo "Dialog with both modes"); se revisa si
    las apps lo repiten.

## Consecuencias

- Una app ofrece los dos modos con un solo estado y el mismo texto de formulario.
- Los números vecinos (Outline, como Compose) dan 4,46:1 sobre Surface Container Lowest en el tema claro estándar
  (tres paletas): `contrast.test.tsx` los mide con 3:1 (no son el valor, el lector no los lee y se ven cortados).
  Decidido con el autor el 2026-11-30: se queda Outline, como Compose (también el período del kit en lugar del
  toggle de Compose, y el botón de modo compuesto por la app en lugar de una prop de `TimePickerDialog`).
  Revisar si: una auditoría pide 4,5:1 para los vecinos (`on-surface-variant` lo cumple en todas).
- Sin verificar: el arrastre con el dedo en un teléfono real, la inercia del trackpad y VoiceOver o TalkBack sobre el
  `spinbutton` (iOS: la misma duda que ADR-0042). El arrastre con el mouse no desplaza (como cualquier lista de la
  web): rueda, trackpad, teclado o clic en un número.
- Revisar si: se pide la vuelta infinita (el `translate` del montaje y las marcas de desplazamiento propio sirven de
  base), las apps repiten el botón de modo, `scroll-initial-target` llega a los tres motores (reemplazaría el paso
  de `translate` a `scrollTop`), o la prueba en dispositivos muestra que un lector no anuncia el `spinbutton`.
