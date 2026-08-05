import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearch } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Disc3,
  Gauge,
  KeyRound,
  Loader2,
  Lock,
  Package,
  ShieldCheck,
  Waves,
} from 'lucide-react'
import { createBooking } from '../lib/api'
import { addDaysISO, daysBetween, formatIDR, todayISO } from '../lib/format'
import { useAvailability, useModels, useSettings, waHref } from '../lib/hooks'
import { WhatsAppIcon } from '../components/icons'

export function BookingPage() {
  // strict:false → on lit les params sans dépendre de l'identifiant interne
  // de la route (le layout public est « pathless », son id préfixe les IDs).
  const { slug } = useParams({ strict: false }) as { slug: string }
  const search = useSearch({ strict: false }) as { start?: string; end?: string }
  const navigate = useNavigate()
  const { settings } = useSettings()
  const { data: models, isLoading: modelsLoading } = useModels()

  const model = models?.find((m) => m.slug === slug)
  const today = todayISO()

  // Mode cash only : le tunnel de vente est fermé, on renvoie vers la flotte.
  // (Le lien peut encore traîner dans un signet ou un message.)
  useEffect(() => {
    if (!settings.online_booking_enabled) {
      void navigate({ to: '/', hash: 'scooters', replace: true })
    }
  }, [settings.online_booking_enabled, navigate])

  const [startDate, setStartDate] = useState(search.start ?? '')
  const [endDate, setEndDate] = useState(search.end ?? '')
  const [surfRack, setSurfRack] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [note, setNote] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const datesValid = Boolean(startDate && endDate && endDate >= startDate)
  const days = datesValid ? daysBetween(startDate, endDate) : 0

  const { data: availability, isFetching: checkingAvailability } = useAvailability(
    datesValid ? startDate : null,
    datesValid ? endDate : null,
  )
  const availableUnits = availability?.[slug]?.available_units
  const soldOut = datesValid && availability !== undefined && availableUnits === 0

  // La date de retour suit la date de départ si elle devient incohérente
  useEffect(() => {
    if (startDate && endDate && endDate < startDate) setEndDate(startDate)
  }, [startDate, endDate])

  const quote = useMemo(() => {
    if (!model || days === 0) return null
    const rackPerDay = surfRack ? settings.surf_rack_per_day : 0
    const rentalTotal = days * model.price_per_day
    const rackTotal = days * rackPerDay
    const total = rentalTotal + rackTotal
    const deposit = Math.min(
      total,
      Math.ceil((total * settings.deposit_percent) / 100 / 1000) * 1000,
    )
    return { rentalTotal, rackTotal, total, deposit, balance: total - deposit }
  }, [model, days, surfRack, settings])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!model || !quote || submitting) return
    setError(null)
    setSubmitting(true)
    try {
      const res = await createBooking({
        model_slug: model.slug,
        start_date: startDate,
        end_date: endDate,
        surf_rack: surfRack,
        customer_name: name,
        customer_email: email,
        customer_phone: phone,
        delivery_address: address,
        customer_note: note || undefined,
      })

      // Mémorise l'email localement : la page de suivi peut alors s'ouvrir
      // sans redemander l'identité au retour du paiement (les détails
      // personnels ne sont jamais accessibles avec la seule référence).
      try {
        localStorage.setItem(`aziz:booking:${res.reference}`, email)
      } catch {
        /* navigation privée : on redemandera l'email */
      }

      // Paiement disponible → page sécurisée Midtrans, qui nous renvoie
      // ensuite sur /booking/{reference}
      if (res.payment_available && res.redirect_url) {
        window.location.href = res.redirect_url
        return
      }
      await navigate({ to: '/booking/$reference', params: { reference: res.reference } })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
      setSubmitting(false)
    }
  }

  if (modelsLoading) {
    return (
      <div className="grid min-h-[70vh] place-items-center pt-[72px]">
        <Loader2 className="size-8 animate-spin text-teal" />
      </div>
    )
  }

  if (!model) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-32 pt-[140px] text-center">
        <h1 className="font-display text-4xl font-semibold">Scooter not found</h1>
        <p className="mt-3 text-ink-soft">This model is no longer part of our fleet.</p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 font-semibold text-ivory"
        >
          <ArrowLeft className="size-4" />
          Back to the fleet
        </Link>
      </div>
    )
  }

  const specs = [
    { icon: Gauge, label: `${model.engine_cc} cc engine` },
    { icon: KeyRound, label: model.keyless ? 'Keyless start' : 'Normal key' },
    { icon: Package, label: `${model.luggage_liters} L luggage box` },
    { icon: Lock, label: 'Extra double lock' },
    { icon: Disc3, label: model.front_rear_disc ? 'Front & rear disc brake' : 'Front disc brake' },
  ]

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-[15px] outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20'

  return (
    <div className="pt-[72px]">
      <div className="mx-auto max-w-6xl px-5 py-12 lg:px-8 lg:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-sunset"
        >
          <ArrowLeft className="size-3.5" />
          Back to the fleet
        </Link>

        <h1 className="mt-6 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
          Book the <em className="headline-italic text-teal">{model.name}</em>
        </h1>
        <p className="mt-3 max-w-[52ch] text-ink-soft">
          Pay a {settings.deposit_percent}% deposit to lock your scooter — the balance is settled in
          cash when we deliver it to you in Kuta.
        </p>

        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_400px]">
          {/* ── Formulaire ─────────────────────────────────────── */}
          <form
            onSubmit={handleSubmit}
            className="order-2 rounded-3xl border border-ink/5 bg-shell p-6 shadow-card lg:order-1 lg:p-8"
          >
            <h2 className="font-display text-2xl font-semibold tracking-tight">Your rental</h2>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="overline-chip text-ink-soft">Pick-up date</span>
                <input
                  type="date"
                  required
                  value={startDate}
                  min={today}
                  max={addDaysISO(today, settings.max_advance_days)}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="overline-chip text-ink-soft">Return date</span>
                <input
                  type="date"
                  required
                  value={endDate}
                  min={startDate || today}
                  max={addDaysISO(today, settings.max_advance_days)}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={inputClass}
                />
              </label>
            </div>

            {datesValid && (
              <div
                className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm ${
                  checkingAvailability
                    ? 'border-ink/10 bg-ink/[0.03] text-ink-soft'
                    : soldOut
                      ? 'border-sunset/30 bg-sunset/10 text-sunset'
                      : 'border-wa/30 bg-wa/10 text-wa-deep'
                }`}
              >
                {checkingAvailability ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Checking availability…
                  </>
                ) : soldOut ? (
                  <>
                    <AlertCircle className="size-4 shrink-0" />
                    <span>
                      No {model.name} available on these dates. Try other dates or another model.
                    </span>
                  </>
                ) : (
                  <>
                    <Check className="size-4 shrink-0" />
                    <span>
                      Available — {availableUnits} unit{(availableUnits ?? 0) > 1 ? 's' : ''} free
                      for your {days} day{days > 1 ? 's' : ''}.
                    </span>
                  </>
                )}
              </div>
            )}

            <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-ink/10 bg-white p-4 transition-colors hover:border-teal/40">
              <input
                type="checkbox"
                checked={surfRack}
                onChange={(e) => setSurfRack(e.target.checked)}
                className="mt-0.5 size-4 accent-[#12655a]"
              />
              <span className="flex-1">
                <span className="flex items-center gap-2 font-semibold">
                  <Waves className="size-4 text-teal" />
                  Add a surf rack
                </span>
                <span className="mt-0.5 block text-sm text-ink-soft">
                  {formatIDR(settings.surf_rack_per_day)} per day — ride straight to the lineup.
                </span>
              </span>
            </label>

            <h2 className="mt-9 font-display text-2xl font-semibold tracking-tight">Your details</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="overline-chip text-ink-soft">Full name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className={inputClass}
                />
              </label>
              <label className="block">
                <span className="overline-chip text-ink-soft">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className={inputClass}
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="overline-chip text-ink-soft">WhatsApp number</span>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+61 400 000 000"
                className={inputClass}
              />
            </label>

            <label className="mt-4 block">
              <span className="overline-chip text-ink-soft">Delivery address in Kuta</span>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Villa name, hotel or homestay"
                className={inputClass}
              />
            </label>

            <label className="mt-4 block">
              <span className="overline-chip text-ink-soft">Anything else? (optional)</span>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Arrival time, extra helmet size, pick-up preference…"
                className={`${inputClass} resize-none`}
              />
            </label>

            {error && (
              <p className="mt-5 flex items-start gap-2 rounded-xl border border-sunset/30 bg-sunset/10 px-4 py-3 text-sm text-sunset">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || soldOut || !datesValid}
              className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-full bg-wa py-4 font-semibold text-white shadow-card transition-all hover:bg-wa-deep hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" />
                  Securing your scooter…
                </>
              ) : (
                <>
                  <ShieldCheck className="size-5" />
                  {quote ? `Pay ${formatIDR(quote.deposit)} deposit` : 'Continue to payment'}
                </>
              )}
            </button>

            <p className="mt-3 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
              Secure payment · cards, QRIS & e-wallets
            </p>
          </form>

          {/* ── Récapitulatif ──────────────────────────────────── */}
          <aside className="order-1 lg:sticky lg:top-24 lg:order-2">
            <div className="overflow-hidden rounded-3xl border border-ink/5 bg-shell shadow-card">
              <div className="grid aspect-[4/3] place-items-center bg-white p-6">
                <img
                  src={model.image_url}
                  alt={model.name}
                  className="size-full object-contain drop-shadow-[0_18px_14px_rgb(20_35_29/0.14)]"
                />
              </div>

              <div className="p-6">
                <p className="overline-chip text-ink-soft/70">{model.brand}</p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">
                  {model.name}
                </h2>

                <ul className="mt-4 space-y-2">
                  {specs.map((s) => (
                    <li
                      key={s.label}
                      className="flex items-center gap-2.5 font-mono text-xs text-ink-soft"
                    >
                      <s.icon className="size-3.5 shrink-0 text-teal" />
                      {s.label}
                    </li>
                  ))}
                </ul>

                <div className="ticket-divider my-5" aria-hidden="true" />

                {quote ? (
                  <dl className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">
                        {formatIDR(model.price_per_day)} × {days} day{days > 1 ? 's' : ''}
                      </dt>
                      <dd className="font-medium">{formatIDR(quote.rentalTotal)}</dd>
                    </div>
                    {surfRack && (
                      <div className="flex justify-between">
                        <dt className="text-ink-soft">Surf rack × {days}</dt>
                        <dd className="font-medium">{formatIDR(quote.rackTotal)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <dt className="text-ink-soft">Delivery in Kuta</dt>
                      <dd className="font-medium text-wa-deep">Free</dd>
                    </div>

                    <div className="ticket-divider my-3" aria-hidden="true" />

                    <div className="flex justify-between text-base">
                      <dt className="font-semibold">Total</dt>
                      <dd className="font-display text-xl font-semibold">
                        {formatIDR(quote.total)}
                      </dd>
                    </div>
                    <div className="flex justify-between rounded-xl bg-teal-mist px-3.5 py-3">
                      <dt className="font-semibold text-teal-deep">
                        Deposit now ({settings.deposit_percent}%)
                      </dt>
                      <dd className="font-display text-lg font-semibold text-teal-deep">
                        {formatIDR(quote.deposit)}
                      </dd>
                    </div>
                    <div className="flex justify-between px-3.5">
                      <dt className="text-ink-soft">Balance on delivery</dt>
                      <dd className="font-medium">{formatIDR(quote.balance)}</dd>
                    </div>
                  </dl>
                ) : (
                  <p className="text-sm text-ink-soft">
                    Pick your dates to see the full price — {formatIDR(model.price_per_day)} per day.
                  </p>
                )}

                <div className="ticket-divider my-5" aria-hidden="true" />

                <ul className="space-y-2 text-sm text-ink-soft">
                  {[
                    'Free delivery anywhere in Kuta',
                    '2 SNI-certified helmets included',
                    'Cleaned & serviced before every ride',
                  ].map((perk) => (
                    <li key={perk} className="flex items-start gap-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-wa-deep" />
                      {perk}
                    </li>
                  ))}
                </ul>

                <a
                  href={waHref(
                    settings.whatsapp_number,
                    `Hello ${settings.business_name}! I have a question about booking the ${model.name}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex items-center justify-center gap-2 rounded-full border border-ink/15 py-3 text-sm font-semibold transition-colors hover:border-wa hover:bg-wa hover:text-white"
                >
                  <WhatsAppIcon className="size-4" />
                  Ask a question first
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
