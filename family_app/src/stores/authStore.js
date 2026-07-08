import { create } from 'zustand'
import { supabase, tempSupabase, CHILD_EMAIL_DOMAIN } from '../lib/supabase'

// Pads a 4-digit PIN to meet Supabase's 6-char minimum password requirement.
// Transparent to the user — both signup and signin apply the same transform.
const childPwd = (pin) => `${pin}--FH`

// Avatar colour options — one per family member slot
export const AVATAR_COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#3b82f6', // blue
  '#a855f7', // purple
  '#ec4899', // pink
]

const useAuthStore = create((set, get) => ({
  // ── state ─────────────────────────────────────────────────────────────────
  session:                null,   // raw Supabase session
  user:                   null,   // auth.users row
  profile:                null,   // public.profiles row for the logged-in user
  allProfiles:            [],     // all family profiles (populated for parents)
  loading:                true,   // true while the initial session is being resolved
  error:                  null,
  needsEmailConfirmation: false,  // true after signup when email verify is required

  // ── bootstrap: call once in App.jsx ───────────────────────────────────────
  init: async () => {
    // Restore existing session from storage
    const { data: { session } } = await supabase.auth.getSession()
    if (session) {
      await get()._applySession(session)
    } else {
      set({ loading: false })
    }

    // Listen for login / logout / token-refresh events
    supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        await get()._applySession(session)
      } else {
        set({ session: null, user: null, profile: null, allProfiles: [], loading: false })
      }
    })
  },

  // ── internal helper ───────────────────────────────────────────────────────
  _applySession: async (session) => {
    set({ session, user: session.user })

    // Fetch this user's profile
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single()

    if (error) {
      set({ error: error.message, loading: false })
      return
    }

    set({ profile, loading: false })

    // Parents load all profiles so they can see every child
    if (profile.role === 'parent') {
      const { data: allProfiles } = await supabase
        .from('profiles')
        .select('*')
        .order('role', { ascending: false }) // parents first, then children
      set({ allProfiles: allProfiles ?? [] })
    }
  },

  // ── sign up ───────────────────────────────────────────────────────────────
  // role: 'parent' | 'child'
  // avatarColor: one of AVATAR_COLORS
  signUp: async ({ email, password, name, role, avatarColor }) => {
    set({ loading: true, error: null, needsEmailConfirmation: false })

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          role,
          avatar_color: avatarColor ?? AVATAR_COLORS[0],
        },
      },
    })

    if (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }

    // data.session is null when Supabase requires email confirmation.
    // In that case stop the spinner and show the confirmation screen.
    if (!data.session) {
      set({ loading: false, needsEmailConfirmation: true })
      return { success: true, confirmationRequired: true }
    }

    // Email confirmation is disabled in Supabase — session arrives immediately
    // via onAuthStateChange; nothing more to do here.
    return { success: true }
  },

  clearEmailConfirmation: () => set({ needsEmailConfirmation: false }),

  // ── sign in with email + password (parents) ──────────────────────────────
  signIn: async ({ email, password }) => {
    set({ loading: true, error: null })

    const { data, error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      set({ loading: false, error: error.message })
      return { success: false, error: error.message }
    }

    if (data.session) {
      await get()._applySession(data.session)
    }

    return { success: true }
  },

  // ── sign in with code + PIN (children) ────────────────────────────────────
  signInWithCode: async ({ loginCode, pin }) => {
    set({ loading: true, error: null })
    const email = `${loginCode.trim().toLowerCase()}@${CHILD_EMAIL_DOMAIN}`

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: childPwd(pin),
    })

    if (error) {
      set({ loading: false, error: 'Wrong code or PIN — try again!' })
      return { success: false }
    }

    if (data.session) await get()._applySession(data.session)
    return { success: true }
  },

  // ── create child account (parents only, uses temp client) ─────────────────
  // Uses a separate Supabase client instance (persistSession: false) so the
  // parent's active session is never replaced.
  createChildAccount: async ({ name, loginCode, avatarColor, pin }) => {
    const code  = loginCode.trim().toLowerCase()
    const email = `${code}@${CHILD_EMAIL_DOMAIN}`

    const { error } = await tempSupabase.auth.signUp({
      email,
      password: childPwd(pin),
      options: {
        data: {
          name,
          role:         'child',
          avatar_color: avatarColor,
          login_code:   loginCode.trim().toUpperCase(),
        },
      },
    })

    // Always sign out of the temp client — its session is memory-only anyway
    await tempSupabase.auth.signOut()

    if (error) return { success: false, error: error.message }

    // Refresh parent's family member list
    await get().refreshAllProfiles()
    return { success: true }
  },

  // ── sign out ──────────────────────────────────────────────────────────────
  signOut: async () => {
    await supabase.auth.signOut()
    // State is cleared via onAuthStateChange listener
  },

  // ── update own profile ────────────────────────────────────────────────────
  updateProfile: async (updates) => {
    const { profile } = get()
    if (!profile) return

    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', profile.id)
      .select()
      .single()

    if (!error) {
      set({ profile: data })
    }

    return { error }
  },

  // ── refresh all profiles (parents only) ───────────────────────────────────
  refreshAllProfiles: async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('role', { ascending: false })
    set({ allProfiles: data ?? [] })
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
