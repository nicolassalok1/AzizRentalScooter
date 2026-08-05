import { useEffect, useState } from 'react'
import { CalendarDays, RotateCcw, Search } from 'lucide-react'
import { addDaysISO, daysBetween, todayISO } from '../lib/format'
import { useSearch } from '../lib/search'

interface DateRangeBarProps {
  /** `hero` = posé sur fond ivoire, `panel` = carte autonome */
  variant?: 'hero' | 'panel'
  onSearch?: () => void
}

export function DateRangeBar({ variant = 'hero', onSearch }: DateRangeBarProps) {
  const { startDate, endDate, setRange, clear, isActive } = useSearch()
  const today = todayISO()

  const [start, setStart] = useState(startDate ?? '')
  const [end, setEnd] = useState(endDate ?? '')

  // Resynchronise si la plage est effacée ailleurs (bouton « tout afficher »)
  useEffect(() => {
    setStart(startDate ?? '')
    setEnd(endDate ?? '')
  }, [startDate, endDate])

  // La date de fin ne peut pas précéder la date de début
  function handleStart(value: string) {
    setStart(value)
    if (value && end && end < value) setEnd(value)
  }

  const previewDays = start && end && end >= start ? daysBetween(start, end) : 0
  const canSearch = Boolean(start && end && end >= start)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSearch) return
    setRange(start, end)
    onSearch?.()
  }

  const shell =
    variant === 'hero'
      ? 'rounded-3xl border border-ink/10 bg-shell/90 p-3 shadow-card backdrop-blur-sm'
      : 'rounded-3xl border border-ink/10 bg-shell p-3 shadow-card'

  return (
    <form onSubmit={submit} className={shell}>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
        <label className="flex-1 cursor-pointer rounded-2xl px-4 py-3 transition-colors hover:bg-ink/[0.03]">
          <span className="overline-chip flex items-center gap-1.5 text-ink-soft/70">
            <CalendarDays className="size-3.5" />
            Pick-up
          </span>
          <input
            type="date"
            value={start}
            min={today}
            max={addDaysISO(today, 365)}
            onChange={(e) => handleStart(e.target.value)}
            required
            className="mt-1.5 w-full bg-transparent font-display text-lg font-semibold tracking-tight outline-none"
          />
        </label>

        <div className="hidden w-px self-stretch bg-ink/10 sm:block" aria-hidden="true" />

        <label className="flex-1 cursor-pointer rounded-2xl px-4 py-3 transition-colors hover:bg-ink/[0.03]">
          <span className="overline-chip flex items-center gap-1.5 text-ink-soft/70">
            <CalendarDays className="size-3.5" />
            Return
          </span>
          <input
            type="date"
            value={end}
            min={start || today}
            max={addDaysISO(today, 365)}
            onChange={(e) => setEnd(e.target.value)}
            required
            className="mt-1.5 w-full bg-transparent font-display text-lg font-semibold tracking-tight outline-none"
          />
        </label>

        <button
          type="submit"
          disabled={!canSearch}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-ink px-6 py-4 font-semibold text-ivory transition-all hover:bg-teal-deep disabled:cursor-not-allowed disabled:opacity-40 sm:px-7"
        >
          <Search className="size-4" />
          Check availability
        </button>
      </div>

      {(previewDays > 0 || isActive) && (
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-1 pt-2">
          <p className="overline-chip text-ink-soft/70">
            {previewDays > 0 && `${previewDays} day${previewDays > 1 ? 's' : ''} · `}
            free delivery in Kuta
          </p>
          {isActive && (
            <button
              type="button"
              onClick={clear}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-sunset transition-colors hover:text-ink"
            >
              <RotateCcw className="size-3" />
              Show all bikes
            </button>
          )}
        </div>
      )}
    </form>
  )
}
