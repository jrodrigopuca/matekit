# ADR-0044: Paquete publicado: módulos compilados archivo por archivo con `tsc`, hojas unidas por Vite, `exports` acotado y una prueba de humo del tarball

- Status: accepted (2026-11-30)
- Contexto: primera publicación, `@matekit/react@0.1.0`, a mano con `pnpm publish` (decidido con el autor:
  licencia Apache-2.0, versión 0.1.0, sin flujo de publicación automático, CHANGELOG a mano sin Changesets,
  `@matekit/theme` fuera de esta versión, ADR-0009). La app de ejemplo vivirá en otro repositorio e instalará
  desde npm: el paquete tiene que salir bien solo, y una prueba automática tiene que decirlo.
- Drivers:
  - **'use client' por módulo (ADR-0003).** 38 de los 124 módulos de `src/` empiezan con `'use client'`; un
    Server Component que importa del índice tiene que llegar a los universales sin pasar por un módulo cliente.
    Un bundler que junta módulos quita o sube la directiva (rolldown avisa `MODULE_LEVEL_DIRECTIVE` por cada
    una): la granularidad del paquete tiene que ser la de `src/`.
  - **Sin dependencias nuevas.** Hay `typescript` 7.0.2 (sin API de JavaScript, ADR-0037), `vite` 8.3.7 y Node 24.
  - **El CSS que se publica tiene que ser el que prueban los tests** (en `src/`, con Vitest en tres motores):
    nada de bajar `light-dark()` ni reescribir selectores al publicar.
  - **Las hojas se usan desde un bundler y también con `<link>`.** `src/styles-no-fonts.css` son 57 `@import` (50 propios y 7 de `tokens/index.css`)
    anidados; un `<link>` a `styles.css` serían 60 pedidos en cascada (la hoja, `fonts.css`, `styles-no-fonts.css` y esos 57).
  - **Las fuentes viajan en el paquete (ADR-0038)** con `url('./fonts/roboto-flex/…')` relativas a la hoja.
  - El repositorio exige Node ≥ 24 para desarrollar; quien instala el paquete no tiene por qué.
