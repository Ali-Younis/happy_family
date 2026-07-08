// Service worker — processed by vite-plugin-pwa (injectManifest mode)
// Handles: Workbox precaching + Web Push API (no Firebase needed)

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching'
import { clientsClaim } from 'workbox-core'

// ── Workbox ───────────────────────────────────────────────────────────────────
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
clientsClaim()
self.skipWaiting()

// ── Web Push: background notification display ─────────────────────────────────
self.addEventListener('push', (event) => {
  if (!event.data) return

  let payload = {}
  try { payload = event.data.json() } catch { payload = { body: event.data.text() } }

  const title   = payload.title ?? 'Family Hub'
  const options = {
    body:        payload.body ?? '',
    icon:        '/icon.svg',
    badge:       '/icon.svg',
    tag:         'familyhub-alert',
    renotify:    true,
    requireInteraction: true,        // stay visible until tapped
    vibrate:     [300, 100, 300, 100, 300],
    silent:      false,              // play the OS notification sound
    data:        { url: payload.url ?? '/' },
  }

  event.waitUntil(
    self.registration.showNotification(title, options)
  )
})

// ── Notification click: focus or open the app ────────────────────────────────
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      const target = event.notification.data?.url ?? '/'
      const existing = list.find(c => c.url.includes(self.location.origin))
      if (existing) {
        existing.focus()
        existing.navigate(target)
      } else {
        clients.openWindow(target)
      }
    })
  )
})

