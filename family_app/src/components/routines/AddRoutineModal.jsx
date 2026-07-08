import { useState } from 'react'
import { X } from 'lucide-react'
import useRoutinesStore from '../../stores/routinesStore'
import useAuthStore from '../../stores/authStore'
import Button from '../ui/Button'
import Input from '../ui/Input'
import AvatarBubble from '../layout/AvatarBubble'

const DURATIONS = [5, 10, 15, 20, 30, 45, 60]

export default function AddRoutineModal({ onClose }) {
  const { allProfiles, profile } = useAuthStore()
  const { createRoutine } = useRoutinesStore()

  const children = allProfiles.filter(p => p.role === 'child')

  const [form, setForm] = useState({
    title:           '',
    assignedTo:      children[0]?.id ?? '',
    durationMinutes: 15,
  })
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  const update = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim())  { setError('Please enter a task name');   return }
    if (!form.assignedTo)    { setError('Please select a child');       return }

    setLoading(true)
    const { error } = await createRoutine({
      title:           form.title.trim(),
      assignedTo:      form.assignedTo,
      durationMinutes: form.durationMinutes,
      createdBy:       profile.id,
    })
    setLoading(false)

    if (error) { setError(error.message); return }
    onClose()
  }

  return (
    // Backdrop
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end justify-center p-4"
      onClick={onClose}
    >
      {/* Sheet */}
      <div
        className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-5 shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">New Routine</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
            aria-label="Close"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>

          <Input
            label="Task name"
            placeholder="e.g. Brush teeth, Pack school bag…"
            value={form.title}
            onChange={e => update('title', e.target.value)}
            autoFocus
          />

          {/* Assign to child */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Assign to</p>
            {children.length === 0
              ? <p className="text-sm text-gray-400 italic">No children accounts found.</p>
              : (
                <div className="flex gap-3 flex-wrap">
                  {children.map(child => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => update('assignedTo', child.id)}
                      className={[
                        'flex flex-col items-center gap-1.5 p-2.5 rounded-2xl border-2 transition-all duration-150',
                        form.assignedTo === child.id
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

          {/* Duration picker */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-gray-700">Duration</p>
            <div className="flex gap-2 flex-wrap">
              {DURATIONS.map(d => (
                <button
                  key={d}
                  type="button"
                  onClick={() => update('durationMinutes', d)}
                  className={[
                    'h-9 px-3 rounded-xl text-sm font-semibold transition-all duration-150',
                    form.durationMinutes === d
                      ? 'bg-indigo-500 text-white shadow-sm'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
                  ].join(' ')}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">{error}</p>
          )}

          <Button type="submit" fullWidth size="lg" loading={loading}>
            Add Routine
          </Button>
        </form>
      </div>
    </div>
  )
}
