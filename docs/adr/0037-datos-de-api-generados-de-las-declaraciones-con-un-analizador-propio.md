# ADR-0037: Datos de API del sitio generados de las declaraciones (`.d.ts`) con un analizador propio

- Status: accepted (2026-11-29)
- Contexto: ítem P2 del plan (§ "Playground como documentación"); especificación de la plantilla y del
  formato de los datos en `docs/research/13-playground-documentacion.md` (D7).
- Drivers:
  - El playground pasa a ser el borrador del sitio de documentación (en inglés) y cada página de
    componente lleva una tabla de API: props, tipo, obligatoria, valor por defecto, descripción,
    atributos nativos heredados y las formas de elemento de ADR-0010. Escrita a mano, se desactualiza
    en el primer cambio de una prop; tiene que salir del código.
  - El JSDoc público ya está en inglés (ADR-0028) y los valores por defecto ya tienen una frase fija
    (``Defaults to `x`.``, `CLAUDE.md`): la información está, falta leerla.
  - TypeScript 7 (el compilador nativo) **no tiene API de JavaScript**: no hay `ts.createProgram` ni un
    `TypeChecker` que preguntar. Lo único que da es el binario `tsc`.
  - Sin dependencias nuevas (ni `react-docgen-typescript`, que además usa la API de TypeScript 5, ni
    TypeDoc).
- Decision:
  - **`tsc` emite solo las declaraciones** de `src/` (sin pruebas ni `src/test/`) en una carpeta
    temporal, con un `tsconfig` que extiende el del repositorio (`declaration`, `emitDeclarationOnly`,
    `rewriteRelativeImportExtensions`, `typeRoots` del repositorio porque el archivo vive fuera). Las
    declaraciones ya vienen normalizadas: un tipo por sentencia, el JSDoc de cada miembro conservado,
    los tipos de retorno inferidos escritos, las props desestructuradas reducidas a su tipo.
  - **Un analizador propio para ese subconjunto** (`scripts/lib/api/dts.ts`): un lexer y un descenso
    recursivo para imports, reexportaciones, alias (con genéricos), interfaces con `extends` y
    funciones declaradas; en los tipos, uniones, intersecciones, paréntesis, referencias con
    argumentos, objetos literales, `keyof`, literales y la condicional. Lo demás (firmas de función,
    arreglos, tuplas, `typeof`) queda como texto crudo, que es lo que la tabla muestra.
  - **Un resolutor** (`scripts/lib/api/resolve.ts`) que convierte el tipo de props de cada componente
    exportado por `src/index.ts` en **ramas**: la unión suma ramas, la intersección las combina, `Omit`
    quita claves (de una unión de literales o de `keyof X`) y las anota en lo heredado, `Extract` filtra
    ramas por un objeto, los genéricos se sustituyen, y `XHTMLAttributes<HTMLYElement>` de React se
    vuelve "hereda los atributos de `<y>`". La condicional solo en la forma distributiva
    (`T extends unknown ? Omit<T, K> : never`), porque `Omit` ya se aplica rama por rama.
  - **Formas** (`forms`): solo cuando las ramas dibujan **elementos distintos** (las tres de ADR-0010;
    `SideSheet` y `BottomSheet` modal o standard). Las uniones que no cambian el elemento (nombre
    accesible por `label` o `aria-label`, modo de selección, controlado o no) se juntan en una sola
    tabla: como formas, la Toolbar daba seis y el ButtonGroup nueve. Cada forma dice cuándo (una prop
    obligatoria que las otras no tienen, o un literal distinto: `modal={false}`), qué acepta y qué no
    (los `never`).
  - **Por prop:** el tipo sin `| undefined`, el alias y sus valores si es una unión de literales (también
    detrás de `Extract`/`Exclude`), los alias de uniones nombrados dentro de una firma (`refs`: los
    motivos de `onOpenChange`), obligatoria solo si lo es en todas las ramas, el default de la frase
    del JSDoc (literal sin comillas invertidas; un texto, como está) y la descripción sin esa frase.
    `client` sale de `'use client'` en la fuente; la capa, de la carpeta.
  - **Variables CSS: del JSDoc**, no de un recorrido del CSS. El CSS no dice a qué parte pertenece
    una variable ni qué hace, y además nombra entradas internas que un componente fija para otro
    (`--mk-icon-size`, `--mk-group-corner-*`, `--mk-state-layer-opacity`). Se toman los nombres entre
    comillas invertidas del JSDoc del componente y de sus props, con la viñeta o la oración que los
    describe; una variable que nombran varios componentes va con su dueño (el componente cuyo nombre
    en kebab-case es su prefijo más largo) si el dueño también la nombra. El CSS valida: la prueba
    falla si una variable nombrada no aparece en el CSS ni en el código (sin comentarios) de `src/`.
  - **Salida versionada:** `playground/generated/api.json` (como `src/tokens/*.css`), con
    `pnpm docs:api` (`scripts/build-api.ts`). `tests/api.test.ts` (Node, en `pnpm test`) regenera y
    compara el texto, y comprueba casos conocidos (Button, Select y sus partes, Dialog, SideSheet,
    Toolbar).
  - Los iconos generados (`src/icons/`) quedan fuera: tienen una página propia y una misma interfaz.
- Opciones descartadas:
  - **Leer las fuentes `.tsx`** en vez de las declaraciones: habría que resolver la desestructuración,
    los tipos inferidos y los `import type` a mano; las declaraciones lo traen hecho.
  - **Instalar TypeScript 5 solo para su API** (o `react-docgen-typescript`): una dependencia más, con
    otro compilador que puede discrepar del que verifica el proyecto.
  - **Tablas a mano en cada página:** se desactualizan; justo lo que el plan pide evitar.
  - **Variables CSS por recorrido del CSS:** ver arriba; como validación, sí.
- Tradeoff accepted: el analizador cubre lo que `src/` usa hoy, no TypeScript entero. Un tipo nuevo
  fuera de ese subconjunto (un tipo mapeado, `Pick`, una condicional que no es distributiva) hace fallar
  `pnpm docs:api` con el nombre del tipo y del componente, en vez de dar una tabla incompleta; hay que
  sumarlo al resolutor. Los tipos se muestran como los escribe `tsc` (`Ref<HTMLDivElement>`, firmas
  completas), sin enlaces entre tipos. La descripción es el JSDoc como texto con Markdown corto (código,
  negrita, listas, bloques de código); el sitio lo dibuja con un intérprete mínimo. El archivo pesa
  unos 330 kB (151 componentes con su JSDoc completo) y va en el paquete del sitio.
- Revisit if: TypeScript 7 publica una API de JavaScript estable (pasar al `TypeChecker` y borrar el
  analizador); el resolutor necesita más de dos o tres construcciones nuevas en poco tiempo (señal de
  que conviene otra estrategia); el tamaño del JSON se nota en la carga del sitio publicado (partir por
  página o cargarlo a pedido); o la API pública empieza a usar tipos mapeados.
