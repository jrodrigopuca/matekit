# ADR-0049: `TextFieldTextarea` que crece con el texto (`maxRows`, con `field-sizing`) y campo sin etiqueta visible

- Status: accepted (2026-11-30)
- Contexto: hallazgo M18 de mk-mail (`mk-mail/docs/matekit-findings.md` § 17), en la tanda 3 del `0.2.0`. TextField no
  tenía ADR propio: esta decisión se anotó primero como actualización del [ADR-0035](0035-dialog-descripcion-solo-a-pedido-y-avisos-de-nombre-accesible.md)
  (nombre accesible de los campos) y se movió acá a pedido del autor el mismo día.
- Decisión y evidencia:

mk-mail hace crecer el composer del chat hasta 5 líneas con un `useLayoutEffect` que mide `scrollHeight`
(`components/messages/ChatPane.tsx:127`). Con `maxRows`, el textarea crece con el texto desde `rows` (por defecto 2,
el del textarea nativo) hasta `maxRows` líneas y después se desplaza, solo con CSS: `field-sizing: content` con
`min-block-size`/`max-block-size` de `n × 1lh` más los rellenos (`data-max-rows` y las variables `--_min-rows`,
`--_max-rows`). Sin script: el HTML del servidor ya tiene el alto justo y no hay un cuadro con el alto equivocado.
`field-sizing: content` y `1lh` están en los tres motores del CI (Chrome 158, Firefox 159 y WebKit 27.2 de
Playwright, comprobado el 2026-11-30; `docs/motores.md`); un navegador sin `field-sizing` deja el alto de `rows`
y desplaza (sin respaldo en JavaScript: el piso de navegadores lo trae y un efecto que mida pelearía con el CSS).
El kit no lo dibuja; Compose sí lo tiene (`TextField(minLines, maxLines)`: crece de `minLines` a `maxLines` y
después desplaza); el nombre `maxRows` sigue al atributo `rows` del textarea, que hace de mínimo. Además, la página de TextField muestra el campo sin `TextFieldLabel`: nombre por
`aria-label` (o `aria-labelledby`) y el `placeholder` visible en reposo (no es nombre; sin nombre avisa
`MK_FIELD_UNNAMED`, como dice este ADR). Evidencia: `src/molecules/TextField/TextFieldTextarea.test.tsx` (5
pruebas; las 3 de `maxRows` fallaban antes); falsificado con `field-sizing: fixed` (fallan 2).
- Revisit if: un navegador del piso deja de tener `field-sizing: content`, o hace falta un mínimo distinto de `rows`.
