import { useState, useEffect } from 'react'
import useAuthStore from '../../stores/authStore'
import useAlertsStore from '../../stores/alertsStore'
import useRoutinesStore from '../../stores/routinesStore'
import useMessagesStore from '../../stores/messagesStore'
import AvatarBubble from './AvatarBubble'
import BottomNav from './BottomNav'
import AlertOverlay from '../alerts/AlertOverlay'
import HomePage from '../../pages/HomePage'
import RoutinesPage from '../../pages/RoutinesPage'
import AlertsPage from '../../pages/AlertsPage'
import BoardPage from '../../pages/BoardPage'
import ProfilePage from '../../pages/ProfilePage'

const PAGES = {
  home:     HomePage,
  routines: RoutinesPage,
  alerts:   AlertsPage,
  board:    BoardPage,
  me:       ProfilePage,
}

const PAGE_TITLES = {
  home:     'Family Hub',
  routines: 'Routines',
  alerts:   'Alerts',
  board:    'Board',
  me:       'My Profile',
}

export default function AppShell() {
  const [activeTab, setActiveTab] = useState('home')
  const { profile } = useAuthStore()

  const {
    alerts,
    fetch:       fetchAlerts,
    subscribe:   subscribeAlerts,
    unsubscribe: unsubscribeAlerts,
  } = useAlertsStore()

  const {
    fetch:       fetchRoutines,
    subscribe:   subscribeRoutines,
    unsubscribe: unsubscribeRoutines,
  } = useRoutinesStore()

  const {
    fetch:       fetchMessages,
    subscribe:   subscribeMessages,
    unsubscribe: unsubscribeMessages,
  } = useMessagesStore()

  // Central subscription management — one place, no duplicates
  useEffect(() => {
    if (!profile) return

    fetchRoutines(profile.id, profile.role)
    subscribeRoutines(profile.id, profile.role)

    fetchAlerts(profile.id, profile.role)
    subscribeAlerts(profile.id, profile.role)

    fetchMessages(profile.id, profile.role)
    subscribeMessages(profile.id, profile.role)

    return () => {
      unsubscribeRoutines()
      unsubscribeAlerts()
      unsubscribeMessages()
    }
  }, [profile?.id, profile?.role])

  const unreadAlerts = alerts.filter(a => a.status === 'unread')
  const firstUnread  = unreadAlerts[0] ?? null

  const PageComponent = PAGES[activeTab]

  return (
    <div
      className="min-h-screen bg-gray-50 flex flex-col max-w-lg mx-auto"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      {/* ── Header ── */}
      <header className="flex items-center justify-between px-4 py-3 bg-white border-b border-gray-100 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-gray-900">{PAGE_TITLES[activeTab]}</h1>
        <AvatarBubble
          profile={profile}
          size="sm"
          onClick={() => setActiveTab('me')}
        />
      </header>

      {/* ── Page content ── */}
      <main className="flex-1 overflow-y-auto pb-24">
        <PageComponent />
      </main>

      {/* ── Bottom navigation ── */}
      <BottomNav
        active={activeTab}
        onChange={setActiveTab}
        unreadAlerts={unreadAlerts.length}
      />

      {/* ── Full-screen overlay (children only) ── */}
      {profile?.role === 'child' && firstUnread && (
        <AlertOverlay alert={firstUnread} profile={profile} />
      )}
    </div>
  )
}
