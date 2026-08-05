import { useSettings, waHref } from '../lib/hooks'
import { WhatsAppIcon } from './icons'

export function WhatsAppFab() {
  const { settings } = useSettings()

  return (
    <a
      href={waHref(
        settings.whatsapp_number,
        `Hello ${settings.business_name}! I'd like to rent a scooter.`,
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="group fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-wa text-white shadow-lift transition-transform hover:scale-105"
    >
      <span className="animate-pulse-ring absolute inset-0 rounded-full bg-wa" aria-hidden="true" />
      <WhatsAppIcon className="relative size-7" />
      <span className="pointer-events-none absolute right-full mr-3 whitespace-nowrap rounded-full bg-ink px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.1em] text-ivory opacity-0 shadow-card transition-opacity duration-300 group-hover:opacity-100">
        Answer in minutes
      </span>
    </a>
  )
}
