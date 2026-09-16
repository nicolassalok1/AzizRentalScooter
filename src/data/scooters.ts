export type ScooterCategory = 'economy' | 'comfort' | 'maxi' | 'trail'

export interface Scooter {
  slug: string
  name: string
  brand: 'Honda' | 'Yamaha'
  category: ScooterCategory
  /** Prix par jour en IDR */
  pricePerDay: number
  engineCc: number
  keyless: boolean
  luggageLiters: number
  doubleLock: boolean
  /** true = disques avant + arrière, false = disque avant seulement */
  frontRearDisc: boolean
  image: string
  popular?: boolean
}

export const CATEGORIES: { id: ScooterCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All bikes' },
  { id: 'economy', label: 'Economy' },
  { id: 'comfort', label: 'Comfort' },
  { id: 'maxi', label: 'Maxi & Premium' },
  { id: 'trail', label: 'Trail & Manual' },
]

export const SCOOTERS: Scooter[] = [
  {
    slug: 'honda-genio',
    name: 'Honda Genio',
    brand: 'Honda',
    category: 'economy',
    pricePerDay: 75_000,
    engineCc: 110,
    keyless: false,
    luggageLiters: 12,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/honda-genio.webp',
  },
  {
    slug: 'honda-vario-110',
    name: 'Honda Vario 110',
    brand: 'Honda',
    category: 'economy',
    pricePerDay: 75_000,
    engineCc: 110,
    keyless: false,
    luggageLiters: 12,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/honda-vario-110.webp',
  },
  {
    slug: 'honda-scoopy',
    name: 'Honda Scoopy',
    brand: 'Honda',
    category: 'economy',
    pricePerDay: 85_000,
    engineCc: 110,
    keyless: false,
    luggageLiters: 12,
    doubleLock: true,
    frontRearDisc: false,
    image: '/scooters/honda-scoopy.webp',
    popular: true,
  },
  {
    slug: 'honda-beat',
    name: 'Honda Beat',
    brand: 'Honda',
    category: 'economy',
    pricePerDay: 100_000,
    engineCc: 110,
    keyless: false,
    luggageLiters: 12,
    doubleLock: true,
    frontRearDisc: false,
    image: '/scooters/honda-beat.webp',
    popular: true,
  },
  {
    slug: 'honda-vario-125',
    name: 'Honda Vario 125',
    brand: 'Honda',
    category: 'comfort',
    pricePerDay: 125_000,
    engineCc: 125,
    keyless: false,
    luggageLiters: 18,
    doubleLock: true,
    frontRearDisc: false,
    image: '/scooters/honda-vario-125.webp',
  },
  {
    slug: 'vario-160',
    name: 'Vario 160',
    brand: 'Honda',
    category: 'comfort',
    pricePerDay: 125_000,
    engineCc: 160,
    keyless: true,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/vario-160.webp',
    popular: true,
  },
  {
    slug: 'vario-125-street',
    name: 'Vario 125 Street',
    brand: 'Honda',
    category: 'comfort',
    pricePerDay: 135_000,
    engineCc: 125,
    keyless: true,
    luggageLiters: 25,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/vario-125-street.webp',
  },
  {
    slug: 'yamaha-lexi',
    name: 'Yamaha Lexi 155',
    brand: 'Yamaha',
    category: 'comfort',
    pricePerDay: 150_000,
    engineCc: 155,
    keyless: false,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/yamaha-lexi.webp',
  },
  {
    slug: 'honda-pcx-160',
    name: 'Honda PCX 160',
    brand: 'Honda',
    category: 'maxi',
    pricePerDay: 175_000,
    engineCc: 160,
    keyless: true,
    luggageLiters: 30,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/honda-pcx-160.webp',
  },
  {
    slug: 'yamaha-nmax',
    name: 'Yamaha N-Max',
    brand: 'Yamaha',
    category: 'maxi',
    pricePerDay: 200_000,
    engineCc: 155,
    keyless: false,
    luggageLiters: 25,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/yamaha-nmax.webp',
    popular: true,
  },
  {
    slug: 'honda-adv',
    name: 'Honda ADV',
    brand: 'Honda',
    category: 'maxi',
    pricePerDay: 200_000,
    engineCc: 160,
    keyless: true,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/honda-adv.webp',
  },
  {
    slug: 'yamaha-wr',
    name: 'Yamaha WR',
    brand: 'Yamaha',
    category: 'trail',
    pricePerDay: 200_000,
    engineCc: 155,
    keyless: false,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/yamaha-wr.webp',
  },
  {
    slug: 'honda-crf-150',
    name: 'Honda CRF 150',
    brand: 'Honda',
    category: 'trail',
    pricePerDay: 250_000,
    engineCc: 150,
    keyless: true,
    luggageLiters: 30,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/honda-crf-150.webp',
  },
  {
    slug: 'yamaha-xsr',
    name: 'Yamaha XSR 155',
    brand: 'Yamaha',
    category: 'trail',
    pricePerDay: 300_000,
    engineCc: 155,
    keyless: false,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/yamaha-xsr.webp',
  },
  {
    slug: 'yamaha-xmax',
    name: 'Yamaha XMAX 250',
    brand: 'Yamaha',
    category: 'maxi',
    pricePerDay: 500_000,
    engineCc: 250,
    keyless: true,
    luggageLiters: 15,
    doubleLock: true,
    frontRearDisc: true,
    image: '/scooters/yamaha-xmax.webp',
  },
]

export function formatIDR(price: number): string {
  return `IDR ${price.toLocaleString('id-ID')}`
}

/** "75K" style court pour les badges */
export function formatIDRShort(price: number): string {
  return `${Math.round(price / 1000)}K`
}
