import { useEffect, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Check, Loader2, Plus, Trash2 } from 'lucide-react'
import {
  deleteServiceRate,
  fetchAllServices,
  updateService,
  upsertServiceRate,
} from '../lib/api'
import { formatIDR } from '../lib/format'
import type { ServiceRate, ServiceWithRates } from '../lib/types'

const KIND_LABEL: Record<string, string> = {
  rental: 'Scooter rental',
  taxi: 'Scooter taxi',
  lesson: 'Scooter lessons',
}

const field =
  'w-full rounded-xl border border-ink/15 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-teal'
const label = 'overline-chip text-ink-soft'

function ServiceCard({ service }: { service: ServiceWithRates }) {
  const qc = useQueryClient()
  const [draft, setDraft] = useState(service)
  const [saved, setSaved] = useState(false)

  useEffect(() => setDraft(service), [service])

  const save = useMutation({
    mutationFn: () =>
      updateService(service.id, {
        title: draft.title,
        overline: draft.overline,
        tagline: draft.tagline,
        description: draft.description,
        bullets: draft.bullets.filter((b) => b.trim()),
        price_from: draft.price_from,
        price_unit: draft.price_unit,
        cta_label: draft.cta_label,
        wa_message: draft.wa_message,
        active: draft.active,
      }),
    onSuccess: () => {
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
      void qc.invalidateQueries({ queryKey: ['admin-services'] })
      void qc.invalidateQueries({ queryKey: ['services'] })
    },
  })

  const saveRate = useMutation({
    mutationFn: (rate: Partial<ServiceRate>) =>
      upsertServiceRate({ ...rate, service_id: service.id }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-services'] })
      void qc.invalidateQueries({ queryKey: ['services'] })
    },
  })

  const removeRate = useMutation({
    mutationFn: deleteServiceRate,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-services'] })
      void qc.invalidateQueries({ queryKey: ['services'] })
    },
  })

  const setBullet = (i: number, value: string) =>
    setDraft((d) => ({ ...d, bullets: d.bullets.map((b, j) => (j === i ? value : b)) }))

  return (
    <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="overline-chip text-sunset">{KIND_LABEL[service.kind] ?? service.kind}</p>
          <h2 className="mt-1 font-display text-2xl font-semibold">{draft.title}</h2>
        </div>
        <label className="flex items-center gap-2.5 text-sm">
          <input
            type="checkbox"
            checked={draft.active}
            onChange={(e) => setDraft({ ...draft, active: e.target.checked })}
            className="size-4 accent-teal"
          />
          Shown on the site
        </label>
      </header>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div>
          <span className={label}>Title</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Overline</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.overline}
            onChange={(e) => setDraft({ ...draft, overline: e.target.value })}
          />
        </div>
        <div className="sm:col-span-2">
          <span className={label}>Description</span>
          <textarea
            rows={3}
            className={`${field} mt-1.5 resize-y`}
            value={draft.description}
            onChange={(e) => setDraft({ ...draft, description: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Price from (IDR, empty = on request)</span>
          <input
            type="number"
            className={`${field} mt-1.5`}
            value={draft.price_from ?? ''}
            onChange={(e) =>
              setDraft({ ...draft, price_from: e.target.value ? Number(e.target.value) : null })
            }
          />
        </div>
        <div>
          <span className={label}>Price unit</span>
          <input
            className={`${field} mt-1.5`}
            placeholder="/ trip"
            value={draft.price_unit}
            onChange={(e) => setDraft({ ...draft, price_unit: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Button label</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.cta_label}
            onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })}
          />
        </div>
        <div>
          <span className={label}>Tagline (small text, top right)</span>
          <input
            className={`${field} mt-1.5`}
            value={draft.tagline}
            onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
          />
        </div>

        <div className="sm:col-span-2">
          <span className={label}>Bullet points</span>
          <div className="mt-1.5 space-y-2">
            {draft.bullets.map((b, i) => (
              <input
                key={i}
                className={field}
                value={b}
                onChange={(e) => setBullet(i, e.target.value)}
              />
            ))}
            <button
              type="button"
              onClick={() => setDraft({ ...draft, bullets: [...draft.bullets, ''] })}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal hover:underline"
            >
              <Plus className="size-4" />
              Add a bullet
            </button>
          </div>
        </div>

        {service.kind !== 'rental' && (
          <div className="sm:col-span-2">
            <span className={label}>Pre-filled WhatsApp message</span>
            <textarea
              rows={4}
              className={`${field} mt-1.5 resize-y font-mono text-xs`}
              value={draft.wa_message}
              onChange={(e) => setDraft({ ...draft, wa_message: e.target.value })}
            />
          </div>
        )}
      </div>

      {/* Grille tarifaire (taxi) */}
      {(service.kind === 'taxi' || service.service_rates.length > 0) && (
        <div className="mt-8">
          <div className="flex items-center justify-between">
            <span className={label}>Destinations &amp; prices</span>
            <button
              type="button"
              onClick={() =>
                saveRate.mutate({
                  label: 'New destination',
                  detail: '',
                  price: 50000,
                  sort_order: service.service_rates.length + 1,
                  active: true,
                })
              }
              className="inline-flex items-center gap-1.5 text-sm font-medium text-teal hover:underline"
            >
              <Plus className="size-4" />
              Add
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {service.service_rates.map((rate) => (
              <RateRow
                key={rate.id}
                rate={rate}
                onSave={(patch) => saveRate.mutate({ ...rate, ...patch })}
                onDelete={() => removeRate.mutate(rate.id)}
              />
            ))}
            {service.service_rates.length === 0 && (
              <p className="py-4 text-sm text-ink-soft">No price rows yet.</p>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 flex items-center gap-3">
        <button
          onClick={() => save.mutate()}
          disabled={save.isPending}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-60"
        >
          {save.isPending && <Loader2 className="size-4 animate-spin" />}
          Save
        </button>
        {saved && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-wa">
            <Check className="size-4" />
            Saved
          </span>
        )}
        {save.isError && (
          <span className="text-sm text-sunset">{(save.error as Error).message}</span>
        )}
      </div>
    </section>
  )
}

function RateRow({
  rate,
  onSave,
  onDelete,
}: {
  rate: ServiceRate
  onSave: (patch: Partial<ServiceRate>) => void
  onDelete: () => void
}) {
  const [draft, setDraft] = useState(rate)
  useEffect(() => setDraft(rate), [rate])

  const dirty =
    draft.label !== rate.label || draft.detail !== rate.detail || draft.price !== rate.price

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-ink/10 bg-white p-2">
      <input
        className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-sm outline-none"
        value={draft.label}
        onChange={(e) => setDraft({ ...draft, label: e.target.value })}
        placeholder="Destination"
      />
      <input
        className="w-28 rounded-lg px-2.5 py-2 font-mono text-xs outline-none"
        value={draft.detail}
        onChange={(e) => setDraft({ ...draft, detail: e.target.value })}
        placeholder="~45 min"
      />
      <input
        type="number"
        className="w-28 rounded-lg px-2.5 py-2 text-right font-mono text-sm tabular-nums outline-none"
        value={draft.price}
        onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
      />
      <span className="hidden w-28 text-right font-mono text-xs text-ink-soft sm:block">
        {formatIDR(draft.price)}
      </span>
      <button
        onClick={() => onSave(draft)}
        disabled={!dirty}
        className="rounded-lg px-3 py-2 text-sm font-medium text-teal disabled:opacity-30"
      >
        Save
      </button>
      <button
        onClick={onDelete}
        aria-label="Delete"
        className="grid size-9 place-items-center rounded-lg text-ink-soft transition-colors hover:bg-sunset/10 hover:text-sunset"
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  )
}

export function ServicesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-services'],
    queryFn: fetchAllServices,
  })

  return (
    <div className="mx-auto max-w-4xl">
      <header>
        <p className="overline-chip text-sunset">Back office</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">Services</h1>
        <p className="mt-2 max-w-[60ch] text-ink-soft">
          What appears in the &laquo;&nbsp;Three ways to get around&nbsp;&raquo; section. Taxi and
          lesson prices are placeholders — set your real ones here.
        </p>
      </header>

      {isLoading ? (
        <div className="mt-10 grid place-items-center py-16">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {data?.map((s) => <ServiceCard key={s.id} service={s} />)}
        </div>
      )}
    </div>
  )
}
