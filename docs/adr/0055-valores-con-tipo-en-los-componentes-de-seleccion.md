# ADR-0055: Valores con tipo en los componentes de selección (`RadioGroup`, `ButtonGroup`, `ChipGroup`, `Tabs` y `Select`)

- Status: accepted (2026-12-06, por el autor, con las cuatro decisiones abiertas tal como las recomienda este ADR)
- Complementa: [ADR-0034](0034-nombres-de-la-api-variant-y-color-abrir-y-cerrar-con-motivo-current-y-evento-en-onvaluechange.md) (`onValueChange(value, event)`), [ADR-0012](0012-radiogroup-con-estado-por-contexto.md) (`RadioGroup`), los ADR de
  `ButtonGroup`, `ChipGroup`, `Tabs` y `Select` del índice.
- Drivers:
  - **M47, punto 3 de la `0.5.0`** (evaluación técnica de la revisión de UX/UI de mk-mail, 2026-12-05): el
    `onValueChange` de los componentes de selección siempre da `string` (o `string | null`, o `string[]`), aunque la app
    tenga un tipo más preciso. mk-mail tiene seis conversiones por eso:
    - `SettingsPane.tsx:146` (`RadioGroup`, `v as ThemeChoice`), `:157` (`Select`, `v as PaletteChoice`) y `:181`
      (`ButtonGroup` de una selección, `(v ?? 'system') as ContrastChoice`);
    - `GroupDetailsPane.tsx:141` (`RadioGroup`, `v as NotifyLevel`);
    - `FeedFilters.tsx:34` (`ChipGroup` múltiple, `v as Topic[]`);
    - `GroupsGrid.tsx:54` (`ButtonGroup` con `required`, `v && setView(v as View)`): con `required` el grupo nunca queda
      vacío, pero el tipo igual admite `null`.
  - Una conversión con `as` apaga al compilador: si un `RadioButton` tiene un valor que no está en el tipo, nadie se
    entera.
- Fuentes:
  - **Compose** (`material3`, leído el 2026-12-06): sus componentes de selección **no tienen un valor de grupo**.
    `RadioButton` recibe `selected: Boolean` y `onClick` (`RadioButton.kt`); `SegmentedButton`, el equivalente del
    `ButtonGroup`, recibe `selected: Boolean` y `onClick` en la fila de una selección y `checked: Boolean` con
    `onCheckedChange` en la de varias (`SegmentedButton.kt`); las filas de pestañas reciben `selectedTabIndex: Int`
    (`TabRow.kt`). La app guarda el estado con su tipo y le dice a cada ítem si está elegido
    (`selected = view == View.Joined`): el tipo nunca se pierde porque nunca sale de la app. matekit no puede copiarlo tal
    cual: sus grupos manejan el valor por su cuenta para el formulario (`name`), para el teclado de APG (las flechas
    mueven la selección) y para el uso no controlado (`defaultValue`). Esta decisión es lo más cercano a Compose que
    permite ese diseño: la app recibe su tipo, y el texto queda adentro. Lo que difiere es el punto 5: en Compose cada
    ítem recibe un booleano calculado con el tipo de la app; acá el ítem lleva su `value` en texto.
  - **Base UI** (`mui/base-ui`, `packages/react/src/radio-group/RadioGroup.tsx`, `a51676b175`, leído el 2026-12-06): el
    `RadioGroup` es genérico, `RadioGroup<Value>`, con `value?: Value`, `defaultValue?: Value` y
    `onValueChange?: (value: Value, eventDetails) => void`; el componente se declara con una firma genérica
    (`as { <Value>(props: RadioGroup.Props<Value>): JSX.Element }`). El tipo se infiere de las props.
  - **matekit hoy:** los cinco componentes guardan el valor como texto porque llega a un control nativo (`<input
    type="radio">`, el `<select>` oculto, `name` en un formulario) y a atributos del DOM (`value`, `data-*`).

## Decisión propuesta

1. **Los cinco componentes pasan a ser genéricos en el tipo del valor, `T extends string`, con `string` por defecto.**
   `value`, `defaultValue` y `onValueChange` usan `T` (o `T | null`, o `T[]`, según el modo).
   ```tsx
   type View = 'joined' | 'discover'
   const [view, setView] = useState<View>('joined')
   <ButtonGroup label="View" selectionMode="single" required value={view} onValueChange={setView}>…</ButtonGroup>
   // onValueChange recibe View: sin `as` ni `v &&`
   ```
2. **`T extends string` y no cualquier tipo** (Base UI admite cualquiera): el valor va al formulario y al DOM como texto.
   Una unión de textos (`'light' | 'dark'`) es el caso de uso; un objeto o un número no tiene lugar en un `<input>`.
3. **La inferencia sale de `value` y de `onValueChange`, no de `defaultValue`** (`defaultValue` va con `NoInfer<T>`). Si
   no, `<Tabs defaultValue="inbox">` inferiría `T = 'inbox'` y la app no podría comparar `v === 'sent'` sin un error
   del compilador. Sin `value` ni una anotación, `T` es `string`, como hoy: **el código actual compila igual**.
