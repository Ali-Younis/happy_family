import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useMessagesStore = create((set, get) => ({
  messages:  [],
  loading:   false,
  error:     null,
  _channel:  null,

  // ── fetch ─────────────────────────────────────────────────────────────────
  fetch: async (userId, role) => {
    set({ loading: true, error: null })

    let query = supabase
      .from('messages')
      .select('*')
      .order('created_at', { ascending: false })

    if (role === 'child') query = query.eq('target_child_id', userId)

    const { data, error } = await query
    if (error) { set({ loading: false, error: error.message }); return }
    set({ messages: data ?? [], loading: false })
  },

  // ── realtime ──────────────────────────────────────────────────────────────
  subscribe: (userId, role) => {
    const { _channel } = get()
    if (_channel) supabase.removeChannel(_channel)

    const filterStr = role === 'child' ? `target_child_id=eq.${userId}` : undefined

    const channel = supabase
      .channel('messages-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', ...(filterStr ? { filter: filterStr } : {}) },
        ({ eventType, new: next, old: prev }) => {
          if (eventType === 'INSERT') {
            set(s => {
              if (s.messages.some(m => m.id === next.id)) return s // already added optimistically
              return { messages: [next, ...s.messages] }
            })
          } else if (eventType === 'DELETE') {
            set(s => ({ messages: s.messages.filter(m => m.id !== prev.id) }))
          }
        }
      )
      .subscribe()

    set({ _channel: channel })
  },

  unsubscribe: () => {
    const { _channel } = get()
    if (_channel) { supabase.removeChannel(_channel); set({ _channel: null }) }
  },

  // ── post (parents only) ───────────────────────────────────────────────────
  postMessage: async ({ content, type, targetChildId, createdBy }) => {
    const { data, error } = await supabase
      .from('messages')
      .insert({ content, type, target_child_id: targetChildId, created_by: createdBy })
      .select()
      .single()

    if (!error) set(s => ({ messages: [data, ...s.messages] }))
    return { error }
  },

  // ── delete (parents only, optimistic) ────────────────────────────────────
  deleteMessage: async (id) => {
    const backup = get().messages.find(m => m.id === id)
    set(s => ({ messages: s.messages.filter(m => m.id !== id) }))
    const { error } = await supabase.from('messages').delete().eq('id', id)
    if (error && backup) set(s => ({ messages: [backup, ...s.messages] }))
    return { error }
  },
}))

export default useMessagesStore
