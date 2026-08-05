import { createClient } from '@supabase/supabase-js'

/**
 * L'URL et la clé publiable sont des valeurs publiques par conception :
 * toute la sécurité repose sur les Row Level Security policies Postgres.
 * Elles restent surchargeables par variables d'environnement.
 */
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ?? 'https://ktqqkrsnrlbhevmuarny.supabase.co'

const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ?? 'sb_publishable_YA5F5lGWXIbD9-eJIfmJ0A_y1HdP-lE'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'aziz-auth',
  },
})

export const FUNCTIONS_URL = `${SUPABASE_URL}/functions/v1`
export const SUPABASE_ANON_KEY = SUPABASE_KEY
