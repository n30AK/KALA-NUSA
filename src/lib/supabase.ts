import { createClient } from '@supabase/supabase-js'

// Public client credentials are designed for browser use. Database access is protected by
// Supabase Auth and row-level security; never place a service-role/secret key in this bundle.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || 'https://dlrluvmpmqkyqtqkshpm.supabase.co'
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() || 'sb_publishable_uktIt9z5U4quzutdcPzH7g__MH-bz0r'

export const supabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase = supabaseConfigured
  ? createClient(supabaseUrl!, supabasePublishableKey!, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        persistSession: true,
      },
      realtime: { params: { eventsPerSecond: 8 } },
    })
  : null
