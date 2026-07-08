import { createClient } from '@supabase/supabase-js'

const supabaseUrl  = import.meta.env.VITE_SUPABASE_URL
const supabaseKey  = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase environment variables. Check your .env.local file.')
}

// Main client — persists the logged-in user's session
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession:    true,
    autoRefreshToken:  true,
    detectSessionInUrl: true,
  },
  realtime: {
    params: { eventsPerSecond: 10 },
  },
})

// Temp client used ONLY for creating child accounts from within a parent session.
// persistSession: false means its auth state is never written to localStorage,
// so it cannot overwrite or interfere with the parent's active session.
export const tempSupabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession:   false,
    autoRefreshToken: false,
    storageKey:       'familyhub-temp',
  },
})

// Shared email domain for child accounts (no real email needed)
export const CHILD_EMAIL_DOMAIN = 'family.local'

