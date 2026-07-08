import { useMemo, useState } from 'react'
import { Plus, RefreshCw, CheckCircle2 } from 'lucide-react'
import useAuthStore from '../stores/authStore'
import useRoutinesStore from '../stores/routinesStore'
import RoutineCard from '../components/routines/RoutineCard'
import AddRoutineModal from '../components/routines/AddRoutineModal'
import AvatarBubble from '../components/layout/AvatarBubble'

export default function RoutinesPage() {
  const { profile, allProfiles } = useAuthStore()
  const { routines, loading, resetAll } = useRoutinesStore()
  const [showModal, setShowModal] = useState(false)

  const isParent = profile?.role === 'parent'

  const profilesMap = useMemo(() => {
    const all = [...allProfiles]
    if (profile && !all.find(p => p.id === profile.id)) all.push(profile)
    return Object.fromEntries(all.map(p => [p.id, p]))
  }, [allProfiles, profile])

  // ════════════════════════════════════════════════════
  //  PARENT VIEW  —  grouped by child with add + reset
  // ════════════════════════════════════════════════════
  if (isParent) {
    const children       = allProfiles.filter(p => p.role === 'child')
    const totalCompleted = routines.filter(r => r.is_completed).length
    const totalCount     = routines.length

    return (
      <div className="p-4 space-y-5 pb-10">

        {/* Progress summary */}
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500 font-medium">
              {totalCompleted} / {totalCount} done today
            </p>
            <div className="mt-1.5 h-2 w-44 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-green-400 rounded-full transition-all duration-500"
                style={{ width: totalCount ? `${(totalCompleted / totalCount) * 100}%` : '0%' }}
              />
            </div>
          </div>
          <button
            onClick={resetAll}
            className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 py-2 px-3 rounded-xl hover:bg-gray-100 transition-colors"
          >
            <RefreshCw size={13} />
            Reset all
          </button>
        </div>

        {/* Per-child sections */}
        {children.length === 0 ? (
          <div className="text-center py-14 text-gray-400 text-sm">
            No children accounts yet. Ask them to sign up!
          </div>
        ) : (
          children.map(child => {
            const childRoutines = routines.filter(r => r.assigned_to === child.id)
            const childDone     = childRoutines.filter(r => r.is_completed).length
            return (
              <div key={child.id} className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <AvatarBubble profile={child} size="sm" />
                  <span className="font-bold text-gray-700">{child.name}</span>
                  <span className="ml-auto text-xs text-gray-400 tabular-nums">
                    {childDone}/{childRoutines.length}
                  </span>
                </div>
                {childRoutines.length === 0 ? (
                  <p className="text-xs text-gray-400 italic pl-11">No routines assigned yet.</p>
                ) : (
                  childRoutines.map(r => (
                    <RoutineCard key={r.id} routine={r} profilesMap={profilesMap} isParent />
                  ))
                )}
              </div>
            )
          })
        )}

        {/* Floating Add button */}
        <button
          onClick={() => setShowModal(true)}
          className="fixed bottom-24 right-4 w-14 h-14 bg-indigo-500 hover:bg-indigo-600 text-white rounded-full shadow-lg shadow-indigo-200 flex items-center justify-center transition-all duration-150 active:scale-90 z-10"
          aria-label="Add routine"
        >
          <Plus size={28} />
        </button>

        {showModal && <AddRoutineModal onClose={() => setShowModal(false)} />}
      </div>
    )
  }

  // ════════════════════════════════════════════════════
  //  CHILD VIEW  —  personal checklist
  // ════════════════════════════════════════════════════
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  if (routines.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center gap-3">
        <span className="text-6xl">⭐</span>
        <h2 className="text-xl font-bold text-gray-700">No routines yet!</h2>
        <p className="text-sm text-gray-400 leading-relaxed">
          Ask a parent to add your daily tasks.
        </p>
      </div>
    )
  }

  const incomplete = routines.filter(r => !r.is_completed)
  const done       = routines.filter(r =>  r.is_completed)
  const allDone    = routines.length > 0 && incomplete.length === 0

  return (
    <div className="p-4 space-y-4 pb-8">

      {allDone && (
        <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle2 size={30} className="text-green-500 shrink-0" />
          <div>
            <p className="font-bold text-green-700 text-base">Amazing — all done! 🎉</p>
            <p className="text-xs text-green-600 mt-0.5">You finished everything today!</p>
          </div>
        </div>
      )}

      {incomplete.length > 0 && (
        <div className="space-y-2.5">
          {incomplete.map(r => (
            <RoutineCard key={r.id} routine={r} profilesMap={profilesMap} isParent={false} />
          ))}
        </div>
      )}

      {done.length > 0 && (
        <div className="space-y-2.5">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest pl-1 pt-2">
            Completed ✓
          </p>
          {done.map(r => (
            <RoutineCard key={r.id} routine={r} profilesMap={profilesMap} isParent={false} />
          ))}
        </div>
      )}
    </div>
  )
}
