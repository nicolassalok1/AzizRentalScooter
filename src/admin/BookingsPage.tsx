import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Loader2, Search } from 'lucide-react'
import { fetchBookings, updateBooking } from '../lib/api'
import {
  BOOKING_STATUS_LABEL,
  BOOKING_STATUS_STYLE,
  PAYMENT_STATUS_LABEL,
  formatDate,
  formatIDR,
} from '../lib/format'
import type { BookingStatus } from '../lib/types'

const FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending_payment', label: 'Awaiting payment' },
  { id: 'confirmed', label: 'Confirmed' },
  { id: 'active', label: 'On the road' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

const NEXT_STATUS: Partial<Record<BookingStatus, { label: string; next: BookingStatus }>> = {
  pending_payment: { label: 'Confirm', next: 'confirmed' },
  confirmed: { label: 'Picked up', next: 'active' },
  active: { label: 'Returned', next: 'completed' },
}

export function BookingsPage() {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState('all')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')

  const { data: bookings, isLoading } = useQuery({
    queryKey: ['admin', 'bookings', status, search],
    queryFn: () => fetchBookings({ status, search: search || undefined }),
  })

  const mutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: BookingStatus }) =>
      updateBooking(id, { status: next }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  })

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline-chip text-sunset">
            {bookings?.length ?? 0} booking{(bookings?.length ?? 0) > 1 ? 's' : ''}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight lg:text-4xl">
            Bookings
          </h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
          }}
          className="flex items-center gap-2 rounded-full border border-ink/15 bg-shell px-4 py-2"
        >
          <Search className="size-4 shrink-0 text-ink-soft" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Reference, name or email"
            className="w-56 bg-transparent text-sm outline-none"
          />
        </form>
      </header>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setStatus(f.id)}
            className={`rounded-full px-4 py-2 font-mono text-[11px] uppercase tracking-[0.1em] transition-colors ${
              status === f.id
                ? 'bg-ink text-ivory'
                : 'border border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="mt-8 grid place-items-center rounded-3xl border border-ink/5 bg-shell py-20">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : bookings?.length ? (
        <div className="mt-6 overflow-x-auto rounded-3xl border border-ink/5 bg-shell shadow-card">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-ink/10 bg-sand/60">
              <tr className="text-left">
                {['Reference', 'Customer', 'Scooter', 'Dates', 'Amount', 'Status', ''].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-soft"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => {
                const action = NEXT_STATUS[b.status]
                return (
                  <tr key={b.id} className="border-b border-ink/5 last:border-b-0 hover:bg-ink/[0.02]">
                    <td className="px-4 py-3.5">
                      <span className="font-mono text-xs font-semibold">{b.reference}</span>
                      <p className="mt-0.5 font-mono text-[10px] text-ink-soft">
                        {formatDate(b.created_at.slice(0, 10))}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold">{b.customer_name}</p>
                      <p className="font-mono text-[10px] text-ink-soft">{b.customer_phone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p>{b.models?.name}</p>
                      <p className="font-mono text-[10px] text-ink-soft">{b.vehicles?.plate}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p>
                        {formatDate(b.start_date)} → {formatDate(b.end_date)}
                      </p>
                      <p className="font-mono text-[10px] text-ink-soft">{b.days} days</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-semibold">{formatIDR(b.total_amount)}</p>
                      <p className="font-mono text-[10px] text-ink-soft">
                        {PAYMENT_STATUS_LABEL[b.payment_status]}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block rounded-full border px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] ${BOOKING_STATUS_STYLE[b.status]}`}
                      >
                        {BOOKING_STATUS_LABEL[b.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      {action && (
                        <button
                          disabled={mutation.isPending}
                          onClick={() => mutation.mutate({ id: b.id, next: action.next })}
                          className="rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-ivory transition-colors hover:bg-teal-deep disabled:opacity-50"
                        >
                          {action.label}
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="mt-6 rounded-3xl border border-ink/5 bg-shell py-16 text-center text-ink-soft">
          No bookings match this filter.
        </p>
      )}
    </div>
  )
}
