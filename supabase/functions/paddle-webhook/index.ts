import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const TIMESTAMP_TOLERANCE_SECONDS = 300
const SUPPORTED_EVENTS = new Set([
  'subscription.created',
  'subscription.updated',
  'subscription.canceled',
])

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

async function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
): Promise<boolean> {
  if (!signatureHeader || !secret) return false

  const parts = Object.fromEntries(
    signatureHeader.split(';').map((pair) => {
      const idx = pair.indexOf('=')
      if (idx === -1) return [pair.trim(), '']
      return [pair.slice(0, idx).trim(), pair.slice(idx + 1).trim()]
    }),
  )

  const ts = parts.ts
  const h1 = parts.h1
  if (!ts || !h1) return false

  const tsNum = Number(ts)
  if (!Number.isFinite(tsNum)) return false

  const nowSeconds = Math.floor(Date.now() / 1000)
  if (Math.abs(nowSeconds - tsNum) > TIMESTAMP_TOLERANCE_SECONDS) {
    return false
  }

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signedPayload = `${ts}:${rawBody}`
  const sigBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload))
  const expectedHex = Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  return timingSafeEqualHex(expectedHex, h1.toLowerCase())
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const rawBody = await req.text()
  const signatureHeader = req.headers.get('Paddle-Signature')

  const prodSecret = Deno.env.get('PADDLE_WEBHOOK_SECRET') ?? ''
  const sandboxSecret = Deno.env.get('PADDLE_SANDBOX_WEBHOOK_SECRET') ?? ''

  let environment: 'production' | 'sandbox' | null = null
  if (prodSecret && (await verifyPaddleSignature(rawBody, signatureHeader, prodSecret))) {
    environment = 'production'
  } else if (
    sandboxSecret &&
    (await verifyPaddleSignature(rawBody, signatureHeader, sandboxSecret))
  ) {
    environment = 'sandbox'
  }

  if (!environment) {
    console.warn('Rejected Paddle webhook: invalid or expired signature')
    return new Response(JSON.stringify({ error: 'Invalid signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let payload: Record<string, unknown>
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON payload' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const eventId = typeof payload.event_id === 'string' ? payload.event_id : ''
  const eventType = typeof payload.event_type === 'string' ? payload.event_type : ''
  const occurredAt = typeof payload.occurred_at === 'string' ? payload.occurred_at : ''
  const data = (payload.data ?? {}) as Record<string, unknown>

  if (!eventId || !eventType || !occurredAt) {
    return new Response(JSON.stringify({ error: 'Missing required event fields' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (!SUPPORTED_EVENTS.has(eventType)) {
    return new Response(JSON.stringify({ ok: true, ignored: eventType }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const customData = (data.custom_data ?? {}) as Record<string, unknown>
  const userId = typeof customData.user_id === 'string' ? customData.user_id.trim() : ''

  if (!UUID_REGEX.test(userId)) {
    console.warn('Paddle webhook missing valid custom_data.user_id', { eventId, eventType, environment })
    return new Response(JSON.stringify({ error: 'Missing or invalid custom_data.user_id' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const items = Array.isArray(data.items) ? (data.items as Array<Record<string, unknown>>) : []
  const firstPrice = (items[0]?.price ?? {}) as Record<string, unknown>
  const priceId = typeof firstPrice.id === 'string' ? firstPrice.id : ''

  const billingPeriod = (data.current_billing_period ?? {}) as Record<string, unknown>
  const scheduledChange = (data.scheduled_change ?? {}) as Record<string, unknown>

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('Supabase environment variables missing in Edge Function')
    return new Response(JSON.stringify({ error: 'Server configuration error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  const { data: rpcResult, error: rpcError } = await supabaseAdmin.rpc(
    'process_paddle_subscription_event',
    {
      p_event_id: eventId,
      p_event_type: eventType,
      p_occurred_at: occurredAt,
      p_environment: environment,
      p_user_id: userId,
      p_paddle_customer_id: typeof data.customer_id === 'string' ? data.customer_id : null,
      p_paddle_subscription_id: typeof data.id === 'string' ? data.id : null,
      p_paddle_price_id: priceId,
      p_status: typeof data.status === 'string' ? data.status : 'expired',
      p_current_period_start:
        typeof billingPeriod.starts_at === 'string' ? billingPeriod.starts_at : null,
      p_current_period_end:
        typeof billingPeriod.ends_at === 'string' ? billingPeriod.ends_at : null,
      p_cancel_at_period_end: scheduledChange.action === 'cancel',
      p_canceled_at: typeof data.canceled_at === 'string' ? data.canceled_at : null,
    },
  )

  if (rpcError) {
    console.error('process_paddle_subscription_event failed', {
      eventId,
      eventType,
      environment,
      code: rpcError.code,
      message: rpcError.message,
    })
    return new Response(JSON.stringify({ error: rpcError.message }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  console.info('Processed Paddle webhook', { eventId, eventType, environment, rpcResult })
  return new Response(JSON.stringify({ ok: true, result: rpcResult }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})
