# ADR-0035: Dialog con descripción solo a pedido (`DialogSupporting`) y avisos de nombre accesible medidos en el DOM

- Status: accepted (2026-11-28)
- Complementa: [ADR-0028](0028-diagnosticos-con-formato-unico-codigos-estables-y-catalogo.md) (tres
  avisos nuevos con código por causa), [ADR-0025](0025-sheets-sobre-dialog-base-modal-comun-arrastre-con-puntero-y-desplazamiento-anidado.md)
  (la comprobación vive en la base modal común) y
  [ADR-0023](0023-tabs-pestanas-apg-enlaces-indicador-flip-y-foco-itinerante-compartido.md) (el aviso de
  etiquetas recortadas, en su actualización del 2026-11-28).
- Drivers:
  - Ítem 31 del plan ("Avisos y accesibilidad"), de la revisión de UX/UI
    (`docs/research/12-revision-ux-ui.md` § U1, U2 y D5).
  - U1: `Dialog` ponía `aria-describedby` en todo `DialogContent`. Con un texto corto estaba bien; con una
    lista o un formulario, el lector de pantalla leía todo al abrir, antes de poder hacer nada. El
    playground tenía que pasar `aria-describedby=""` en esos casos, y quien no leyera el JSDoc no lo
    sabría. El seguro era el que había que recordar.
  - D5: los usos sin nombre accesible más comunes (Dialog, sheet, campo de texto) funcionaban mal en
    silencio. Los avisos de matekit ya son la guía que reemplaza a la documentación que falta.
  - El Dialog no tenía ADR propio: esta es la primera decisión suya que cuesta revertir (cambia qué
    anuncia el diálogo por defecto y agrega una parte pública).
- Decision:
  - **Descripción solo a pedido.** `DialogContent` deja de ser la descripción: es el cuerpo que se
    desplaza (texto, lista, formulario), y pasa a ser universal (`DialogSlots.tsx`; ya no necesita el
    contexto, así que tampoco lanza `MK_PART_OUTSIDE_PARENT`). La descripción sale de una parte nueva,
    **`DialogSupporting`**, el "supporting text" del kit (el `text` del `AlertDialog` de Compose), que
    registra su id como `aria-describedby` del `<dialog>`, o del `aria-describedby` de la app, que gana.
    Sin ninguno de los dos, el diálogo no tiene descripción. Antes y después:

    ```tsx
    // Antes: todo el contenido era la descripción (también una lista o un formulario).
    <DialogContent>This cannot be undone.</DialogContent>

    // Después: se describe lo que se marca.
    <DialogContent>
      <DialogSupporting>This cannot be undone.</DialogSupporting>
    </DialogContent>

    // Con un formulario, la introducción describe y el campo no.
    <DialogContent>
      <DialogSupporting>If the list is shared, the name changes for everyone.</DialogSupporting>
      <TextField>…</TextField>
    </DialogContent>
    ```

    El nombre sigue el patrón del repositorio para el "supporting text" del kit (`TextFieldSupporting`,
    `RichTooltipSupporting`, `ListItemSupporting`), y `TextFieldSupporting` ya es la descripción de su
    campo: la misma palabra significa lo mismo. Va dentro de `DialogContent` (se desplaza con él); un
    `<div>` (admite varios párrafos) que hereda la tipografía del contenido y deja 16 px antes del bloque
    que sigue (la separación del kit). Uno por diálogo, como el título.
  - **Descartadas:** detectar si los hijos de `DialogContent` "son texto" para describir solo entonces
    (propuesta de la revisión): un componente propio que dibuja texto o una lista no se distingue en los
    hijos de React, y el resultado cambiaría según cómo la app arme el contenido; una prop booleana
    `describes` en `DialogContent`: cubre el caso corto pero no el de la introducción antes de un
    formulario, y una parte con nombre plano es la forma de la API por composición (ADR-0002).
  - **Los sheets y el rail modal no describen**: ni antes ni ahora ponen `aria-describedby` por su
    cuenta. Quedan como el Dialog nuevo: nombre por su parte de título (o `aria-label`), descripción
    solo si la app la pasa. No se agrega una parte de descripción a los sheets: su contenido casi
    siempre son listas o acciones, y nadie la pidió.
  - **`MK_SURFACE_UNNAMED`** (aviso): un `Dialog`, un `BottomSheet` modal, un `SideSheet` modal o un
    `ModalNavigationRail` abierto sin nombre accesible. Un código para los cuatro porque la causa es una
    (una capa modal que el lector anuncia solo como "diálogo") y el arreglo tiene la misma forma (su
    parte de título, `aria-label` o `aria-labelledby`); el componente y su arreglo concreto van en el
    mensaje. Se comprueba en `useModalDialog` (`unnamed: { component, fix }`), la base que ya comparten
    los cuatro: la vista de `Search` también la usa pero no pasa `unnamed`, porque su nombre ya lo exigen
    los tipos (`AccessibleNameProps` en `SearchBar`). Los standard (`modal={false}`) no avisan: son
    `<aside>`, y una región complementaria puede no tener nombre.
  - **`MK_FIELD_UNNAMED`** (aviso): `TextFieldInput` o `TextFieldTextarea` sin nombre. Código propio y no
    el de las capas: la causa es otra (un control de formulario sin etiqueta, WCAG 3.3.2, donde el
    `placeholder` no cuenta) y el arreglo también (`TextFieldLabel`, no un título); un agente que lo
    busca en el catálogo necesita esa entrada, no una genérica. "Field" y no "TextField" porque la misma
    causa va a existir en el `Select` (ítem 32 del plan), que puede reusar el código. `MK_TAB_UNNAMED`
    queda como está (un código publicado no se renombra), aunque hoy se llamaría por su causa.
  - **Medidos en el DOM, un cuadro después:** el nombre puede venir de una parte que registra su id en un
    efecto (y la capa lo escribe en el render siguiente), de un `<label>` propio de la app, de un id que
    apunta a algo de afuera, o de un título que la app monta solo con `open`. Leer las props en el render
    no ve nada de eso; el DOM sí. `hasAccessibleName` (`src/internal/accessible-name.ts`) mira
    `aria-label`, `aria-labelledby` que apunta a algo con texto, los `<label>` asociados y `title`; no
    es el cálculo completo de accname y ante la duda dice que hay nombre (un aviso falso es peor que uno
    que falta). Las capas se miden al abrir (cerradas no se exponen) y los campos al montar; una vez por
    instancia (`once` con un objeto de `useRef`), solo en desarrollo.
  - **`MK_TAB_LABEL_TRUNCATED`** (aviso): `TabList` o `TabNav` con `layout="fixed"` que recorta etiquetas
    (detalle en la actualización del ADR-0023).
