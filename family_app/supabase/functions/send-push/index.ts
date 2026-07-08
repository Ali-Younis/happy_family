// Supabase Edge Function: send-push
// Deploy via: Supabase Dashboard → Edge Functions → New function → paste this code
// Then add secret: FCM_SERVER_KEY = your Firebase server key
//
// Path: supabase/functions/send-push/index.ts

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const FCM_SERVER_KEY = Deno.env.get('FCM_SERVER_KEY') ?? ''
const CORS_HEADERS  = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS })
  }

  try {
    const { token, title, body } = await req.json()

    if (!token || !FCM_SERVER_KEY) {
      return new Response(JSON.stringify({ error: 'Missing token or server key' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      })
    }

    const fcmRes = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Authorization': `key=${FCM_SERVER_KEY}`,
        'Content-Type':  'application/json',
      },
      body: JSON.stringify({
        to: token,
        notification: { title, body },
        webpush: {
          notification: {
            icon:               '/icon.svg',
            badge:              '/icon.svg',
            requireInteraction: true,
          },
        },
      }),
    })

    const data = await fcmRes.json()
    return new Response(JSON.stringify(data), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    })
  }
})
