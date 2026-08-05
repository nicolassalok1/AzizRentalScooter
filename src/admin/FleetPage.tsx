import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Pencil, Plus, Trash2, X } from 'lucide-react'
import {
  createVehicle,
  deleteVehicle,
  fetchAllModels,
  fetchVehicles,
  updateVehicle,
} from '../lib/api'
import { formatIDR } from '../lib/format'
import type { Model, VehicleStatus, VehicleWithModel } from '../lib/types'

const STATUS_LABEL: Record<VehicleStatus, string> = {
  available: 'Available',
  maintenance: 'In workshop',
  retired: 'Retired',
}

const STATUS_STYLE: Record<VehicleStatus, string> = {
  available: 'bg-wa/15 text-wa-deep border-wa/30',
  maintenance: 'bg-amber/20 text-amber-900 border-amber/40',
  retired: 'bg-ink/10 text-ink-soft border-ink/20',
}

interface FormState {
  id?: string
  model_id: string
  plate: string
  label: string
  year: string
  color: string
  status: VehicleStatus
  odometer_km: string
  notes: string
}

const EMPTY_FORM = (modelId: string): FormState => ({
  model_id: modelId,
  plate: '',
  label: '',
  year: String(new Date().getFullYear()),
  color: '',
  status: 'available',
  odometer_km: '',
  notes: '',
})

