import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowUpRight,
  Bike,
  CalendarCheck,
  Clock,
  Loader2,
  TrendingUp,
  Truck,
} from 'lucide-react'
import { fetchBookingsInRange, fetchVehicles } from '../lib/api'
import { addDaysISO, formatDate, formatIDR, todayISO } from '../lib/format'
import type { BookingWithRelations } from '../lib/types'

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone = 'teal',
}: {
  icon: typeof Bike
  label: string
  value: string
  hint?: string
  tone?: 'teal' | 'amber' | 'wa'
}) {
  const tones = {
    teal: 'bg-teal-mist text-teal-deep',
    amber: 'bg-amber/20 text-amber-900',
    wa: 'bg-wa/15 text-wa-deep',
  }
  return (
    <div className="rounded-2xl border border-ink/5 bg-shell p-5 shadow-card">
      <span className={`grid size-10 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon className="size-5" />
      </span>
      <p className="mt-4 font-display text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-0.5 text-sm font-medium">{label}</p>
      {hint && <p className="mt-1 font-mono text-[11px] text-ink-soft">{hint}</p>}
    </div>
  )
}

function BookingRow({ booking }: { booking: BookingWithRelations }) {
  return (
    <li className="flex items-center gap-3 border-b border-ink/5 py-3 last:border-b-0">
      <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white">
        {booking.models?.image_url ? (
          <img src={booking.models.image_url} alt="" className="size-8 object-contain" />
        ) : (
          <Bike className="size-4 text-ink-soft" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{booking.customer_name}</p>
        <p className="truncate font-mono text-[11px] text-ink-soft">
          {booking.models?.name} · {booking.vehicles?.plate}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p className="font-mono text-[11px] text-ink-soft">{booking.reference}</p>
        <p className="text-sm font-semibold">{formatIDR(booking.balance_due)}</p>
      </div>
    </li>
  )
}

export function DashboardPage() {
  const today = todayISO()
  const horizon = addDaysISO(today, 30)
  const monthStart = `${today.slice(0, 7)}-01`

  const { data: vehicles } = useQuery({ queryKey: ['admin', 'vehicles'], queryFn: fetchVehicles })
  const { data: bookings, isLoading } = useQuery({
    queryKey: ['admin', 'dashboard', monthStart, horizon],
    queryFn: () => fetchBookingsInRange(monthStart, horizon),
  })

  const stats = useMemo(() => {
    const list = bookings ?? []
    const live = list.filter((b) => b.status === 'confirmed' || b.status === 'active')

    const deliveriesToday = live.filter((b) => b.start_date === today)
    const returnsToday = live.filter((b) => b.end_date === today)
    const onRoad = list.filter(
      (b) => b.status === 'active' || (b.status === 'confirmed' && b.start_date <= today && b.end_date >= today),
    )
    const awaitingPayment = list.filter((b) => b.status === 'pending_payment')

    // Chiffre d'affaires des séjours commencés ce mois-ci
    const monthRevenue = list
      .filter(
        (b) =>
          b.start_date >= monthStart &&
          ['confirmed', 'active', 'completed'].includes(b.status),
      )
      .reduce((sum, b) => sum + b.total_amount, 0)

    const activeFleet = (vehicles ?? []).filter((v) => v.status !== 'retired').length

    return {
      deliveriesToday,
      returnsToday,
      onRoad,
      awaitingPayment,
      monthRevenue,
      activeFleet,
      utilisation: activeFleet ? Math.round((onRoad.length / activeFleet) * 100) : 0,
    }
  }, [bookings, vehicles, today, monthStart])

  const upcoming = useMemo(
    () =>
      (bookings ?? [])
        .filter((b) => b.start_date > today && ['confirmed', 'pending_payment'].includes(b.status))
        .sort((a, b) => a.start_date.localeCompare(b.start_date))
        .slice(0, 6),
    [bookings, today],
  )

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="overline-chip text-sunset">{formatDate(today)}</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight lg:text-4xl">
            Dashboard
          </h1>
        </div>
        <Link
          to="/admin/schedule"
          className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-teal-deep"
        >
          Open the schedule
          <ArrowUpRight className="size-4" />
        </Link>
      </header>

      {isLoading ? (
        <div className="mt-8 grid place-items-center rounded-3xl border border-ink/5 bg-shell py-20">
          <Loader2 className="size-7 animate-spin text-teal" />
        </div>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Truck}
              label="Deliveries today"
              value={String(stats.deliveriesToday.length)}
              hint={stats.returnsToday.length > 0 ? `${stats.returnsToday.length} return(s) too` : 'No returns today'}
              tone="wa"
            />
            <StatCard
              icon={Bike}
              label="Bikes on the road"
              value={`${stats.onRoad.length}/${stats.activeFleet}`}
              hint={`${stats.utilisation}% of the fleet out`}
            />
            <StatCard
              icon={Clock}
              label="Awaiting payment"
              value={String(stats.awaitingPayment.length)}
              hint="Slots held, deposit not received"
              tone="amber"
            />
            <StatCard
              icon={TrendingUp}
              label="Booked this month"
              value={formatIDR(stats.monthRevenue).replace('IDR ', '')}
              hint="IDR, rentals starting this month"
            />
          </div>

          <div className="mt-6 grid gap-5 lg:grid-cols-3">
            <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
                <Truck className="size-4.5 text-wa-deep" />
                Deliver today
              </h2>
              {stats.deliveriesToday.length ? (
                <ul className="mt-3">
                  {stats.deliveriesToday.map((b) => (
                    <BookingRow key={b.id} booking={b} />
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">Nothing to deliver today.</p>
              )}
            </section>

            <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
                <CalendarCheck className="size-4.5 text-sunset" />
                Collect today
              </h2>
              {stats.returnsToday.length ? (
                <ul className="mt-3">
                  {stats.returnsToday.map((b) => (
                    <BookingRow key={b.id} booking={b} />
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">No returns scheduled today.</p>
              )}
            </section>

            <section className="rounded-3xl border border-ink/5 bg-shell p-6 shadow-card">
              <h2 className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight">
                <Clock className="size-4.5 text-teal" />
                Coming up
              </h2>
              {upcoming.length ? (
                <ul className="mt-3">
                  {upcoming.map((b) => (
                    <li
                      key={b.id}
                      className="flex items-center justify-between gap-3 border-b border-ink/5 py-3 last:border-b-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{b.customer_name}</p>
                        <p className="truncate font-mono text-[11px] text-ink-soft">
                          {b.models?.name}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-ink-soft">
                        {formatDate(b.start_date)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">No upcoming bookings yet.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  )
}
