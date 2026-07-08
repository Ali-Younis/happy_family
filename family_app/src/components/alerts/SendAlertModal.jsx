import { useState } from 'react'
import { X, Zap } from 'lucide-react'
import useAlertsStore from '../../stores/alertsStore'
import useAuthStore from '../../stores/authStore'
import Button from '../ui/Button'
import AvatarBubble from '../layout/AvatarBubble'

const QUICK_MESSAGES = [
  'Time to focus! 🎯',
  'Come to dinner! 🍽️',
  'Homework time! 📚',
  'Get ready now! 🏃',
  'Put your phone down! 📵',
  'Time for bed! 🌙',
]

const REWARD_MESSAGES = [
  '🏆 Amazing work today!',
  '🏆 I\'m so proud of you!',
  '🏆 You crushed it! 🌟',
  '🏆 You\'re a superstar! ⭐',
  '🏆 Fantastic effort! 🎉',
  '🏆 Keep up the great work!',
]

export default function SendAlertModal({ onClose, defaultChildId, defaultReward = false }) {
  const { allProfiles, profile } = useAuthStore()
  const { send } = useAlertsStore()

  const children = allProfiles.filter(p => p.role === 'child')
  const isRewardMode = defaultReward

  const [form, setForm] = useState({
    targetChildId: defaultChildId ?? children[0]?.id ?? '',
    message:       defaultReward ? REWARD_MESSAGES[0] : '',
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const update = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setError('')
  }

  const handleSend = async (e) => {
    e.preventDefault()
    if (!form.targetChildId) { setError('Select a child');    return }
    if (!form.message.trim()) { setError('Write a message');   return }

    setLoading(true)
    const { error } = await send({
      message:       form.message.trim(),
      targetChildId: form.targetChildId,
      createdBy:     profile.id,
    })
    setLoading(false)

    if (error) { setError(error.message); return }
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-5 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {isRewardMode ? '🏆 Send Reward' : 'Send Alert'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSend} className="space-y-4" noValidate>

          {/* Child selector */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Send to</p>
            {children.length === 0
              ? <p className="text-sm text-gray-400 italic">No children accounts found.</p>
              : (
                <div className="flex gap-3 flex-wrap">
                  {children.map(child => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => update('targetChildId', child.id)}
                      className={[
                        'flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all duration-150',
                        form.targetChildId === child.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-100 hover:border-gray-200',
                      ].join(' ')}
                    >
                      <AvatarBubble profile={child} size="md" />
                      <span className="text-xs font-semibold text-gray-600 max-w-[56px] truncate">
                        {child.name}
                      </span>
                    </button>
                  ))}
                </div>
              )
            }
          </div>

          {/* Quick message templates */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">
              {isRewardMode ? 'Reward messages' : 'Quick messages'}
            </p>
            <div className="flex gap-2 flex-wrap">
              {(isRewardMode ? REWARD_MESSAGES : QUICK_MESSAGES).map(msg => (
                <button
                  key={msg}
                  type="button"
                  onClick={() => update('message', msg)}
                  className={[
                    'py-1.5 px-3 rounded-xl text-xs font-medium transition-all duration-150',
                    form.message === msg
                      ? isRewardMode ? 'bg-yellow-500 text-white shadow-sm' : 'bg-amber-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                  ].join(' ')}
                >
                  {msg}
                </button>
              ))}
            </div>
          </div>

          {/* Custom message textarea */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-gray-700">
              Or type your own
            </label>
            <textarea
              rows={3}
              placeholder="Write your message…"
              value={form.message}
              onChange={e => update('message', e.target.value)}
              className="w-full rounded-2xl border-2 border-gray-200 focus:border-indigo-500 focus:outline-none p-3 text-sm text-gray-900 resize-none transition-colors placeholder:text-gray-400"
            />
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            {isRewardMode ? <><span>🏆</span> Send Reward</> : <><Zap size={18} /> Send Alert</>}
          </Button>
        </form>
      </div>
    </div>
  )
}
