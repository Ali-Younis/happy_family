import { useState } from 'react'
import { CheckCircle2, Circle, Trash2, Clock } from 'lucide-react'
import useRoutinesStore from '../../stores/routinesStore'

export default function RoutineCard({ routine, profilesMap, isParent }) {
  const [animating, setAnimating] = useState(false)
  const { toggleComplete, deleteRoutine } = useRoutinesStore()

  const assignedProfile = profilesMap?.[routine.assigned_to]
  const accentColor     = assignedProfile?.avatar_color ?? '#6366f1'

  const handleToggle = async () => {
    if (!routine.is_completed) {
      setAnimating(true)
      setTimeout(() => setAnimating(false), 400)
    }
    await toggleComplete(routine.id, routine.is_completed)
  }

  return (
    <div
      className={[
        'relative flex items-center gap-3 p-4 rounded-2xl border-2',
        'transition-all duration-300',
        routine.is_completed
          ? 'bg-gray-50 border-gray-100 opacity-60'
          : 'bg-white border-l-4 shadow-sm border-t-transparent border-r-transparent border-b-transparent',
        animating ? 'animate-pop' : '',
      ].join(' ')}
      style={!routine.is_completed ? { borderLeftColor: accentColor } : {}}
    >
      {/* Tap-to-complete button */}
      <button
        onClick={handleToggle}
        className="shrink-0 transition-transform duration-150 active:scale-90"
        aria-label={routine.is_completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {routine.is_completed
          ? <CheckCircle2 size={34} className="text-green-500" />
          : <Circle      size={34} style={{ color: accentColor }} />
        }
      </button>

      {/* Title + duration */}
      <div className="flex-1 min-w-0">
        <p className={[
          'font-semibold text-base leading-snug',
          routine.is_completed ? 'line-through text-gray-400' : 'text-gray-800',
        ].join(' ')}>
          {routine.title}
        </p>
        <div className="flex items-center gap-1 mt-1">
          <Clock size={11} className="text-gray-400" />
          <span className="text-xs text-gray-400">{routine.duration_minutes} min</span>
        </div>
      </div>

      {/* Delete (parents only) */}
      {isParent && (
        <button
          onClick={() => deleteRoutine(routine.id)}
          className="shrink-0 p-2 rounded-xl text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors duration-150"
          aria-label="Delete routine"
        >
          <Trash2 size={18} />
        </button>
      )}
    </div>
  )
}
