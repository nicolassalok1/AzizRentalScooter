import { HardHat, MapPin, Sparkles, Waves } from 'lucide-react'
import { Reveal } from './Reveal'

const ADVANTAGES = [
  {
    number: '01',
    icon: MapPin,
    title: 'Free delivery',
    text: 'We bring the bike to your hotel, villa or homestay anywhere in the Kuta area — at no extra cost, usually within half an hour.',
  },
  {
    number: '02',
    icon: HardHat,
    title: 'Two helmets included',
    text: 'Every rental comes with two sanitized helmets that comply with the Indonesian National Standard (SNI). Safety first, always.',
  },
  {
    number: '03',
    icon: Waves,
    title: 'Surf rack ready',
    text: 'Chasing waves? Add a solid side surf rack to any scooter for just IDR 5,000 per day and ride straight to the lineup.',
  },
  {
    number: '04',
    icon: Sparkles,
    title: 'Clean & well-maintained',
    text: 'Bikes are washed, checked and serviced between every rental. Fresh oil, good brakes, proper tyres — delivered spotless.',
  },
]

export function Advantages() {
  return (
    <section id="advantages" className="scroll-mt-20 py-20 lg:py-28">
      <div className="mx-auto max-w-6xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <div>
              <p className="overline-chip text-sunset">Why Aziz</p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
                Why riders <em className="headline-italic text-teal">choose us</em>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <p className="max-w-[38ch] text-ink-soft">
              No counters, no queues, no paperwork marathon. Message us, pick a bike, and we
              handle the rest.
            </p>
          </Reveal>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ADVANTAGES.map((a, i) => (
            <Reveal key={a.number} delay={i * 90}>
              <article className="group h-full rounded-3xl border border-ink/5 bg-shell p-7 shadow-card transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
                <div className="flex items-start justify-between">
                  <span className="grid size-12 place-items-center rounded-2xl bg-teal-mist text-teal-deep transition-colors duration-300 group-hover:bg-teal-deep group-hover:text-ivory">
                    <a.icon className="size-5" />
                  </span>
                  <span className="headline-italic text-3xl text-sunset/70">{a.number}</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-semibold tracking-tight">{a.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{a.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
