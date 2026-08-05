import { ArrowUp } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { FacebookIcon, InstagramIcon } from './icons'
import { Logo } from './Logo'
import { Reveal } from './Reveal'
import { useSettings } from '../lib/hooks'

const NAV = [
  { href: '/#services', label: 'Services' },
  { href: '/#scooters', label: 'Scooters' },
  { href: '/#advantages', label: 'Advantages' },
  { href: '/#reviews', label: 'Reviews' },
  { href: '/#about', label: 'About us' },
  { href: '/#location', label: 'Our location' },
]

export function Footer() {
  const { settings } = useSettings()

  return (
    <footer className="bg-teal-deep text-ivory">
      <Reveal>
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <Logo onDark />
            <p className="mt-5 max-w-[36ch] leading-relaxed text-ivory/70">
              We don't just rent scooters — we're your gateway to the beauty of South Lombok.
            </p>
            {(settings.instagram || settings.facebook) && (
              <div className="mt-6 flex gap-3">
                {settings.instagram && (
                  <a
                    href={settings.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="grid size-11 place-items-center rounded-full border border-ivory/20 transition-colors hover:border-amber hover:text-amber"
                  >
                    <InstagramIcon className="size-5" />
                  </a>
                )}
                {settings.facebook && (
                  <a
                    href={settings.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="grid size-11 place-items-center rounded-full border border-ivory/20 transition-colors hover:border-amber hover:text-amber"
                  >
                    <FacebookIcon className="size-5" />
                  </a>
                )}
              </div>
            )}
          </div>

          <nav aria-label="Footer">
            <p className="overline-chip text-amber">Explore</p>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-ivory/80 transition-colors hover:text-amber">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="overline-chip text-amber">Contact</p>
            <address className="mt-4 space-y-2.5 not-italic text-ivory/80">
              <p>{settings.address_line1}</p>
              <p>{settings.address_line2}</p>
              <p className="pt-2 font-semibold text-ivory">{settings.phone_display}</p>
              {settings.email && <p>{settings.email}</p>}
            </address>
          </div>
        </div>
      </Reveal>

      <div className="border-t border-ivory/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 lg:px-8">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/50">
            © {new Date().getFullYear()} {settings.business_name} · Kuta Lombok, Indonesia
          </p>
          <div className="flex items-center gap-5">
            <Link
              to="/admin"
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/40 transition-colors hover:text-amber"
            >
              Staff
            </Link>
            <a
              href="#top"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ivory/60 transition-colors hover:text-amber"
            >
              Back to top
              <ArrowUp className="size-3.5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
