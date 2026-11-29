# ADR-0038: Roboto Flex como fuente de matekit, alojada en el paquete y cargada por `styles.css`

- Status: accepted (2026-11-29)
- Contexto: ítem F1 del plan (§ "Tipografía"); investigación en
  [../research/14-tipografia.md](../research/14-tipografia.md). La familia y quién la carga los decidió el
  autor el 2026-11-29 después de esa investigación (que recomendaba Roboto con Flex opcional) y de mirar
  m3.material.io; este ADR registra esa decisión y cómo se aplicó.
- Drivers:
  - Hasta acá la librería no cargaba ninguna fuente: los tokens pedían Roboto y, sin ella, se veía
    `system-ui`. Solo el playground la pedía a Google Fonts, un pedido a un tercero desde el navegador de
    cada visitante (RGPD: LG München I, 2022, en la investigación).
  - Las pruebas del CI (Linux) medían el texto con otra fuente que macOS (`Group.test.tsx`: 202 y 206 px
    contra 200) y se escribían evitando medir texto.
  - Compose nombra `"Roboto Flex"` como familia variable de los tokens (`VariableBrand`,
    `VariablePlain`, tokens v41.1.19, 2026-11-24) y la guía de Wear OS para Expressive pide reemplazar
    Roboto por Roboto Flex. Roboto Flex mide casi lo mismo que Roboto (−0,6 % en una frase) y trae tamaño
    óptico (`opsz`) y grado (`GRAD`), que F2 quiere usar para los estados.
  - Sin dependencias nuevas (ni `fonttools` para hacer subconjuntos ni `@fontsource-variable/*`).
- Decision:
  - **Familia:** Roboto Flex para marca y texto. Los tokens (`tokens/typescale.json`, regenerados con
    `pnpm tokens`) dicen `--md-ref-typeface-brand` y `--md-ref-typeface-plain` =
    `"Roboto Flex", "Roboto Flex Fallback", "Roboto", system-ui, sans-serif`: la fuente propia, su
    respaldo ajustado, Roboto si está instalada (Android, ChromeOS) y las genéricas. Es la única
    desviación del kit en tokens tipográficos (el kit dice Roboto; tamaños, pesos e interlineados
    siguen siendo los suyos); queda anotada en `$typefaceSource` del JSON y en el encabezado del CSS.
  - **Archivos en el paquete:** `src/fonts/roboto-flex/roboto-flex-<subconjunto>.woff2` y `OFL.txt`,
    versionados como los iconos. Los baja `pnpm fonts:fetch` (`scripts/fetch-fonts.ts`) de la API CSS2 de
    Google Fonts con los ejes pedidos, que hace los subconjuntos por nosotros. Lo fijado está en
    `fonts/roboto-flex.json`: familia, ejes, subconjuntos, el navegador con que se pide (de él depende
    que sirva woff2 variable), la versión servida (`v31`, Roboto Flex 3.200), la URL y la SHA-256 de cada
    archivo y el commit de google/fonts del que sale `OFL.txt` (`2888baa32f`). Sin `--update` el script
    falla si Google sirve otra versión u otros bytes: reproduce los archivos o avisa, nunca los cambia en
    silencio. Comprueba además, leyendo la tabla `fvar` de cada woff2 (`scripts/lib/font-tables.ts`, un
    lector de WOFF2 y TTF con el Brotli de `node:zlib`), que traigan los ejes pedidos.
  - **Ejes:** `wght` 100–1000, `opsz` 8–144 y `GRAD` −200–150. La API no recorta rangos (pedir `wght`
    400–700 da el mismo archivo con 100–1000, comprobado por suma), así que se declara el rango real
    (`font-weight: 100 1000`): la escala usa 400, 500 y 600, el sitio 700, y cualquier peso sale sin
    síntesis. `opsz` se aplica solo (`font-optical-sizing: auto`, el valor inicial: Display Large usa
    `opsz` 57 y Label Small 11, lo que piden los tokens enfatizados de `@material/web`); comprobado en los
    tres motores con `src/test/fonts.test.tsx`. Sin `wdth`, `slnt` ni los ejes paramétricos: la cursiva
    es oblicua sintética.
  - **Costo de `GRAD`:** latin pasa de 84,6 KB (`opsz` y `wght`) a 119,4 KB (+44 %); latin-ext, de 59,2
    a 83,0 KB. Se paga ahora porque F2 lo usa y porque cambiar de archivo después es otra descarga para
    todos.
  - **Subconjuntos:** los seis que tiene Roboto Flex en Google Fonts: latin 119,4 KB, latin-ext 83,0,
    cyrillic 61,8, cyrillic-ext 38,8, greek 40,7, vietnamese 32,1; **375,8 KB en el paquete**. Con
    `unicode-range` el navegador baja solo los que la página usa: un texto en inglés o español baja latin
    (119,4 KB) y uno con letras de latin-ext suma 83,0. Los que no se usan solo pesan en la instalación,
    y sin ellos un texto en ruso, griego o vietnamita mezclaría Roboto Flex con el respaldo en la misma
    línea (lo que la investigación le objeta a Google Sans Flex). Sacar uno después rompe a quien lo usa;
    sumarlo no.
  - **`src/fonts.css`, generada por el mismo script:** un `@font-face` por subconjunto con
    `font-display: swap`, el `unicode-range` de Google Fonts y la url relativa a la hoja
    (`./fonts/roboto-flex/…`), que resuelve igual desde el paquete y en el build del sitio con la base
    `/matekit/` (Vite copia los woff2 a `assets/`).
  - **Respaldo ajustado** `"Roboto Flex Fallback"`, dos caras (400 y 700) sobre `local('Arial')` o
    `local('Liberation Sans')` (mismos avances que Arial), con medidas calculadas de las tablas del woff2
    latin:
    - `size-adjust: 99.03%`: ancho de un texto de muestra de interfaz (233 caracteres, en el registro) en
      Roboto Flex (101,951 em, instancia por defecto) dividido por el de Arial (102,946 em, medido en la
      Arial de macOS y escrito en el script; si el sistema la tiene, el script vuelve a medir).
    - `ascent-override: 93.68%`, `descent-override: 24.65%`, `line-gap-override: 0%`: las medidas typo
      de Roboto Flex (1900, −500 y 0 sobre 2048; `USE_TYPO_METRICS` y hhea iguales) divididas por
      `size-adjust`, porque los `*-override` se aplican sobre el tamaño ya escalado. Comprobado en Chrome
      y Firefox: sin dividir, la línea base a 200 px queda 2,6 a 3 px corrida.
    - En WebKit (Safari) `size-adjust` funciona y los `*-override` no (solo Technology Preview, MDN
      2026-11-29): el ancho coincide y la línea base puede saltar un poco al cargar. Sin Arial ni
      Liberation Sans, la cara queda en error y la pila sigue con Roboto y `system-ui`.
  - **Carga por defecto:** `src/styles.css` es `fonts.css` (en la capa `matekit.tokens`) más
    `src/styles-no-fonts.css`, que tiene los tokens, los átomos y el CSS de cada componente (ahí se suma
    el de un componente nuevo). Importar `styles.css` alcanza para ver matekit con su fuente, sin
    configurar nada ni pedir nada a terceros. Un `@font-face` propio de la app con el mismo nombre le
    gana (va fuera de las capas).
  - **Cambiar de familia u optar por no traerla:** la app redefine las dos variables (el navegador no
    baja Roboto Flex si ningún texto la usa) e importa `styles-no-fonts.css` en vez de `styles.css` para
    que su build no copie los woff2. Google Sans Flex queda documentada como opción, con sus salvedades
    (sin cirílico ni griego, más pesada, sin `GRAD` en la versión publicada, marca de Google), en la
    Introduction del sitio. Con la misma forma que `shapes.css` y las paletas: el camino del paquete se
    decide al publicar (todavía no hay `exports`).
  - **Pruebas:** `src/test/render.tsx`, que importan todas las pruebas de navegador, carga cada cara de
    Roboto Flex antes de la primera prueba y falla todas con el motivo si alguna no carga (una url rota
    lo hace, comprobado); cada prueba espera `document.fonts.ready`. `src/test/fonts.test.tsx` mide en los
    tres motores que el ancho de un texto sea el de los avances del archivo (mismos glifos en Linux y
    macOS), que `opsz` se aplique solo y el ancho y la línea base del respaldo. `tests/fonts.test.ts`
    (Node) comprueba sumas, ejes, licencia e imports.
  - **Sitio:** sin los `<link>` a Google Fonts; usa la fuente de la librería. Comprobado en el build bajo
    `/matekit/`: ningún pedido a `fonts.googleapis.com` ni `fonts.gstatic.com`, solo
    `/matekit/assets/roboto-flex-latin-….woff2`.
