import { FUNCTIONS_URL, SUPABASE_ANON_KEY, supabase } from './supabase'
import type {
  AvailabilityRow,
  Booking,
  BookingLookup,
  BookingWithRelations,
  CreateBookingResponse,
  MaintenanceBlock,
  Model,
  Review,
  Service,
  ServiceRate,
  ServiceWithRates,
  Settings,
  Vehicle,
  VehicleWithModel,
} from './types'

/* ────────────────────────────── Public ───────────────────────────── */

export async function fetchModels(): Promise<Model[]> {
  const { data, error } = await supabase
    .from('models')
    .select('*')
    .eq('active', true)
    .order('sort_order')
  if (error) throw error
  return data as Model[]
}

export async function fetchSettings(): Promise<Settings> {
  const { data, error } = await supabase.from('settings').select('*').eq('id', 1).single()
  if (error) throw error
  return data as Settings
}

/** Services proposés (location, taxi, cours) avec leur grille tarifaire. */
export async function fetchServices(): Promise<ServiceWithRates[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*, service_rates(*)')
    .eq('active', true)
    .order('sort_order')
  if (error) throw error
  const rows = (data ?? []) as ServiceWithRates[]
  // Postgrest ne trie pas les relations imbriquées : on le fait ici.
  for (const row of rows) {
    row.service_rates = (row.service_rates ?? [])
      .filter((r) => r.active)
      .sort((a, b) => a.sort_order - b.sort_order)
  }
  return rows
}

export async function fetchReviews(): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('active', true)
    .order('sort_order')
  if (error) throw error
  return (data ?? []) as Review[]
}

/** Nombre d'exemplaires libres par modèle sur une plage de dates. */
export async function fetchAvailability(
  start: string,
  end: string,
): Promise<Record<string, AvailabilityRow>> {
  const { data, error } = await supabase.rpc('check_availability', {
    p_start: start,
    p_end: end,
  })
  if (error) throw error
  const map: Record<string, AvailabilityRow> = {}
  for (const row of (data ?? []) as AvailabilityRow[]) map[row.slug] = row
  return map
}

/** Disponibilité jour par jour d'un modèle (pour griser un calendrier). */
export async function fetchModelCalendar(
  modelId: string,
  from: string,
  to: string,
): Promise<{ day: string; available_units: number }[]> {
  const { data, error } = await supabase.rpc('model_day_availability', {
    p_model_id: modelId,
    p_from: from,
    p_to: to,
  })
  if (error) throw error
  return (data ?? []) as { day: string; available_units: number }[]
}

export interface CreateBookingInput {
  model_slug: string
  start_date: string
  end_date: string
  surf_rack: boolean
  customer_name: string
  customer_email: string
  customer_phone: string
  delivery_address: string
  customer_note?: string
}

export async function createBooking(input: CreateBookingInput): Promise<CreateBookingResponse> {
  const res = await fetch(`${FUNCTIONS_URL}/create-booking`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(input),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error ?? 'Booking failed, please try again.')
  return body as CreateBookingResponse
}

/** Suivi client : référence + email, sans authentification. */
export async function lookupBooking(
  reference: string,
  email: string,
): Promise<BookingLookup | null> {
  const { data, error } = await supabase.rpc('lookup_booking', {
    p_reference: reference,
    p_email: email,
  })
  if (error) throw error
  const rows = (data ?? []) as BookingLookup[]
  return rows[0] ?? null
}

/* ────────────────────────────── Admin ────────────────────────────── */

export async function fetchAllModels(): Promise<Model[]> {
  const { data, error } = await supabase.from('models').select('*').order('sort_order')
  if (error) throw error
  return data as Model[]
}

export async function fetchVehicles(): Promise<VehicleWithModel[]> {
  const { data, error } = await supabase
    .from('vehicles')
    .select('*, models(id, name, slug, category, price_per_day)')
    .order('created_at')
  if (error) throw error
  return data as VehicleWithModel[]
}

export async function createVehicle(payload: Partial<Vehicle>): Promise<Vehicle> {
  const { data, error } = await supabase.from('vehicles').insert(payload).select().single()
  if (error) throw error
  return data as Vehicle
}

export async function updateVehicle(id: string, patch: Partial<Vehicle>): Promise<Vehicle> {
  const { data, error } = await supabase
    .from('vehicles')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Vehicle
}

export async function deleteVehicle(id: string): Promise<void> {
  const { error } = await supabase.from('vehicles').delete().eq('id', id)
  if (error) throw error
}

