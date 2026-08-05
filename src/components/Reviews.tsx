import { REVIEWS } from '../data/reviews'
import { StarIcon } from './icons'
import { Reveal } from './Reveal'
import { useSettings } from '../lib/hooks'

export function Reviews() {
  const { settings } = useSettings()

  return (
    <section id="reviews" className="relative scroll-mt-20 overflow-hidden bg-teal-deep py-20 text-ivory lg:py-28">
      {/* Guillemet décoratif géant */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-4 select-none font-display text-[26rem] italic leading-none text-ivory/[0.05]"
      >
        &rdquo;
      </span>

      <div className="relative mx-auto max-w-6xl px-5 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal>
            <div>
              <p className="overline-chip text-amber">Guest reviews</p>
              <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight lg:text-5xl">
                Riders <em className="headline-italic text-amber">love us</em>
              </h2>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="inline-flex items-center gap-3 rounded-full bg-ivory px-5 py-3 text-ink shadow-card">
              <span className="font-display text-2xl font-semibold leading-none">{settings.google_rating}</span>
              <span className="flex text-amber" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <StarIcon key={i} className="size-4" />
                ))}
              </span>
              <span className="overline-chip text-ink-soft">on Google</span>
            </div>
          </Reveal>
        </div>

        <div className="no-scrollbar mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 lg:grid lg:grid-cols-3 lg:overflow-visible">
          {REVIEWS.map((r, i) => (
            <Reveal key={r.name} delay={(i % 3) * 90} className="min-w-[86%] snap-center sm:min-w-[420px] lg:min-w-0">
              <blockquote className="flex h-full flex-col rounded-2xl border border-ivory/10 bg-ivory/[0.06] p-6 backdrop-blur-sm">
                <span className="flex text-amber" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <StarIcon key={j} className="size-4" />
                  ))}
                </span>
                <p className="mt-4 flex-1 leading-relaxed text-ivory/90">“{r.text}”</p>
                <footer className="mt-6 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory/55">
                      {r.flag} {r.country}
                    </p>
                  </div>
                  <span className="rounded-full border border-amber/30 bg-amber/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-amber">
                    {r.bike}
                  </span>
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
