/**
 * Repli hors-ligne des services — reflète la table `services` au moment du build.
 * Sert uniquement si Supabase est injoignable : la source de vérité reste la base,
 * éditable depuis /admin/services.
 */
import type { ServiceWithRates } from '../lib/types'

const SEED = [
  {
    "kind": "rental",
    "slug": "scooter-rental",
    "title": "Scooter Rental",
    "overline": "Ride yourself",
    "tagline": "From IDR 75K per day",
    "description": "Fourteen bikes, from little 110cc automatics to trail bikes and maxi scooters. Serviced between every rental and delivered free anywhere in Kuta.",
    "bullets": [
      "Free delivery in the Kuta area",
      "Two SNI-certified helmets included",
      "Surf rack available, +IDR 5,000 / day",
      "Book online with a 30% deposit"
    ],
    "price_from": 75000,
    "price_unit": "/ day",
    "cta_label": "Check availability",
    "wa_message": "",
    "featured": true,
    "sort_order": 1,
    "rates": []
  },
  {
    "kind": "taxi",
    "slug": "scooter-taxi",
    "title": "Scooter Taxi",
    "overline": "We ride, you relax",
    "tagline": "Airport transfers & beach runs",
    "description": "No licence, no confidence on the left-hand side, or just back from a long flight? Hop on the back and let a local rider take you there. Fixed prices, no haggling.",
    "bullets": [
      "Helmet provided, always",
      "Fixed price agreed before you ride",
      "Airport pickup with a name sign",
      "Luggage and surfboard friendly"
    ],
    "price_from": 20000,
    "price_unit": "/ trip",
    "cta_label": "Book a ride",
    "wa_message": "Hello! I'd like to book a scooter taxi.\n\nFrom:\nTo:\nDate & time:\nPassengers:",
    "featured": false,
    "sort_order": 2,
    "rates": [
      {
        "label": "Around Kuta town",
        "detail": "Short hop",
        "price": 20000
      },
      {
        "label": "Tanjung Aan / Gerupuk",
        "detail": "~15 min",
        "price": 50000
      },
      {
        "label": "Mawun beach",
        "detail": "~25 min",
        "price": 75000
      },
      {
        "label": "Selong Belanak",
        "detail": "~40 min",
        "price": 100000
      },
      {
        "label": "Praya",
        "detail": "~40 min",
        "price": 150000
      },
      {
        "label": "Lombok Airport (BIZAM)",
        "detail": "~45 min",
        "price": 200000
      },
      {
        "label": "Mataram / Senggigi",
        "detail": "~2 h",
        "price": 350000
      }
    ]
  },
  {
    "kind": "lesson",
    "slug": "scooter-lesson",
    "title": "Scooter Lessons",
    "overline": "Learn to ride",
    "tagline": "Beginners genuinely welcome",
    "description": "Never ridden a scooter, or nervous about Indonesian roads? Spend an hour and a half with a patient local instructor: throttle, braking, turns, then a quiet real-road loop once you are ready.",
    "bullets": [
      "Quiet private area to start, no traffic",
      "Bike, helmet and fuel included",
      "English-speaking instructor",
      "Rental discount after your lesson"
    ],
    "price_from": 150000,
    "price_unit": "/ lesson",
    "cta_label": "Book a lesson",
    "wa_message": "Hello! I'd like to book a scooter lesson.\n\nDate & time:\nPeople:\nRiding experience:",
    "featured": false,
    "sort_order": 3,
    "rates": []
  }
] as const

export const FALLBACK_SERVICES: ServiceWithRates[] = SEED.map((s, i) => ({
  id: `fallback-${i}`,
  kind: s.kind,
  slug: s.slug,
  title: s.title,
  overline: s.overline,
  tagline: s.tagline,
  description: s.description,
  bullets: [...s.bullets],
  price_from: s.price_from,
  price_unit: s.price_unit,
  cta_label: s.cta_label,
  wa_message: s.wa_message,
  featured: s.featured,
  sort_order: s.sort_order,
  active: true,
  service_rates: s.rates.map((r, j) => ({
    id: `fallback-${i}-${j}`,
    service_id: `fallback-${i}`,
    label: r.label,
    detail: r.detail,
    price: r.price,
    sort_order: j,
    active: true,
  })),
}))
