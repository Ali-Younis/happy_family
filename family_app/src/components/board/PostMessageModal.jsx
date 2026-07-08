import { useState } from 'react'
import { X } from 'lucide-react'
import useMessagesStore from '../../stores/messagesStore'
import useAuthStore from '../../stores/authStore'
import Button from '../ui/Button'
import AvatarBubble from '../layout/AvatarBubble'

const TYPES = [
  { value: 'note',     emoji: '📝', label: 'Note',     bg: 'bg-blue-50',   ring: 'ring-blue-400'   },
  { value: 'praise',   emoji: '🌟', label: 'Praise',   bg: 'bg-yellow-50', ring: 'ring-yellow-400' },
  { value: 'reminder', emoji: '🔔', label: 'Reminder', bg: 'bg-orange-50', ring: 'ring-orange-400' },
]

export default function PostMessageModal({ defaultChildId, onClose }) {
  const { allProfiles, profile } = useAuthStore()
  const { postMessage } = useMessagesStore()

  const children = allProfiles.filter(p => p.role === 'child')

  const [form, setForm] = useState({
    targetChildId: defaultChildId ?? children[0]?.id ?? '',
    content:       '',
    type:          'note',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const update = (key, val) => { setForm(p => ({ ...p, [key]: val })); setError('') }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.targetChildId) { setError('Select a child');   return }
    if (!form.content.trim()) { setError('Write a message'); return }

    setLoading(true)
    const { error } = await postMessage({
      content:       form.content.trim(),
      type:          form.type,
      targetChildId: form.targetChildId,
      createdBy:     profile.id,
    })
    setLoading(false)
    if (error) { setError(error.message); return }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4" onClick={onClose}>
      <div className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-5 shadow-2xl" onClick={e => e.stopPropagation()}>

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Post to Board</h2>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          {/* Child selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">For</p>
            <div className="flex gap-3 flex-wrap">
              {children.map(child => (
                <button key={child.id} type="button" onClick={() => update('targetChildId', child.id)}
                  className={['flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all duration-150',
                    form.targetChildId === child.id ? 'border-indigo-500 bg-indigo-50' : 'border-gray-100',
                  ].join(' ')}>
                  <AvatarBubble profile={child} size="md" />
                  <span className="text-xs font-semibold text-gray-600 max-w-[56px] truncate">{child.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Message type */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Type</p>
            <div className="flex gap-2">
              {TYPES.map(t => (
                <button key={t.value} type="button" onClick={() => update('type', t.value)}
                  className={['flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-150 flex items-center justify-center gap-1',
                    form.type === t.value ? `${t.bg} ring-2 ${t.ring}` : 'bg-gray-100 text-gray-500',
                  ].join(' ')}>
                  {t.emoji} {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message content */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">Message</label>
            <textarea rows={3} placeholder="Write something…"
              value={form.content} onChange={e => update('content', e.target.value)}
              className="w-full rounded-2xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none p-3 text-sm text-gray-900 resize-none transition-colors placeholder:text-gray-400"
            />
          </div>

          {error && <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>}

          <Button type="submit" fullWidth size="lg" loading={loading}>Post Message</Button>
        </form>
      </div>
    </div>
  )
}
