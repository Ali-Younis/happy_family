// Supabase Edge Function: send-push
// Handles TWO invocation modes:
//
//  A) Database Webhook (the primary path — fires even when app is closed)
//     Triggered automatically when a row is INSERTed into adhoc_alerts or routines.
//     Payload: { type, table, record, old_record, schema }
//
//  B) Direct client call (fallback — used before webhook is configured)
//     Payload: { subscription, title, body }
//
// Required secrets (Dashboard → Edge Functions → send-push → Secrets):
//   VAPID_PUBLIC_KEY   = BFIYoConfsl4h4b3nzA97X5uOR4w6syA2Dqb-SJpk6gyvsQtYoPWP1Q6FRfF0NH00YmJFuPv3AXw7GDUEFyvVqo
//   VAPID_PRIVATE_KEY  = -fLacWVWs6KfbtWH5uJLTtRA-P8VRzbVe1uRIArAPns
//   VAPID_EMAIL        = mailto:admin@familyhub.app

import { serve }        from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush          from 'npm:web-push@3.6.7'

const CORS = {
  'Access-Control-Allow-Origin':  '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

webpush.setVapidDetails(
  Deno.env.get('VAPID_EMAIL')       ?? 'mailto:admin@familyhub.app',
  Deno.env.get('VAPID_PUBLIC_KEY')  ?? '',
  Deno.env.get('VAPID_PRIVATE_KEY') ?? '',
)

// Service-role client so we can read push_subscriptions server-side
const db = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Send a push to every registered device for a given profile.
// Automatically deletes any expired (410 Gone) subscriptions.
async function pushToProfile(profileId: string, title: string, body: string): Promise<number> {
  const { data: subs } = await db
    .from('push_subscriptions')
    .select('id, subscription')
    .eq('profile_id', profileId)

  if (!subs?.length) return 0

  const results = await Promise.allSettled(
    subs.map(async ({ id, subscription }) => {
      try {
        await webpush.sendNotification(
          subscription,
          JSON.stringify({ title, body, url: '/' })
        )
      } catch (err: any) {
        if (err.statusCode === 410) {
          // Subscription expired — remove it so we stop sending to dead endpoints
          await db.from('push_subscriptions').delete().eq('id', id)
        }
        throw err
      }
    })
  )

  return results.filter(r => r.status === 'fulfilled').length
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })

  try {
    const payload = await req.json()

    // ── Mode A: Database Webhook ──────────────────────────────────────────────
    // Supabase sends: { type, table, schema, record, old_record }
    if (payload.table && payload.record) {
      const { table, record } = payload
      let sent = 0

      if (table === 'adhoc_alerts') {
        // New alert → push to the target child's devices
        sent = await pushToProfile(
          record.target_child_id,
          'Family Hub 🔔',
          record.message
        )
      } else if (table === 'routines') {
        // New routine assigned → notify the child
        sent = await pushToProfile(
          record.assigned_to,
          'New routine added 📋',
          record.title
        )
      }

      return new Response(JSON.stringify({ sent }), {
        headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    // ── Mode B: Direct client invocation ─────────────────────────────────────
    // Sent from alertsStore as a fallback before webhook is active.
    const { subscription, title, body } = payload

    if (!subscription?.endpoint) {
      return new Response(JSON.stringify({ error: 'Missing subscription' }), {
        status: 400, headers: { ...CORS, 'Content-Type': 'application/json' },
      })
    }

    await webpush.sendNotification(
      subscription,
      JSON.stringify({ title, body, url: '/' })
    )

    return new Response(JSON.stringify({ sent: 1 }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    const status = err.statusCode === 410 ? 410 : 500
    return new Response(JSON.stringify({ error: err.message }), {
      status, headers: { ...CORS, 'Content-Type': 'application/json' },
    })
  }
})


