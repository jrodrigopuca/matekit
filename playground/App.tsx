import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  IconButton,
  MenuIcon,
  ModalNavigationRail,
  SearchIcon,
  TopAppBar,
  TopAppBarActions,
  TopAppBarLeading,
  WINDOW_WIDTH,
} from '@matekit/react'
import paletteTokens from '../tokens/palettes.json' with { type: 'json' }
import { PageNav, type NavGroup } from './PageNav.tsx'
import { GROUPS, hrefOf, PAGES, pageOf, searchEntries, type GroupId } from './registry.tsx'
import { AppearancePanel } from './site/AppearancePanel.tsx'
import { useAppearance, useMedia } from './site/appearance.ts'
import { NotMigratedPage } from './site/GuidePage.tsx'
import { DarkModeIcon, LightModeIcon, TuneIcon } from './site/icons.tsx'
import { PageContext } from './site/page-context.ts'
import { Pager } from './site/Pager.tsx'
import { parseHash, type Route } from './site/router.ts'
import { SiteSearch, type SiteSearchHandle } from './site/SiteSearch.tsx'
import { NotFoundPage } from './pages/NotFoundPage.tsx'

// Paletas opcionales (ADR-0008): main.tsx importa su CSS; acá solo se elige con data-palette.
const PALETTES: Record<string, string> = {
  baseline: 'Baseline (kit)',
  ...Object.fromEntries(Object.entries(paletteTokens.palettes).map(([id, p]) => [id, p.label])),
}

const NAV_GROUPS: NavGroup[] = (Object.keys(GROUPS) as GroupId[])
  .map((group) => ({
    id: group,
    label: GROUPS[group],
    entries: PAGES.filter((p) => p.group === group).map((p) => ({ id: p.id, label: p.label, href: hrefOf(p.id) })),
  }))
  .filter((g) => g.entries.length > 0)

// Cortes de ADR-0016 (los mismos literales en rem están en site.css): desde expanded, panel lateral
// fijo y Appearance como SideSheet standard; debajo, rail modal y BottomSheet.
const WIDE_QUERY = `(min-width: ${WINDOW_WIDTH.expanded / 16}rem)`

const readRoute = () => parseHash(location.hash)

/**
 * Corre `fn` cuando no queda una capa modal abierta: al navegar desde la búsqueda a pantalla completa o
 * desde el rail modal, la capa devuelve el foco a su botón al cerrarse, y ese foco le ganaría al del
 * <h1>. Espera hasta un segundo; si una capa sigue abierta (un diálogo abierto por la URL), no le saca
 * el foco. Devuelve la limpieza para el efecto.
 */
function afterModals(fn: () => void): () => void {
  let frame = 0
  let count = 0
  const tick = () => {
    if (!document.querySelector('dialog:modal')) {
      // Un cuadro más: la devolución del foco ocurre al cerrar.
      frame = requestAnimationFrame(fn)
      return
    }
    if (++count < 60) frame = requestAnimationFrame(tick)
  }
  if (document.querySelector('dialog:modal')) frame = requestAnimationFrame(tick)
  else fn()
  return () => cancelAnimationFrame(frame)
}

