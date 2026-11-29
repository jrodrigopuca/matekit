# Tipografía: qué familia usar y quién la carga (F1)

Investigación para el ítem F1 del plan ([../plan/README.md](../plan/README.md), "Tipografía: qué
fuentes y quién las carga"). Recolectada el 2026-11-29. Cada dato lleva su fuente y la fecha en que
se leyó. "De memoria" quiere decir que no lo verifiqué hoy; "no verificado", que lo intenté y no pude
confirmarlo.

## Respuesta corta

- **Familia: Roboto sigue siendo la de los tokens** (confianza alta). Es la que usan las tres fuentes
  oficiales legibles: el kit de Figma (Roboto en todos los estilos), `@material/web` (`$brand` y
  `$plain` = `Roboto`) y Compose (`Brand` y `Plain` = `FontFamily.SansSerif`, que en Android es
  Roboto). Ninguna fuente oficial que pude leer dice que Material 3 o Expressive use **Google Sans
  Flex** para apps de terceros.
- **La afirmación "Google Sans Flex es la mejor opción para Material Design" no se sostiene con las
  fuentes oficiales.** Lo verificado: Google Sans Flex es la tipografía de marca de Google, tiene
  licencia OFL 1.1 desde 2025 y está en Google Fonts. Pero no figura en el kit ni en los tokens, no
  cubre cirílico ni griego, pesa bastante más y su marca tiene reglas propias. Que sea la base de la
  variante "Rounded" de Expressive lo dice una nota de prensa (9to5Google), no Google.
- **La familia variable que nombran los tokens oficiales es Roboto Flex, no Google Sans Flex**
  (confianza alta en el dato; media en lo que significa). Compose agregó `VariableBrand` y
  `VariablePlain` = `"Roboto Flex"` el 2026-11-24, y la guía de Wear OS para Expressive dice
  "Replace all instances of Roboto with Roboto Flex". Roboto Flex mide casi lo mismo que Roboto
  (0,6 % más angosta en una frase de muestra) y tiene grado (`GRAD`) y tamaño óptico (`opsz`).
- **Quién la carga: la app, con un CSS opcional de matekit** (confianza media). Propuesta:
  `@matekit/react/fonts.css` (como `shapes.css`), que la app importa si quiere. Trae `@font-face`
  propio con Roboto variable (peso 400 a 600, subconjuntos `latin` y `latin-ext`, `font-display:
  swap`) servida desde el mismo paquete, sin CDN, más un respaldo con las medidas ajustadas para que
  el diseño no salte al cargar. Sin importarlo, la librería no pide nada y la variable deja poner
  cualquier familia. Roboto Flex puede ir como segunda hoja opcional si el autor quiere el grado para
  el tema oscuro.
- **Pruebas:** cargar el mismo `fonts.css` en las pruebas de navegador para que el CI de Linux y
  macOS midan con la misma fuente.

## 1. Qué usa Material 3 hoy (fuentes oficiales)

| Fuente | Qué dice | Leído |
|---|---|---|
| Material 3 Design Kit (Figma) | Roboto en los 15 estilos y en los enfatizados ([03-tokens.md](03-tokens.md#tipografía)) | 2026-11-24, con el conector de Figma |
| Compose, `TypefaceTokens.kt` (tokens v41.1.19) | `Brand` y `Plain` = `FontFamily.SansSerif`; `VariableBrand` y `VariablePlain` = `"Roboto Flex"`; `WeightSemibold` = 600 ([archivo](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypefaceTokens.kt)) | 2026-11-29 |
| Compose, historia de ese archivo | Las constantes `VariableBrand`, `VariablePlain` y `WeightSemibold` llegaron en el commit `76990c62ac`, "Update Material 3 tokens to v41.1.19", 2026-11-24. Una búsqueda de código en androidx no encontró otro archivo que use `VariableBrand`: por ahora es solo una constante | 2026-11-29 (`gh api`, `gh search code`; el índice de búsqueda de GitHub puede estar atrasado) |
| `@material/web`, `tokens/versions/latest/sass/_md-ref-typeface.scss` (tokens v34, commit `763a97326f`, 2026-04-06) | `$brand: Roboto; $plain: Roboto;` pesos 400, 500 y 700 ([archivo](https://github.com/material-components/material-web/blob/main/tokens/versions/latest/sass/_md-ref-typeface.scss)) | 2026-11-29 |
| `@material/web`, `_md-sys-typescale-emphasized.scss` (v34.0.21) | Generado con la etiqueta de contexto `font: static`. Igual trae, por estilo, valores de ejes variables: `opsz` igual al tamaño (Display Large 57, Label Small 11), `wght`, `wdth` 100, y `GRAD`, `ROND`, `slnt`, `CRSV`, `FILL`, `HEXP` en 0. Display Large enfatizado: `wght` 500; Label Small enfatizado: `wght` 600 pero `weight` = `$weight-bold` (700), una contradicción del propio archivo | 2026-11-29 |
| `@material/web`, `docs/theming/typography.md` (revisado 2026-07-31) | "if you do not change the typeface, be sure to load the default 'Roboto' font", con un enlace a Google Fonts ([archivo](https://github.com/material-components/material-web/blob/main/docs/theming/typography.md)) | 2026-11-29 |
| Wear OS, guía de fuentes de Expressive | "Replace all instances of Roboto with Roboto Flex. Tailor a baseline type scale that is optimized for the watch and the Material 3 Expressive design language." ([página](https://developer.android.com/design/ui/wear/guides/styles/typography/fonts)) | 2026-11-29 (sin fecha en la página) |
| Android, `fonts.xml` de AOSP | `sans-serif` = `Roboto-Regular.ttf` en todos los pesos ([espejo en GitHub](https://github.com/aosp-mirror/platform_frameworks_base/blob/main/data/fonts/fonts.xml)). El espejo se actualizó por última vez el 2024-10-20: no verificado para Android 16 | 2026-11-29 |
| m3.material.io (el sitio, no la especificación) | Inspeccionado por el autor en el navegador (página Snackbar, HTML renderizado): el sitio usa sus fuentes de marca, ver abajo. Las páginas de tipografía de la especificación siguen sin leerse | 2026-11-29 |

Lo que se puede afirmar de esto:

- Para la web, la referencia oficial sigue siendo Roboto. Que `@material/web` trae tokens de ejes
  variables con `font: static` sugiere que la fuente de tokens de Google tiene otro contexto para
  fuentes variables (inferencia).
- La pista más reciente (Compose, cinco días antes de esta nota) apunta a Roboto Flex como familia
  variable de Material, no a Google Sans Flex.
- Los Pixel con Expressive se ven con Google Sans (Flex) en la interfaz del sistema y en las apps de
  Google. Eso es la marca de Google, no el valor de los tokens para apps de terceros (de memoria y por
  la prensa; ver la sección siguiente).

### Qué fuentes usa el sitio m3.material.io (inspeccionado por el autor, 2026-11-29)

El autor copió el HTML renderizado de una página del sitio (Snackbar, guías). Lo que muestra:

- **Display y headline:** `Google Sans` (`--mio-theme-display-font-family: "Google Sans", sans-serif`),
  variable, peso 475, con ejes `opsz` (18) y `GRAD`; servida por `fonts.gstatic.com` con `font-display: block`.
- **Title, body y label:** `Google Sans Text` (`--mio-theme-text-font-family`), pesos 400, 500 y 700, `opsz` 17.
- **Código:** `Google Sans Mono`. **Iconos:** las fuentes `Google Symbols`, `Google Material Icons` y `Material Icons`.
- **El eje de grado (`GRAD`) se usa para la interacción:** 50 con hover, -50 al presionar y 125 en lo seleccionado
  (pestañas, navegación, índice). Es decir: el sitio "engrosa" el texto por estado sin cambiar su ancho.
- La escala del sitio es la de Material 3 (Display L 57/64, Headline M 28/36, Title L 22/30, Body L 16/24,
  Label L 14/20…), con algunos tamaños propios (Hero 96, Display XL 88).

Qué significa para matekit:

- Es la tipografía **del sitio de Google**, su marca, no la que la especificación pide para los componentes de una
  app. El kit de Figma, @material/web y Compose siguen diciendo Roboto (sección 1). Material 3 separa
  `brand` y `plain` justamente para que cada producto ponga su marca: Google pone la suya en su sitio.
- `Google Sans` y `Google Sans Text` (las del sitio) no tienen licencia abierta conocida; la abierta es
  `Google Sans Flex` (OFL, con marca registrada, ver abajo), que no es exactamente la misma familia que sirve el
  sitio. No se puede copiar la del sitio.
- Lo reutilizable es la técnica: **el eje `GRAD` para los estados**. Roboto Flex lo tiene; Roboto no. Es un argumento
  más para ofrecer Roboto Flex como hoja opcional (y, si se adopta, usar `GRAD` en hover, presionado y seleccionado,
  como el sitio y como el "grado" del tema oscuro).

### Google Sans Flex y Expressive: qué está verificado

- **Licencia OFL 1.1:** verificado. El repositorio
  [googlefonts/googlesans-flex](https://github.com/googlefonts/googlesans-flex) declara `OFL-1.1`;
  su `OFL.txt` se creó el 2025-09-11 (commit `00e3bbbe1d`). Un commit del 2022-10-11 lo había quitado
  ("this project is not released under OFL"). Leído el 2026-11-29.
- **Marca registrada:** `TRADEMARKS.txt` (repositorio y google/fonts, leído el 2026-11-29): "Google",
  "Google Sans" y "Google Sans Flex" son marcas de Google LLC. No son *Reserved Font Names* de la OFL,
  así que una versión modificada (un subconjunto, por ejemplo) puede seguir llamándose así. Pero el
  nombre no puede usarse "in a manner that may imply any affiliation with or sponsorship by Google
  LLC", ni "as part of your company name, product name, domain name".
- **En Google Fonts:** verificado. Está en [google/fonts/ofl/googlesansflex](https://github.com/google/fonts/tree/main/ofl/googlesansflex)
  y la API CSS (`fonts.googleapis.com/css2?family=Google+Sans+Flex…`) responde 200 (2026-11-29).
  Según la prensa, está disponible desde el 2025-11-18 ([9to5Google](https://9to5google.com/2025/11/18/google-sans-flex-font-available/),
  [Engadget](https://www.engadget.com/big-tech/the-google-sans-flex-typeface-is-now-available-to-download-214535934.html)).
  Ojo: el primer commit visible de esa carpeta en google/fonts es del 2026-09-04. No pude explicar la
  diferencia.
- **Relación con Material 3 Expressive:** **no verificado en una fuente oficial.** 9to5Google
  (2025-11-18): "This is also the font used as the base of the 'Rounded' variant used in Material 3
  Expressive". El artículo de Google [Making Google Sans Flex](https://design.google/library/google-sans-flex-font)
  (sin fecha; dice "this year — 2025") no nombra Material 3. Lo presenta como tipografía de marca:
  "Now, third-party developers can use Google Sans Flex to create expressive typographic moments".
  También dice que se dibujó "to match the proportions of Roboto, Android's default typeface".
- **Ejes:** el artículo de Google y la prensa dicen seis (peso, ancho, tamaño óptico, inclinación,
  grado y redondez). La versión 5.000 (2026-10-09, [CHANGELOG](https://github.com/googlefonts/googlesans-flex/blob/main/CHANGELOG.md))
  dice "Removal of grade axis (kept in the sources)". El archivo de Google Fonts tiene cinco ejes
  hoy, sin `GRAD` (verificado en el `fvar` del archivo, 2026-11-29).

## 2. Comparación de candidatas

Todas las medidas de esta tabla las tomé yo el 2026-11-29:

- **Ejes:** leídos de la tabla `fvar` de cada TTF de [google/fonts](https://github.com/google/fonts/tree/main/ofl).
- **Tamaños:** archivos woff2 que sirve `fonts.gstatic.com` a un Chrome de escritorio, subconjunto
  `latin`.
- **Métricas:** leídas de las tablas `head`, `OS/2`, `hhea` y `hmtx` del TTF, en la instancia por
  defecto (peso 400; `opsz` 14 en Roboto Flex, 18 en las Google Sans). Script propio en el
  directorio temporal, no versionado.
- **Ancho:** avance de "The quick brown fox jumps over the lazy dog 0123456789" en em (Roboto =
  25,64) y del alfabeto en minúsculas (Roboto = 12,98).

| | Roboto | Roboto Flex | Google Sans Flex | Google Sans | Pila del sistema |
|---|---|---|---|---|---|
| Licencia | OFL 1.1 | OFL 1.1 | OFL 1.1 + aviso de marca | OFL 1.1 + aviso de marca | Depende de cada sistema; no se redistribuye |
| ¿Redistribuir y alojar uno mismo? | Sí (OFL) | Sí | Sí, sin usar el nombre como si Google lo respaldara | Igual que Flex | No aplica |
| Dónde está | Google Fonts; [googlefonts/roboto-3-classic](https://github.com/googlefonts/roboto-3-classic); `@fontsource/roboto` y `@fontsource-variable/roboto` 5.3.0 | Google Fonts; [googlefonts/roboto-flex](https://github.com/googlefonts/roboto-flex) (última versión 3.200, 2023-06-30); `@fontsource-variable/roboto-flex` 5.3.0 | Google Fonts; [googlefonts/googlesans-flex](https://github.com/googlefonts/googlesans-flex) (v5.000, 2026-10-09); `@fontsource-variable/google-sans-flex` 5.3.2 | Google Fonts; [googlefonts/googlesans](https://github.com/googlefonts/googlesans) (v14.000); `@fontsource-variable/google-sans` 5.3.2 | En el sistema |
| Ejes (rango) | `wght` 100–900, `wdth` 75–100 | `wght` 100–1000, `wdth` 25–151, `opsz` 8–144, `GRAD` −200–150, `slnt` −10–0 y 7 ejes paramétricos (`XOPQ`, `YTLC`, …) | `wght` 1–1000, `wdth` 25–151, `opsz` 1–144, `ROND` 0–100, `slnt` −10–0 (sin `GRAD` desde la v5.000) | `wght` 400–700, `opsz` 17–18, `GRAD` −50–200 | Según el sistema |
| woff2 `latin`, solo `wght` 400/500/600 | 37,5 KB (un solo peso: 16,4 KB) | 34,5 KB | 50,0 KB | 36,0 KB (`wght` 400–700) | 0 |
| woff2 `latin` con `opsz` | — | 84,6 KB; con `GRAD`: 122 KB; con `wdth` y `GRAD`: 241 KB | 135,8 KB; todos los ejes: 562 KB | — | — |
| woff2 `latin-ext` | 24,4 KB (`wght`) | 59,2 KB (`opsz`+`wght`) | 67,5 KB (`opsz`+`wght`) | no medido | — |
| Escrituras (subconjuntos de Google Fonts) | latín, latín ext., cirílico (+ext.), griego (+ext.), vietnamita, matemática, símbolos | latín, latín ext., cirílico (+ext.), griego, vietnamita | latín, latín ext., vietnamita, cheroqui, silabario canadiense, siríaco, tifinag, nüshu, matemática, símbolos. **Sin cirílico ni griego** | Unas 28, entre ellas árabe, cirílico, griego, hebreo, devanagari, tailandés | Todas las del sistema |
| Altura x (em) | 0,528 | 0,514 | 0,510 | 0,510 | Arial (macOS): 0,519 |
| Altura de mayúsculas (em) | 0,711 | 0,711 | 0,716 | 0,716 | Arial: 0,716 |
| `hhea` ascendente / descendente (em) | 0,928 / 0,244 | 0,928 / 0,244 | 0,966 / 0,286 | 0,966 / 0,286 | Arial: 0,905 / 0,212 |
| Ancho de la frase frente a Roboto | — | −0,6 % | +0,2 % | +0,2 % | Arial: −0,05 % |
| Ancho de las minúsculas frente a Roboto | — | −0,9 % | +2,7 % | +1,9 % | Arial: −1,9 % |
| Tamaño óptico para letra chica | No (estática en ese sentido) | Sí, `opsz` automático desde 8 | Sí, desde 1 (v5.000 mejoró los tamaños chicos, según su CHANGELOG) | No (17–18) | Según el sistema (SF Pro sí, de memoria) |
| Peso 600 de los enfatizados | Sí (eje continuo) | Sí | Sí | Sí | Depende: algunos sistemas tienen 600 de verdad y otros lo sintetizan o lo redondean (de memoria) |
| Grado para el tema oscuro | No | Sí (`GRAD`) | No en el archivo publicado (v5.000) | Sí (`GRAD` −50–200) | No |
| Coincide con el kit | Sí | No (es otro diseño, casi igual de ancho) | No | No | No |

Notas sobre la tabla:

- **Métricas de diseño.** Lo que más pesa para las pruebas y la disposición es el ancho. Roboto Flex
  queda dentro del 1 % de Roboto. Google Sans Flex es casi un 3 % más ancha en minúsculas en la
  instancia por defecto. Con `opsz` automático el ancho cambia con el tamaño en las dos familias
  variables; solo medí la instancia por defecto.
- **Altura de línea.** Las líneas del type scale son fijas (`line-height` en los tokens), así que la
  diferencia en `hhea` no cambia altos. El centro vertical del texto casi no se mueve: (ascendente −
  descendente) / 2 da 0,342 em en Roboto y 0,340 em en Google Sans Flex.
- **Tamaño óptico y type scale.** Con `font-optical-sizing: auto` (el valor por defecto en CSS, de
  memoria), el navegador elige `opsz` igual al tamaño en px. Es lo que piden los tokens enfatizados de
  `@material/web` (`opsz` 57 para Display Large, 11 para Label Small). Con Roboto Flex o Google Sans
  Flex sale gratis; con Roboto estática no hay nada que elegir.
- **Legibilidad en tamaños chicos (Label Small 11, Body Small 12).** No la medí. Lo que hay: Roboto
  es la base de Android desde hace años. Google Sans Text existió porque Google Sans no rendía bien en
  tamaños chicos (9to5Google, [2025-12-19](https://9to5google.com/2025/12/19/google-sans-flex-font/)).
  Google Sans Flex cubre eso con `opsz` y su v5.000 dice "Improved design at small optical size".
- **Google Sans Text:** no está en google/fonts como familia aparte (la carpeta `ofl/googlesanstext`
  no existe, 2026-11-29). La Google Sans publicada solo tiene `opsz` 17–18. No es candidata.
- **Grado en tema oscuro.** matekit ya usa grado −25 en los iconos del tema oscuro (ADR-0006). Para
  texto, Roboto Flex permite lo mismo con `font-variation-settings: 'GRAD' -25`. **No verificado** que
  Material 3 lo pida para texto.

## 3. Quién la carga

### Opciones

| | (a) La librería trae `@font-face` y archivos, siempre | (b) Paquete aparte `@matekit/fonts` | (c) CSS opcional `@matekit/react/fonts.css` | (d) La app la carga; la librería documenta y da buen respaldo |
|---|---|---|---|---|
| Lo que pesa en la app | Siempre (si se usa el CSS de matekit) | Solo si lo instala | Solo si lo importa | Lo que elija la app |
| Peso de la instalación | +60–130 KB de woff2 en el tarball (Roboto latin + latin-ext; más con Flex) | En otro paquete | Igual que (a), en el mismo tarball | Nada |
| Privacidad (RGPD) | Sin terceros | Sin terceros | Sin terceros | Depende de la app (si usa `fonts.googleapis.com`, pedido a Google desde el navegador) |
| Cambiar la familia por tema | Pelea con el `@font-face` propio: la app descarga Roboto igual si no la saca | Fácil | Fácil (no importar) | Fácil |
| Mantenimiento | Archivos y script para regenerarlos | Lo mismo, más versionar y publicar otro paquete | Archivos y script | Solo documentación |
| Funciona sin configurar nada | Sí | No | No (un import) | No |
| SSR y salto al cargar | Se controla (respaldo ajustado) | Se controla | Se controla | La app tiene que hacerlo bien |
| Parecido a | — | — | `shapes.css` de matekit | MUI, `@material/web`, Angular Material |

### Qué hacen librerías parecidas (verificado el 2026-11-29)

- **MUI:** "Material UI uses the Roboto font by default. Add it to your project via Fontsource, or
  with the Google Fonts CDN" (`docs/data/material/getting-started/installation/installation.md` en
  [mui/material-ui](https://github.com/mui/material-ui)). No la trae. Es la opción (d).
- **`@material/web`:** no la trae; la documentación pide cargar Roboto y enlaza a Google Fonts
  (tabla de la sección 1). Es la opción (d).
- **Angular Material:** el esquema `ng add` escribe en el `index.html` de la app los enlaces a
  `fonts.googleapis.com` (Roboto 300/400/500 y Material Symbols) y `preconnect`
  (`src/material/schematics/ng-add/fonts/material-fonts.ts` en [angular/components](https://github.com/angular/components)).
  Es la opción (d), automatizada y con CDN de terceros.
- **Mantine:** pila del sistema, `-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica,
  Arial, sans-serif, …` (`default-theme.ts` en [mantinedev/mantine](https://github.com/mantinedev/mantine)).
  No carga nada.
- **Radix Themes:** pila del sistema en `--default-font-family` (`-apple-system, BlinkMacSystemFont,
  'Segoe UI (Custom)', Roboto, …`), en `tokens/typography.css` de [radix-ui/themes](https://github.com/radix-ui/themes).
  No carga nada.

Ninguna de las cinco trae archivos de fuente propios.

### Factores

- **Privacidad.** El LG München I (sentencia del 2022-01-20, Az. 3 O 17493/20) consideró ilegal
  cargar Google Fonts de forma dinámica sin consentimiento, porque manda la IP del visitante a Google.
  Condenó a pagar 100 € ([resumen de la IHK](https://www.ihk.de/bergische/recht-und-steuern/wettbewerbsrecht/google-fonts-5646176),
  [ra-plutte.de](https://www.ra-plutte.de/lg-muenchen-dynamische-einbindung-google-web-fonts-ist-dsgvo/)).
  Es una sentencia de primera instancia y no obliga a otros tribunales. Sí alcanza para no recomendar
  el CDN en la documentación ni usarlo en el sitio de P4.
- **Rendimiento.**
  - `font-display: swap`: soportado desde Chrome 60, Firefox 58 y Safari 11.1 ([MDN BCD](https://github.com/mdn/browser-compat-data/blob/main/css/at-rules/font-face.json),
    2026-11-29).
  - Subconjuntos con `unicode-range`: el navegador baja solo los que usa la página.
  - `preload`: solo lo puede poner la app (en el `<head>`). La documentación puede dar el `<link>`
    exacto del subconjunto latino.
  - Un archivo variable con el eje `wght` (400–600) cuesta lo mismo que dos pesos estáticos y cubre
    los enfatizados.
- **Salto al cargar (SSR) y respaldo ajustado.** Un `@font-face` de respaldo sobre una fuente local
  (`local('Arial')`) con `size-adjust` y `ascent-override`, `descent-override` y `line-gap-override`
  hace que el texto ocupe casi lo mismo antes y después de cargar Roboto. Soporte (MDN BCD,
  2026-11-29):
  - `size-adjust`: Chrome 92, Firefox 92, Safari 17.
  - Los tres `*-override`: Chrome 87, Firefox 89; en Safari, solo en *preview*.

  En Safari el respaldo corrige el ancho, no la posición vertical. Arial queda a −0,05 % de Roboto en
  la frase de muestra y a −1,9 % en minúsculas: el `size-adjust` hay que calcularlo con un texto
  representativo (es lo que hace `next/font`, de memoria). En sistemas sin Arial (Linux sin fuentes de
  Microsoft) el respaldo ajustado no aplica y se cae a `system-ui`.
- **Temas.** Las variables `--md-ref-typeface-brand` y `--md-ref-typeface-plain` ya permiten
  cambiar la familia. Con (c) o (d), una app que pone otra familia no descarga Roboto: el navegador
  solo baja una fuente que algún elemento usa.

## 4. Pruebas

- **El problema, verificado en el repositorio:** `src/atoms/Group/Group.test.tsx` registra que una
  prueba pasaba en macOS y fallaba en el CI de Linux por "fuentes más anchas" (202 y 206 px contra
  200; 2026-11-26). El CI corre en `ubuntu-latest` (`.github/workflows/ci.yml`). Hoy las pruebas no
  cargan ninguna fuente: `src/` no tiene `@font-face` y el único que pide Roboto es el `index.html`
  del playground, por CDN.
- **Qué fuente sale en el CI:** no verificado. No revisé qué fuentes trae la imagen de
  `ubuntu-latest`. De memoria, sin Roboto instalada Chrome cae en DejaVu Sans o Liberation Sans, más
  anchas que Roboto.
- **Propuesta:**
  - Las pruebas de navegador importan el mismo `fonts.css` (o un `@font-face` de prueba con los mismos
    woff2) desde la configuración de Vitest.
  - Esperan `document.fonts.ready` antes de medir. Tabs ya lo hace en `tab-fit.ts`.
  - Así el CI y el local miden con la misma Roboto. Los avances de los glifos salen del archivo, no
    del sistema, así que el ancho del texto debería coincidir entre sistemas salvo diferencias de
    subpíxel (de memoria; se confirma con una corrida).
  - Después se puede volver a medir texto en las pruebas que hoy lo evitan, con `toBeCloseTo`.
- **Una prueba que lo cuide:** que `document.fonts.check('500 14px Roboto')` sea verdadero en el
  arranque de las pruebas. Si alguien saca la fuente, fallan todas de forma explicable y no en
  silencio con otra fuente.

## Riesgos

- **Archivos en el paquete:** hay que generarlos y mantenerlos.
  - Copiarlos de `fonts.gstatic.com` funciona (OFL), pero sus nombres cambian entre versiones.
  - Hacer subconjuntos desde el TTF de google/fonts necesita `fonttools` (`pyftsubset`), que hoy no
    está.
  - Tomarlos de `@fontsource-variable/roboto` (5.3.0, OFL) sería una dependencia de desarrollo nueva.

  Las tres necesitan el visto bueno del autor (CLAUDE.md: no agregar dependencias sin pedirlo). En
  todos los casos, `OFL.txt` va junto a los archivos.
- **Diferencias de diseño:** Roboto Flex no es Roboto. Si se pasa a Flex, el aspecto se aparta del kit
  (poco, pero se nota en números y en algunas letras; de memoria) y el ADR-0004 dice que el kit manda
  en lo visual.
- **Google Sans Flex como tema:** si una app la elige, pierde cirílico y griego (caen al respaldo en
  medio de una línea) y descarga 50 a 135 KB por subconjunto. La marca de Google sigue aplicando.
- **Safari sin `ascent-override`:** el respaldo ajustado solo corrige el ancho; queda un pequeño salto
  vertical al cargar.
- **Las páginas de tipografía de m3.material.io no se pudieron leer** (el sitio sí: usa sus fuentes de marca, ver § 1). Si dice algo distinto sobre Roboto Flex o Google Sans Flex, el
  ADR-0004 lo pondría primero en la prioridad. Conviene que el autor lo mire con el navegador antes de
  cerrar el ADR.

## Preguntas abiertas para el autor

1. **¿Roboto o Roboto Flex como familia por defecto?** Recomendación: **Roboto**, porque es la del
   kit y la de `@material/web`. Roboto Flex iría como hoja opcional (`fonts-flex.css`) para quien
   quiera `opsz` y grado. Volver a decidir si el kit de Figma o `@material/web` pasan a Roboto Flex, o
   si Compose empieza a usar `VariableBrand`.
2. **¿Dónde van los archivos: en `@matekit/react` (opción c) o en `@matekit/fonts` (opción b)?**
   Recomendación: **(c), en el mismo paquete**. Es un import opcional, como `shapes.css`, y suma
   decenas de KB a la instalación, no al bundle de quien no lo importa. Un paquete aparte se justifica
   si se ofrecen varias familias.
3. **¿Cómo se generan los woff2?** Recomendación: un script `pnpm fonts`, como `pnpm icons`. Baja el
   TTF de google/fonts en un commit fijo y hace los subconjuntos con `pyftsubset`. Requiere aprobar
   `fonttools` como herramienta, o en su lugar `@fontsource-variable/roboto` como dependencia de
   desarrollo exacta.
4. **¿Google Sans Flex como opción documentada?** Recomendación: **no traerla**. Documentar cómo
   ponerla con las variables, con las salvedades de escrituras, peso y marca.
