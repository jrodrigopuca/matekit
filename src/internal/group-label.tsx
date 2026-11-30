'use client'
// Módulo interno (no se exporta desde src/index.ts): la base de la etiqueta de un grupo de elementos,
// común a MenuGroupLabel (Menu, ADR-0039), SelectGroupLabel (Select, ADR-0036),
// SearchSuggestionGroupLabel (Search, ADR-0026) y NavigationRailSectionLabel (NavigationRail,
// ADR-0029). Decidido con el autor
// el 2026-11-29: una base interna y no una tercera parte pública, para que cada componente tenga su
// parte con su nombre y pueda crecer por su lado sin que un Menu use algo llamado "Select…" ni al revés.
//
// La base es dueña de:
// - el marcado: un <div> (o un <li>, con `as`) sin tabindex, con la clase común `mk-group-label`
//   (group-label.css, que pone solo lo que no es aspecto; el aspecto es de cada lista);
// - el registro del id con el que el grupo se nombra (`aria-labelledby`), sin que la app pase ids;
// - no ser un elemento de la lista: sin rol de elemento (`menuitem*`, `option`) ni foco, así que las
//   flechas y la búsqueda por letra, que buscan esos roles, la saltean.
// Cada parte pública suma su comprobación de contexto (`partOutsideParent` con su nombre y el de su
// grupo) y su clase propia (`mk-menu-group-label`, `mk-select-group-label`,
// `mk-search-suggestion-group-label`, `mk-navigation-rail-section-label`).

import { useId, useMemo, useState, type HTMLAttributes, type LiHTMLAttributes, type Ref } from 'react'
import { cx } from './interactive.tsx'
import { useRegisteredId } from './modal-dialog.ts'

// Lo que el grupo comparte con su etiqueta por contexto: el id por defecto y dónde registrarla.
export interface GroupLabelRegistry {
  labelId: string
  setLabelId: (id: string | undefined) => void
}

// Para el grupo: el registro que pone en su contexto y el `aria-labelledby` que lleva (el de la app
// gana; sin etiqueta montada, ninguno).
//
// `initialLabel` (opcional, NavigationRailSection, ADR-0029): lo que el grupo vio de su etiqueta entre
// sus hijos directos antes de montar (`null` si no vio ninguna; `{ id }` con el id propio de la etiqueta,
// si lo tiene). El registro corre en un efecto, que el servidor no ejecuta: sin la pista, el HTML del
// servidor sale sin `aria-labelledby` hasta hidratar. Con ella, el estado inicial ya apunta a la
// etiqueta (el mismo valor en el servidor y en el cliente, así que no hay diferencia al hidratar) y el
// registro después solo lo confirma o lo corrige (una etiqueta dentro de un componente propio, que la
// búsqueda no ve). Menu, Select y Search no la pasan: viven en capas que el servidor no dibuja abiertas.
export function useGroupLabel(
  ownLabelledBy: string | undefined,
  initialLabel?: { id?: string | undefined } | null,
): {
  registry: GroupLabelRegistry
  labelledBy: string | undefined
} {
  const generatedId = useId()
  const fallbackId = `${generatedId}label`
  const [labelId, setLabelId] = useState<string | undefined>(() =>
    initialLabel ? (initialLabel.id ?? fallbackId) : undefined,
  )
  const registry = useMemo<GroupLabelRegistry>(() => ({ labelId: fallbackId, setLabelId }), [fallbackId])
  return { registry, labelledBy: ownLabelledBy ?? labelId }
}

// El elemento: un <div> (Menu, Select) o un <li> (Search, cuyo grupo es un <ul>, donde un <div> no es
// HTML válido). Unión discriminada por `as` para que cada parte tipe su `ref` sin conversiones.
type GroupLabelProps =
  | ({ as?: 'div' | undefined; ref?: Ref<HTMLDivElement> | undefined } & HTMLAttributes<HTMLDivElement>)
  | ({ as: 'li'; ref?: Ref<HTMLLIElement> | undefined } & LiHTMLAttributes<HTMLLIElement>)

// La etiqueta: registra su id (el propio, si la app pasa uno) mientras está montada. `className`
// trae la clase de la parte pública y la de la app.
export function GroupLabel(props: GroupLabelProps & { registry: GroupLabelRegistry }) {
  const ownId = useRegisteredId(props.id, props.registry.labelId, props.registry.setLabelId)
  if (props.as === 'li') {
    const { as: _as, registry: _registry, className, ...rest } = props
    return <li {...rest} id={ownId} className={cx(GROUP_LABEL_CLASS, className)} />
  }
  const { as: _as, registry: _registry, className, ...rest } = props
  return <div {...rest} id={ownId} className={cx(GROUP_LABEL_CLASS, className)} />
}

const GROUP_LABEL_CLASS = 'mk-group-label'
