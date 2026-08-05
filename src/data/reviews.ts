/**
 * ⚠️ AVIS D'EXEMPLE — à remplacer par les vrais avis Google du client
 * (copier/coller depuis la fiche Google Business avant mise en ligne).
 */
export interface Review {
  name: string
  country: string
  flag: string
  text: string
  bike: string
}

export const REVIEWS: Review[] = [
  {
    name: 'Sarah M.',
    country: 'Australia',
    flag: '🇦🇺',
    text: 'Messaged on WhatsApp at breakfast, the scooter was at our villa before we finished coffee. Spotless bike, two clean helmets, zero hassle. This is how rental should work.',
    bike: 'Honda Scoopy',
  },
  {
    name: 'Lucas B.',
    country: 'France',
    flag: '🇫🇷',
    text: 'Super service, scooter nickel et livré gratuitement à Kuta. Le rack de surf pour 5 000 IDR par jour est imbattable. Je recommande à 100 %.',
    bike: 'Vario 160 + surf rack',
  },
  {
    name: 'Mia K.',
    country: 'Germany',
    flag: '🇩🇪',
    text: 'We kept the N-Max for two weeks to explore the whole south coast. Perfectly maintained, brakes and tyres like new. When we had a question, the answer came in minutes.',
    bike: 'Yamaha N-Max',
  },
  {
    name: 'Jack T.',
    country: 'United Kingdom',
    flag: '🇬🇧',
    text: 'Took the CRF 150 up to the viewpoints and down some very questionable roads. The bike handled everything. Honest prices, honest people.',
    bike: 'Honda CRF 150',
  },
  {
    name: 'Chiara R.',
    country: 'Italy',
    flag: '🇮🇹',
    text: 'The team knows every beach and warung around Kuta — we got better tips than any blog. The Scoopy was adorable and ran perfectly all week.',
    bike: 'Honda Scoopy',
  },
  {
    name: 'Tom V.',
    country: 'Netherlands',
    flag: '🇳🇱',
    text: 'Rented two bikes for our group, both delivered together, both immaculate. Transparent pricing, no deposit drama, helmets actually fit. Five stars.',
    bike: 'Honda Beat ×2',
  },
]
