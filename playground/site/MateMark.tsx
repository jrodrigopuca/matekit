import { Icon } from '@matekit/react'

// La marca de matekit: un mate de calabaza con la bombilla, dibujado como los Material Symbols del set
// (grilla de 24, trazo de 2, extremos rectos; docs/research/data/logo/README.md). Lleva los dos
// grados como los iconos generados: el -25 se ve solo en tema oscuro (ADR-0006). Decorativa: el texto
// "matekit" ya nombra el enlace.
export function MateMark({ className }: { className?: string | undefined }) {
  return (
    <Icon className={className}>
      <svg viewBox="0 0 24 24" focusable="false">
        <path
          className="mk-icon-grade-0"
          d="M4.76 9 A8 8 0 1 0 17.24 9ZM16.2 11 A6 6 0 1 1 5.8 11ZM13.71 10.71 L18.41 6 L21.5 6 L21.5 4 L17.59 4 L12.29 9.29Z"
        />
        <path
          className="mk-icon-grade-n25"
          d="M4.76 9 A8 8 0 1 0 17.24 9ZM16.27 10.88 A6.12 6.12 0 1 1 5.73 10.88ZM13.66 10.66 L18.39 5.94 L21.5 5.94 L21.5 4.06 L17.61 4.06 L12.34 9.34Z"
        />
      </svg>
    </Icon>
  )
}
