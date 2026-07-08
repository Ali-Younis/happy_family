import { useState } from 'react'
import { LogOut, UserPlus, Hash } from 'lucide-react'
import useAuthStore, { AVATAR_COLORS } from '../stores/authStore'
import AvatarBubble from '../components/layout/AvatarBubble'
import Button from '../components/ui/Button'
import CreateChildModal from '../components/parent/CreateChildModal'

export default function ProfilePage() {
  const { profile, signOut, updateProfile, allProfiles } = useAuthStore()
  const [showAddChild, setShowAddChild] = useState(false)

  const isParent = profile?.role === 'parent'
  const children = allProfiles.filter(p => p.role === 'child')

  return (
    <div className="p-4 space-y-5 pb-8">

      {/* ── Avatar + name ── */}
      <div className="flex flex-col items-center gap-3 pt-4 pb-2">
        <AvatarBubble profile={profile} size="xl" />
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900">{profile?.name}</h2>
          <p className="text-sm text-gray-400 capitalize mt-0.5">{profile?.role}</p>
        </div>
      </div>

      {/* ── Colour picker ── */}
      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
        <p className="text-sm font-semibold text-gray-700">Change your colour</p>
        <div className="flex gap-3 flex-wrap">
          {AVATAR_COLORS.map(color => (
            <button
              key={color}
              type="button"
              onClick={() => updateProfile({ avatar_color: color })}
              style={{ backgroundColor: color }}
              className={[
                'w-10 h-10 rounded-full transition-all duration-150',
                profile?.avatar_color === color
                  ? 'scale-110 ring-4 ring-offset-2 ring-gray-400'
                  : 'opacity-60 hover:opacity-100 hover:scale-105',
              ].join(' ')}
            />
          ))}
        </div>
      </div>

      {/* ── My Kids (parents only) ── */}
      {isParent && (
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-700">My Kids</p>
            <button
              onClick={() => setShowAddChild(true)}
              className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 py-1 px-2.5 rounded-xl hover:bg-indigo-50 transition-colors"
            >
              <UserPlus size={14} />
              Add Child
            </button>
          </div>

          {children.length === 0 ? (
            <p className="text-sm text-gray-400 italic">
              No children added yet. Tap "Add Child" to create their account.
            </p>
          ) : (
            <div className="space-y-2">
              {children.map(child => (
                <div
                  key={child.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-2xl"
                >
                  <AvatarBubble profile={child} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm">{child.name}</p>
                    {child.login_code && (
                      <div className="flex items-center gap-1 mt-0.5">
                        <Hash size={11} className="text-gray-400" />
                        <span className="text-xs font-mono font-bold text-gray-500 tracking-wider">
                          {child.login_code}
                        </span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-gray-400 bg-gray-200 px-2 py-0.5 rounded-full">
                    Kid
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Sign out ── */}
      <Button variant="danger" fullWidth onClick={signOut}>
        <LogOut size={18} />
        Sign Out
      </Button>

      {showAddChild && <CreateChildModal onClose={() => setShowAddChild(false)} />}
    </div>
  )
}
