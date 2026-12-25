# ADR-0060: `Avatar`, un círculo con foto, iniciales o icono de persona, con la foto como fondo CSS

- Status: accepted (2026-12-25, por el autor: tamaños, `src`, dos iniciales como máximo, prioridad de la foto, icono de
  persona por defecto y el círculo sin duplicar. Que la foto sea un fondo CSS salió después, de la sonda de abajo)
- Complementa: [ADR-0003](0003-componentes-universales-e-interactivos.md) (universal), [ADR-0008](0008-paletas-y-niveles-de-contraste.md) (pares de color),
  [ADR-0018](0018-list-semantica-por-caso-y-partes.md) (`ListItemLeading`)
- Drivers:
  - mk-mail arma el suyo a mano (M47) y lo usa en unos 15 lugares, casi siempre con el nombre escrito al lado.
  - Una foto que no carga tiene que dejar ver las iniciales, también en un Server Component.
- Fuentes (2026-12-25):
  - **Kit**, página Avatars: `Generic avatar`, círculo de 40 en Primary Container con silueta, inicial o check
    (`docs/research/05-medidas.md` § Avatar). Sin otros tamaños, foto ni grupo.
  - **Compose y `@material/web`**: no tienen el componente. Compose da el tamaño por lugar, igual al kit: 24 en
    el chip, 30 en la búsqueda, 32 en la app bar y 40 en la lista. Los tres de `size` salen de ahí; el de 30 lo pone la
    búsqueda.
- Sonda (2026-12-25, Chrome, Firefox y WebKit): seis formas de poner la foto sobre las iniciales, con una URL que carga y
  otra que falla.

  | Forma | Recorta con `cover` | Si falla, quedan solo las iniciales |
  |---|---|---|
  | `<img alt="">` con el tamaño del círculo | sí | no: icono roto encima en Chrome y WebKit |
  | `<img>` estirado por la grilla o con mínimos y máximos | sí | no en WebKit |
  | `<img>` sin medidas | no | sí |
  | `<svg><image>` | sí | no en Chrome ni WebKit |
  | `content: url()` | sí | no en WebKit |
  | **`background-image`** | sí | **sí, en los tres** |

- Decision:
  - **`<Avatar src alt label size>`**, molécula universal, un `<span>`. `size` es 24, 32 o 40 (por defecto).
  - **Contenido:** los hijos son las iniciales, cortadas en los dos primeros caracteres visibles (`Intl.Segmenter`), o un
    icono. Sin hijos, `PersonIcon` relleno al 60 % del círculo.
  - **La foto tiene prioridad** y va como `background-image` sobre el contenido. La URL se escapa.
  - **Nombre:** decorativo (`aria-hidden`) salvo que haya `label`, `alt`, `aria-label` o `aria-labelledby`; entonces
    `role="img"`. `label` y `alt` nombran al avatar entero; si están los dos, gana `label`.
  - **Dentro de `ListItemLeading variant="avatar"`, `ChipAvatar` y el final de la búsqueda**, toma el tamaño de ese círculo.
    La letra sale del ancho real por container queries: Title Medium y, en menos de 36, Label Large,
    con un tope del 46 % del círculo: en 24 da los 11 px de Label Small, y dos letras anchas entran aunque la letra del
    navegador esté agrandada.
- Consequences:
  - (+) Sin JavaScript, sin parpadeo del icono roto, sirve en Server Components.
  - (−) Se pierde lo propio de `<img>`: `loading="lazy"`, `srcset`, el optimizador de `next/image` y "guardar imagen".
  - (−) Una foto con transparencia deja ver las iniciales.
  - (−) Con una CSP que prohíbe estilos en línea, el `style` del HTML del servidor no se aplica.
- Afuera: grupos superpuestos ("+3", sin fuente en Material), el check (`ListItemCheckbox`) y otras formas (`Shape`).
- Revisit if: una pantalla con muchas fotos necesita carga diferida, o los navegadores dejan ocultar el icono de imagen rota.