export async function updateModel(id: string, patch: Partial<Model>): Promise<Model> {
  const { data, error } = await supabase.from('models').update(patch).eq('id', id).select().single()
  if (error) throw error
  return data as Model
}

export interface BookingFilters {
  status?: string
  search?: string
  from?: string
  to?: string
}

export async function fetchBookings(filters: BookingFilters = {}): Promise<BookingWithRelations[]> {
  let query = supabase
    .from('bookings')
    .select('*, models(name, slug, image_url), vehicles(plate, label)')
    .order('start_date', { ascending: false })
    .limit(300)

  if (filters.status && filters.status !== 'all') query = query.eq('status', filters.status)
  if (filters.from) query = query.gte('end_date', filters.from)
  if (filters.to) query = query.lte('start_date', filters.to)
  if (filters.search) {
    const term = `%${filters.search}%`
    query = query.or(
      `reference.ilike.${term},customer_name.ilike.${term},customer_email.ilike.${term}`,
    )
  }

  const { data, error } = await query
  if (error) throw error
  return data as BookingWithRelations[]
}

/** Réservations chevauchant une fenêtre — alimente le planning. */
export async function fetchBookingsInRange(
  from: string,
  to: string,
): Promise<BookingWithRelations[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*, models(name, slug, image_url), vehicles(plate, label)')
    .lte('start_date', to)
    .gte('end_date', from)
    .in('status', ['pending_payment', 'confirmed', 'active', 'completed'])
    .order('start_date')
  if (error) throw error
  return data as BookingWithRelations[]
}

export async function updateBooking(id: string, patch: Partial<Booking>): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Booking
}

export async function fetchMaintenance(from: string, to: string): Promise<MaintenanceBlock[]> {
  const { data, error } = await supabase
    .from('maintenance_blocks')
    .select('*')
    .lte('start_date', to)
    .gte('end_date', from)
    .order('start_date')
  if (error) throw error
  return data as MaintenanceBlock[]
}

export interface MaintenanceInput {
  vehicle_id: string
  start_date: string
  end_date: string
  reason: string
}

export async function createMaintenance(payload: MaintenanceInput): Promise<MaintenanceBlock> {
  const { data, error } = await supabase
    .from('maintenance_blocks')
    .insert(payload)
    .select()
    .single()
  if (error) throw error
  return data as MaintenanceBlock
}

export async function deleteMaintenance(id: string): Promise<void> {
  const { error } = await supabase.from('maintenance_blocks').delete().eq('id', id)
  if (error) throw error
}

export async function updateSettings(patch: Partial<Settings>): Promise<Settings> {
  const { data, error } = await supabase
    .from('settings')
    .update(patch)
    .eq('id', 1)
    .select()
    .single()
  if (error) throw error
  return data as Settings
}

/* ───────────────── Services & avis — back-office ─────────────────── */

export async function fetchAllServices(): Promise<ServiceWithRates[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*, service_rates(*)')
    .order('sort_order')
  if (error) throw error
  const rows = (data ?? []) as ServiceWithRates[]
  for (const row of rows) {
    row.service_rates = (row.service_rates ?? []).sort((a, b) => a.sort_order - b.sort_order)
  }
  return rows
}

export async function updateService(id: string, patch: Partial<Service>): Promise<Service> {
  const { data, error } = await supabase
    .from('services')
    .update(patch)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data as Service
}

export async function upsertServiceRate(payload: Partial<ServiceRate>): Promise<ServiceRate> {
  const { data, error } = await supabase
    .from('service_rates')
    .upsert(payload)
    .select()
    .single()
  if (error) throw error
  return data as ServiceRate
}

export async function deleteServiceRate(id: string): Promise<void> {
  const { error } = await supabase.from('service_rates').delete().eq('id', id)
  if (error) throw error
}

export async function fetchAllReviews(): Promise<Review[]> {
  const { data, error } = await supabase.from('reviews').select('*').order('sort_order')
  if (error) throw error
  return (data ?? []) as Review[]
}

export async function upsertReview(payload: Partial<Review>): Promise<Review> {
  const { data, error } = await supabase.from('reviews').upsert(payload).select().single()
  if (error) throw error
  return data as Review
}

export async function deleteReview(id: string): Promise<void> {
  const { error } = await supabase.from('reviews').delete().eq('id', id)
  if (error) throw error
}