export function FleetPage() {
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<FormState | null>(null)
  const [error, setError] = useState<string | null>(null)

  const { data: models } = useQuery({ queryKey: ['admin', 'models'], queryFn: fetchAllModels })
  const { data: vehicles, isLoading } = useQuery({
    queryKey: ['admin', 'vehicles'],
    queryFn: fetchVehicles,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['admin'] })

  const saveMutation = useMutation({
    mutationFn: async (form: FormState) => {
      const payload = {
        model_id: form.model_id,
        plate: form.plate.trim().toUpperCase(),
        label: form.label.trim() || null,
        year: form.year ? Number(form.year) : null,
        color: form.color.trim() || null,
        status: form.status,
        odometer_km: form.odometer_km ? Number(form.odometer_km) : null,
        notes: form.notes.trim() || null,
      }
      return form.id ? updateVehicle(form.id, payload) : createVehicle(payload)
    },
    onSuccess: () => {
      void invalidate()
      setEditing(null)
      setError(null)
    },
    onError: (e: Error) =>
      setError(
        e.message.includes('duplicate') || e.message.includes('unique')
          ? 'That plate is already registered.'
          : e.message,
      ),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteVehicle,
    onSuccess: invalidate,
    onError: () =>
      setError(
        "This bike has bookings attached, so it can't be deleted. Set it to Retired instead.",
      ),
  })

  const grouped = useMemo(() => {
    const map = new Map<string, VehicleWithModel[]>()
    for (const v of vehicles ?? []) {
      const key = v.models?.name ?? 'Unassigned'
      const list = map.get(key) ?? []
      list.push(v)
      map.set(key, list)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [vehicles])

  const activeCount = (vehicles ?? []).filter((v) => v.status !== 'retired').length

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline-chip text-sunset">
            {activeCount} active bike{activeCount > 1 ? 's' : ''}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight lg:text-4xl">
            Fleet
          </h1>
        </div>
        <button
          onClick={() => {
            setError(null)
            setEditing(EMPTY_FORM(models?.[0]?.id ?? ''))
          }}
          disabled={!models?.length}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-50"
        >
          <Plus className="size-4" />
          Add a bike
        </button>
      </header>

      {error && (
        <p className="mt-5 rounded-xl border border-sunset/30 bg-sunset/10 px-4 py-3 text-sm text-sunset">
          {error}
        </p>
      )}

      {isLoading ? (
        <div className="mt-8 grid place-items-center rounded-3xl border border-ink/5 bg-shell py-20">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : (
        <div className="mt-7 space-y-6">
          {grouped.map(([modelName, list]) => (
            <section
              key={modelName}
              className="overflow-hidden rounded-3xl border border-ink/5 bg-shell shadow-card"
            >
              <div className="flex items-center justify-between border-b border-ink/8 bg-teal-mist/40 px-5 py-3">
                <h2 className="font-display text-lg font-semibold tracking-tight text-teal-deep">
                  {modelName}
                </h2>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-teal-deep/70">
                  {list.length} unit{list.length > 1 ? 's' : ''} ·{' '}
                  {list[0]?.models ? formatIDR(list[0].models.price_per_day) + '/day' : ''}
                </span>
              </div>

              <ul>
                {list.map((v) => (
                  <li
                    key={v.id}
                    className="flex flex-wrap items-center gap-3 border-b border-ink/5 px-5 py-3.5 last:border-b-0"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">{v.label ?? v.plate}</p>
                      <p className="font-mono text-[11px] text-ink-soft">
                        {v.plate}
                        {v.year ? ` · ${v.year}` : ''}
                        {v.color ? ` · ${v.color}` : ''}
                        {v.odometer_km ? ` · ${v.odometer_km.toLocaleString()} km` : ''}
                      </p>
                      {v.notes && <p className="mt-1 text-xs text-ink-soft">{v.notes}</p>}
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${STATUS_STYLE[v.status]}`}
                    >
                      {STATUS_LABEL[v.status]}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setError(null)
                          setEditing({
                            id: v.id,
                            model_id: v.model_id,
                            plate: v.plate,
                            label: v.label ?? '',
                            year: v.year ? String(v.year) : '',
                            color: v.color ?? '',
                            status: v.status,
                            odometer_km: v.odometer_km ? String(v.odometer_km) : '',
                            notes: v.notes ?? '',
                          })
                        }}
                        aria-label={`Edit ${v.plate}`}
                        className="grid size-9 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-ivory"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete ${v.plate}? This cannot be undone.`)) {
                            setError(null)
                            deleteMutation.mutate(v.id)
                          }
                        }}
                        aria-label={`Delete ${v.plate}`}
                        className="grid size-9 place-items-center rounded-full border border-ink/15 text-sunset transition-colors hover:bg-sunset hover:text-white"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {grouped.length === 0 && (
            <p className="rounded-3xl border border-ink/5 bg-shell py-16 text-center text-ink-soft">
              No bikes registered yet.
            </p>
          )}
        </div>
      )}

      {editing && models && (
        <VehicleDialog
          form={editing}
          models={models}
          onChange={setEditing}
          onClose={() => {
            setEditing(null)
            setError(null)
          }}
          onSave={() => saveMutation.mutate(editing)}
          saving={saveMutation.isPending}
        />
      )}
    </div>
  )
}

function VehicleDialog({
  form,
  models,
  onChange,
  onClose,
  onSave,
  saving,
}: {
  form: FormState
  models: Model[]
  onChange: (f: FormState) => void
  onClose: () => void
  onSave: () => void
  saving: boolean
}) {
  const field =
    'mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/20'

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto p-5">
      <button className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} aria-label="Close" />
      <div className="relative my-8 w-full max-w-lg rounded-3xl bg-shell p-6 shadow-lift">
        <div className="flex items-start justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight">
            {form.id ? 'Edit bike' : 'Add a bike'}
          </h2>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-ivory"
          >
            <X className="size-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            onSave()
          }}
        >
          <label className="mt-5 block">
            <span className="overline-chip text-ink-soft">Model</span>
            <select
              value={form.model_id}
              onChange={(e) => onChange({ ...form, model_id: e.target.value })}
              required
              className={field}
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {formatIDR(m.price_per_day)}/day
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label className="block">
              <span className="overline-chip text-ink-soft">Plate</span>
              <input
                type="text"
                required
                value={form.plate}
                onChange={(e) => onChange({ ...form, plate: e.target.value })}
                placeholder="DR 1234 AB"
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Nickname</span>
              <input
                type="text"
                value={form.label}
                onChange={(e) => onChange({ ...form, label: e.target.value })}
                placeholder="Scoopy #2"
                className={field}
              />
            </label>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3">
            <label className="block">
              <span className="overline-chip text-ink-soft">Year</span>
              <input
                type="number"
                min={2000}
                max={2100}
                value={form.year}
                onChange={(e) => onChange({ ...form, year: e.target.value })}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Colour</span>
              <input
                type="text"
                value={form.color}
                onChange={(e) => onChange({ ...form, color: e.target.value })}
                className={field}
              />
            </label>
            <label className="block">
              <span className="overline-chip text-ink-soft">Odometer</span>
              <input
                type="number"
                min={0}
                value={form.odometer_km}
                onChange={(e) => onChange({ ...form, odometer_km: e.target.value })}
                placeholder="km"
                className={field}
              />
            </label>
          </div>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">Status</span>
            <select
              value={form.status}
              onChange={(e) => onChange({ ...form, status: e.target.value as VehicleStatus })}
              className={field}
            >
              <option value="available">Available for rent</option>
              <option value="maintenance">In workshop</option>
              <option value="retired">Retired (hidden)</option>
            </select>
          </label>

          <label className="mt-4 block">
            <span className="overline-chip text-ink-soft">Internal notes</span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => onChange({ ...form, notes: e.target.value })}
              placeholder="Next service due, scratches, tyre change…"
              className={`${field} resize-none`}
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-50"
          >
            {saving && <Loader2 className="size-4 animate-spin" />}
            {form.id ? 'Save changes' : 'Add to fleet'}
          </button>
        </form>
      </div>
    </div>
  )
}
