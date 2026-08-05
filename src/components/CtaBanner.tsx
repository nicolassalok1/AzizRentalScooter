import { WhatsAppIcon } from './icons'
import { Reveal } from './Reveal'
import { DEFAULT_WA_MESSAGE, waLink } from '../site.config'

export function CtaBanner() {
  return (
    <section className="px-5 py-20 lg:px-8 lg:py-24">
      <Reveal className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[28px] bg-teal-deep px-7 py-14 text-center text-ivory shadow-lift sm:px-12 lg:py-20">
          {/* Décor */}
          <div
            aria-hidden="true"
            className="absolute -left-20 -top-24 size-72 rounded-full opacity-70"
            style={{
              background:
                'radial-gradient(circle at 45% 45%, var(--color-amber) 0%, rgb(245 165 36 / 0.35) 50%, transparent 72%)',
            }}
          />
          <svg
            aria-hidden="true"
            className="absolute -right-8 bottom-0 w-72 opacity-15"
            viewBox="0 0 300 120"
            fill="none"
          >
            <path d="M0 40c25-20 50-20 75 0s50 20 75 0 50-20 75 0 50 20 75 0" stroke="var(--color-ivory)" strokeWidth="9" strokeLinecap="round" />
            <path d="M0 90c25-20 50-20 75 0s50 20 75 0 50-20 75 0 50 20 75 0" stroke="var(--color-sunset)" strokeWidth="9" strokeLinecap="round" />
          </svg>

          <p className="overline-chip relative text-amber">Ready when you are</p>
          <h2 className="relative mx-auto mt-4 max-w-[22ch] font-display text-4xl font-semibold tracking-tight lg:text-5xl">
            Your scooter, delivered in <em className="headline-italic text-amber">~30 minutes.</em>
          </h2>
          <p className="relative mx-auto mt-5 max-w-[48ch] text-ivory/80">
            Send us a message with your dates and where you're staying in Kuta — we'll confirm in
            minutes and bring the bike to your door.
          </p>
          <div className="relative mt-9">
            <a
              href={waLink(DEFAULT_WA_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 rounded-full bg-wa px-8 py-4 font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-wa-deep hover:shadow-lift"
            >
              <WhatsAppIcon className="size-5" />
              Book on WhatsApp
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
