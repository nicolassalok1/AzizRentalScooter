import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { WhatsAppIcon } from './icons'
import { useSettings, waHref } from '../lib/hooks'

const LINKS = [
  { href: '/#services', label: 'Services' },
  { href: '/#scooters', label: 'Scooters' },
  { href: '/#advantages', label: 'Advantages' },
  { href: '/#reviews', label: 'Reviews' },
  { href: '/#about', label: 'About' },
  { href: '/#location', label: 'Location' },
]

export function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const { settings } = useSettings()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const bookHref = waHref(
    settings.whatsapp_number,
    `Hello ${settings.business_name}! I'd like to rent a scooter.`,
  )

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? 'border-ink/10 bg-ivory/85 shadow-[0_8px_30px_-18px_rgb(20_35_29/0.35)] backdrop-blur-md'
            : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 lg:px-8">
          <Logo />

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
            {LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="overline-chip text-ink-soft transition-colors hover:text-sunset"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {settings.online_booking_enabled ? (
              <Link
                to="/"
                hash="scooters"
                className="hidden rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ivory shadow-card transition-all hover:bg-teal-deep hover:shadow-lift sm:inline-flex"
              >
                Book online
              </Link>
            ) : (
              <a
                href={bookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-2 rounded-full bg-wa px-5 py-2.5 text-sm font-semibold text-white shadow-card transition-all hover:bg-wa-deep hover:shadow-lift sm:inline-flex"
              >
                <WhatsAppIcon className="size-4" />
                Reserve
              </a>
            )}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="grid size-11 place-items-center rounded-full border border-ink/15 text-ink lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Menu plein écran (mobile) */}
      <div
        className={`fixed inset-0 z-[70] bg-teal-deep text-ivory transition-all duration-400 lg:hidden ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <Logo onDark />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="grid size-11 place-items-center rounded-full border border-ivory/25"
            aria-label="Close menu"
          >
            <X className="size-5" />
          </button>
        </div>
        <nav className="mt-6 flex flex-col gap-1 px-7" aria-label="Mobile">
          {LINKS.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`border-b border-ivory/10 py-4 font-display text-3xl font-medium transition-all hover:pl-2 hover:italic hover:text-amber ${
                open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
              }`}
              style={{ transitionDelay: `${80 + i * 50}ms` }}
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-7">
          <a
            href="/#scooters"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center rounded-full bg-amber py-4 font-semibold text-ink"
          >
            {settings.online_booking_enabled ? 'Book online' : 'See the fleet'}
          </a>
          <a
            href={bookHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2.5 rounded-full bg-wa py-4 font-semibold text-white"
          >
            <WhatsAppIcon className="size-5" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </>
  )
}
