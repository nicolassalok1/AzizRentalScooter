import { useEffect, useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Check,
  Clock,
  Loader2,
  MapPin,
  PartyPopper,
  Waves,
} from 'lucide-react'
import { lookupBooking } from '../lib/api'
import {
  BOOKING_STATUS_LABEL,
  BOOKING_STATUS_STYLE,
  PAYMENT_STATUS_LABEL,
  formatDate,
  formatIDR,
} from '../lib/format'
import { useSettings, waHref } from '../lib/hooks'
import { WhatsAppIcon } from '../components/icons'
import type { BookingLookup } from '../lib/types'

export function BookingStatusPage() {
  const { reference } = useParams({ strict: false }) as { reference: string }
  const { settings } = useSettings()

  const [booking, setBooking] = useState<BookingLookup | null>(null)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load(withEmail: string) {
    setLoading(true)
    setError(null)
    try {
      const found = await lookupBooking(reference, withEmail)
      if (!found) {
        setError("We couldn't find a booking with that reference and email.")
        setBooking(null)
      } else {
        setBooking(found)
      }
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Au retour du paiement, l'email a été mémorisé au moment de la réservation
  useEffect(() => {
    let stored: string | null = null
    try {
      stored = localStorage.getItem(`aziz:booking:${reference}`)
    } catch {
      stored = null
    }
    if (stored) {
      setEmail(stored)
      void load(stored)
    } else {
      setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference])

  const paid = booking?.payment_status === 'deposit_paid' || booking?.payment_status === 'paid'

  return (
    <div className="pt-[72px]">
      <div className="mx-auto max-w-3xl px-5 py-12 lg:py-16">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink-soft transition-colors hover:text-sunset"
        >
          <ArrowLeft className="size-3.5" />
          Back to the fleet
        </Link>

        {loading ? (
          <div className="grid min-h-[40vh] place-items-center">
            <Loader2 className="size-8 animate-spin text-teal" />
          </div>
        ) : booking ? (
          <>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              {paid && (
                <span className="grid size-12 place-items-center rounded-2xl bg-wa/15 text-wa-deep">
                  <PartyPopper className="size-6" />
                </span>
              )}
              <div>
                <p className="overline-chip text-sunset">Booking {booking.reference}</p>
                <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight">
                  {paid ? (
                    <>
                      You're <em className="headline-italic text-teal">all set</em>
                    </>
                  ) : (
                    <>
                      Booking <em className="headline-italic text-teal">received</em>
                    </>
                  )}
                </h1>
              </div>
            </div>

            <p className="mt-4 text-ink-soft">
              {paid ? (
                <>
                  Your {booking.model_name} is reserved. We'll deliver it to{' '}
                  <strong className="font-semibold text-ink">{booking.delivery_address}</strong> on{' '}
                  {formatDate(booking.start_date)} — we'll message you on WhatsApp to agree a time.
                </>
              ) : (
                <>
                  Your {booking.model_name} is held for you. Once the deposit is received your
                  booking is confirmed automatically.
                </>
              )}
            </p>

            <div className="mt-8 overflow-hidden rounded-3xl border border-ink/5 bg-shell shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 p-6">
                <div>
                  <p className="overline-chip text-ink-soft/70">Scooter</p>
                  <p className="mt-1 font-display text-2xl font-semibold tracking-tight">
                    {booking.model_name}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${BOOKING_STATUS_STYLE[booking.status]}`}
                  >
                    {BOOKING_STATUS_LABEL[booking.status]}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink-soft">
                    {PAYMENT_STATUS_LABEL[booking.payment_status]}
                  </span>
                </div>
              </div>

              <dl className="grid gap-5 p-6 sm:grid-cols-2">
                <div>
                  <dt className="overline-chip flex items-center gap-1.5 text-ink-soft/70">
                    <CalendarDays className="size-3.5" />
                    Dates
                  </dt>
                  <dd className="mt-1.5 font-semibold">
                    {formatDate(booking.start_date)} → {formatDate(booking.end_date)}
                  </dd>
                  <dd className="mt-0.5 text-sm text-ink-soft">
                    {booking.days} day{booking.days > 1 ? 's' : ''}
                    {booking.surf_rack && (
                      <span className="ml-2 inline-flex items-center gap-1 text-teal">
                        <Waves className="size-3.5" />
                        surf rack
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="overline-chip flex items-center gap-1.5 text-ink-soft/70">
                    <MapPin className="size-3.5" />
                    Delivery
                  </dt>
                  <dd className="mt-1.5 font-semibold">{booking.delivery_address}</dd>
                  <dd className="mt-0.5 text-sm text-ink-soft">Free within the Kuta area</dd>
                </div>
              </dl>

              <div className="border-t border-ink/8 p-6">
                <dl className="space-y-2.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink-soft">Total rental</dt>
                    <dd className="font-medium">{formatIDR(booking.total_amount)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="flex items-center gap-1.5 text-ink-soft">
                      {paid && <Check className="size-4 text-wa-deep" />}
                      Deposit {paid ? 'paid' : 'due'}
                    </dt>
                    <dd className={`font-medium ${paid ? 'text-wa-deep' : ''}`}>
                      {formatIDR(booking.deposit_amount)}
                    </dd>
                  </div>
                  <div className="ticket-divider my-3" aria-hidden="true" />
                  <div className="flex justify-between text-base">
                    <dt className="font-semibold">Balance on delivery</dt>
                    <dd className="font-display text-xl font-semibold">
                      {formatIDR(booking.balance_due)}
                    </dd>
                  </div>
                </dl>
                <p className="mt-3 flex items-start gap-2 text-xs text-ink-soft">
                  <Clock className="mt-0.5 size-3.5 shrink-0" />
                  Pay the balance in cash when we hand over the scooter and your two helmets.
                </p>
              </div>
            </div>

            <a
              href={waHref(
                settings.whatsapp_number,
                `Hello ${settings.business_name}! This is about my booking ${booking.reference} (${booking.model_name}, ${formatDate(booking.start_date)}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex items-center justify-center gap-2.5 rounded-full bg-wa py-4 font-semibold text-white shadow-card transition-all hover:bg-wa-deep hover:shadow-lift"
            >
              <WhatsAppIcon className="size-5" />
              Message us about this booking
            </a>

            <p className="mt-6 text-center font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft/70">
              Keep your reference: {booking.reference}
            </p>
          </>
        ) : (
          /* ── Pas d'email mémorisé : on le redemande ─────────── */
          <div className="mt-10 rounded-3xl border border-ink/5 bg-shell p-8 shadow-card">
            <p className="overline-chip text-sunset">Booking {reference}</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
              Check your booking
            </h1>
            <p className="mt-3 text-ink-soft">
              Enter the email you used so we can show your booking details.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void load(email)
              }}
              className="mt-6"
            >
              <label className="block">
                <span className="overline-chip text-ink-soft">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="jane@example.com"
                  className="mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-3 outline-none transition-colors focus:border-teal focus:ring-2 focus:ring-teal/20"
                />
              </label>

              {error && (
                <p className="mt-4 flex items-start gap-2 rounded-xl border border-sunset/30 bg-sunset/10 px-4 py-3 text-sm text-sunset">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="mt-6 w-full rounded-full bg-ink py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep"
              >
                Show my booking
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  )
}
