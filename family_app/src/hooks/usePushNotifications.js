import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

// Convert the VAPID public key from base64url to a Uint8Array
function urlBase64ToUint8Array(b64) {
  const padding = '='.repeat((4 - (b64.length % 4)) % 4)
  const base64  = (b64 + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw     = atob(base64)
  return Uint8Array.from([...raw].map(c => c.charCodeAt(0)))
}

export default function usePushNotifications(profile) {
  const [permission, setPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  )

  const register = useCallback(async () => {
    if (!profile?.id || !VAPID_PUBLIC_KEY) return
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return

    try {
      const registration = await navigator.serviceWorker.ready

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly:      true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
      })

      await supabase.from('push_subscriptions').upsert(
        {
          profile_id:   profile.id,
          endpoint:     subscription.endpoint,
          subscription: subscription.toJSON(),
        },
        { onConflict: 'profile_id,endpoint' }
      )
    } catch (err) {
      console.warn('Push subscription failed:', err.message)
    }
  }, [profile?.id])

  const requestPermission = useCallback(async () => {
    if (typeof Notification === 'undefined') return
    const perm = await Notification.requestPermission()
    setPermission(perm)
    if (perm === 'granted') register()
  }, [register])

  useEffect(() => {
    if (permission === 'granted') register()
  }, [permission, register])

  return { permission, requestPermission }
}
