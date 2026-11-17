import { StrictMode, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'

import { AuthProvider } from './lib/auth'
import { SearchProvider } from './lib/search'

import { Nav } from './components/Nav'
import { Footer } from './components/Footer'
import { WhatsAppFab } from './components/WhatsAppFab'

import { HomePage } from './pages/Home'
import { BookingPage } from './pages/BookingPage'
import { BookingStatusPage } from './pages/BookingStatusPage'

import { AdminLayout } from './admin/AdminLayout'
import { AdminLoginPage } from './admin/LoginPage'
import { ResetPasswordPage } from './admin/ResetPasswordPage'
import { getPasswordRecoveryRequired, subscribePasswordRecovery } from './lib/passwordRecovery'
import { DashboardPage } from './admin/DashboardPage'
import { SchedulePage } from './admin/SchedulePage'
import { BookingsPage } from './admin/BookingsPage'
import { FleetPage } from './admin/FleetPage'
import { ServicesPage } from './admin/ServicesPage'
import { ReviewsPage as AdminReviewsPage } from './admin/ReviewsPage'
import { SettingsPage } from './admin/SettingsPage'

/* ─────────────────────────── Layouts ─────────────────────────── */

function PublicLayout() {
  return (
    <div className="grain min-h-screen">
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
    </div>
  )
}

function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory px-5 text-center">
      <div>
        <p className="overline-chip text-sunset">404</p>
        <h1 className="mt-3 font-display text-5xl font-semibold tracking-tight">
          Wrong turn<span className="text-sunset">.</span>
        </h1>
        <p className="mt-3 text-ink-soft">This page isn't on our map of Lombok.</p>
        <Link
          to="/"
          className="mt-8 inline-block rounded-full bg-ink px-7 py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep"
        >
          Back to the fleet
        </Link>
      </div>
    </div>
  )
}

/* ─────────────────────────── Routes ──────────────────────────── */

function RootLayout() {
  const recovering = useSyncExternalStore(subscribePasswordRecovery, getPasswordRecoveryRequired)
  return recovering ? <ResetPasswordPage /> : <Outlet />
}

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFound })

// Layout public sans segment d'URL : les enfants portent le chemin complet
const publicLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'public',
  component: PublicLayout,
})

const indexRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/',
  component: HomePage,
})

const bookRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/book/$slug',
  component: BookingPage,
  validateSearch: (search: Record<string, unknown>): { start?: string; end?: string } => ({
    start: typeof search.start === 'string' ? search.start : undefined,
    end: typeof search.end === 'string' ? search.end : undefined,
  }),
})

const bookingStatusRoute = createRoute({
  getParentRoute: () => publicLayoutRoute,
  path: '/booking/$reference',
  component: BookingStatusPage,
})

// Back-office
const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/login',
  component: AdminLoginPage,
})

const resetPasswordRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin/reset-password',
  component: ResetPasswordPage,
})

const adminLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'admin',
  component: AdminLayout,
})

const adminIndexRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin',
  component: DashboardPage,
})
const adminScheduleRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/schedule',
  component: SchedulePage,
})
const adminBookingsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/bookings',
  component: BookingsPage,
})
const adminFleetRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/fleet',
  component: FleetPage,
})
const adminServicesRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/services',
  component: ServicesPage,
})

const adminReviewsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/reviews',
  component: AdminReviewsPage,
})

const adminSettingsRoute = createRoute({
  getParentRoute: () => adminLayoutRoute,
  path: '/admin/settings',
  component: SettingsPage,
})

const routeTree = rootRoute.addChildren([
  publicLayoutRoute.addChildren([indexRoute, bookRoute, bookingStatusRoute]),
  adminLoginRoute,
  resetPasswordRoute,
  adminLayoutRoute.addChildren([
    adminIndexRoute,
    adminScheduleRoute,
    adminBookingsRoute,
    adminFleetRoute,
    adminServicesRoute,
    adminReviewsRoute,
    adminSettingsRoute,
  ]),
])

const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SearchProvider>
          <RouterProvider router={router} />
        </SearchProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
)
