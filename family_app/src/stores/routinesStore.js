import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useRoutinesStore = create((set, get) => ({
  routines:  [],
  loading:   false,
  error:     null,
  _channel:  null,

  // ── fetch ─────────────────────────────────────────────────────────────────
  fetch: async (userId, role) => {
    set({ loading: true, error: null })

    let query = supabase
      .from('routines')
      .select('*')
      .order('is_completed', { ascending: true })  // incomplete first
      .order('created_at',   { ascending: true })

    if (role === 'child') query = query.eq('assigned_to', userId)

    const { data, error } = await query

    if (error) {
      set({ loading: false, error: error.message })
      return
    }

    set({ routines: data ?? [], loading: false })
  },

  // ── realtime subscription ─────────────────────────────────────────────────
  subscribe: (userId, role) => {
    const { _channel } = get()
    if (_channel) supabase.removeChannel(_channel)

    const filterStr = role === 'child' ? `assigned_to=eq.${userId}` : undefined

    const channel = supabase
      .channel('routines-realtime')
      .on(
        'postgres_changes',
        {
          event:  '*',
          schema: 'public',
          table:  'routines',
          ...(filterStr ? { filter: filterStr } : {}),
        },
        ({ eventType, new: next, old: prev }) => {
          if (eventType === 'INSERT') {
            set(s => {
              if (s.routines.some(r => r.id === next.id)) return s // already added optimistically
              return { routines: [...s.routines, next] }
            })
          } else if (eventType === 'UPDATE') {
            set(s => ({
              routines: s.routines.map(r => r.id === next.id ? { ...r, ...next } : r),
            }))
          } else if (eventType === 'DELETE') {
            set(s => ({ routines: s.routines.filter(r => r.id !== prev.id) }))
          }
        }
      )
      .subscribe()

    set({ _channel: channel })
  },

  unsubscribe: () => {
    const { _channel } = get()
    if (_channel) {
      supabase.removeChannel(_channel)
      set({ _channel: null })
    }
  },

  // ── toggle complete (optimistic) ──────────────────────────────────────────
  toggleComplete: async (routineId, currentValue) => {
    set(s => ({
      routines: s.routines.map(r =>
        r.id === routineId ? { ...r, is_completed: !currentValue } : r
      ),
    }))

    const { error } = await supabase
      .from('routines')
      .update({ is_completed: !currentValue })
      .eq('id', routineId)

    if (error) {
      // revert on failure
      set(s => ({
        routines: s.routines.map(r =>
          r.id === routineId ? { ...r, is_completed: currentValue } : r
        ),
      }))
    }

    return { error }
  },

  // ── create (parents only) ─────────────────────────────────────────────────
  createRoutine: async ({ title, assignedTo, durationMinutes, createdBy }) => {
    const { data, error } = await supabase
      .from('routines')
      .insert({
        title,
        assigned_to:      assignedTo,
        duration_minutes: durationMinutes,
        created_by:       createdBy,
        is_completed:     false,
      })
      .select()
      .single()

    if (!error) {
      set(s => ({ routines: [...s.routines, data] }))
    }

    return { data, error }
  },

  // ── delete (parents only, optimistic) ────────────────────────────────────
  deleteRoutine: async (routineId) => {
    const backup = get().routines.find(r => r.id === routineId)

    set(s => ({ routines: s.routines.filter(r => r.id !== routineId) }))

    const { error } = await supabase
      .from('routines')
      .delete()
      .eq('id', routineId)

    if (error && backup) {
      set(s => ({
        routines: [...s.routines, backup].sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at)
        ),
      }))
    }

    return { error }
  },

  // ── reset all (parents — daily fresh start) ───────────────────────────────
  resetAll: async () => {
    set(s => ({ routines: s.routines.map(r => ({ ...r, is_completed: false })) }))

    const { error } = await supabase
      .from('routines')
      .update({ is_completed: false })
      .eq('is_completed', true)

    return { error }
  },
}))

export default useRoutinesStore
