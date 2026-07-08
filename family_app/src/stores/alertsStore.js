import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useAlertsStore = create((set, get) => ({
  alerts:   [],
  loading:  false,
  error:    null,
  _channel: null,

  // ── fetch ─────────────────────────────────────────────────────────────────
  fetch: async (userId, role) => {
    set({ loading: true, error: null })

    let query = supabase
      .from('adhoc_alerts')
      .select('*')
      .order('created_at', { ascending: false })

    if (role === 'child') query = query.eq('target_child_id', userId)

    const { data, error } = await query

    if (error) {
      set({ loading: false, error: error.message })
      return
    }

    set({ alerts: data ?? [], loading: false })
  },

  // ── realtime subscription ─────────────────────────────────────────────────
  subscribe: (userId, role) => {
    const { _channel } = get()
    if (_channel) supabase.removeChannel(_channel)

    const filterStr = role === 'child'
      ? `target_child_id=eq.${userId}`
      : undefined

    const channel = supabase
      .channel('alerts-realtime')
      .on(
        'postgres_changes',
        {
          event:  '*',
          schema: 'public',
          table:  'adhoc_alerts',
          ...(filterStr ? { filter: filterStr } : {}),
        },
        ({ eventType, new: next, old: prev }) => {
          if (eventType === 'INSERT') {
            set(s => {
              if (s.alerts.some(a => a.id === next.id)) return s // already added optimistically
              return { alerts: [next, ...s.alerts] }
            })
          } else if (eventType === 'UPDATE') {
            set(s => ({
              alerts: s.alerts.map(a => a.id === next.id ? { ...a, ...next } : a),
            }))
          } else if (eventType === 'DELETE') {
            set(s => ({ alerts: s.alerts.filter(a => a.id !== prev.id) }))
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

  // ── send alert (parents only) ─────────────────────────────────────────────
  send: async ({ message, targetChildId, createdBy }) => {
    const { data, error } = await supabase
      .from('adhoc_alerts')
      .insert({
        message,
        target_child_id: targetChildId,
        created_by:      createdBy,
        status:          'unread',
      })
      .select()
      .single()

    if (!error) {
      set(s => ({ alerts: [data, ...s.alerts] }))

      // Fire-and-forget push notification to each of the child's registered devices
      const { data: tokens } = await supabase
        .from('push_tokens')
        .select('token')
        .eq('profile_id', targetChildId)

      if (tokens?.length) {
        const title = 'Family Hub 🔔'
        const body  = message.startsWith('🏆') ? message : message
        tokens.forEach(({ token }) => {
          supabase.functions.invoke('send-push', { body: { token, title, body } })
            .catch(() => {}) // never block the UI on a push failure
        })
      }
    }

    return { data, error }
  },

  // ── acknowledge (child — optimistic) ─────────────────────────────────────
  acknowledge: async (alertId) => {
    set(s => ({
      alerts: s.alerts.map(a =>
        a.id === alertId ? { ...a, status: 'acknowledged' } : a
      ),
    }))

    const { error } = await supabase
      .from('adhoc_alerts')
      .update({ status: 'acknowledged' })
      .eq('id', alertId)

    if (error) {
      // revert
      set(s => ({
        alerts: s.alerts.map(a =>
          a.id === alertId ? { ...a, status: 'unread' } : a
        ),
      }))
    }

    return { error }
  },

  // ── delete alert (parents only, optimistic) ───────────────────────────────
  deleteAlert: async (alertId) => {
    const backup = get().alerts.find(a => a.id === alertId)

    set(s => ({ alerts: s.alerts.filter(a => a.id !== alertId) }))

    const { error } = await supabase
      .from('adhoc_alerts')
      .delete()
      .eq('id', alertId)

    if (error && backup) {
      set(s => ({ alerts: [backup, ...s.alerts] }))
    }

    return { error }
  },
}))

export default useAlertsStore
