const ITEMS = [
  'Free delivery in Kuta area',
  '2 SNI-certified helmets included',
  'Sanitized before every ride',
  'Surf rack +IDR 5K/day',
  'Booking on WhatsApp in minutes',
  'Weekly & monthly discounts',
]

export function Marquee() {
  const row = [...ITEMS, ...ITEMS]
  return (
    <div className="overflow-hidden border-y border-ink/10 bg-teal-deep py-3.5" aria-hidden="true">
      <div className="animate-marquee flex w-max items-center gap-8 whitespace-nowrap">
        {row.map((item, i) => (
          <span key={i} className="flex items-center gap-8 font-mono text-xs font-medium uppercase tracking-[0.18em] text-ivory/85">
            {item}
            <span className="text-amber">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
