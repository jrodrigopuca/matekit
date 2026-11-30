import { useEffect, useRef, useState } from 'react'
import { Button, SnackbarHost, Stack, useSnackbar } from '@matekit/react'

// A snackbar with an action stays until it is used or dismissed (WCAG 2.2.1), so it would follow
// the user to the next screen. Abort it when the route changes: one AbortController per visit.
// With a router, pass its pathname (Next.js `usePathname()`, React Router `useLocation().pathname`).
function useRouteSignal(route: string) {
  const signal = useRef<AbortSignal | undefined>(undefined)
  useEffect(() => {
    const controller = new AbortController()
    signal.current = controller.signal
    return () => controller.abort()
  }, [route])
  return signal
}

export default function DismissOnNavigation() {
  const [route, setRoute] = useState('/inbox')
  return (
    <SnackbarHost>
      <Stack direction="row" gap={200} align="center" wrap>
        <Button variant="tonal" onClick={() => setRoute(route === '/inbox' ? '/groups' : '/inbox')}>
          Go to {route === '/inbox' ? 'Groups' : 'Inbox'}
        </Button>
        <Screen route={route} />
      </Stack>
    </SnackbarHost>
  )
}

function Screen({ route }: { route: string }) {
  const snackbar = useSnackbar()
  const signal = useRouteSignal(route)
  const archive = () => snackbar.show({ message: 'Conversation archived', action: 'Undo', signal: signal.current })
  return <Button onClick={() => void archive()}>Archive on {route}</Button>
}
