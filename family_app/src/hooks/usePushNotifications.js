import { useState, useEffect, useCallback } from 'react'
import { getToken, onMessage } from 'firebase/messaging'
import { getFirebaseMessaging } from '../lib/firebase'
import { supabase } from '../lib/supabase'

export default function usePushNotifications(profile) {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  )

  const register = useCallback(async () => {
    if (typeof Notification === 'undefined') return
    if (!profile?.id) return

    const messaging = await getFirebaseMessaging()
    if (!messaging) return  // Firebase not configured or browser unsupported

    try {
      const token = await getToken(messaging, {
        vapidKey:            import.meta.env.VITE_FIREBASE_VAPID_KEY,
        serviceWorkerRegistration: await navigator.serviceWorker.ready,
      })

      if (token) {
        await supabase
          .from('push_tokens')
          .upsert({ profile_id: profile.id, token }, { onConflict: 'profile_id,token' })
      }
    } catch (err) {
      console.warn('Push token registration failed:', err.message)
    }

    // Handle foreground messages (show as in-app toast or rely on AlertOverlay)
    onMessage(messaging, (payload) => {
      // Foreground push arrives here; the Supabase Realtime subscription already
      // handles in-app display via AlertOverlay, so we do nothing extra.
      console.log('Foreground push received:', payload.notification?.title)
    })
  }, [profile?.id])

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return
    const perm = await Notification.requestPermission()
    setPermission(perm)
    if (perm === 'granted') await register()
  }, [register])

  // Auto-register if permission was already granted (e.g. returning user)
  useEffect(() => {
    if (permission === 'granted') register()
  }, [permission, register])

  return { permission, requestPermission }
}
