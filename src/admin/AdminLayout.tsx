import { Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import {
  Bike,
  CalendarRange,
  ClipboardList,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquareQuote,
  Settings as SettingsIcon,
  Sparkles,
  ShieldAlert,
  Lock,
  X,
} from 'lucide-react'
import { useAuth } from '../lib/auth'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/admin/schedule', label: 'Schedule', icon: CalendarRange, exact: false },
  { to: '/admin/bookings', label: 'Bookings', icon: ClipboardList, exact: false },
  { to: '/admin/fleet', label: 'Fleet', icon: Bike, exact: false },
  { to: '/admin/services', label: 'Services', icon: Sparkles, exact: false },
  { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareQuote, exact: false },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon, exact: false },
  { to: '/admin/reset-password', label: 'Change password', icon: Lock, exact: false },
] as const

export function AdminLayout() {
  const { session, loading, isStaff, signOut } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!loading && !session) void navigate({ to: '/admin/login' })
  }, [loading, session, navigate])

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory">
        <Loader2 className="size-8 animate-spin text-teal" />
      </div>
    )
  }

  if (!session) return null

  // Compte authentifié mais rôle encore « pending » : aucun accès aux données
  if (!isStaff) {
    return (
      <div className="grid min-h-screen place-items-center bg-ivory px-5">
        <div className="max-w-md rounded-3xl border border-ink/5 bg-shell p-8 text-center shadow-card">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-amber/20 text-amber">
            <ShieldAlert className="size-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-semibold">Access pending</h1>
          <p className="mt-3 text-ink-soft">
            Your account <strong className="text-ink">{session.user.email}</strong> exists but hasn't
            been granted back-office access yet. Ask the owner to activate it.
          </p>
          <button
            onClick={() => void signOut()}
            className="mt-7 w-full rounded-full border border-ink/15 py-3 font-semibold transition-colors hover:bg-ink hover:text-ivory"
          >
            Sign out
          </button>
        </div>
      </div>
    )
  }

  const navLinks = (
    <nav className="flex flex-col gap-1">
      {NAV.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          activeOptions={{ exact: item.exact }}
          onClick={() => setMenuOpen(false)}
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ivory/70 transition-colors hover:bg-ivory/10 hover:text-ivory"
          activeProps={{ className: 'bg-ivory/15 !text-ivory' }}
        >
          <item.icon className="size-4.5" />
          {item.label}
        </Link>
      ))}
    </nav>
  )

  return (
    <div className="min-h-screen bg-ivory lg:flex">
      {/* ── Barre latérale (desktop) ─────────────────────────── */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-teal-deep p-5 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div>
          <Link to="/" className="flex items-center gap-2.5 px-2">
            <span className="font-display text-xl font-semibold text-ivory">
              AZIZ<span className="text-sunset">.</span>
            </span>
            <span className="overline-chip text-ivory/50">admin</span>
          </Link>
          <div className="mt-8">{navLinks}</div>
        </div>

        <div className="border-t border-ivory/10 pt-4">
          <p className="truncate px-4 font-mono text-[11px] text-ivory/50">{session.user.email}</p>
          <button
            onClick={() => void signOut()}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ivory/70 transition-colors hover:bg-ivory/10 hover:text-ivory"
          >
            <LogOut className="size-4.5" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ── En-tête (mobile) ─────────────────────────────────── */}
      <header className="sticky top-0 z-40 flex items-center justify-between bg-teal-deep px-5 py-4 lg:hidden">
        <Link to="/" className="font-display text-lg font-semibold text-ivory">
          AZIZ<span className="text-sunset">.</span>
        </Link>
        <button
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          className="grid size-10 place-items-center rounded-full border border-ivory/25 text-ivory"
        >
          {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </header>

      {menuOpen && (
        <div className="sticky top-[68px] z-30 bg-teal-deep px-5 pb-5 lg:hidden">
          {navLinks}
          <button
            onClick={() => void signOut()}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ivory/70"
          >
            <LogOut className="size-4.5" />
            Sign out
          </button>
        </div>
      )}

      <main className="min-w-0 flex-1 p-5 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}
