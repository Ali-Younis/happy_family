import { CheckCircle2, Circle } from 'lucide-react'
import AvatarBubble from '../layout/AvatarBubble'

export default function ChildStatusCard({ child, routines, onAlert }) {
  const total     = routines.length
  const completed = routines.filter(r => r.is_completed).length
  const pct       = total > 0 ? Math.round((completed / total) * 100) : 0
  const allDone   = total > 0 && completed === total

  return (
    <div className={[
      'bg-white rounded-2xl p-4 shadow-sm border-2 transition-all duration-300',
      allDone ? 'border-green-200 bg-green-50/30' : 'border-transparent',
    ].join(' ')}>

      {/* Header row */}
      <div className="flex items-center gap-3 mb-3">
        <AvatarBubble profile={child} size="md" />
        <div className="flex-1 min-w-0">
          <p className="font-bold text-gray-800">{child.name}</p>
          <p className="text-xs text-gray-400">
            {total === 0 ? 'No routines assigned' : `${completed} of ${total} done`}
          </p>
        </div>
        {allDone && <span className="text-2xl">🌟</span>}
      </div>

      {/* Progress bar + routine dots */}
      {total > 0 && (
        <>
          <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden mb-2">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width:           `${pct}%`,
                backgroundColor: allDone ? '#22c55e' : (child.avatar_color ?? '#6366f1'),
              }}
            />
          </div>
          <div className="flex gap-1.5 flex-wrap mb-3">
            {routines.map(r => (
              r.is_completed
                ? <CheckCircle2 key={r.id} size={14} className="text-green-500" title={r.title} />
                : <Circle       key={r.id} size={14} className="text-gray-300"  title={r.title} />
            ))}
          </div>
        </>
      )}

      {/* Quick-action buttons */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => onAlert(child, false)}
          className="flex-1 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-600 transition-colors active:scale-95"
        >
          📣 Alert
        </button>
        <button
          type="button"
          onClick={() => onAlert(child, true)}
          className="flex-1 h-9 rounded-xl bg-yellow-50 hover:bg-yellow-100 text-xs font-semibold text-yellow-700 transition-colors active:scale-95"
        >
          🏆 Reward
        </button>
      </div>
    </div>
  )
}
