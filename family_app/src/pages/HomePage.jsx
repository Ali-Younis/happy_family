import { useMemo, useState } from 'react'
import useAuthStore from '../stores/authStore'
import useRoutinesStore from '../stores/routinesStore'
import useAlertsStore from '../stores/alertsStore'
import ChildStatusCard from '../components/dashboard/ChildStatusCard'
import SendAlertModal from '../components/alerts/SendAlertModal'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function HomePage() {
  const { profile, allProfiles } = useAuthStore()
  const { routines }             = useRoutinesStore()
  const { alerts }               = useAlertsStore()
  const [alertTarget, setAlertTarget] = useState(null) // { child, isReward }

  const isParent    = profile?.role === 'parent'
  const accentColor = profile?.avatar_color ?? '#6366f1'
  const children    = allProfiles.filter(p => p.role === 'child')

  // Routines grouped by child id (parent use)
  const routinesByChild = useMemo(
    () => Object.fromEntries(children.map(c => [c.id, routines.filter(r => r.assigned_to === c.id)])),
    [children, routines]
  )

  // Child's own progress
  const myRoutines  = routines.filter(r => r.assigned_to === profile?.id)
  const myDone      = myRoutines.filter(r => r.is_completed).length
  const myTotal     = myRoutines.length
  const myPct       = myTotal > 0 ? Math.round((myDone / myTotal) * 100) : 0
  const allDone     = myTotal > 0 && myDone === myTotal

  // Family stats (parent use)
  const totalDone    = routines.filter(r => r.is_completed).length
  const totalCount   = routines.length
  const unreadAlerts = alerts.filter(a => a.status === 'unread').length

  const motivation = allDone                ? "You're done! Amazing work today! 🎉"
    : myTotal === 0                         ? 'Check Routines to see your tasks!'
    : myPct >= 75                           ? 'Almost there — keep going! 💪'
    : myPct >= 50                           ? "You're halfway through! 🚀"
    : myPct > 0                             ? 'Great start! Keep it up! ⚡'
    :                                         'Tap a routine to check it off! ✅'

  // ── PARENT DASHBOARD ─────────────────────────────────────────────────────
  if (isParent) {
    return (
      <div className="p-4 space-y-4 pb-8">

        {/* Welcome + family stats */}
        <div
          className="rounded-3xl p-5 text-white shadow-lg"
          style={{ backgroundColor: accentColor }}
        >
          <p className="text-white/70 text-sm font-medium">{getGreeting()},</p>
          <h2 className="text-2xl font-bold mt-0.5">{profile?.name} 👋</h2>
          <div className="flex gap-3 mt-3">
            <div className="bg-white/20 rounded-2xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{totalDone}/{totalCount}</p>
              <p className="text-xs text-white/80">Routines done</p>
            </div>
            <div className="bg-white/20 rounded-2xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{unreadAlerts}</p>
              <p className="text-xs text-white/80">Unread alerts</p>
            </div>
            <div className="bg-white/20 rounded-2xl px-4 py-2 text-center">
              <p className="text-2xl font-bold">{children.length}</p>
              <p className="text-xs text-white/80">Kids</p>
            </div>
          </div>
        </div>

        {/* Per-child status cards */}
        {children.length === 0 ? (
          <div className="bg-white rounded-2xl p-5 text-center text-sm text-gray-400">
            No children accounts yet.
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Your Kids Today
            </p>
            {children.map(child => (
              <ChildStatusCard
                key={child.id}
                child={child}
                routines={routinesByChild[child.id] ?? []}
                onAlert={(child, isReward) => setAlertTarget({ child, isReward })}
              />
            ))}
          </div>
        )}

        {alertTarget && (
          <SendAlertModal
            defaultChildId={alertTarget.child.id}
            defaultReward={alertTarget.isReward}
            onClose={() => setAlertTarget(null)}
          />
        )}
      </div>
    )
  }

  // ── CHILD VIEW ────────────────────────────────────────────────────────────
  return (
    <div className="p-4 space-y-4 pb-8">

      {/* Welcome + progress */}
      <div
        className="rounded-3xl p-5 text-white shadow-lg"
        style={{ backgroundColor: accentColor }}
      >
        <p className="text-white/70 text-sm font-medium">{getGreeting()},</p>
        <h2 className="text-2xl font-bold mt-0.5">{profile?.name} 👋</h2>
        <p className="text-white/80 text-sm mt-1">{motivation}</p>

        {myTotal > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-xs text-white/70 mb-1">
              <span>Today's progress</span>
              <span>{myPct}%</span>
            </div>
            <div className="h-3 bg-white/30 rounded-full overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-700"
                style={{ width: `${myPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Stats cards */}
      {myTotal > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold" style={{ color: accentColor }}>{myDone}</p>
            <p className="text-xs text-gray-400 font-medium mt-0.5">Done today</p>
          </div>
          <div className="bg-white rounded-2xl p-4 shadow-sm text-center">
            <p className="text-2xl font-bold text-gray-400">{myTotal - myDone}</p>
            <p className="text-xs text-gray-400 font-medium mt-0.5">Remaining</p>
          </div>
        </div>
      )}

      {/* Unread message nudge */}
      {unreadAlerts > 0 && (
        <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex items-center gap-3">
          <span className="text-2xl">🔔</span>
          <p className="text-sm font-semibold text-amber-700">
            {unreadAlerts} new {unreadAlerts === 1 ? 'message' : 'messages'} from a parent!
          </p>
        </div>
      )}
    </div>
  )
}
