// Bloque de código con botón de copiar (D8): el icono pasa a "hecho" por 2 s y una región viva cortés
// anuncia "Copied". Si el portapapeles falla (permiso, contexto no seguro), la región lo dice y
// `onCopyFailed` deja que el ejemplo abra el código para seleccionarlo a mano.
import { useEffect, useRef, useState } from 'react'
import { CheckIcon, IconButton } from '@matekit/react'
import { CopyIcon } from './icons.tsx'

export function useCopy(onFailed?: () => void) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async (text: string) => {
    clearTimeout(timer.current)
    try {
      await navigator.clipboard.writeText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
      onFailed?.()
    }
    timer.current = setTimeout(() => setStatus('idle'), 2000)
  }
  return { status, copy }
}

export function CopyButton({ text, label = 'Copy code', onFailed }: { text: string; label?: string; onFailed?: () => void }) {
  const { status, copy } = useCopy(onFailed)
  return (
    <>
      <IconButton label={label} size="sm" onClick={() => void copy(text)}>
        {status === 'copied' ? <CheckIcon /> : <CopyIcon />}
      </IconButton>
      <span className="site-visually-hidden" role="status">
        {status === 'copied' ? 'Copied' : status === 'failed' ? "Couldn't copy. Select the code and copy it." : ''}
      </span>
    </>
  )
}

/** Una línea de código con su botón de copiar (la línea de `import` del encabezado). */
export function CodeLine({ code, label = 'Copy import' }: { code: string; label?: string }) {
  return (
    <div className="site-code-line">
      <pre className="site-code">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} label={label} />
    </div>
  )
}
