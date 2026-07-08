import { Home, CheckSquare, Bell, MessageSquare, UserCircle } from 'lucide-react'
import useAuthStore from '../../stores/authStore'

const TABS = [
  { id: 'home',     Icon: Home,          label: 'Home'     },
  { id: 'routines', Icon: CheckSquare,   label: 'Routines' },
  { id: 'alerts',   Icon: Bell,          label: 'Alerts'   },
  { id: 'board',    Icon: MessageSquare, label: 'Board'    },
  { id: 'me',       Icon: UserCircle,    label: 'Me'       },
]

export default function BottomNav({ active, onChange, unreadAlerts = 0 }) {
  const { profile } = useAuthStore()
  const accentColor = profile?.avatar_color ?? '#6366f1'

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 z-20"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {TABS.map(({ id, Icon, label }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              onClick={() => onChange(id)}
              className="flex flex-col items-center justify-center gap-0.5 flex-1 h-full relative"
            >
              {/* Unread badge on Alerts */}
              {id === 'alerts' && unreadAlerts > 0 && (
                <span className="absolute top-2.5 right-[calc(50%-18px)] w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none">
                  {unreadAlerts > 9 ? '9+' : unreadAlerts}
                </span>
              )}
              <Icon
                size={24}
                style={isActive ? { color: accentColor } : {}}
                className={isActive ? '' : 'text-gray-300'}
              />
              <span
                className="text-[11px] font-semibold"
                style={isActive ? { color: accentColor } : { color: '#d1d5db' }}
              >
                {label}
              </span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
