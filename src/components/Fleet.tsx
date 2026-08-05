import { useState } from 'react'
import { Disc3, Gauge, KeyRound, Lock, Package } from 'lucide-react'
import { CATEGORIES, SCOOTERS, formatIDRShort, type Scooter, type ScooterCategory } from '../data/scooters'
import { StarIcon, WhatsAppIcon } from './icons'
import { Reveal } from './Reveal'
import { SITE, waLink } from '../site.config'

function bookingMessage(s: Scooter): string {
  return `Hello ${SITE.name}! I'd like to book the ${s.name} (IDR ${s.pricePerDay.toLocaleString('en-US')}/day).\n\nDates: \nDelivery address in Kuta: `
}

function ScooterCard({ scooter, index }: { scooter: Scooter; index: number }) {
  const specs = [
    { icon: Gauge, label: `${scooter.engineCc} cc engine` },
    { icon: KeyRound, label: scooter.keyless ? 'Keyless start' : 'Normal key' },
    { icon: Package, label: `${scooter.luggageLiters} L luggage box` },
    { icon: Lock, label: 'Extra double lock' },
    { icon: Disc3, label: scooter.frontRearDisc ? 'Front & rear disc brake' : 'Front disc brake' },
  ]

  return (
    <Reveal delay={(index % 4) * 70} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-ink/5 bg-shell shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
        {/* Photo */}
        <div className="relative bg-white">
          {scooter.popular && (
            <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-amber px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
              <StarIcon className="size-3" />
              Popular
            </span>
          )}
          <div className="grid aspect-[4/3] place-items-center p-7">
            <img
              src={scooter.image}
              alt={scooter.name}
              loading="lazy"
              className="size-full object-contain drop-shadow-[0_18px_14px_rgb(20_35_29/0.14)] transition-transform duration-500 group-hover:scale-[1.05] group-hover:-rotate-1"
            />
          </div>
        </div>

        {/* Infos */}
        <div className="flex flex-1 flex-col p-5">
          <p className="overline-chip text-ink-soft/70">{scooter.brand}</p>
          <h3 className="mt-1 font-display text-[22px] font-semibold tracking-tight">{scooter.name}</h3>

          <ul className="mt-4 space-y-2">
            {specs.map((spec) => (
              <li key={spec.label} className="flex items-center gap-2.5 font-mono text-xs text-ink-soft">
                <spec.icon className="size-3.5 shrink-0 text-teal" />
                {spec.label}
              </li>
            ))}
          </ul>

          <div className="ticket-divider mt-5" aria-hidden="true" />

          <div className="mt-4 flex items-center justify-between gap-3">
            <p>
              <span className="font-display text-[26px] font-semibold leading-none">
                {formatIDRShort(scooter.pricePerDay)}
              </span>
              <span className="ml-1.5 font-mono text-[11px] uppercase tracking-wide text-ink-soft">
                IDR/day
              </span>
            </p>
            <a
              href={waLink(bookingMessage(scooter))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-wa px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-wa-deep hover:shadow-card"
            >
              <WhatsAppIcon className="size-4" />
              Book
            </a>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

export function Fleet() {
  const [filter, setFilter] = useState<ScooterCategory | 'all'>('all')
  const visible = filter === 'all' ? SCOOTERS : SCOOTERS.filter((s) => s.category === filter)

  return (
    <section id="scooters" className="scroll-mt-20 bg-sand py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <div>
              <p className="overline-chip text-sunset">The fleet</p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
                Pick your <em className="headline-italic text-teal">ride</em>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-[40ch] text-ink-soft">
              14 bikes, all serviced between rentals. Prices per day — ask on WhatsApp for weekly
              and monthly discounts.
            </p>
          </Reveal>
        </div>

        {/* Filtres */}
        <Reveal delay={160}>
          <div className="mt-10 flex flex-wrap gap-2.5" role="group" aria-label="Filter fleet by category">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter(c.id)}
                aria-pressed={filter === c.id}
                className={`rounded-full px-4.5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.12em] transition-all ${
                  filter === c.id
                    ? 'bg-ink text-ivory shadow-card'
                    : 'border border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Grille */}
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((s, i) => (
            <ScooterCard key={s.slug} scooter={s} index={i} />
          ))}
        </div>

        <Reveal>
          <p className="mt-10 text-center font-mono text-xs uppercase tracking-[0.16em] text-ink-soft">
            Long trip? Different bike in mind?{' '}
            <a
              href={waLink(`Hello ${SITE.name}! I'm looking for a bike for a longer trip — can you help?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sunset underline-offset-4 hover:underline"
            >
              Ask us on WhatsApp
            </a>
          </p>
        </Reveal>
      </div>
    </section>
  )
}
