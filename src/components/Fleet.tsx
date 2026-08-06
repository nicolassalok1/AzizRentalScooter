import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { CalendarCheck, Disc3, Gauge, KeyRound, Lock, Package } from 'lucide-react'
import { SCOOTERS } from '../data/scooters'
import { formatIDRShort } from '../lib/format'
import { useAvailability, useModels, useSettings, waHref } from '../lib/hooks'
import { useSearch } from '../lib/search'
import type { AvailabilityRow, Model, ScooterCategory } from '../lib/types'
import { StarIcon, WhatsAppIcon } from './icons'
import { Reveal } from './Reveal'
import { DateRangeBar } from './DateRangeBar'

const CATEGORIES: { id: ScooterCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All bikes' },
  { id: 'economy', label: 'Economy' },
  { id: 'comfort', label: 'Comfort' },
  { id: 'maxi', label: 'Maxi & Premium' },
  { id: 'trail', label: 'Trail & Manual' },
]

/** Repli hors-ligne : si la base est injoignable, le catalogue reste affiché. */
const FALLBACK_MODELS: Model[] = SCOOTERS.map((s, i) => ({
  id: s.slug,
  slug: s.slug,
  name: s.name,
  brand: s.brand,
  category: s.category,
  price_per_day: s.pricePerDay,
  engine_cc: s.engineCc,
  keyless: s.keyless,
  luggage_liters: s.luggageLiters,
  double_lock: s.doubleLock,
  front_rear_disc: s.frontRearDisc,
  image_url: s.image,
  popular: s.popular ?? false,
  sort_order: i,
  active: true,
}))

function AvailabilityBadge({ row }: { row: AvailabilityRow | undefined }) {
  if (!row) return null
  if (row.available_units === 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-ink/8 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-soft">
        Fully booked
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-wa/15 px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-wa-deep">
      <CalendarCheck className="size-3" />
      {row.available_units} available
    </span>
  )
}

