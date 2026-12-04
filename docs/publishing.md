# Publicar `@matekit/react`

La publicación es manual, con **`pnpm publish`** (no `npm publish`), desde la máquina del autor. El CI solo
verifica: arma el paquete y corre la prueba de humo en cada push y pull request, pero no publica. La forma del
paquete está decidida en el [ADR-0044](adr/0044-paquete-publicado-tsc-por-archivo-css-unido-por-vite-y-prueba-de-humo.md).

## Por qué pnpm y no npm

- `publishConfig.engines` reemplaza el `engines` de la raíz al empaquetar: el paquete publicado pide Node
  `>=26` a quien lo instala (desde la `0.4.0`, por `Temporal`; antes `>=22.12`, actualización del ADR-0044). Hoy
  coincide con el `engines` del repositorio, pero el campo sigue separado para poder distinguirlos. pnpm hace ese
  reemplazo (también con `exports`, `types` y otros campos de `publishConfig`); `npm publish` no. La prueba de
  humo lo comprueba en el `package.json` que sale en el tarball.
- `publishConfig.access: "public"` alcanza para el paquete con ámbito: no hace falta `--access public`.
- `prepublishOnly` corre con `pnpm publish` y con `pnpm publish --dry-run`; con `--dry-run`, pnpm le pasa
  `npm_config_dry_run=true` a los scripts, y la prueba de humo lo saca para que su `pnpm pack` escriba el tarball.
- No hay dependencias `workspace:` (el repositorio no es un workspace), así que pnpm no reescribe ninguna
  versión al publicar.

## Antes de la primera vez

- Cuenta de npm con permiso de publicar en la organización `@matekit`, y sesión iniciada: `pnpm login` (pnpm
  lo pasa a `npm login`). Comprobar con `pnpm whoami`.
- Si la cuenta tiene 2FA para publicar, `pnpm publish` pide el código (o `--otp <código>`).

## Pasos de cada versión

1. **Rama `main` al día y árbol limpio.** `pnpm publish` lo exige (ver § Comprobaciones de git de pnpm):
   ```sh
   git switch main && git pull
   git status   # sin cambios
   ```
2. **Versión.** Elegir el número con [SemVer](https://semver.org/) (en 0.x, un cambio que rompe sube el
   menor: 0.1.0 → 0.2.0; un arreglo, el parche: 0.1.0 → 0.1.1) y cambiarlo en `package.json` (`version`), a
   mano o con `pnpm version <x.y.z> --no-git-tag-version` (sin la etiqueta: se crea después de publicar).
3. **CHANGELOG.** En `CHANGELOG.md`, la entrada de la versión con la fecha (`## [x.y.z] - AAAA-MM-DD`, en
   inglés), agrupada por familia de componentes, con los cambios que rompen primero y marcados; el enlace de la
   versión al final del archivo.
4. **Verificar todo** (lo mismo que el CI):
   ```sh
   pnpm typecheck
   pnpm lint:css
   pnpm test
   pnpm build
   pnpm check-package     # node scripts/check-package.ts
   ```
5. **Commit de la versión** (`chore(release): vX.Y.Z`) y push a `main`. Esperar el CI en verde.
6. **Ensayo:**
   ```sh
   pnpm publish --dry-run
   ```
   Corre `prepublishOnly` (build y prueba de humo otra vez) y muestra el tarball sin subirlo: revisar la lista de
   archivos (tienen que estar `dist/`, `LICENSE`, `NOTICE`, `README.md`, `CHANGELOG.md`, `package.json`; nada de
   `src/`, pruebas, playground ni `dist/docs`), la versión y el tamaño (0.1.0: 945 kB comprimido, 2,6 MB sin
   comprimir, 268 archivos). La lista sale con líneas `npm notice`: pnpm arma el tarball (aplicando
   `publishConfig`) y lo sube con el `npm` que trae Node.
7. **Publicar:**
   ```sh
   pnpm publish
   ```
   Para una versión previa (`0.2.0-beta.0`), `pnpm publish --tag next`, así `latest` no la toma.
8. **Etiqueta** del commit publicado y push:
   ```sh
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```
9. **Comprobar** `https://www.npmjs.com/package/@matekit/react` (versión, README, archivos) y, en otra carpeta,
   `pnpm add @matekit/react@X.Y.Z` en una app de prueba.

## Comprobaciones de git de pnpm

`pnpm publish` (también con `--dry-run`) se niega a seguir si la rama no es la de publicación (`main` o
`master`; otra con `--publish-branch`), si hay cambios sin commitear o si la rama no está al día con el remoto.
Es la red que evita publicar algo que no está en el repositorio: el tarball tiene que salir de un commit que
exista en GitHub, con su etiqueta.

`--no-git-checks` las saltea. Solo se justifica para un **ensayo** (`pnpm publish --dry-run --no-git-checks`)
con cambios todavía sin commitear, por ejemplo para revisar la lista de archivos antes del commit de la versión.
Nunca para la publicación real.

## Si algo sale mal

- **Publicado con un error:** no se puede reemplazar una versión. Publicar un parche (`x.y.z+1`) con el arreglo.
  `npm deprecate @matekit/react@x.y.z "<motivo>"` avisa a quien la instale. `npm unpublish` solo dentro de las
  72 horas y con las condiciones de npm; evitarlo: rompe a quien ya la instaló.
- **Falló `prepublishOnly`:** no se publicó nada. Arreglar, volver al paso 4.
- **La etiqueta quedó en otro commit:** `git tag -d vX.Y.Z`, `git push origin :refs/tags/vX.Y.Z` y volver a
  crearla en el commit publicado.
