// Tipos de Vite para el sitio: `?raw` (el texto de los ejemplos y del catálogo de diagnósticos) e
// `import.meta.glob`. tsconfig.json limita `types` a node, así que se suman acá.
/// <reference types="vite/client" />

// La versión de package.json, que vite.config.ts inyecta al compilar (`define`).
declare const __MK_VERSION__: string
