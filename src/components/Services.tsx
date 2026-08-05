import { ArrowRight, Bike, Check, GraduationCap, Route } from 'lucide-react'
import { Link } from '@tanstack/react-router'
import { Reveal } from './Reveal'
import { WhatsAppIcon } from './icons'
import { useServices, useSettings, waHref } from '../lib/hooks'
import { formatIDR } from '../lib/format'
import { FALLBACK_SERVICES } from '../data/services'
import type { ServiceKind, ServiceWithRates } from '../lib/types'

/** Trois silhouettes pour évoquer la variété de la flotte. */
const FLEET_PEEK = [
  '/scooters/honda-scoopy.webp',
  '/scooters/yamaha-nmax.webp',
  '/scooters/honda-crf-150.webp',
]

const ICONS: Record<ServiceKind, typeof Bike> = {
  rental: Bike,
  taxi: Route,
  lesson: GraduationCap,
}

/** Prix « from IDR 75K » — compact, sans décimales. */
function PriceFrom({ service }: { service: ServiceWithRates }) {
  if (service.price_from == null) {
    return <span className="font-display text-2xl font-semibold">On request</span>
  }
  return (
    <span className="flex items-baseline gap-1.5">
      <span className="overline-chip opacity-60">from</span>
      <span className="font-display text-[28px] font-semibold leading-none">
        {Math.round(service.price_from / 1000)}K
      </span>
      <span className="whitespace-nowrap font-mono text-[11px] uppercase tracking-wide opacity-70">
        IDR {service.price_unit}
      </span>
    </span>
  )
}

/** Carte principale : la location, sur fond teal pour dominer la composition. */
function RentalCard({ service }: { service: ServiceWithRates }) {
  const Icon = ICONS[service.kind]
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[28px] bg-teal-deep p-8 text-ivory shadow-lift lg:p-9">
      <div
        aria-hidden="true"
        className="absolute -right-16 -top-20 size-64 rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle at 45% 45%, var(--color-amber) 0%, rgb(245 165 36 / 0.3) 50%, transparent 72%)',
        }}
      />

      <div className="relative flex items-start justify-between gap-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-ivory/12 text-amber">
          <Icon className="size-5" />
        </span>
        {service.featured && (
          <span className="rounded-full bg-amber px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">
            Most booked
          </span>
        )}
      </div>

      <p className="overline-chip relative mt-7 text-amber">{service.overline}</p>
      <h3 className="relative mt-2 font-display text-[34px] font-semibold leading-tight tracking-tight">
        {service.title}
      </h3>
      <p className="relative mt-3 max-w-[42ch] leading-relaxed text-ivory/80">
        {service.description}
      </p>

      <ul className="relative mt-6 space-y-2.5">
        {service.bullets.map((b) => (
          <li key={b} className="flex items-start gap-2.5 text-[15px] text-ivory/85">
            <Check className="mt-0.5 size-4 shrink-0 text-amber" />
            {b}
          </li>
        ))}
      </ul>

      {/* Aperçu de la flotte : occupe l'espace restant plutôt que de le laisser vide */}
      <div className="relative mt-auto flex min-h-0 items-end justify-center gap-1 pt-8">
        {FLEET_PEEK.map((src, i) => (
          <img
            key={src}
            src={src}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="w-1/3 max-w-[150px] object-contain opacity-90 drop-shadow-[0_10px_12px_rgb(0_0_0/0.35)]"
            style={{ transform: `rotate(${(i - 1) * 4}deg)` }}
          />
        ))}
      </div>

      <div className="relative pt-6">
        <div className="ticket-divider opacity-30" aria-hidden="true" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <PriceFrom service={service} />
          <Link
            to="/"
            hash="scooters"
            className="inline-flex items-center gap-2 rounded-full bg-amber px-6 py-3.5 font-semibold text-ink transition-all hover:-translate-y-0.5 hover:shadow-lift"
          >
            {service.cta_label}
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  )
}

/** Taxi et cours : cartes claires, CTA WhatsApp. */
function SecondaryCard({
  service,
  whatsappNumber,
  businessName,
}: {
  service: ServiceWithRates
  whatsappNumber: string
  businessName: string
}) {
  const Icon = ICONS[service.kind]
  const rates = service.service_rates
  const message =
    service.wa_message || `Hello ${businessName}! I'm interested in your ${service.title}.`

  return (
    <article className="group flex h-full flex-col rounded-[28px] border border-ink/5 bg-shell p-7 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift lg:p-8">
      <div className="flex items-start justify-between gap-4">
        <span className="grid size-12 place-items-center rounded-2xl bg-teal-mist text-teal-deep transition-colors duration-300 group-hover:bg-teal-deep group-hover:text-ivory">
          <Icon className="size-5" />
        </span>
      </div>

      <p className="overline-chip mt-7 text-sunset">{service.overline}</p>
      <h3 className="mt-2 font-display text-[28px] font-semibold leading-tight tracking-tight">
        {service.title}
      </h3>
      {service.tagline && (
        <p className="mt-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/60">
          {service.tagline}
        </p>
      )}
      <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{service.description}</p>

      {rates.length > 0 ? (
        <dl className="mt-6 space-y-0">
          {rates.map((rate) => (
            <div
              key={rate.id}
              className="flex items-start justify-between gap-3 border-b border-ink/8 py-2.5 last:border-0"
            >
              <dt className="min-w-0 text-sm leading-snug">
                {rate.label}
                {rate.detail && (
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wide text-ink-soft/55">
                    {rate.detail}
                  </span>
                )}
              </dt>
              <dd className="shrink-0 whitespace-nowrap font-mono text-sm font-medium tabular-nums">
                {formatIDR(rate.price)}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {rates.length > 0 ? (
        <p className="mt-3 font-mono text-[10px] uppercase tracking-wide text-ink-soft/55">
          Other destinations on request
        </p>
      ) : (
        <ul className="mt-6 space-y-2.5">
          {service.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2.5 text-[15px] text-ink-soft">
              <Check className="mt-0.5 size-4 shrink-0 text-teal" />
              {b}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-7">
        <div className="ticket-divider" aria-hidden="true" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <PriceFrom service={service} />
          <a
            href={waHref(whatsappNumber, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-wa px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-wa-deep hover:shadow-card"
          >
            <WhatsAppIcon className="size-4" />
            {service.cta_label}
          </a>
        </div>
      </div>
    </article>
  )
}

export function Services() {
  const { data } = useServices()
  const { settings } = useSettings()

  // Repli si la base est injoignable : la section reste affichée.
  const services = data?.length ? data : FALLBACK_SERVICES

  const rental = services.find((s) => s.kind === 'rental')
  const others = services.filter((s) => s.kind !== 'rental')

  return (
    <section id="services" className="scroll-mt-20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <div>
              <p className="overline-chip text-sunset">What we do</p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
                Three ways to <em className="headline-italic text-teal">get around</em>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-[40ch] text-ink-soft">
              Rent a bike and ride it yourself, hop on the back with a local driver, or learn to
              ride properly before you do. Same team, same phone number.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-12">
          {rental && (
            <Reveal className="lg:col-span-5">
              <RentalCard service={rental} />
            </Reveal>
          )}
          {others.map((service, i) => (
            <Reveal
              key={service.id}
              delay={120 + i * 90}
              className={service.kind === 'taxi' ? 'lg:col-span-4' : 'lg:col-span-3'}
            >
              <SecondaryCard
                service={service}
                whatsappNumber={settings.whatsapp_number}
                businessName={settings.business_name}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
