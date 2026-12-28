import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()

const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const demoMode =
  import.meta.env.VITE_STAYNEST_DEMO === 'true' ||
  !url ||
  !key

export const supabase = demoMode
  ? null
  : createClient(url, key)