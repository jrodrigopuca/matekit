# Contribuir a matekit

`README.md` es la portada del paquete en npm y en GitHub, en inglés (ADR-0044). Lo que sigue es para
quien trabaja en el repositorio; las convenciones completas están en [`CLAUDE.md`](CLAUDE.md) y las
decisiones, en [`docs/adr/`](docs/adr/README.md).

## Por qué existe

Google mantiene implementaciones oficiales de Material 3 para Android y Flutter, pero no para React.
Su librería web (`@material/web`) son web components y está en modo mantenimiento desde 2024, y MUI
sigue basada en Material Design 2. matekit busca una implementación de Material 3 Expressive para
React hecha con cuidado: accesible, con temas completos y fiel al kit de diseño oficial.

## Puesta en marcha

Node 24 o superior y pnpm (la versión sale de `packageManager` en `package.json`).

```sh
pnpm install
pnpm dev          # el sitio de documentación con src/ en http://localhost:5175
pnpm typecheck
pnpm test
```

El resto de los comandos está en la tabla de `CLAUDE.md`. Publicar el paquete: ver
[`docs/publishing.md`](docs/publishing.md).

## Documentación interna

- [Investigación](docs/research/README.md): panorama, kit de Figma, tokens, componentes y medidas.
- [Decisiones de arquitectura](docs/adr/README.md).
- [Plan](docs/plan/README.md).
- [Catálogo de diagnósticos](docs/diagnostics.md) (en inglés: es salida de la librería).

## Herramientas de extracción del kit de Figma

Leen una copia propia del kit de Figma. Copiar [`.env.example`](.env.example) a `.env.local` y
completar la clave de esa copia; ese archivo no se versiona.

## Licencia

Al contribuir, el aporte queda bajo la licencia del proyecto, [Apache-2.0](LICENSE). El contenido de
terceros que viaja en el paquete está en [`NOTICE`](NOTICE).