- Tradeoff accepted:
  - Cambia el anuncio por defecto: un diálogo escrito como antes (`<DialogContent>texto</DialogContent>`)
    ahora no tiene descripción. El lector igual anuncia el nombre y la persona puede leer el texto; se
    pierde que lo lea solo al abrir. Para una alerta (`alert`), APG pide la descripción: el JSDoc de
    `alert` lo dice, pero no hay aviso si falta (no se pidió; ver "Revisit if"). La librería no está
    publicada, así que no rompe a nadie.
  - Una parte pública más (`DialogSupporting`) y un nivel de anidado en el caso más simple.
  - Los avisos de nombre corren un `requestAnimationFrame` por apertura o por campo montado en
    desarrollo (nada en producción). Un campo al que se le quita el nombre después de montar no avisa.
- Revisit if: se quiere avisar también una alerta sin descripción (un código por esa causa); el `Select`
  (ítem 32) necesita otro arreglo que el del campo de texto (separar la entrada o ampliar su `fix`);
  aparece una capa no modal con rol `dialog` (decidir si avisa); `hasAccessibleName` da un falso aviso
  en un caso real (acercarlo al cálculo de accname o leer el árbol de accesibilidad).
- Verificación (2026-11-28): pruebas en `Dialog.test.tsx` (descripción por `DialogSupporting`, sin ella
  ninguna, un `aria-describedby` propio gana, el aviso una vez por instancia, un `aria-labelledby` sin
  destino cuenta como sin nombre, el título montado al abrir sí cuenta) y en `src/test/unnamed.test.tsx`
  (los sheets, el rail y los campos, que avisan y que no avisan con el uso correcto), en Chrome, Firefox
  y WebKit.
- Actualización (2026-11-30): el textarea que crece con el texto (`TextFieldTextarea maxRows`, M18) y el campo sin
  etiqueta visible pasaron a su propio ADR, [ADR-0049](0049-textfield-textarea-que-crece-con-field-sizing-y-campo-sin-etiqueta-visible.md).
- Actualización (2026-12-01, M41 del plan, hallado por mk-mail, para la 0.3.0): **aviso `MK_PART_MISPLACED`** en
  desarrollo cuando `DialogSupporting` no está dentro de `DialogContent` (mk-mail lo puso directo en el `Dialog`, al
  lado de `DialogHeadline`, en Settings y Groups: el texto quedó pegado a los bordes, sin los 24 de `DialogContent`).
  Sigue describiendo el diálogo (funciona, pero está mal: aviso, no error, ADR-0028). Se mide en el DOM después de
  cada render (`closest('.mk-dialog-content')`, así ve lo que dibuja un componente propio y cualquier profundidad,
  dentro de un `<form>`), una vez por instancia. El código nombra la causa (una parte dentro de su componente pero
  fuera de la parte que la ubica) y no el componente, para reusarlo en el próximo caso igual; el contenedor esperado va
  en `details.container`. Descartado darle márgenes propios fuera de `DialogContent`: no se desplazaría con el
  contenido y taparía el error. Pruebas en `Dialog.test.tsx`; entrada en `docs/diagnostics.md`. Rodeo de mk-mail:
  ninguno (lo corrigió en el commit `2adacfb`).
