import type { BookingStatus, PaymentStatus } from './types'

/** 165000 → « IDR 165,000 » */
export function formatIDR(amount: number): string {
  return `IDR ${amount.toLocaleString('en-US')}`
}

/** 165000 → « 165K » (badges compacts) */
export function formatIDRShort(amount: number): string {
  return `${Math.round(amount / 1000)}K`
}

/** Date du jour à Lombok (UTC+8), au format YYYY-MM-DD. */
export function todayISO(): string {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10)
}

export function addDaysISO(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** Nombre de jours facturés, bornes incluses. */
export function daysBetween(start: string, end: string): number {
  const a = Date.parse(`${start}T00:00:00Z`)
  const b = Date.parse(`${end}T00:00:00Z`)
  if (Number.isNaN(a) || Number.isNaN(b)) return 0
  return Math.round((b - a) / 86_400_000) + 1
}

/** '2026-03-14' → « 14 Mar 2026 » */
export function formatDate(iso: string): string {
  if (!iso) return ''
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** '2026-03-14' → « 14 Mar » */
export function formatDateShort(iso: string): string {
  if (!iso) return ''
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}

export function formatDateTime(iso: string): string {
  if (!iso) return ''
  return new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending_payment: 'Awaiting payment',
  confirmed: 'Confirmed',
  active: 'On the road',
  completed: 'Completed',
  cancelled: 'Cancelled',
  expired: 'Expired',
}

/** Classes Tailwind par statut — utilisées dans le back-office et le suivi client. */
export const BOOKING_STATUS_STYLE: Record<BookingStatus, string> = {
  pending_payment: 'bg-amber/20 text-amber-900 border-amber/40',
  confirmed: 'bg-teal-mist text-teal-deep border-teal/30',
  active: 'bg-wa/15 text-wa-deep border-wa/40',
  completed: 'bg-ink/10 text-ink-soft border-ink/20',
  cancelled: 'bg-sunset/15 text-sunset border-sunset/30',
  expired: 'bg-ink/5 text-ink-soft/70 border-ink/15',
}

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  unpaid: 'Unpaid',
  deposit_paid: 'Deposit paid',
  paid: 'Paid in full',
  refunded: 'Refunded',
  failed: 'Payment failed',
}
