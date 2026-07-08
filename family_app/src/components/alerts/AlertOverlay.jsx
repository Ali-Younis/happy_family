import { Bell, Trophy } from 'lucide-react'
import useAlertsStore from '../../stores/alertsStore'

export default function AlertOverlay({ alert, profile }) {
  const { acknowledge } = useAlertsStore()
  const accentColor     = profile?.avatar_color ?? '#6366f1'

  // Messages starting with 🏆 are rewards — show a celebration style
  const isReward      = alert.message.startsWith('🏆')
  const displayMsg    = isReward ? alert.message.slice(1).trim() : alert.message
  const bgColor       = isReward ? '#f59e0b' : accentColor
  const iconBgColor   = isReward ? '#fef3c7' : `${accentColor}22`

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-5"
      style={{ backgroundColor: `${bgColor}cc` }}
    >
      <div className={[
        'w-full max-w-sm bg-white rounded-3xl p-8 flex flex-col items-center gap-6 text-center shadow-2xl',
        isReward ? 'animate-pop' : '',
      ].join(' ')}>

        {/* Icon */}
        <div
          className="w-24 h-24 rounded-full flex items-center justify-center animate-pulse"
          style={{ backgroundColor: iconBgColor }}
        >
          {isReward
            ? <Trophy size={48} className="text-yellow-500" />
            : <Bell   size={48} style={{ color: accentColor }} />
          }
        </div>

        {/* Stars for rewards */}
        {isReward && (
          <div className="flex gap-1 -mt-2 text-2xl">
            {['⭐','🌟','⭐','🌟','⭐'].map((s, i) => (
              <span key={i} className="animate-bounce" style={{ animationDelay: `${i * 0.1}s` }}>
                {s}
              </span>
            ))}
          </div>
        )}

        {/* Message */}
        <div className="space-y-1">
          <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
            {isReward ? `Great job, ${profile?.name}!` : `Message for ${profile?.name}`}
          </p>
          <p className="text-2xl font-bold text-gray-900 leading-snug">{displayMsg}</p>
        </div>

        {/* Acknowledge button */}
        <button
          onClick={() => acknowledge(alert.id)}
          className="w-full h-16 rounded-2xl text-white font-bold text-xl tracking-wide transition-all duration-150 active:scale-95 shadow-lg"
          style={{ backgroundColor: bgColor }}
        >
          {isReward ? 'Thanks! 🎉' : 'Got it! ✓'}
        </button>
      </div>
    </div>
  )
}