- Opciones descartadas:
  - **Roboto con Flex opcional** (la recomendación de la investigación): Roboto es la del kit, pero sin
    `opsz` ni `GRAD`; el autor eligió Flex.
  - **Hoja opcional `fonts.css` que la app importa aparte** (como `shapes.css`): sin importarla, matekit
    se ve con la fuente del sistema, que es lo que se quería dejar de tener. Queda la opción inversa
    (`styles-no-fonts.css`).
  - **Paquete aparte `@matekit/fonts`:** otro paquete para versionar y publicar por una sola familia.
  - **Subconjuntos desde el TTF del repositorio de Roboto Flex** (3.200, con todos los ejes): necesita
    `fonttools` o una dependencia; Google Fonts ya hace el corte.
  - **Solo latin y latin-ext:** ahorra 173 KB de instalación y nada de descarga; ver arriba.
  - **Google Sans Flex por defecto:** sin cirílico ni griego, más pesada, marca de Google y sin respaldo
    en ninguna fuente oficial de Material para apps de terceros (investigación, § 1).
- Tradeoff accepted: el aspecto se aparta del kit en la familia (poco: el ancho queda a menos de 1 % y
  los tamaños son los mismos, pero se nota en algunas letras y cifras). El paquete suma unos 376 KB de
  woff2. La API de Google Fonts no es un artefacto con versión fija: si cambia lo servido, una corrida
  sin `--update` falla y hay que revisar el cambio. El respaldo ajustado se calcula con Arial y con la
  instancia por defecto (peso 400, `opsz` 14): a otros tamaños `opsz` cambia un poco el ancho de Roboto
  Flex y el respaldo no lo sigue; la cara 700 usa las mismas medidas.
- Revisit if: Compose empieza a usar `VariableBrand` de otra forma (o el kit o `@material/web` cambian
  de familia); el paquete pasa de 400 KB de fuentes o la descarga de latin de 130 KB; una app necesita
  escrituras que Roboto Flex no tiene (árabe, hebreo, CJK, devanagari) y hace falta una pila por idioma;
  Safari aplica los `*-override`; o F2 descarta `GRAD` (entonces bajar a `opsz` y `wght`, −35 KB en latin).
