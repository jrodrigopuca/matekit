// Bloque de ejemplo (D8): el escenario con el componente vivo, una barra con el nombre del archivo,
// "Show code"/"Hide code" y copiar, y el código del archivo (el mismo que corre: `?raw`). Un límite de
// error por bloque: si el ejemplo falla, lo dice en su escenario y el resto de la página sigue.
import { Component, useId, useState, type ComponentType, type ErrorInfo, type ReactNode } from 'react'
import { Button } from '@matekit/react'
import { CopyButton } from './CodeBlock.tsx'
import { CodeIcon } from './icons.tsx'

export interface ExampleFile {
  /** `Variants`: el nombre del archivo sin extensión. */
  name: string
  /** `examples/button/Variants.tsx`. */
  path: string
  Component: ComponentType
  source: string
}

/**
 * Junta los dos `import.meta.glob` de una carpeta de ejemplos (el módulo y su texto) en un objeto por
 * nombre de archivo. La página escribe los dos globs (Vite los necesita literales):
 *
 *   const ex = exampleFiles(
 *     import.meta.glob('../examples/button/*.tsx', { eager: true, import: 'default' }),
 *     import.meta.glob('../examples/button/*.tsx', { eager: true, import: 'default', query: '?raw' }),
 *   )
 */
export function exampleFiles(
  modules: Record<string, unknown>,
  sources: Record<string, unknown>,
): Record<string, ExampleFile> {
  const out: Record<string, ExampleFile> = {}
  for (const [key, mod] of Object.entries(modules)) {
    const name = /([^/]+)\.tsx$/.exec(key)?.[1]
    if (!name || typeof mod !== 'function') continue
    out[name] = {
      name,
      path: key.replace(/^(\.\.\/)+/, ''),
      Component: mod as ComponentType,
      source: String(sources[key] ?? ''),
    }
  }
  return out
}

interface BoundaryState {
  error: Error | null
}

class ExampleBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  override state: BoundaryState = { error: null }
  static getDerivedStateFromError(error: unknown): BoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) }
  }
  override componentDidCatch(error: unknown, info: ErrorInfo) {
    // En la consola queda el detalle con la pila de componentes.
    console.error(error, info.componentStack)
  }
  override render() {
    if (this.state.error) return <p className="site-example-error">This example crashed: {this.state.error.message}</p>
    return this.props.children
  }
}

export function Example({
  file,
  open: initialOpen = false,
  stage = 'center',
}: {
  file: ExampleFile
  /** El código abierto al cargar (el Overview). */
  open?: boolean
  /** Dónde se ubica el ejemplo en el escenario. */
  stage?: 'center' | 'start'
}) {
  const [open, setOpen] = useState(initialOpen)
  const codeId = useId()
  const { Component: Live } = file
  return (
    <figure className="site-example">
      <div className="site-example-stage" data-align={stage}>
        <ExampleBoundary>
          <Live />
        </ExampleBoundary>
      </div>
      <figcaption className="site-example-bar">
        <code className="site-example-file">{file.path}</code>
        <Button variant="text" size="sm" aria-expanded={open} aria-controls={codeId} onClick={() => setOpen(!open)}>
          <CodeIcon />
          {open ? 'Hide code' : 'Show code'}
        </Button>
        <CopyButton text={file.source} onFailed={() => setOpen(true)} />
      </figcaption>
      <pre id={codeId} className="site-code site-example-code" hidden={!open}>
        <code>{file.source.trimEnd()}</code>
      </pre>
    </figure>
  )
}
