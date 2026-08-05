export type ScooterCategory = 'economy' | 'comfort' | 'maxi' | 'trail'
export type VehicleStatus = 'available' | 'maintenance' | 'retired'
export type BookingStatus =
  | 'pending_payment'
  | 'confirmed'
  | 'active'
  | 'completed'
  | 'cancelled'
  | 'expired'
export type PaymentStatus = 'unpaid' | 'deposit_paid' | 'paid' | 'refunded' | 'failed'
export type StaffRole = 'pending' | 'staff' | 'owner'

export interface Model {
  id: string
  slug: string
  name: string
  brand: string
  category: ScooterCategory
  price_per_day: number
  engine_cc: number
  keyless: boolean
  luggage_liters: number
  double_lock: boolean
  front_rear_disc: boolean
  image_url: string
  popular: boolean
  sort_order: number
  active: boolean
}

export interface Vehicle {
  id: string
  model_id: string
  plate: string
  label: string | null
  year: number | null
  color: string | null
  status: VehicleStatus
  odometer_km: number | null
  notes: string | null
  created_at: string
}

export interface VehicleWithModel extends Vehicle {
  models: Pick<Model, 'id' | 'name' | 'slug' | 'category' | 'price_per_day'> | null
}

export interface Booking {
  id: string
  reference: string
  vehicle_id: string
  model_id: string
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  customer_note: string | null
  start_date: string
  end_date: string
  days: number
  surf_rack: boolean
  price_per_day: number
  surf_rack_per_day: number
  total_amount: number
  deposit_amount: number
  balance_due: number
  status: BookingStatus
  payment_status: PaymentStatus
  payment_method: string | null
  paid_at: string | null
  expires_at: string
  source: string
  admin_note: string | null
  created_at: string
}

export interface BookingWithRelations extends Booking {
  models: Pick<Model, 'name' | 'slug' | 'image_url'> | null
  vehicles: Pick<Vehicle, 'plate' | 'label'> | null
}

export interface MaintenanceBlock {
  id: string
  vehicle_id: string
  start_date: string
  end_date: string
  reason: string
  created_at: string
}

export interface Settings {
  id: number
  business_name: string
  short_name: string
  whatsapp_number: string
  phone_display: string
  email: string
  address_line1: string
  address_line2: string
  maps_link: string
  instagram: string
  facebook: string
  opening_hours: string
  free_delivery_areas: string[]
  surf_rack_per_day: number
  deposit_percent: number
  min_rental_days: number
  max_advance_days: number
  google_rating: number
  google_reviews_url: string
  google_review_count: number
  /** false = cash only : pas de tunnel de vente ni d'acompte en ligne. */
  online_booking_enabled: boolean
  payment_note: string
}

/* ──────────────────────── Services & avis ───────────────────────── */

export type ServiceKind = 'rental' | 'taxi' | 'lesson'

export interface ServiceRate {
  id: string
  service_id: string
  label: string
  detail: string
  price: number
  sort_order: number
  active: boolean
}

export interface Service {
  id: string
  kind: ServiceKind
  slug: string
  title: string
  overline: string
  tagline: string
  description: string
  bullets: string[]
  price_from: number | null
  price_unit: string
  cta_label: string
  wa_message: string
  featured: boolean
  sort_order: number
  active: boolean
}

export interface ServiceWithRates extends Service {
  service_rates: ServiceRate[]
}

export interface Review {
  id: string
  author: string
  country: string
  flag: string
  rating: number
  body: string
  context: string
  service_kind: ServiceKind | null
  source: string
  sort_order: number
  active: boolean
  created_at: string
}

/** Ligne renvoyée par la fonction SQL check_availability. */
export interface AvailabilityRow {
  model_id: string
  slug: string
  available_units: number
  total_units: number
}

/** Réponse de l'Edge Function create-booking. */
export interface CreateBookingResponse {
  reference: string
  model_name: string
  start_date: string
  end_date: string
  days: number
  surf_rack: boolean
  total_amount: number
  deposit_amount: number
  balance_due: number
  payment_available: boolean
  payment_error?: boolean
  snap_token?: string
  redirect_url?: string
  client_key?: string | null
  is_production?: boolean
}

export interface BookingLookup {
  reference: string
  model_name: string
  start_date: string
  end_date: string
  days: number
  surf_rack: boolean
  total_amount: number
  deposit_amount: number
  balance_due: number
  status: BookingStatus
  payment_status: PaymentStatus
  customer_name: string
  delivery_address: string
}
