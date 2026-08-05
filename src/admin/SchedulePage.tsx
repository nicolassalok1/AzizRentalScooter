import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Wrench,
  X,
} from 'lucide-react'
import {
  createMaintenance,
  deleteMaintenance,
  fetchBookingsInRange,
  fetchMaintenance,
  fetchVehicles,
  updateBooking,
} from '../lib/api'
import {
  BOOKING_STATUS_LABEL,
  addDaysISO,
  daysBetween,
  formatDate,
  formatIDR,
  todayISO,
} from '../lib/format'
import type { BookingStatus, BookingWithRelations, MaintenanceBlock } from '../lib/types'

const WINDOWS = [
  { days: 14, label: '2 weeks' },
  { days: 30, label: '1 month' },
] as const

/** Couleur de la barre selon l'état de la réservation. */
const BAR_STYLE: Record<BookingStatus, string> = {
  pending_payment: 'bg-amber/85 text-ink hover:bg-amber',
  confirmed: 'bg-teal text-ivory hover:bg-teal-deep',
  active: 'bg-wa text-white hover:bg-wa-deep',
  completed: 'bg-ink/30 text-ink hover:bg-ink/40',
  cancelled: 'bg-sunset/40 text-ink hover:bg-sunset/60',
  expired: 'bg-ink/15 text-ink-soft hover:bg-ink/25',
}

