import { Link } from '@tanstack/react-router'
import { useSettings } from '../lib/hooks'

interface LogoProps {
  /** Variante claire pour fonds sombres */
  onDark?: boolean
}

export function Logo({ onDark = false }: LogoProps) {
  const { settings } = useSettings()

  return (
    <Link to="/" className="group flex items-center gap-3" aria-label={`${settings.business_name} — home`}>
      <svg viewBox="0 0 64 64" className="size-10 shrink-0" aria-hidden="true">
        <rect width="64" height="64" rx="14" className={onDark ? 'fill-ivory' : 'fill-teal-deep'} />
        <circle
          cx="44"
          cy="20"
          r="10"
          className="fill-amber transition-transform duration-500 group-hover:translate-x-[-3px] group-hover:translate-y-[2px]"
        />
        <path
          d="M6 44c6-6 14-6 20 0s14 6 20 0 10-4 12-2"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          className={onDark ? 'stroke-teal-deep' : 'stroke-ivory'}
        />
        <path
          d="M6 54c6-6 14-6 20 0s14 6 20 0 10-4 12-2"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
          className="stroke-sunset opacity-90"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[22px] font-semibold tracking-tight ${onDark ? 'text-ivory' : 'text-ink'}`}
        >
          {settings.short_name}
          <span className="text-sunset">.</span>
        </span>
        <span className={`overline-chip mt-1 ${onDark ? 'text-ivory/60' : 'text-ink-soft/80'}`}>
          Scooter rental
        </span>
      </span>
    </Link>
  )
}
