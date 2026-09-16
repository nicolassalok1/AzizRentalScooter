import type { CSSProperties } from 'react'
import { ArrowDown } from 'lucide-react'
import { StarIcon } from './icons'
import { Reveal } from './Reveal'
import { DateRangeBar } from './DateRangeBar'
import { useSettings } from '../lib/hooks'

const COLLAGE = [
  {
    image: '/scooters/yamaha-nmax.webp',
    caption: 'Yamaha N-Max',
    price: '200K/day',
    className: 'left-0 top-10 z-10 w-[54%] -rotate-[7deg]',
    floatRot: '-7deg',
    delay: '0s',
  },
  {
    image: '/scooters/honda-scoopy.webp',
    caption: 'Honda Scoopy',
    price: '85K/day',
    className: 'right-0 top-0 z-20 w-[52%] rotate-[4deg]',
    floatRot: '4deg',
    delay: '-2.6s',
  },
  {
    image: '/scooters/honda-crf-150.webp',
    caption: 'Honda CRF 150',
    price: '250K/day',
    className: 'bottom-0 left-[22%] z-30 w-[56%] -rotate-[2deg]',
    floatRot: '-2deg',
    delay: '-4.8s',
  },
]

export function Hero() {
  const { settings } = useSettings()

  return (
    <section id="top" className="relative overflow-hidden pt-[72px]">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-16 size-[260px] rounded-full opacity-90 blur-2xl sm:-right-24 sm:-top-24 sm:size-[420px]"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, var(--color-amber) 0%, rgb(245 165 36 / 0.45) 45%, transparent 70%)',
        }}
      />
      <svg
        aria-hidden="true"
        className="absolute -left-10 bottom-6 w-[520px] max-w-[80vw] opacity-[0.1]"
        viewBox="0 0 520 120"
        fill="none"
      >
        <path
          d="M0 30c40-26 80-26 120 0s80 26 120 0 80-26 120 0 80 26 120 0 40-26 40-26"
          stroke="var(--color-teal-deep)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <path
          d="M0 80c40-26 80-26 120 0s80 26 120 0 80-26 120 0 80 26 120 0 40-26 40-26"
          stroke="var(--color-sunset)"
          strokeWidth="10"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-16 pt-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-8 lg:pb-24 lg:pt-16">
        <div>
          <Reveal>
            <p className="overline-chip inline-flex items-center gap-2 rounded-full border border-sunset/30 bg-sunset/10 px-4 py-2 text-sunset">
              <span className="inline-block size-1.5 rounded-full bg-sunset" />
              Kuta Lombok · Free delivery
            </p>
          </Reveal>

          <Reveal delay={90}>
            <h1 className="mt-6 font-display text-[clamp(2.9rem,7.5vw,5.2rem)] font-semibold leading-[0.98] tracking-[-0.02em]">
              Ride Lombok
              <br />
              <em className="font-medium italic text-sunset">your way.</em>
            </h1>
          </Reveal>

          <Reveal delay={180}>
            <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-soft">
              Clean, well-maintained scooters delivered{' '}
              <strong className="font-semibold text-ink">free anywhere in Kuta</strong> — two
              SNI-certified helmets included with every ride.
            </p>
          </Reveal>

          <Reveal delay={250}>
            <div className="mt-8">
              <DateRangeBar
                onSearch={() =>
                  document.getElementById('scooters')?.scrollIntoView({ behavior: 'smooth' })
                }
              />
            </div>
          </Reveal>

          <Reveal delay={320}>
            <a
              href="#scooters"
              className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-sunset"
            >
              Or browse the whole fleet
              <ArrowDown className="size-3.5" />
            </a>
          </Reveal>

          <Reveal delay={380}>
            <dl className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div>
                <dt className="sr-only">Rating</dt>
                <dd className="flex items-center gap-1.5">
                  <span className="flex text-amber" aria-hidden="true">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <StarIcon key={i} className="size-4" />
                    ))}
                  </span>
                  <span className="font-display text-lg font-semibold">
                    {settings.google_rating}
                  </span>
                </dd>
                <dd className="overline-chip mt-1 text-ink-soft/80">Google reviews</dd>
              </div>
              <div className="h-9 w-px bg-ink/10" aria-hidden="true" />
              <div>
                <dd className="font-display text-lg font-semibold">
                  {settings.online_booking_enabled
                    ? `${settings.deposit_percent}% deposit`
                    : 'Cash only'}
                </dd>
                <dd className="overline-chip mt-1 text-ink-soft/80">
                  {settings.online_booking_enabled ? 'Rest on delivery' : 'Pay on delivery'}
                </dd>
              </div>
              <div className="h-9 w-px bg-ink/10" aria-hidden="true" />
              <div>
                <dd className="font-display text-lg font-semibold">~30 min</dd>
                <dd className="overline-chip mt-1 text-ink-soft/80">Free Kuta delivery</dd>
              </div>
            </dl>
          </Reveal>
        </div>

        <Reveal delay={200} className="relative mx-auto w-full max-w-[480px]">
          <div className="relative aspect-[10/9]">
            {COLLAGE.map((c) => (
              <figure
                key={c.caption}
                className={`animate-float absolute rounded-2xl border border-ink/5 bg-shell p-4 shadow-card ${c.className}`}
                style={{ '--float-rot': c.floatRot, animationDelay: c.delay } as CSSProperties}
              >
                <div className="grid aspect-[4/3] place-items-center rounded-lg bg-white p-2">
                  <img
                    src={c.image}
                    alt={c.caption}
                    className="size-full object-contain drop-shadow-[0_14px_10px_rgb(20_35_29/0.12)]"
                    loading="eager"
                  />
                </div>
                <figcaption className="mt-3 flex items-center justify-between gap-2">
                  <span className="overline-chip text-ink-soft">{c.caption}</span>
                  <span className="rounded-full bg-amber/20 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink">
                    {c.price}
                  </span>
                </figcaption>
              </figure>
            ))}

            <span className="absolute -left-3 top-0 z-40 rotate-[-8deg] rounded-lg bg-teal-deep px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-ivory shadow-card">
              from 75K/day
            </span>
          </div>
          <p className="overline-chip mt-6 text-center text-ink-soft/70">
            {settings.free_delivery_areas.join(' · ')}
          </p>
        </Reveal>
      </div>
    </section>
  )
}
