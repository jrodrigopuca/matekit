# Investigación: matekit, librería de componentes React sobre Material 3

Notas recolectadas antes de escribir código. Última actualización: 2026-11-24.
El paquete se publicará como `@matekit/react` (ver
[../adr/0001-publicar-como-matekit-react.md](../adr/0001-publicar-como-matekit-react.md)).

## Archivos

| Archivo | Contenido |
|---|---|
| [01-panorama.md](01-panorama.md) | Estado del ecosistema: MUI, `@material/web`, librerías comunitarias |
| [02-kit-figma.md](02-kit-figma.md) | Estructura del Material 3 Design Kit y evidencia de que ya es Expressive |
| [03-tokens.md](03-tokens.md) | Tipografía, esquinas, elevación, color y capas de estado leídos del kit |
| [04-componentes.md](04-componentes.md) | Variantes y estados de los componentes del primer conjunto |
| [05-medidas.md](05-medidas.md) | Medidas internas, colores por estado y tipografía de cada componente |
| [06-alternativas.md](06-alternativas.md) | Revisión de `m3-expressive-react` y `expressive-react` |
| [07-jetpack-compose.md](07-jetpack-compose.md) | Jetpack Compose como segunda fuente: confirmaciones, resoluciones y conflictos con el kit |
| [08-guia-mio.md](08-guia-mio.md) | Lecciones de los componentes `mio-*` de m3.material.io: qué confirma, qué faltaba, qué no aplica |
| [09-colores-estaticos.md](09-colores-estaticos.md) | Colores estáticos de m3.material.io: baseline oficial en los tres niveles de contraste y método "custom brand" |
| [10-radio-group-en-librerias.md](10-radio-group-en-librerias.md) | Grupos de radios en MUI, React Aria, Radix y Base UI, y qué tomó matekit (ADR-0012) |
| [11-disposicion-adaptable-compose.md](11-disposicion-adaptable-compose.md) | Disposición adaptable en Compose: clases de tamaño de ventana, scaffolds de paneles, navegación adaptable, escala de espaciado y qué traer al ítem 13 |
| [12-revision-ux-ui.md](12-revision-ux-ui.md) | Revisión de UX/UI antes de cerrar el conjunto: coherencia para el usuario final y para quien programa, fidelidad a Expressive, hallazgos por severidad |
| [13-playground-documentacion.md](13-playground-documentacion.md) | Playground como sitio de documentación (P1 del plan): plantilla de página de componente, navegación por tarea, búsqueda de páginas y props, cabecera y apariencia, pantallas chicas, qué pasa con `strings-es.ts` y el reparto entre P2 y P3; maquetas en [data/playground-mockups/](data/playground-mockups/) |
| [14-tipografia.md](14-tipografia.md) | Tipografía (F1 del plan): qué familia usan Material 3 y Expressive según el kit, Compose y `@material/web`; Roboto, Roboto Flex, Google Sans Flex, Google Sans y la pila del sistema comparadas (licencia, ejes, tamaños, escrituras, métricas); quién carga la fuente, privacidad, respaldo ajustado y pruebas |
| [15-novedades-expressive-compose.md](15-novedades-expressive-compose.md) | Novedades de Material 3 Expressive en Compose (charla `zRBi6oBtpoo`, verificadas en el código): Lists, Search, Menus con grupos y submenús, time picker de rueda (`ScrollField`), Styles API y Navigation 3 adaptable; qué tiene matekit, qué adoptar y cómo cambia el time picker de la Tanda E |
| [data/color-schemes.csv](data/color-schemes.csv) | Los 49 roles de color, claro y oscuro |
| [tools/extraccion-pendiente.md](tools/extraccion-pendiente.md) | Ids de nodos consultados y cómo repetir la extracción |

## Fuentes

- **Kit de Figma (fuente principal):** copia propia del "Material 3 Design Kit (Community)".
  La clave de esa copia no se versiona: va en `.env.local` como `FIGMA_FILE_KEY` (ver
  [`.env.example`](../../.env.example)). Original:
  https://www.figma.com/community/file/1035203688168086460/material-3-design-kit
- **Especificación:** https://m3.material.io — no se pudo leer de forma automática (la página
  se dibuja con JavaScript). Pendiente de leer con navegador.
- **Documentación de `@material/web`:**
  https://github.com/material-components/material-web/tree/main/docs/components — uso,
  accesibilidad, comportamiento y API de cada componente web oficial. Actualizada en 2026,
  pero anterior a Expressive: sirve para comportamiento, no para medidas ni colores.
- **design.google:** sitio editorial, sin especificaciones. Solo sirve el artículo
  https://design.google/library/expressive-material-design-google-research

## Cómo leer estas notas

Cada dato indica de dónde salió. "Leído del kit" significa que se obtuvo con el conector de
Figma en esta fecha. "De memoria" o "fuente secundaria" significa que no está verificado
contra la especificación oficial.

## Decisiones abiertas

Ninguna está cerrada todavía.

1. **Dependencias headless.** Propuesta: empezar sin dependencias (elementos nativos,
   `<dialog>`, API Popover) y decidir caso por caso en los componentes difíciles
   (combobox, selector de fecha). Falta confirmar el soporte de navegadores.
2. **Base vs. Expressive.** El kit actual ya es Expressive y marca lo anterior como
   "Baseline" o "Deprecated". Propuesta: apuntar a lo que trae el kit y dejar movimiento
   y formas como tokens del tema.
3. **Primer conjunto de componentes.** Candidatos: Button, Text field, Checkbox, Switch,
   Dialog, Menu, Navigation bar.

## Pendiente de recolectar

- Modos de contraste medio y alto, y los 13 temas de color del kit (solo se exportaron
  Light y Dark).
- ~~Valores de movimiento~~: resueltos con los tokens de Jetpack Compose (ver
  [03-tokens.md](03-tokens.md#movimiento)).
- Detalles sueltos de medidas: botón Square fuera de Medium, campo de texto sin iconos,
  texto del elemento de menú, nivel de sombra del botón Elevated, switch sin activar en
  hover (ver [05-medidas.md](05-medidas.md)).
- Páginas del kit no abiertas: App bars, Badges, Cards, Carousel, Chips, Date & time
  pickers, Dividers, Lists, Loading & progress, Radio button, Search, Sheets, Sliders,
  Snackbar, Tabs, Toolbars, Tooltips.
