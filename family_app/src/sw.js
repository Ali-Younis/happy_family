// Service worker — processed by vite-plugin-pwa (injectManifest mode)
// Handles: Workbox precaching + Firebase Cloud Messaging background push

import { precacheAndRoute, cleanupOutdatedCaches } from 'workbox-precaching'
import { clientsClaim } from 'workbox-core'

// ── Workbox ───────────────────────────────────────────────────────────────────
// self.__WB_MANIFEST is replaced at build time with the precache asset list
precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()
clientsClaim()
self.skipWaiting()

// ── Firebase Cloud Messaging (background messages only) ───────────────────────
// Only initialise if Firebase env vars are present in the build
const FCM_CONFIGURED = !!(
  import.meta.env.VITE_FIREBASE_API_KEY &&
  import.meta.env.VITE_FIREBASE_PROJECT_ID
)

if (FCM_CONFIGURED) {
  // Use the compat build via importScripts so it works reliably in all SW contexts
  importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
  importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

  // eslint-disable-next-line no-undef
  firebase.initializeApp({
    apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain:        `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.firebaseapp.com`,
    projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket:     `${import.meta.env.VITE_FIREBASE_PROJECT_ID}.appspot.com`,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId:             import.meta.env.VITE_FIREBASE_APP_ID,
  })

  // eslint-disable-next-line no-undef
  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title ?? 'Family Hub'
    const body  = payload.notification?.body  ?? ''

    self.registration.showNotification(title, {
      body,
      icon:     '/icon.svg',
      badge:    '/icon.svg',
      tag:      'familyhub-alert',
      renotify: true,
      vibrate:  [200, 100, 200],
    })
  })
}
