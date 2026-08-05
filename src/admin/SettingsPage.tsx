import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Loader2, Save } from 'lucide-react'
import { fetchSettings, updateSettings } from '../lib/api'
import type { Settings } from '../lib/types'

export function SettingsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading } = useQuery({ queryKey: ['settings'], queryFn: fetchSettings })

  const [form, setForm] = useState<Settings | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (data) setForm(data)
  }, [data])

  const mutation = useMutation({
    mutationFn: (patch: Partial<Settings>) => updateSettings(patch),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['settings'] })
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    },
  })

  if (isLoading || !form) {
    return (
      <div className="grid place-items-center py-32">
        <Loader2 className="size-7 animate-spin text-teal" />
      </div>
    )
  }

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setForm({ ...form, [key]: value })

  const field =
    'mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/20'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form) return
    const { id: _id, ...patch } = form
    mutation.mutate(patch)
  }

  return (
    <div className="max-w-3xl">
      <header>
        <p className="overline-chip text-sunset">Business details</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight lg:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-sm text-ink-soft">
          These values drive the public website — contact details, pricing rules and delivery zones.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        {/* ── Contact ─────────────────────────────────────────── */}
        <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
          <h2 className="font-display text-xl font-semibold tracking-tight">Contact</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="overline-chip text-ink-soft">Business name</span>
              <input
                type="text"
                value={form.business_name}
                onChange={(e) => set('business_name', e.target.value)}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Short name (logo)</span>
              <input
                type="text"
                value={form.short_name}
                onChange={(e) => set('short_name', e.target.value)}
                className={field}
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="overline-chip text-ink-soft">
                WhatsApp number (digits only, with country code)
              </span>
              <input
                type="text"
                value={form.whatsapp_number}
                onChange={(e) => set('whatsapp_number', e.target.value)}
                placeholder="6281339689871"
                className={field}
              />
              <span className="mt-1 block font-mono text-[10px] text-ink-soft">
                Drives every “Book on WhatsApp” button.
              </span>
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Phone shown on the site</span>
              <input
                type="text"
                value={form.phone_display}
                onChange={(e) => set('phone_display', e.target.value)}
                placeholder="+62 813-3968-9871"
                className={field}
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">Email (leave empty to hide)</span>
            <input
              type="text"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              className={field}
            />
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="overline-chip text-ink-soft">Address line 1</span>
              <input
                type="text"
                value={form.address_line1}
                onChange={(e) => set('address_line1', e.target.value)}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Address line 2</span>
              <input
                type="text"
                value={form.address_line2}
                onChange={(e) => set('address_line2', e.target.value)}
                className={field}
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">Google Maps link</span>
            <input
              type="url"
              value={form.maps_link}
              onChange={(e) => set('maps_link', e.target.value)}
              placeholder="https://maps.app.goo.gl/…"
              className={field}
            />
          </label>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="overline-chip text-ink-soft">Instagram URL</span>
              <input
                type="url"
                value={form.instagram}
                onChange={(e) => set('instagram', e.target.value)}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Facebook URL</span>
              <input
                type="url"
                value={form.facebook}
                onChange={(e) => set('facebook', e.target.value)}
                className={field}
              />
            </label>
          </div>
        </section>

        {/* ── Paiement ────────────────────────────────────────── */}
        <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
          <h2 className="font-display text-xl font-semibold tracking-tight">Payment</h2>

          <label className="mt-5 flex cursor-pointer items-start gap-3.5 rounded-2xl border border-ink/10 bg-white p-4">
            <input
              type="checkbox"
              checked={form.online_booking_enabled}
              onChange={(e) => set('online_booking_enabled', e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-teal"
            />
            <span>
              <span className="font-semibold">Take bookings and deposits online</span>
              <span className="mt-1 block text-sm text-ink-soft">
                Off = cash only: the checkout and every mention of a deposit disappear from the
                site, and all booking buttons go to WhatsApp instead. Turn it back on once your
                Midtrans account is live.
              </span>
            </span>
          </label>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">Payment note shown to customers</span>
            <input
              value={form.payment_note}
              onChange={(e) => set('payment_note', e.target.value)}
              placeholder="Cash on delivery"
              className={field}
            />
          </label>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className={`block ${form.online_booking_enabled ? '' : 'opacity-50'}`}>
              <span className="overline-chip text-ink-soft">Deposit taken online (%)</span>
              <input
                type="number"
                min={1}
                max={100}
                value={form.deposit_percent}
                onChange={(e) => set('deposit_percent', Number(e.target.value))}
                disabled={!form.online_booking_enabled}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Surf rack per day (IDR)</span>
              <input
                type="number"
                min={0}
                step={1000}
                value={form.surf_rack_per_day}
                onChange={(e) => set('surf_rack_per_day', Number(e.target.value))}
                className={field}
              />
            </label>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="overline-chip text-ink-soft">Min. rental (days)</span>
              <input
                type="number"
                min={1}
                value={form.min_rental_days}
                onChange={(e) => set('min_rental_days', Number(e.target.value))}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Booking horizon (days)</span>
              <input
                type="number"
                min={1}
                value={form.max_advance_days}
                onChange={(e) => set('max_advance_days', Number(e.target.value))}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Opening hours</span>
              <input
                type="text"
                value={form.opening_hours}
                onChange={(e) => set('opening_hours', e.target.value)}
                className={field}
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">
              Free delivery areas (comma separated)
            </span>
            <input
              type="text"
              value={form.free_delivery_areas.join(', ')}
              onChange={(e) =>
                set(
                  'free_delivery_areas',
                  e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                )
              }
              className={field}
            />
          </label>

          <label className="mt-4 block max-w-[200px]">
            <span className="overline-chip text-ink-soft">Google rating shown</span>
            <input
              type="number"
              min={1}
              max={5}
              step={0.1}
              value={form.google_rating}
              onChange={(e) => set('google_rating', Number(e.target.value))}
              className={field}
            />
          </label>
        </section>

        <div className="flex items-center gap-4">
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-50"
          >
            {mutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            Save settings
          </button>

          {saved && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-wa-deep">
              <Check className="size-4" />
              Saved — the site is updated
            </span>
          )}
          {mutation.isError && (
            <span className="text-sm text-sunset">
              {(mutation.error as Error).message}
            </span>
          )}
        </div>
      </form>
    </div>
  )
}
