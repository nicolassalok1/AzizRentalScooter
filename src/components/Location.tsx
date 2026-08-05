import { Clock, ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { Reveal } from './Reveal'
import { useSettings } from '../lib/hooks'

export function Location() {
  const { settings } = useSettings()

  const mapsEmbed = `https://www.google.com/maps?q=${encodeURIComponent(
    `${settings.address_line1}, ${settings.address_line2}`,
  )}&z=14&output=embed`

  return (
    <section id="location" className="scroll-mt-20 bg-sand py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <Reveal>
          <p className="overline-chip text-sunset">Find us</p>
          <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
            Kuta Lombok, <em className="headline-italic text-teal">at your door</em>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <div className="flex h-full flex-col rounded-3xl border border-ink/5 bg-shell p-8 shadow-card">
              <ul className="space-y-5">
                <li className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-mist text-teal-deep">
                    <MapPin className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold">{settings.address_line1}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">{settings.address_line2}</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-mist text-teal-deep">
                    <Clock className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold">Open every day</p>
                    <p className="mt-0.5 text-sm text-ink-soft">{settings.opening_hours}</p>
                  </div>
                </li>
                <li className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-mist text-teal-deep">
                    <Phone className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold">{settings.phone_display}</p>
                    <p className="mt-0.5 text-sm text-ink-soft">
                      WhatsApp preferred — fastest answer
                    </p>
                  </div>
                </li>
                {settings.email && (
                  <li className="flex gap-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-teal-mist text-teal-deep">
                      <Mail className="size-5" />
                    </span>
                    <p className="self-center font-semibold">{settings.email}</p>
                  </li>
                )}
              </ul>

              <div className="ticket-divider my-7" aria-hidden="true" />

              <p className="overline-chip text-ink-soft">We deliver free to</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {settings.free_delivery_areas.map((area) => (
                  <span
                    key={area}
                    className="rounded-full bg-teal-mist px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-teal-deep"
                  >
                    {area}
                  </span>
                ))}
              </div>

              {settings.maps_link && (
                <a
                  href={settings.maps_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-auto inline-flex items-center gap-2 pt-8 font-semibold text-sunset underline-offset-4 hover:underline"
                >
                  Open in Google Maps
                  <ExternalLink className="size-4" />
                </a>
              )}
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="map-frame relative h-full min-h-[380px] overflow-hidden rounded-3xl border border-ink/5 bg-teal-mist shadow-card">
              <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
                <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.16em] text-teal-deep/60">
                  <MapPin className="size-4" />
                  Kuta Lombok
                </p>
              </div>
              <iframe
                src={mapsEmbed}
                title={`${settings.business_name} on Google Maps`}
                className="relative size-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