function ScooterCard({
  model,
  index,
  availability,
}: {
  model: Model
  index: number
  availability: AvailabilityRow | undefined
}) {
  const { settings } = useSettings()
  const { startDate, endDate, isActive } = useSearch()

  const soldOut = isActive && availability?.available_units === 0

  const specs = [
    { icon: Gauge, label: `${model.engine_cc} cc engine` },
    { icon: KeyRound, label: model.keyless ? 'Keyless start' : 'Normal key' },
    { icon: Package, label: `${model.luggage_liters} L luggage box` },
    { icon: Lock, label: 'Extra double lock' },
    {
      icon: Disc3,
      label: model.front_rear_disc ? 'Front & rear disc brake' : 'Front disc brake',
    },
  ]

  return (
    <Reveal delay={(index % 4) * 70} className="h-full">
      <article
        className={`group flex h-full flex-col overflow-hidden rounded-[20px] border border-ink/5 bg-shell shadow-card transition-all duration-300 ${
          soldOut ? 'opacity-60' : 'hover:-translate-y-1.5 hover:shadow-lift'
        }`}
      >
        <div className="relative bg-white">
          <div className="absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
            {model.popular && !isActive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
                <StarIcon className="size-3" />
                Popular
              </span>
            )}
            {isActive && <AvailabilityBadge row={availability} />}
          </div>
          <div className="grid aspect-[4/3] place-items-center p-7">
            <img
              src={model.image_url}
              alt={model.name}
              loading="lazy"
              className="size-full object-contain drop-shadow-[0_18px_14px_rgb(20_35_29/0.14)] transition-transform duration-500 group-hover:scale-[1.05] group-hover:-rotate-1"
            />
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="overline-chip text-ink-soft/70">{model.brand}</p>
          <h3 className="mt-1 font-display text-[22px] font-semibold tracking-tight">
            {model.name}
          </h3>

          <ul className="mt-4 space-y-2">
            {specs.map((spec) => (
              <li
                key={spec.label}
                className="flex items-center gap-2.5 font-mono text-xs text-ink-soft"
              >
                <spec.icon className="size-3.5 shrink-0 text-teal" />
                {spec.label}
              </li>
            ))}
          </ul>

          {/* mt-auto : le bloc prix + bouton reste collé au bas de la carte,
              sinon il flotte à des hauteurs différentes selon la longueur du
              nom du modèle et les cartes d'une même ligne se désalignent. */}
          <div className="mt-auto pt-5">
            <div className="ticket-divider" aria-hidden="true" />

            {/* flex-wrap : en grille 4 colonnes le prix et le bouton ne tiennent
                plus sur une ligne et débordaient du padding de la carte. */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-3">
              <p className="shrink-0">
                <span className="font-display text-[26px] font-semibold leading-none">
                  {formatIDRShort(model.price_per_day)}
                </span>
                <span className="ml-1.5 font-mono text-[11px] uppercase tracking-wide text-ink-soft">
                  IDR/day
                </span>
              </p>

              <div className="ml-auto flex shrink-0 items-center gap-2">
                {/* En mode cash only le CTA principal est déjà WhatsApp :
                  un second bouton vert ferait doublon. */}
                {settings.online_booking_enabled && (
                  <a
                    href={waHref(
                      settings.whatsapp_number,
                      `Hello ${settings.business_name}! I have a question about the ${model.name}.`,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Ask about the ${model.name} on WhatsApp`}
                    className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 text-wa-deep transition-colors hover:border-wa hover:bg-wa hover:text-white"
                  >
                    <WhatsAppIcon className="size-4" />
                  </a>
                )}

                {soldOut ? (
                  <span className="rounded-full bg-ink/10 px-4 py-2.5 text-sm font-semibold text-ink-soft">
                    Booked
                  </span>
                ) : settings.online_booking_enabled ? (
                  <Link
                    to="/book/$slug"
                    params={{ slug: model.slug }}
                    search={
                      isActive
                        ? {
                            start: startDate ?? undefined,
                            end: endDate ?? undefined,
                          }
                        : {}
                    }
                    className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ivory transition-all hover:bg-teal-deep hover:shadow-card"
                  >
                    Book
                  </Link>
                ) : (
                  <a
                    href={waHref(
                      settings.whatsapp_number,
                      `Hello ${settings.business_name}! I'd like to book the ${model.name}` +
                        (isActive ? ` from ${startDate} to ${endDate}` : '') +
                        `.\n\nWhere I'm staying in Kuta: `,
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-wa px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-wa-deep hover:shadow-card"
                  >
                    <WhatsAppIcon className="size-4" />
                    Reserve
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  )
}

export function Fleet() {
  const [filter, setFilter] = useState<ScooterCategory | 'all'>('all')
  const { startDate, endDate, isActive } = useSearch()
  const { data: models, isLoading, isError } = useModels()
  const { data: availability, isFetching: availabilityLoading } = useAvailability(
    isActive ? startDate : null,
    isActive ? endDate : null,
  )
  const { settings } = useSettings()

  // Mémoïsé : sans ça `list` est une nouvelle référence à chaque rendu et
  // les useMemo en aval ne mémoïsent plus rien (14 cartes re-triées pour rien).
  const list = useMemo(() => models ?? (isError ? FALLBACK_MODELS : []), [models, isError])

  const visible = useMemo(() => {
    const byCategory = filter === 'all' ? list : list.filter((m) => m.category === filter)
    if (!isActive || !availability) return byCategory
    // Les modèles disponibles remontent en tête
    return [...byCategory].sort((a, b) => {
      const av = (availability[a.slug]?.available_units ?? 0) > 0 ? 0 : 1
      const bv = (availability[b.slug]?.available_units ?? 0) > 0 ? 0 : 1
      return av - bv || a.sort_order - b.sort_order
    })
  }, [list, filter, isActive, availability])

  const availableCount = useMemo(() => {
    if (!isActive || !availability) return null
    return visible.filter((m) => (availability[m.slug]?.available_units ?? 0) > 0).length
  }, [visible, availability, isActive])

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
              {isActive && availableCount !== null ? (
                <>
                  <strong className="font-semibold text-ink">
                    {availableCount} model{availableCount > 1 ? 's' : ''} available
                  </strong>{' '}
                  for your dates. Message us to reserve — payment is cash when we hand over the
                  bike.
                </>
              ) : (
                <>
                  Choose your dates to see exactly what's free, then reserve on WhatsApp. Payment is
                  cash on delivery.
                </>
              )}
            </p>
          </Reveal>
        </div>

        <Reveal delay={140}>
          <div className="mt-10">
            <DateRangeBar variant="panel" />
          </div>
        </Reveal>

        <Reveal delay={180}>
          <div
            className="mt-6 flex flex-wrap gap-2.5"
            role="group"
            aria-label="Filter fleet by category"
          >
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

        {isLoading ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-[430px] animate-pulse rounded-[20px] border border-ink/5 bg-shell/60"
              />
            ))}
          </div>
        ) : (
          <div
            className={`mt-10 grid gap-5 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
              availabilityLoading ? 'opacity-60' : ''
            }`}
          >
            {visible.map((m, i) => (
              <ScooterCard key={m.slug} model={m} index={i} availability={availability?.[m.slug]} />
            ))}
          </div>
        )}

        <Reveal>
          <p className="mt-10 text-center font-mono text-xs uppercase tracking-[0.16em] text-ink-soft">
            Long trip? Different bike in mind?{' '}
            <a
              href={waHref(
                settings.whatsapp_number,
                `Hello ${settings.business_name}! I'm looking for a bike for a longer trip — can you help?`,
              )}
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
