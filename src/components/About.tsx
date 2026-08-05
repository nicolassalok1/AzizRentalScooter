import { Compass, MapPinned, UtensilsCrossed, Waves } from 'lucide-react'
import { SunWaves } from './icons'
import { Reveal } from './Reveal'
import { useSettings } from '../lib/hooks'

const TIPS = [
  { icon: Waves, label: 'Surf spots' },
  { icon: MapPinned, label: 'Hidden beaches' },
  { icon: UtensilsCrossed, label: 'Local warungs' },
  { icon: Compass, label: 'Day trips' },
]

export function About() {
  const { settings } = useSettings()

  return (
    <section id="about" className="scroll-mt-20 py-20 lg:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-2 lg:gap-16 lg:px-8">
        {/* Visuel — remplacer par une vraie photo du client si dispo */}
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-teal-mist p-10 shadow-card">
            <div
              aria-hidden="true"
              className="absolute -right-14 -top-14 size-60 rounded-full"
              style={{
                background:
                  'radial-gradient(circle at 40% 40%, var(--color-amber) 0%, rgb(245 165 36 / 0.4) 55%, transparent 75%)',
              }}
            />
            <SunWaves className="w-40" />
            <p className="mt-10 font-display text-[clamp(4rem,9vw,6.5rem)] font-semibold italic leading-none text-teal-deep">
              Aziz<span className="text-sunset">.</span>
            </p>
            <p className="overline-chip mt-4 text-teal-deep/70">Born & raised in South Lombok</p>
            <div className="mt-8 flex flex-wrap gap-2">
              {TIPS.map((t) => (
                <span
                  key={t.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-ivory/80 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-teal-deep"
                >
                  <t.icon className="size-3.5" />
                  {t.label}
                </span>
              ))}
            </div>
          </div>
        </Reveal>

        {/* Texte */}
        <div>
          <Reveal>
            <p className="overline-chip text-sunset">About us</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
              A local crew, <em className="headline-italic text-teal">not a counter</em>
            </h2>
          </Reveal>
          <Reveal delay={110}>
            <p className="mt-6 leading-relaxed text-ink-soft">
              {settings.business_name} is run by a team born and raised in South Lombok, with more than a
              decade spent welcoming travellers to our corner of the island. We started with a
              couple of scooters and one simple idea: renting a bike here should be as easy as
              sending a message.
            </p>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-4 leading-relaxed text-ink-soft">
              We don't just hand over keys. Ask us where the swell is working, which warung does
              the best ayam taliwang, or how to reach that beach that isn't on the maps yet —
              consider it included in the price. We're not a rental desk; we're your friends with
              fourteen bikes.
            </p>
          </Reveal>
          <Reveal delay={290}>
            <p className="headline-italic mt-8 text-2xl text-sunset">— Aziz & the team</p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
