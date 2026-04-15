import { createRootRoute, Outlet, HeadContent, Scripts, Link, useRouterState } from '@tanstack/react-router'
import { StadiumProvider } from '../lib/context'
import '../styles.css'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      { name: 'theme-color', content: '#0f172a' },
      { title: 'SwiftStream AI – Smart Stadium Experience' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' as const },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800;900&display=swap',
      },
    ],
  }),
  shellComponent: RootDocument,
  component: RootLayout,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body style={{ margin: 0, background: '#0f172a', color: 'white' }}>
        {children}
        <Scripts />
      </body>
    </html>
  )
}

// ── Icons ──────────────────────────────────────────────────────────────────────

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill={active ? '#22c55e' : 'none'} stroke={active ? '#22c55e' : 'rgba(255,255,255,0.45)'} strokeWidth="2" className="w-[22px] h-[22px]">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function MapIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#22c55e' : 'rgba(255,255,255,0.45)'} strokeWidth="2" className="w-[22px] h-[22px]">
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" y1="3" x2="9" y2="18" />
      <line x1="15" y1="6" x2="15" y2="21" />
    </svg>
  )
}

function FoodIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#22c55e' : 'rgba(255,255,255,0.45)'} strokeWidth="2" className="w-[22px] h-[22px]">
      <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
      <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
      <line x1="6" y1="1" x2="6" y2="4" />
      <line x1="10" y1="1" x2="10" y2="4" />
      <line x1="14" y1="1" x2="14" y2="4" />
    </svg>
  )
}

function AlertIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#22c55e' : 'rgba(255,255,255,0.45)'} strokeWidth="2" className="w-[22px] h-[22px]">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  )
}

function AdminIcon({ active }: { active: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke={active ? '#22c55e' : 'rgba(255,255,255,0.45)'} strokeWidth="2" className="w-[22px] h-[22px]">
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 1 0-16 0" />
      <path d="M16 11l2 2 4-4" strokeWidth="2.5" />
    </svg>
  )
}

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: HomeIcon },
  { path: '/dashboard', label: 'Map', icon: MapIcon },
  { path: '/concessions', label: 'Food', icon: FoodIcon },
  { path: '/alerts', label: 'Alerts', icon: AlertIcon },
  { path: '/admin', label: 'Admin', icon: AdminIcon },
] as const

function BottomNav() {
  const { location } = useRouterState()
  const pathname = location.pathname

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 safe-area-inset-bottom"
      style={{
        background: 'rgba(13, 19, 33, 0.96)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <div className="flex items-center justify-around max-w-lg mx-auto px-2" style={{ height: 60 }}>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const isActive = pathname === path
          return (
            <Link
              key={path}
              to={path}
              className="flex flex-col items-center justify-center gap-0.5 relative"
              style={{
                minWidth: 56,
                height: 56,
                color: isActive ? '#22c55e' : 'rgba(255,255,255,0.4)',
                transition: 'color 0.2s',
              }}
            >
              {isActive && (
                <span
                  className="absolute top-0 left-1/2 -translate-x-1/2 rounded-b-full"
                  style={{ width: 32, height: 3, background: '#22c55e', borderRadius: '0 0 4px 4px' }}
                />
              )}
              <span style={{ transform: isActive ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.2s' }}>
                <Icon active={isActive} />
              </span>
              <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {label}
              </span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

function RootLayout() {
  return (
    <StadiumProvider>
      <div style={{ minHeight: '100vh', paddingBottom: 64 }}>
        <Outlet />
      </div>
      <BottomNav />
    </StadiumProvider>
  )
}
