import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/**
 * No inicializar Supabase durante el build estático si faltan las variables.
 * Así la exportación pública no se rompe en entornos sin configuración.
 * La funcionalidad que dependa de Supabase debe comprobar
 * `isSupabaseConfigured` antes de usarla.
 */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : (null as unknown as SupabaseClient)
