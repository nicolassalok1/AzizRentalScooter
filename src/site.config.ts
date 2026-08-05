/**
 * ── Configuration centrale du site ─────────────────────────────────
 * Toutes les coordonnées de l'entreprise sont ici.
 * ⚠️ TODO : remplacer les valeurs marquées [PLACEHOLDER] par les
 * nouvelles coordonnées du client avant la mise en ligne.
 */

export const SITE = {
  name: 'Aziz Scooter Rental',
  shortName: 'AZIZ',
  tagline: 'Scooter rental in Kuta Lombok',

  // [PLACEHOLDER] Numéro WhatsApp — format international sans "+" ni espaces
  // Exemple : '6281339689871'
  whatsappNumber: '62XXXXXXXXXXX',

  // [PLACEHOLDER] Numéro affiché à l'écran
  phoneDisplay: '+62 8XX-XXXX-XXXX',

  // [PLACEHOLDER] Email de contact (laisser '' pour masquer)
  email: 'hello@azizscooterrental.com',

  address: {
    line1: 'Kuta Lombok, Pujut',
    line2: 'Central Lombok Regency, West Nusa Tenggara 83573',
    country: 'Indonesia',
  },

  // [PLACEHOLDER] Lien Google Maps public de la boutique
  mapsLink: 'https://maps.app.goo.gl/XXXXXXXXXXXX',

  // Embed Google Maps (remplacer par l'embed exact de la nouvelle adresse)
  mapsEmbedSrc:
    'https://www.google.com/maps?q=Kuta+Lombok,+Pujut,+Central+Lombok+Regency,+West+Nusa+Tenggara&z=14&output=embed',

  socials: {
    // [PLACEHOLDER] Laisser '' pour masquer une icône
    instagram: '',
    facebook: '',
  },

  /** Zones livrées gratuitement */
  freeDeliveryAreas: ['Kuta', 'Selong Belanak', 'Gerupuk', 'Tanjung Aan'],

  openingHours: '7:00 – 21:00',
} as const

/** Construit un lien WhatsApp avec message pré-rempli */
export function waLink(message?: string): string {
  const base = `https://wa.me/${SITE.whatsappNumber}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const DEFAULT_WA_MESSAGE = `Hello ${SITE.name}! I'd like to rent a scooter. Could you tell me more about availability?`
