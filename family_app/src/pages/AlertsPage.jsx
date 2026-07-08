import { useState } from 'react'
import { Plus, Bell, CheckCircle2, Clock, Trash2 } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import useAlertsStore from '../stores/alertsStore'
import SendAlertModal from '../components/alerts/SendAlertModal'
import AvatarBubble from '../components/layout/AvatarBubble'

function formatTime(iso) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function AlertsPage() {
  const { profile, allProfiles } = useAuthStore()
  const { alerts, loading, deleteAlert } = useAlertsStore()
  const [showModal, setShowModal] = useState(false)

  const isParent = profile?.role === 'parent'

  const profilesMap = Object.fromEntries(
    [...allProfiles, ...(profile ? [profile] : [])].map(p => [p.id, p])
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 rounded-full border-4 border-amber-400 border-t-transparent animate-spin" />
      </div>
    )
  }

  // ── Child view ─────────────────────────────────────────────────────────────
  if (!isParent) {
    return (
      <div className="p-4 space-y-3 pb-8">
        {alerts.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 text-center">
            <span className="text-5xl">🔔</span>
            <h2 className="text-lg font-bold text-gray-700">No alerts yet</h2>
            <p className="text-sm text-gray-400">Messages from your parents appear here.</p>
          </div>
        ) : (
          alerts.map(alert => (
            <div
              key={alert.id}
              className={[
                'bg-white rounded-2xl p-4 shadow-sm border-2 flex gap-3 items-start transition-opacity',
                alert.status === 'unread'
                  ? 'border-amber-300'
                  : 'border-gray-100 opacity-60',
              ].join(' ')}
            >
              <div className={[
                'w-10 h-10 rounded-xl flex items-center justify-center shrink-0',
                alert.status === 'unread' ? 'bg-amber-100' : 'bg-gray-100',
              ].join(' ')}>
                {alert.status === 'acknowledged'
                  ? <CheckCircle2 size={20} className="text-green-500" />
                  : <Bell         size={20} className="text-amber-500" />
                }
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 leading-snug">
                  {alert.message}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock size={11} className="text-gray-400" />
                  <span className="text-xs text-gray-400">{formatTime(alert.created_at)}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    )
  }

  // ── Parent view ────────────────────────────────────────────────────────────
  return (
    <div className="p-4 space-y-3 pb-10">
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3 text-center">
          <span className="text-5xl">📣</span>
          <h2 className="text-lg font-bold text-gray-700">No alerts sent yet</h2>
          <p className="text-sm text-gray-400">Tap ＋ to send a child an instant alert.</p>
        </div>
      ) : (
        alerts.map(alert => {
          const child = profilesMap[alert.target_child_id]
          return (
            <div
              key={alert.id}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 flex gap-3 items-center"
            >
              <AvatarBubble profile={child} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                  {alert.message}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className={[
                    'text-xs font-semibold px-2 py-0.5 rounded-full',
                    alert.status === 'acknowledged'
                      ? 'bg-green-100 text-green-600'
                      : 'bg-amber-100 text-amber-600',
                  ].join(' ')}>
                    {alert.status === 'acknowledged' ? '✓ Seen' : '• Unread'}
                  </span>
                  <span className="text-xs text-gray-400">{formatTime(alert.created_at)}</span>
                </div>
              </div>
              <button
                onClick={() => deleteAlert(alert.id)}
                className="p-2 rounded-xl text-gray-300 hover:text-red-400 hover:bg-red-50 transition-colors shrink-0"
                aria-label="Delete alert"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )
        })
      )}

      {/* Floating send button */}
      <button
        onClick={() => setShowModal(true)}
        className="fixed bottom-24 right-4 w-14 h-14 bg-amber-500 hover:bg-amber-600 text-white rounded-full shadow-lg shadow-amber-200 flex items-center justify-center transition-all duration-150 active:scale-90 z-10"
        aria-label="Send alert"
      >
        <Plus size={28} />
      </button>

      {showModal && <SendAlertModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