4. **`required` angosta el tipo en `ButtonGroup` de una selección:** con `required`, `onValueChange` recibe `T` (nunca
   `null`, porque el grupo no puede quedar vacío); sin `required`, `T | null`. `value` puede seguir siendo `null`
   (ninguno elegido al empezar). `ChipGroup` no tiene `required`, así que no cambia en eso.
5. **Los ítems (`RadioButton`, `ButtonGroupItem`, `FilterChip`, `Tab`, `SelectOption`) siguen con `value: string`.** Son
   componentes aparte: el tipo del grupo no llega a sus props sin una fábrica o un contexto tipado, que complica el uso
   más de lo que aporta. Se documenta que el valor de cada ítem tiene que estar en `T`.

## Opciones descartadas

- **Cualquier tipo, como Base UI** (con un mapa de valor a texto para el formulario): más API para un caso que no
  apareció; se puede sumar después sin romper.
- **Ítems tipados** (`createRadioGroup<T>()` que devuelve el grupo y sus ítems): comprueba también los ítems, pero cambia
  la forma de escribir cada grupo. Se reconsidera si aparece un error real por un ítem fuera del tipo.
- **Inferir también de `defaultValue`:** el caso de `<Tabs defaultValue="inbox">` de arriba rompe código que hoy compila.

## Consecuencias

- Compatible: con `T` por defecto en `string` y sin inferencia desde `defaultValue`, ningún uso actual cambia de tipo.
  Una app que pasa un estado tipado a `value` empieza a recibir ese tipo en `onValueChange`.
- `pnpm docs:api` tiene que mostrar bien las props genéricas (`T`, `T | null`, `T[]`) en el sitio; se revisa al
  implementar.
- mk-mail quita las seis conversiones y el `v &&`.

## Decisiones abiertas (para el autor)

1. **Los cinco componentes juntos** (`RadioGroup`, `ButtonGroup`, `ChipGroup`, `Tabs` y `Select`). Recomiendo los cinco.
2. **`T extends string`**, no cualquier tipo. Recomiendo esto.
3. **La inferencia desde `value` y `onValueChange`, con `defaultValue` en `NoInfer`.** Recomiendo esto.
4. **Los ítems siguen con `value: string`**, documentado. Recomiendo esto.

## Pruebas previstas

- Pruebas de tipos (`tsc`, con `@ts-expect-error` donde el tipo tiene que fallar): `onValueChange` recibe la unión de la
  app en los cinco; `ButtonGroup` con `required` recibe `T` y sin `required`, `T | null`; múltiple, `T[]`;
  `defaultValue="inbox"` sin `value` deja `T = string`; el código actual (sin anotaciones) sigue compilando.
- `pnpm check-package` compila un consumidor con un grupo tipado contra el paquete instalado.
- Las pruebas de comportamiento existentes siguen en verde (el cambio es solo de tipos).

## Actualización (2026-12-06): implementación

Hecho en los cinco componentes. Lo que quedó resuelto al implementar (TypeScript 7.0.2):

- **`required` angosta con un segundo parámetro de tipo, no con dos ramas** (cambio respecto del punto 4):
  `ButtonGroup<T, R extends boolean = boolean>` con `onValueChange: (value: R extends true ? T : T | null, …)`. Con dos
  ramas (`required: true` y `required?: false`), un `required={flag}` con un booleano dejaba sin tipo al manejador escrito
  en línea (`implicit any`), y ese uso existe (`playground/pages/ButtonGroupPage.tsx`). Así: `required` da `T`;
  `required={flag}`, `required={false}` o sin `required`, `T | null`.
- **`Select`:** `value` y `defaultValue` aceptan además `''` ("ninguno"), y `onValueChange` recibe `T`, nunca `''`.
- **Los contextos internos siguen con `string`,** con una conversión a `T` en el borde, comentada. Los hooks públicos
  (`useRadioGroup()`, `useButtonGroup()`, `useChipGroup()`) siguen dando `string`: leen un contexto sin tipo, y un
  `useRadioGroup<T>()` sería una conversión disfrazada de API.
- **Límites de la inferencia:** un setter de `useState` pasado directo como `onValueChange` sin `value` no infiere (su
  parámetro es `SetStateAction<T>`); hoy tampoco compila sin `as`. Con argumentos explícitos TypeScript no infiere el
  resto: para `required` se escribe `<ButtonGroup<View, true>>`.
- **Pruebas de tipos** en `src/test/selection-value.test-d.tsx`, con igualdad exacta (`expectType<Equal<…>>`), que
  compila `pnpm typecheck` y no corre Vitest ni llega a `dist/`. Falsificado cambiando el condicional por `T | null`,
  una aserción con `"inbox"` y quitando `NoInfer`: `pnpm typecheck` falla en cada caso. `pnpm check-package` compila
  contra el paquete instalado un `ButtonGroup` con `required` y una unión (falla si el `.d.ts` vuelve a `string`).
- **Los seis casos de mk-mail** (los del encabezado) compilan sin `as` ni `v &&` contra los tipos nuevos (comprobado con
  una sonda temporal).
- **El sitio** muestra los parámetros de tipo: `scripts/lib/api/dts.ts` los lee, `api.json` suma `typeParameters` con la
  descripción de `@typeParam`, y la tabla de props muestra lo que se puede pasar (`NoInfer<T>` como `T`, el condicional
  como `T | null`, `R` como `boolean`).

