import { useEffect } from 'react'
import useAuthStore from './stores/authStore'
import AuthPage from './pages/AuthPage'
import AppShell from './components/layout/AppShell'
import InstallPrompt from './components/InstallPrompt'
import usePushNotifications from './hooks/usePushNotifications'

function PushInit() {
  const { profile } = useAuthStore()
  const { permission, requestPermission } = usePushNotifications(profile)

  useEffect(() => {
    // Ask once when the user first signs in and hasn't answered yet
    if (profile && permission === 'default') {
      // Small delay so the UI settles first
      const t = setTimeout(requestPermission, 3000)
      return () => clearTimeout(t)
    }
  }, [profile?.id, permission])

  return null
}

function App() {
  const { init, loading, session } = useAuthStore()

  useEffect(() => {
    init()
  }, [init])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-12 h-12 rounded-full border-4 border-indigo-500 border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!session) return <AuthPage />

  return (
    <>
      <AppShell />
      <PushInit />
      <InstallPrompt />
    </>
  )
}

export default App