export function SchedulePage() {
  const queryClient = useQueryClient()
  const today = todayISO()

  const [windowDays, setWindowDays] = useState<number>(14)
  const [anchor, setAnchor] = useState(today)
  const [selected, setSelected] = useState<BookingWithRelations | null>(null)
  const [showBlockForm, setShowBlockForm] = useState(false)

  const rangeEnd = addDaysISO(anchor, windowDays - 1)

  const days = useMemo(
    () => Array.from({ length: windowDays }, (_, i) => addDaysISO(anchor, i)),
    [anchor, windowDays],
  )

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery({
    queryKey: ['admin', 'vehicles'],
    queryFn: fetchVehicles,
  })
  const { data: bookings } = useQuery({
    queryKey: ['admin', 'schedule-bookings', anchor, rangeEnd],
    queryFn: () => fetchBookingsInRange(anchor, rangeEnd),
  })
  const { data: blocks } = useQuery({
    queryKey: ['admin', 'maintenance', anchor, rangeEnd],
    queryFn: () => fetchMaintenance(anchor, rangeEnd),
  })

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['admin'] })
  }

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) =>
      updateBooking(id, { status }),
    onSuccess: (_data, vars) => {
      invalidate()
      setSelected((prev) => (prev && prev.id === vars.id ? { ...prev, status: vars.status } : prev))
    },
  })

  const deleteBlockMutation = useMutation({
    mutationFn: deleteMaintenance,
    onSuccess: invalidate,
  })

  // Regroupe les exemplaires par modèle pour un planning lisible
  const grouped = useMemo(() => {
    const rows = (vehicles ?? []).filter((v) => v.status !== 'retired')
    const map = new Map<string, typeof rows>()
    for (const v of rows) {
      const key = v.models?.name ?? 'Unassigned'
      const list = map.get(key) ?? []
      list.push(v)
      map.set(key, list)
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]))
  }, [vehicles])

  const bookingsByVehicle = useMemo(() => {
    const map = new Map<string, BookingWithRelations[]>()
    for (const b of bookings ?? []) {
      const list = map.get(b.vehicle_id) ?? []
      list.push(b)
      map.set(b.vehicle_id, list)
    }
    return map
  }, [bookings])

  const blocksByVehicle = useMemo(() => {
    const map = new Map<string, MaintenanceBlock[]>()
    for (const b of blocks ?? []) {
      const list = map.get(b.vehicle_id) ?? []
      list.push(b)
      map.set(b.vehicle_id, list)
    }
    return map
  }, [blocks])

  /** Position d'une barre en % de la fenêtre, bornes rognées aux limites. */
  function barGeometry(start: string, end: string) {
    const clampedStart = start < anchor ? anchor : start
    const clampedEnd = end > rangeEnd ? rangeEnd : end
    if (clampedEnd < anchor || clampedStart > rangeEnd) return null
    const offset = daysBetween(anchor, clampedStart) - 1
    const span = daysBetween(clampedStart, clampedEnd)
    return {
      left: `${(offset / windowDays) * 100}%`,
      width: `${(span / windowDays) * 100}%`,
      truncatedStart: start < anchor,
      truncatedEnd: end > rangeEnd,
    }
  }

  const gridCols = { gridTemplateColumns: `repeat(${windowDays}, minmax(0, 1fr))` }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline-chip text-sunset">Fleet planning</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight lg:text-4xl">
            Schedule
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            {formatDate(anchor)} → {formatDate(rangeEnd)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-full border border-ink/15 p-1">
            {WINDOWS.map((w) => (
              <button
                key={w.days}
                onClick={() => setWindowDays(w.days)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  windowDays === w.days ? 'bg-ink text-ivory' : 'text-ink-soft hover:text-ink'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>

          <button
            onClick={() => setAnchor(addDaysISO(anchor, -7))}
            aria-label="Previous week"
            className="grid size-10 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-ivory"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            onClick={() => setAnchor(today)}
            className="rounded-full border border-ink/15 px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors hover:bg-ink hover:text-ivory"
          >
            Today
          </button>
          <button
            onClick={() => setAnchor(addDaysISO(anchor, 7))}
            aria-label="Next week"
            className="grid size-10 place-items-center rounded-full border border-ink/15 transition-colors hover:bg-ink hover:text-ivory"
          >
            <ChevronRight className="size-4" />
          </button>

          <button
            onClick={() => setShowBlockForm(true)}
            className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-teal-deep"
          >
            <Wrench className="size-4" />
            Block a bike
          </button>
        </div>
      </header>

      {/* ── Légende ─────────────────────────────────────────── */}
      <div className="mt-6 flex flex-wrap items-center gap-4">
        {[
          ['bg-amber/85', 'Awaiting payment'],
          ['bg-teal', 'Confirmed'],
          ['bg-wa', 'On the road'],
          ['bg-ink/30', 'Completed'],
          ['bg-ink/20 [background-image:repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(20,35,29,.25)_4px,rgba(20,35,29,.25)_8px)]', 'Maintenance'],
        ].map(([cls, label]) => (
          <span key={label} className="flex items-center gap-2 font-mono text-[11px] text-ink-soft">
            <span className={`size-3 rounded-sm ${cls}`} />
            {label}
          </span>
        ))}
      </div>

      {/* ── Planning ────────────────────────────────────────── */}
      {vehiclesLoading ? (
        <div className="mt-8 grid place-items-center rounded-3xl border border-ink/5 bg-shell py-20">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-ink/5 bg-shell shadow-card">
          <div className="min-w-[880px]">
            {/* En-tête des jours */}
            <div className="flex border-b border-ink/10 bg-sand/60">
              <div className="w-48 shrink-0 px-4 py-3">
                <span className="overline-chip text-ink-soft">Vehicle</span>
              </div>
              <div className="grid flex-1" style={gridCols}>
                {days.map((d) => {
                  const isToday = d === today
                  const weekday = new Date(`${d}T00:00:00Z`).getUTCDay()
                  const isWeekend = weekday === 0 || weekday === 6
                  return (
                    <div
                      key={d}
                      className={`border-l border-ink/5 py-2 text-center ${
                        isToday ? 'bg-amber/20' : isWeekend ? 'bg-ink/[0.03]' : ''
                      }`}
                    >
                      <div className="font-mono text-[10px] uppercase text-ink-soft/70">
                        {new Date(`${d}T00:00:00Z`).toLocaleDateString('en-GB', {
                          weekday: 'narrow',
                          timeZone: 'UTC',
                        })}
                      </div>
                      <div
                        className={`font-mono text-xs font-semibold ${isToday ? 'text-sunset' : ''}`}
                      >
                        {d.slice(8)}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Lignes par modèle puis par exemplaire */}
            {grouped.map(([modelName, list]) => (
              <div key={modelName}>
                <div className="flex items-center gap-2 border-b border-ink/5 bg-teal-mist/40 px-4 py-1.5">
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-teal-deep">
                    {modelName}
                  </span>
                  <span className="font-mono text-[10px] text-teal-deep/60">
                    {list.length} unit{list.length > 1 ? 's' : ''}
                  </span>
                </div>

                {list.map((vehicle) => (
                  <div key={vehicle.id} className="flex border-b border-ink/5 last:border-b-0">
                    <div className="w-48 shrink-0 px-4 py-2.5">
                      <p className="truncate text-sm font-semibold">
                        {vehicle.label ?? vehicle.plate}
                      </p>
                      <p className="truncate font-mono text-[10px] text-ink-soft">
                        {vehicle.plate}
                        {vehicle.status === 'maintenance' && (
                          <span className="ml-1.5 text-sunset">· in workshop</span>
                        )}
                      </p>
                    </div>

                    <div className="relative flex-1">
                      {/* Trame de fond */}
                      <div className="absolute inset-0 grid" style={gridCols} aria-hidden="true">
                        {days.map((d) => {
                          const weekday = new Date(`${d}T00:00:00Z`).getUTCDay()
                          return (
                            <div
                              key={d}
                              className={`border-l border-ink/5 ${
                                d === today
                                  ? 'bg-amber/10'
                                  : weekday === 0 || weekday === 6
                                    ? 'bg-ink/[0.02]'
                                    : ''
                              }`}
                            />
                          )
                        })}
                      </div>

                      <div className="relative h-14">
                        {/* Blocages atelier (sous les réservations) */}
                        {(blocksByVehicle.get(vehicle.id) ?? []).map((block) => {
                          const geo = barGeometry(block.start_date, block.end_date)
                          if (!geo) return null
                          return (
                            <button
                              key={block.id}
                              onClick={() => {
                                if (confirm(`Remove the block "${block.reason}"?`)) {
                                  deleteBlockMutation.mutate(block.id)
                                }
                              }}
                              title={`${block.reason} · ${formatDate(block.start_date)} → ${formatDate(block.end_date)}`}
                              style={{ left: geo.left, width: geo.width }}
                              className="absolute top-1.5 z-10 flex h-5 items-center gap-1 overflow-hidden rounded bg-ink/20 px-1.5 [background-image:repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(20,35,29,.25)_4px,rgba(20,35,29,.25)_8px)] hover:bg-ink/30"
                            >
                              <Wrench className="size-2.5 shrink-0" />
                              <span className="truncate font-mono text-[9px] uppercase">
                                {block.reason}
                              </span>
                            </button>
                          )
                        })}

                        {/* Réservations */}
                        {(bookingsByVehicle.get(vehicle.id) ?? []).map((booking) => {
                          const geo = barGeometry(booking.start_date, booking.end_date)
                          if (!geo) return null
                          return (
                            <button
                              key={booking.id}
                              onClick={() => setSelected(booking)}
                              title={`${booking.customer_name} · ${formatDate(booking.start_date)} → ${formatDate(booking.end_date)}`}
                              style={{ left: geo.left, width: geo.width }}
                              className={`absolute bottom-1.5 z-20 flex h-7 items-center gap-1.5 overflow-hidden px-2 text-left transition-colors ${
                                BAR_STYLE[booking.status]
                              } ${geo.truncatedStart ? 'rounded-r-md' : 'rounded-l-md'} ${
                                geo.truncatedEnd ? 'rounded-l-md' : 'rounded-r-md'
                              }`}
                            >
                              <span className="truncate text-[11px] font-semibold">
                                {booking.customer_name}
                              </span>
                              <span className="ml-auto hidden shrink-0 font-mono text-[9px] opacity-80 sm:inline">
                                {booking.reference.replace('AZ-', '')}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ))}

            {grouped.length === 0 && (
              <p className="px-4 py-16 text-center text-ink-soft">
                No vehicles yet. Add your scooters in the Fleet tab.
              </p>
            )}
          </div>
        </div>
      )}

      {/* ── Panneau de détail ───────────────────────────────── */}
      {selected && (
        <BookingDrawer
          booking={selected}
          onClose={() => setSelected(null)}
          onStatus={(status) => statusMutation.mutate({ id: selected.id, status })}
          pending={statusMutation.isPending}
        />
      )}

      {showBlockForm && (
        <MaintenanceDialog
          vehicles={(vehicles ?? []).filter((v) => v.status !== 'retired')}
          onClose={() => setShowBlockForm(false)}
          onCreated={invalidate}
        />
      )}
    </div>
  )
}

/* ─────────────────────── Panneau réservation ─────────────────────── */

function BookingDrawer({
  booking,
  onClose,
  onStatus,
  pending,
}: {
  booking: BookingWithRelations
  onClose: () => void
  onStatus: (status: BookingStatus) => void
  pending: boolean
}) {
  const transitions: { label: string; status: BookingStatus; tone: string }[] = [
    { label: 'Confirm', status: 'confirmed', tone: 'bg-teal text-ivory hover:bg-teal-deep' },
    { label: 'Picked up', status: 'active', tone: 'bg-wa text-white hover:bg-wa-deep' },
    { label: 'Returned', status: 'completed', tone: 'bg-ink text-ivory hover:bg-ink/80' },
    {
      label: 'Cancel',
      status: 'cancelled',
      tone: 'border border-sunset/40 text-sunset hover:bg-sunset hover:text-white',
    },
  ]

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close"
      />
      <div className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-shell p-6 shadow-lift">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="overline-chip text-sunset">{booking.reference}</p>
            <h2 className="mt-1.5 font-display text-2xl font-semibold tracking-tight">
              {booking.customer_name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-ivory"
          >
            <X className="size-4" />
          </button>
        </div>

        <dl className="mt-6 space-y-4 text-sm">
          {[
            ['Scooter', `${booking.models?.name ?? '—'} · ${booking.vehicles?.plate ?? '—'}`],
            [
              'Dates',
              `${formatDate(booking.start_date)} → ${formatDate(booking.end_date)} (${booking.days}d)`,
            ],
            ['Delivery', booking.delivery_address],
            ['Phone', booking.customer_phone],
            ['Email', booking.customer_email],
            ['Status', BOOKING_STATUS_LABEL[booking.status]],
            ['Surf rack', booking.surf_rack ? 'Yes' : 'No'],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 border-b border-ink/5 pb-3">
              <dt className="shrink-0 text-ink-soft">{label}</dt>
              <dd className="text-right font-medium break-words">{value}</dd>
            </div>
          ))}
        </dl>

        {booking.customer_note && (
          <div className="mt-4 rounded-xl bg-amber/10 p-4 text-sm">
            <p className="overline-chip text-ink-soft">Customer note</p>
            <p className="mt-1.5">{booking.customer_note}</p>
          </div>
        )}

        <div className="mt-5 rounded-2xl bg-teal-mist p-4">
          <div className="flex justify-between text-sm">
            <span className="text-teal-deep/80">Total</span>
            <span className="font-semibold">{formatIDR(booking.total_amount)}</span>
          </div>
          <div className="mt-1.5 flex justify-between text-sm">
            <span className="text-teal-deep/80">Deposit</span>
            <span className="font-semibold">{formatIDR(booking.deposit_amount)}</span>
          </div>
          <div className="mt-1.5 flex justify-between text-sm">
            <span className="text-teal-deep/80">Balance to collect</span>
            <span className="font-display text-lg font-semibold">
              {formatIDR(booking.balance_due)}
            </span>
          </div>
        </div>

        <p className="mt-6 overline-chip text-ink-soft">Update status</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {transitions.map((t) => (
            <button
              key={t.status}
              disabled={pending || booking.status === t.status}
              onClick={() => onStatus(t.status)}
              className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${t.tone}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <a
          href={`https://wa.me/${booking.customer_phone.replace(/\D/g, '')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 rounded-full border border-ink/15 py-3 text-center text-sm font-semibold transition-colors hover:bg-wa hover:text-white"
        >
          Message the customer
        </a>
      </div>
    </div>
  )
}

/* ────────────────────── Dialogue blocage atelier ────────────────────── */

function MaintenanceDialog({
  vehicles,
  onClose,
  onCreated,
}: {
  vehicles: { id: string; plate: string; label: string | null }[]
  onClose: () => void
  onCreated: () => void
}) {
  const today = todayISO()
  const [vehicleId, setVehicleId] = useState(vehicles[0]?.id ?? '')
  const [start, setStart] = useState(today)
  const [end, setEnd] = useState(today)
  const [reason, setReason] = useState('Maintenance')
  const [error, setError] = useState<string | null>(null)

  const mutation = useMutation({
    mutationFn: () =>
      createMaintenance({
        vehicle_id: vehicleId,
        start_date: start,
        end_date: end < start ? start : end,
        reason: reason.trim() || 'Maintenance',
      }),
    onSuccess: () => {
      onCreated()
      onClose()
    },
    onError: (e: Error) => setError(e.message),
  })

  const field =
    'mt-1.5 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-teal focus:ring-2 focus:ring-teal/20'

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-5">
      <button className="absolute inset-0 bg-ink/40 backdrop-blur-sm" onClick={onClose} aria-label="Close" />
      <div className="relative w-full max-w-md rounded-3xl bg-shell p-6 shadow-lift">
        <div className="flex items-start justify-between">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Block a bike</h2>
          <button
            onClick={onClose}
            className="grid size-9 place-items-center rounded-full border border-ink/15 hover:bg-ink hover:text-ivory"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          The scooter won't be bookable during this period.
        </p>

        <label className="mt-5 block">
          <span className="overline-chip text-ink-soft">Vehicle</span>
          <select value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} className={field}>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label ?? v.plate} — {v.plate}
              </option>
            ))}
          </select>
        </label>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="overline-chip text-ink-soft">From</span>
            <input type="date" value={start} onChange={(e) => setStart(e.target.value)} className={field} />
          </label>
          <label className="block">
            <span className="overline-chip text-ink-soft">To</span>
            <input
              type="date"
              value={end}
              min={start}
              onChange={(e) => setEnd(e.target.value)}
              className={field}
            />
          </label>
        </div>

        <label className="mt-4 block">
          <span className="overline-chip text-ink-soft">Reason</span>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Oil change, new tyres, personal use…"
            className={field}
          />
        </label>

        {error && <p className="mt-4 text-sm text-sunset">{error}</p>}

        <button
          onClick={() => mutation.mutate()}
          disabled={!vehicleId || mutation.isPending}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-3.5 font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-50"
        >
          {mutation.isPending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Block this bike
        </button>
      </div>
    </div>
  )
}
