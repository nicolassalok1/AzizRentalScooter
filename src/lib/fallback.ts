import { SCOOTERS } from '../data/scooters'
import type { Model } from './types'

/**
 * Catalogue de repli compilé dans le bundle : affiché instantanément
 * (placeholderData) puis remplacé par les données fraîches de la base.
 * Garantit un site utilisable même si Supabase est lent ou injoignable.
 */
export const FALLBACK_MODELS: Model[] = SCOOTERS.map((s, i) => ({
  id: s.slug,
  slug: s.slug,
  name: s.name,
  brand: s.brand,
  category: s.category,
  price_per_day: s.pricePerDay,
  engine_cc: s.engineCc,
  keyless: s.keyless,
  luggage_liters: s.luggageLiters,
  double_lock: s.doubleLock,
  front_rear_disc: s.frontRearDisc,
  image_url: s.image,
  popular: s.popular ?? false,
  sort_order: i,
  active: true,
}))
