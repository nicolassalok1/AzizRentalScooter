import { useQuery } from '@tanstack/react-query'
import { fetchAvailability, fetchModels, fetchSettings } from './api'
import { SITE } from '../site.config'
import type { Settings } from './types'

/** Valeurs de repli tant que la base n'a pas répondu (évite un flash vide). */
const FALLBACK_SETTINGS: Settings = {
  id: 1,
  business_name: SITE.name,
  short_name: SITE.shortName,
  whatsapp_number: SITE.whatsappNumber,
  phone_display: SITE.phoneDisplay,
  email: SITE.email,
  address_line1: SITE.address.line1,
  address_line2: SITE.address.line2,
  maps_link: SITE.mapsLink,
  instagram: SITE.socials.instagram,
  facebook: SITE.socials.facebook,
  opening_hours: SITE.openingHours,
  free_delivery_areas: [...SITE.freeDeliveryAreas],
  surf_rack_per_day: 5000,
  deposit_percent: 30,
  min_rental_days: 1,
  max_advance_days: 365,
  google_rating: 4.9,
}

export function useSettings() {
  const query = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    staleTime: 5 * 60 * 1000,
  })
  return { settings: query.data ?? FALLBACK_SETTINGS, isLoading: query.isLoading }
}

export function useModels() {
  return useQuery({
    queryKey: ['models'],
    queryFn: fetchModels,
    staleTime: 5 * 60 * 1000,
  })
}

/** Disponibilité par modèle — désactivée tant qu'aucune plage n'est choisie. */
export function useAvailability(start: string | null, end: string | null) {
  return useQuery({
    queryKey: ['availability', start, end],
    queryFn: () => fetchAvailability(start!, end!),
    enabled: Boolean(start && end),
    staleTime: 30 * 1000,
  })
}

/** Construit un lien WhatsApp à partir des réglages en base. */
export function waHref(whatsappNumber: string, message?: string): string {
  const base = `https://wa.me/${whatsappNumber.replace(/\D/g, '')}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}
