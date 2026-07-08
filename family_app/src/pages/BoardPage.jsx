import { useState, useMemo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import useMessagesStore from '../stores/messagesStore'
import AvatarBubble from '../components/layout/AvatarBubble'
import PostMessageModal from '../components/board/PostMessageModal'

const TYPE_META = {
  note:     { emoji: '📝', label: 'Note',     bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-700'   },
  praise:   { emoji: '🌟', label: 'Praise',   bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700' },
  reminder: { emoji: '🔔', label: 'Reminder', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-700' },
}

function formatDate(iso) {
  const d = new Date(iso)
  return d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' }) +
    ' · ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function MessageCard({ message, isParent }) {
  const { deleteMessage } = useMessagesStore()
  const meta = TYPE_META[message.type] ?? TYPE_META.note

  return (
    <div className={`rounded-2xl border-2 p-4 ${meta.bg} ${meta.border} flex gap-3 items-start`}>
      <span className="text-2xl shrink-0 mt-0.5">{meta.emoji}</span>
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${meta.text}`}>{meta.label}</p>
        <p className="text-sm font-medium text-gray-800 leading-relaxed">{message.content}</p>
        <p className="text-xs text-gray-400 mt-2">{formatDate(message.created_at)}</p>
      </div>
      {isParent && (
        <button onClick={() => deleteMessage(message.id)}
          className="p-1.5 rounded-xl text-gray-300 hover:text-red-400 hover:bg-white/60 transition-colors shrink-0">
          <Trash2 size={15} />
        </button>
      )}
    </div>
  )
}

export default function BoardPage() {
  const { profile, allProfiles } = useAuthStore()
  const { messages, loading } = useMessagesStore()
  const [showModal, setShowModal]       = useState(false)
  const [selectedChild, setSelectedChild] = useState(null)

  const isParent = profile?.role === 'parent'
  const children = allProfiles.filter(p => p.role === 'child')

  // For parents: default to first child
  const activeChildId = useMemo(() => {
    if (!isParent) return profile?.id
    return selectedChild ?? children[0]?.id ?? null
  }, [isParent, selectedChild, children, profile])

  const activeChild = allProfiles.find(p => p.id === activeChildId)
  const boardMessages = messages.filter(m => m.target_child_id === activeChildId)

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">

      {/* ── Parent: child selector ── */}
      {isParent && children.length > 0 && (
        <div className="px-4 pt-4 pb-2">
          <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
            {children.map(child => {
              const isActive = child.id === activeChildId
              return (
                <button key={child.id} onClick={() => setSelectedChild(child.id)}
                  className={['flex flex-col items-center gap-1 shrink-0 p-2 rounded-2xl border-2 transition-all duration-150',
                    isActive ? 'border-indigo-400 bg-indigo-50' : 'border-transparent',
                  ].join(' ')}>
                  <AvatarBubble profile={child} size="md" />
                  <span className="text-xs font-semibold text-gray-600 max-w-[52px] truncate">{child.name}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* ── Board header ── */}
      {activeChild && (
        <div className="px-4 py-2 flex items-center gap-2">
          {!isParent && <AvatarBubble profile={activeChild} size="sm" />}
          <p className="text-sm font-semibold text-gray-600">
            {isParent ? `${activeChild.name}'s board` : 'Your board'}
          </p>
          <span className="text-xs text-gray-400 ml-auto">
            {boardMessages.length} {boardMessages.length === 1 ? 'message' : 'messages'}
          </span>
        </div>
      )}

      {/* ── Messages list ── */}
      <div className="flex-1 overflow-y-auto px-4 pb-28 space-y-3">
        {boardMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-center">
            <span className="text-5xl">📋</span>
            <h2 className="text-lg font-bold text-gray-700">Board is empty</h2>
            <p className="text-sm text-gray-400">
              {isParent ? 'Tap ＋ to post a note, praise, or reminder.' : 'No messages from your parents yet.'}
            </p>
          </div>
        ) : (
          boardMessages.map(msg => (
            <MessageCard key={msg.id} message={msg} isParent={isParent} />
          ))
        )}
      </div>

      {/* ── Parent FAB ── */}
      {isParent && (
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-24 right-4 w-14 h-14 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-200 flex items-center justify-center transition-all duration-150 active:scale-90 z-10"
          aria-label="Post message"
        >
          <Plus size={28} />
        </button>
      )}

      {showModal && (
        <PostMessageModal
          defaultChildId={activeChildId}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  )
}