export function App() {
  const [route, setRoute] = useState<Route>(readRoute)
  const [navOpen, setNavOpen] = useState(false)
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [appearance, updateAppearance] = useAppearance(Object.keys(PALETTES))
  const wide = useMedia(WIDE_QUERY)
  const prefersDark = useMedia('(prefers-color-scheme: dark)')
  const searchRef = useRef<SiteSearchHandle>(null)
  const entries = useMemo(searchEntries, [])
  // La última ruta atendida por el efecto de foco (StrictMode corre los efectos dos veces).
  const handled = useRef<string | null>(null)

  const pageId = route.page === '' ? 'introduction' : route.page
  const entry = pageOf(pageId)
  const index = entry ? PAGES.indexOf(entry) : -1
  const link = (i: number) => {
    const p = PAGES[i]
    return p ? { href: hrefOf(p.id), label: p.label, group: GROUPS[p.group] } : null
  }

  // Atrás y adelante del navegador, un enlace o una URL escrita a mano.
  useEffect(() => {
    const onHash = () => setRoute(readRoute())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  // Si la ventana se ensancha con el rail abierto, el panel lateral lo reemplaza.
  useEffect(() => {
    if (wide) setNavOpen(false)
  }, [wide])

  // Foco al cambiar de página (D6): al <h1>, así el lector de pantalla anuncia la página nueva; con
  // sección en la URL, a esa sección (también al cargar). Sin anillo visible (tabIndex -1).
  useLayoutEffect(() => {
    const key = `${route.page}/${route.section ?? ''}`
    if (handled.current === key) return
    const first = handled.current === null
    handled.current = key
    const target = route.section ? document.getElementById(route.section) : null
    if (target) {
      target.scrollIntoView({ block: 'start' })
      target.focus({ preventScroll: true })
      return
    }
    if (first) return
    scrollTo(0, 0)
    return afterModals(() => document.querySelector<HTMLElement>('#content h1')?.focus({ preventScroll: true }))
  }, [route.page, route.section])

  const navigate = (target: string) => {
    // `target` es el hash sin `#`; el cambio de hash dispara la navegación.
    if (`#${target}` === location.hash || (target === '' && location.hash === '')) setRoute(parseHash(target))
    else location.hash = target
  }

  const dark = appearance.theme === 'dark' || (appearance.theme === 'system' && prefersDark)
  const groupLabel = entry ? GROUPS[entry.group] : ''
  const Page = entry?.Page

  return (
    <div className="site" data-appearance={appearanceOpen && wide ? 'open' : undefined}>
      <a className="site-skip" href="#content" onClick={(e) => {
        // El hash elige la página: el enlace no navega, mueve el foco al contenido.
        e.preventDefault()
        document.getElementById('content')?.focus()
      }}>
        Skip to content
      </a>
      <TopAppBar className="site-header">
        <TopAppBarLeading>
          <span className="site-menu-button">
            <IconButton label="Navigation" aria-haspopup="dialog" onClick={() => setNavOpen(true)}>
              <MenuIcon />
            </IconButton>
          </span>
          <a className="site-brand" href="#">
            matekit <span className="site-brand-version">0.0.0 · draft</span>
          </a>
        </TopAppBarLeading>
        <SiteSearch ref={searchRef} entries={entries} onNavigate={navigate} />
        <TopAppBarActions>
          <span className="site-search-button">
            <IconButton label="Search" onClick={() => searchRef.current?.open()}>
              <SearchIcon />
            </IconButton>
          </span>
          <IconButton
            label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => updateAppearance({ theme: dark ? 'light' : 'dark' })}
          >
            {dark ? <LightModeIcon /> : <DarkModeIcon />}
          </IconButton>
          <IconButton
            label="Appearance"
            aria-expanded={appearanceOpen}
            selected={wide ? appearanceOpen : undefined}
            onClick={() => setAppearanceOpen(!appearanceOpen)}
          >
            <TuneIcon />
          </IconButton>
        </TopAppBarActions>
      </TopAppBar>

      <aside className="site-sidebar">
        <PageNav groups={NAV_GROUPS} current={pageId} />
      </aside>
      {/* Pantallas chicas: el mismo índice en el rail modal (ADR-0029). */}
      <ModalNavigationRail className="pg-nav-rail" open={navOpen} onClose={() => setNavOpen(false)} label="Navigation">
        <PageNav variant="rail" groups={NAV_GROUPS} current={pageId} />
      </ModalNavigationRail>

      <main id="content" className="site-main" tabIndex={-1}>
        <PageContext value={{ id: pageId, label: entry?.label ?? 'Page not found', group: groupLabel }}>
          {/* key: cada página monta de cero (estado y foco), como antes. */}
          {Page ? (
            entry.migrated ? (
              <Page key={pageId} />
            ) : (
              <NotMigratedPage key={pageId} Page={Page} />
            )
          ) : (
            <NotFoundPage hash={route.page} onSearch={() => searchRef.current?.open()} />
          )}
          {entry && <Pager prev={link(index - 1)} next={link(index + 1)} />}
        </PageContext>
      </main>

      <div className="site-appearance-slot">
        <AppearancePanel
          wide={wide}
          open={appearanceOpen}
          onClose={() => setAppearanceOpen(false)}
          value={appearance}
          onChange={updateAppearance}
          palettes={PALETTES}
        />
      </div>
    </div>
  )
}