- Decision:
  - **JavaScript y tipos: `tsc` archivo por archivo** (`tsconfig.build.json`, que extiende `tsconfig.json`:
    `declaration`, `rewriteRelativeImportExtensions`, `rootDir: src`, `outDir: dist`, sin pruebas ni
    `src/test/`). Sale un `.js` y un `.d.ts` por módulo, ESM, `target: esnext` como el repositorio. La directiva
    queda como primera línea (`'use client';`) en los 38 módulos cliente y en ninguno más (comprobado por la
    prueba de humo contra `src/`). Sin mapas: el `.js` es el mismo código con sus comentarios, sin los tipos, y
    los mapas apuntarían a `src/`, que no se publica.
  - **CSS: Vite (API de JavaScript, en `scripts/build-package.ts`) junta cada hoja pública en un archivo**:
    `dist/styles.css`, `styles-no-fonts.css`, `shapes.css` y `palettes/{index,green,blue,orange}.css`. Sin
    minificar ni transformar (`minify` y `cssMinify` en `false`): Vite solo reemplaza cada `@import … layer(x)`
    por un bloque `@layer x { … }` en el mismo orden. Comprobado: el texto sin espacios de `dist/styles.css` mide
    437 737 caracteres frente a 437 539 de las fuentes (la diferencia son los envoltorios `@layer`), con
    `light-dark()` y las url intactas. Los woff2 se copian sin hash a `dist/fonts/roboto-flex/` (la misma ruta
    relativa que en `src/`, así que las url de `src/fonts.css` resuelven igual) con su `OFL.txt` al lado.
    Unos 520 kB sin comprimir (los comentarios en español quedan; la app minifica).
  - **`process.env.NODE_ENV` queda escrito** en `dist/internal/dev.js` para que lo reemplace el bundler de la
    app, como hace React. Sin bundler no rompe: `isDevelopment()` lo lee dentro de un `try` y toma desarrollo
    (los avisos salen). La prueba de humo importa el paquete en Node con `NODE_ENV` en `production` y en
    `development`, y comprueba que en el build de Vite no queda `process.env`.
  - **`exports` acotado:** `.` (`types` y `default`; un solo punto de entrada: el índice ya es `sideEffects:
    false` y los bundlers descartan lo que no se usa, y sumar subrutas después no rompe a nadie, quitarlas sí),
    `./styles.css`, `./styles-no-fonts.css`, `./shapes.css`, `./palettes/*.css` (cada hoja con `types` a
    `dist/stylesheet.d.ts`, una declaración vacía: TypeScript 7 activa `noUncheckedSideEffectImports` por
    defecto y sin ella `import '@matekit/react/styles.css'` falla con TS2882 en un proyecto sin las
    declaraciones de CSS de su bundler; comprobado), `./fonts/roboto-flex/*` (para un `<link rel="preload">`) y
    `./package.json`. `default` y no `import`: también sirve a `require()` de ESM (Node 22.12 o más, Jest).
  - **`sideEffects: ["**/*.css"]`:** ningún módulo de `src/` hace algo al cargarse (revisado: solo
    declaraciones y tres variables de módulo, en `RadioButton.tsx` y `tooltip-behavior.ts`).
  - **`peerDependencies`:** `react` y `react-dom` `^19.0.0`, y `@types/react` `^19.0.0` opcional. Lo que se
    usa de React 19 es de la 19.0 (`use`, el contexto como proveedor, `ref` como prop y su limpieza,
    `useSyncExternalStore`); `src/` no importa `react-dom`. Leído del código, no probado contra la 19.0.
  - **`engines` del paquete por `publishConfig`:** `"node": ">=22.12"` (require de ESM sin bandera; Node 20 ya
    no tiene soporte). pnpm reemplaza `engines` por el de `publishConfig` al empaquetar (comprobado con
    `pnpm pack` en un paquete de juguete y en la prueba de humo); el `engines` de la raíz (`>=24`) sigue
    valiendo para el repositorio con `engine-strict`. **Por eso se publica con `pnpm publish`, no con
    `npm publish`**, que no reemplaza ese campo y publicaría `>=24`.
  - **`dist/` compartido con el sitio:** `pnpm build` borra `dist/` salvo `dist/docs` (de `pnpm docs:build`) y
    `files` lo excluye con `!dist/docs`.
  - **README en inglés como portada del paquete y del repositorio** (npm lee el `README.md` de la raíz); lo que
    tenía de desarrollo, en español, pasa a `CONTRIBUTING.md`. `LICENSE` con el texto canónico de Apache-2.0
    (sha256 `cfc7749b…`, igual al de `icons/LICENSE-material-symbols`), `NOTICE` con Roboto Flex (OFL 1.1),
    los trazos de Material Symbols y lo portado de AndroidX (Apache-2.0).
  - **Prueba de humo `scripts/check-package.ts`** (`pnpm check-package`, en `prepublishOnly` y en el CI):
    `pnpm pack`, revisa la lista de archivos (lo obligatorio está; pruebas, playground, `src/`, mapas y el sitio
    no), instala el tarball en una carpeta temporal fuera del repositorio y comprueba el `package.json`
    publicado y cada destino de `exports`, la directiva de cada módulo contra `src/`, el grafo que carga un
    Server Component (desde `index.js` hasta cada frontera `'use client'`: solo lo que React exporta con la
    condición `react-server`), importar, `require`, resolver las hojas y renderizar en el servidor en Node, un
    consumidor TSX con el `tsc` del repositorio (`bundler` y `nodenext`, sin `skipLibCheck`, con un
    `@ts-expect-error` que falla si los tipos llegaran como `any`) y una app de Vite con `@vitejs/plugin-react`
    que importa `styles.css`, una paleta y un componente (orden de las capas, url de los woff2 emitidos,
    `NODE_ENV` reemplazado). Falseada rompiendo `dist/` a mano: sin `OFL.txt`, sin la directiva de un módulo,
    con `useState` en un universal, con una url rota y con un tipo ensanchado a `string`, falla en cada caso.
