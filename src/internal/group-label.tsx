'use client'
// Módulo interno (no se exporta desde src/index.ts): la base de la etiqueta de un grupo de elementos,
// común a MenuGroupLabel (Menu, ADR-0039) y SelectGroupLabel (Select, ADR-0036). Decidido con el autor
// el 2026-11-29: una base interna y no una tercera parte pública, para que cada componente tenga su
// parte con su nombre y pueda crecer por su lado sin que un Menu use algo llamado "Select…" ni al revés.
//
// La base es dueña de:
// - el marcado: un <div> sin rol ni tabindex, con la clase común `mk-group-label` (group-label.css);
// - el registro del id con el que el grupo se nombra (`aria-labelledby`), sin que la app pase ids;
// - no ser un elemento de la lista: sin rol de elemento (`menuitem*`, `option`) ni foco, así que las
//   flechas y la búsqueda por letra, que buscan esos roles, la saltean.
// Cada parte pública suma su comprobación de contexto (`partOutsideParent` con su nombre y el de su
// grupo) y su clase propia (`mk-menu-group-label`, `mk-select-group-label`).

import { useId, useMemo, useState, type HTMLAttributes, type Ref } from 'react'
import { cx } from './interactive.tsx'
import { useRegisteredId } from './modal-dialog.ts'

// Lo que el grupo comparte con su etiqueta por contexto: el id por defecto y dónde registrarla.
export interface GroupLabelRegistry {
  labelId: string
  setLabelId: (id: string | undefined) => void
}

// Para el grupo: el registro que pone en su contexto y el `aria-labelledby` que lleva (el de la app
// gana; sin etiqueta montada, ninguno).
export function useGroupLabel(ownLabelledBy: string | undefined): {
  registry: GroupLabelRegistry
  labelledBy: string | undefined
} {
  const generatedId = useId()
  const [labelId, setLabelId] = useState<string | undefined>(undefined)
  const registry = useMemo<GroupLabelRegistry>(() => ({ labelId: `${generatedId}label`, setLabelId }), [generatedId])
  return { registry, labelledBy: ownLabelledBy ?? labelId }
}

export interface GroupLabelProps extends HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement> | undefined
}

// La etiqueta: registra su id (el propio, si la app pasa uno) mientras está montada. `className`
// trae la clase de la parte pública y la de la app.
export function GroupLabel({
  registry,
  id,
  className,
  ...props
}: GroupLabelProps & { registry: GroupLabelRegistry }) {
  const ownId = useRegisteredId(id, registry.labelId, registry.setLabelId)
  return <div {...props} id={ownId} className={cx('mk-group-label', className)} />
}