- Opciones consideradas:
  - **Bundler en modo librería (Vite/rolldown con `preserveModules`):** un `.js` por módulo también, pero las
    directivas hay que restituirlas con un plugin propio y los `.d.ts` igual los emite `tsc`. Más piezas para
    llegar a lo que `tsc` ya da. Descartada.
  - **Publicar los `.ts`/`.tsx` sin compilar:** exige a cada app compilar TypeScript de `node_modules` con
    nuestras opciones (`allowImportingTsExtensions`, `exactOptionalPropertyTypes`). Descartada.
  - **Publicar el árbol de CSS con sus `@import`:** funciona en un bundler y en el navegador (`@import …
    layer()` es estándar), pero con `<link>` son 60 pedidos en cascada y el orden de las capas depende de que
    cada herramienta resuelva igual los `@import` anidados. Una hoja unida es lo mismo para un bundler y mejor
    para `<link>`. Descartada; también publicar las dos formas (el doble de CSS).
  - **Minificar el CSS al publicar (Lightning CSS, el de Vite):** la app ya minifica, y el minificador con los
    navegadores de destino por defecto podría bajar sintaxis que los tests prueban tal cual. Descartada por ahora.
  - **Subrutas de JavaScript (`@matekit/react/icons`, `/strings`):** no hacen falta para el tamaño (los
    bundlers descartan lo no usado con `sideEffects: false`) y serían API que mantener. Descartada para 0.1.0.
  - **`engines` sin tocar (`>=24`) o sin `engines`:** el primero rompe la instalación en Node 22 con
    `engine-strict`, sin motivo; el segundo no dice nada a quien hace SSR en un Node viejo. Descartadas.
- Tradeoff accepted: el CSS publicado pesa unos 520 kB sin minificar (115 kB con gzip), que una app con `<link>`
  y sin build baja tal cual; el piso de React (19.0) y de Node (22.12) sale de leer el código, no de probarlo en
  esas versiones; publicar exige pnpm (por `publishConfig.engines`), y `dist/` convive con `dist/docs`.
- Revisit if: una app real reporta un problema con la directiva o con `exports` en un entorno que la prueba de
  humo no cubre (webpack de Next, Parcel, Jest): sumarlo a la prueba antes de cambiar la forma del paquete; el
  CSS sin minificar se vuelve un problema medido para alguien que usa `<link>` (minificar con navegadores de
  destino explícitos y probar con la suite); hace falta una subruta para un caso que el índice no resuelve;
  `@matekit/theme` u otro paquete se suman y la publicación pasa a varios paquetes (monorepo y herramientas de
  versionado, ADR-0001).

## Actualización (2026-12-03, `0.4.0`): piso de Node 26

- Decisión del autor (etapa beta, riesgo aceptado): el `engines` publicado pasa de `>=22.12` a **`>=26`**, y el del
  repositorio de `>=24` a `>=26`; el CI y el sitio corren con Node 26. Motivo: el date picker se construye sobre
  `Temporal` (ADR-0052), que Node trae desde la 26.0 (Node 22 y 24 no lo tienen); con el piso en 26, el servidor
  también puede usarlo. Es un cambio que rompe para quien instala en Node 22 o 24 (`engine-strict`), anotado en
  el CHANGELOG de la `0.4.0`.
- Tradeoff: se pierde Node 22 y 24 (24 todavía con soporte) a cambio de una sola aritmética de fechas, sin código
  propio que mantener ni dos caminos (con y sin Temporal) en el servidor.
- Revisit if: una app que use matekit no puede pasar a Node 26 y lo pide (volver a `>=22.12` exige que ningún
  módulo toque `Temporal` en el servidor, que el DatePicker ya cumple con su marco vacío antes de hidratar).

## Actualización (2026-12-24, `0.10.0`): primera dependencia

- El paquete depende de `temporalito`, con versión exacta (motivo y tradeoff en el ADR-0052). `tsc` la deja como un import
  externo: la app la instala y la descarga solo si usa el calendario.
- `pnpm check-package` comprueba el paquete instalado también sin `Temporal` nativo, y que una app sin calendario no la
  descargue.
- Con esto se podría bajar el piso de Node 26; no se cambió.
