import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SENDER = 'Podvanta <help@podvanta.xyz>'
const APP_URL = 'https://www.podvanta.xyz'
const BATCH_SIZE = 10

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

async function signUnsubscribeToken(userId: string, secret: string): Promise<string> {
  const enc = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(userId))
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
  return `${userId}.${hex}`
}

async function verifyUnsubscribeToken(token: string, secret: string): Promise<string | null> {
  const [userId, sigHex] = token.split('.')
  if (!userId || !sigHex) return null
  const expected = await signUnsubscribeToken(userId, secret)
  return expected === token ? userId : null
}

function renderMarketingEmail(subject: string, messageHtml: string, unsubscribeUrl: string): string {
  return `<!doctype html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background-color:#F6FBF7;font-family:Inter,system-ui,-apple-system,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E2EFE6;border-radius:16px;padding:32px;">
          <tr>
            <td style="padding-bottom:20px;border-bottom:1px solid #E2EFE6;">
              <span style="font-size:20px;font-weight:800;color:#15803D;">Podvanta</span>
            </td>
          </tr>
          <tr>
            <td style="padding-top:24px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111827;">${escapeHtml(subject)}</h1>
              <div style="font-size:15px;line-height:1.6;color:#4B5563;">${messageHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding-top:28px;border-top:1px solid #E2EFE6;margin-top:28px;font-size:12px;color:#6B7280;">
              Podvanta · <a href="${APP_URL}" style="color:#15803D;text-decoration:none;">podvanta.xyz</a><br/>
              Don't want announcements? <a href="${escapeHtml(unsubscribeUrl)}" style="color:#15803D;text-decoration:underline;">Unsubscribe</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  const resendKey = Deno.env.get('RESEND_API_KEY') ?? ''
  const unsubSecret = Deno.env.get('UNSUBSCRIBE_SECRET') || serviceRoleKey

  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Server not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // Handle one-click unsubscribe via GET ?unsubscribe=<token>
  const url = new URL(req.url)
  const unsubToken = url.searchParams.get('unsubscribe')
  if (req.method === 'GET' && unsubToken) {
    const userId = await verifyUnsubscribeToken(unsubToken, unsubSecret)
    if (!userId) {
      return new Response('Invalid unsubscribe link.', { status: 400 })
    }
    await supabaseAdmin
      .from('profiles')
      .update({ marketing_opt_in: false, marketing_unsubscribed_at: new Date().toISOString() })
      .eq('id', userId)

    return new Response(
      '<html><body style="font-family:sans-serif;text-align:center;padding:48px;background:#F6FBF7;"><h2>You have been unsubscribed from Podvanta announcements.</h2></body></html>',
      { status: 200, headers: { 'Content-Type': 'text/html' } },
    )
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Admin-only authorization check (server-side)
  const authHeader = req.headers.get('Authorization') ?? ''
  const token = authHeader.replace(/^Bearer\s+/i, '')
  const { data: { user }, error: userErr } = await supabaseAdmin.auth.getUser(token)
  if (userErr || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const adminEmails = (Deno.env.get('PODVANTA_ADMIN_EMAILS') ?? '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)

  const isAdmin =
    user.app_metadata?.role === 'admin' ||
    (user.email ? adminEmails.includes(user.email.toLowerCase()) : false)

  if (!isAdmin) {
    return new Response(JSON.stringify({ error: 'Forbidden: Admin access required' }), {
      status: 403,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (!resendKey) {
    return new Response(JSON.stringify({ error: 'RESEND_API_KEY not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const body = await req.json()
  const action = typeof body.action === 'string' ? body.action : 'send'

  if (action === 'list_users') {
    const { data: profilesData, error: profListErr } = await supabaseAdmin
      .from('profiles')
      .select('id, full_name, marketing_opt_in, marketing_unsubscribed_at')
      .order('created_at', { ascending: false })

    if (profListErr) {
      return new Response(JSON.stringify({ error: profListErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const users: Array<{
      id: string
      email: string
      full_name: string
      marketing_opt_in: boolean
      marketing_unsubscribed_at: string | null
    }> = []

    for (const p of profilesData || []) {
      const { data: uData } = await supabaseAdmin.auth.admin.getUserById(p.id)
      if (uData?.user?.email) {
        users.push({
          id: p.id,
          email: uData.user.email,
          full_name: p.full_name || '',
          marketing_opt_in: Boolean(p.marketing_opt_in),
          marketing_unsubscribed_at: p.marketing_unsubscribed_at ?? null,
        })
      }
    }

    return new Response(JSON.stringify({ ok: true, users }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (action === 'send_service_email') {
    const recipientUserId = typeof body.recipient_user_id === 'string' ? body.recipient_user_id.trim() : ''
    const purpose = typeof body.purpose === 'string' ? body.purpose.trim() : ''
    const subj = typeof body.subject === 'string' ? body.subject.trim() : ''
    const msgHtml = typeof body.message_html === 'string' ? body.message_html.trim() : ''

    if (!recipientUserId || !['account', 'booking', 'support', 'service'].includes(purpose) || !subj || !msgHtml) {
      return new Response(JSON.stringify({ error: 'Valid recipient, service purpose, subject, and message are required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: targetUser, error: targetErr } = await supabaseAdmin.auth.admin.getUserById(recipientUserId)
    const targetEmail = targetUser?.user?.email
    if (targetErr || !targetEmail) {
      return new Response(JSON.stringify({ error: 'Recipient user not found.' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const html = `<!doctype html>
<html>
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /></head>
<body style="margin:0;padding:0;background-color:#F6FBF7;font-family:Inter,system-ui,-apple-system,sans-serif;color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E2EFE6;border-radius:16px;padding:32px;">
          <tr>
            <td style="padding-bottom:20px;border-bottom:1px solid #E2EFE6;">
              <span style="font-size:20px;font-weight:800;color:#15803D;">Podvanta</span>
            </td>
          </tr>
          <tr>
            <td style="padding-top:24px;">
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111827;">${escapeHtml(subj)}</h1>
              <div style="font-size:15px;line-height:1.6;color:#4B5563;">${msgHtml}</div>
            </td>
          </tr>
          <tr>
            <td style="padding-top:28px;border-top:1px solid #E2EFE6;margin-top:28px;font-size:12px;color:#6B7280;">
              Podvanta Service Notification · <a href="${APP_URL}" style="color:#15803D;text-decoration:none;">podvanta.xyz</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ from: SENDER, to: [targetEmail], subject: subj, html }),
      })
      if (!res.ok) {
        const errText = await res.text()
        throw new Error(errText)
      }
      const resJson = await res.json()

      await supabaseAdmin.from('service_email_logs').insert({
        sent_by: user.id,
        recipient_user_id: recipientUserId,
        recipient_email: targetEmail,
        purpose,
        subject: subj,
        resend_id: resJson.id ?? null,
        status: 'sent',
      })

      return new Response(JSON.stringify({ ok: true, resend_id: resJson.id ?? null, recipient_email: targetEmail }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    } catch (err) {
      await supabaseAdmin.from('service_email_logs').insert({
        sent_by: user.id,
        recipient_user_id: recipientUserId,
        recipient_email: targetEmail,
        purpose,
        subject: subj,
        status: 'failed',
        error_message: err instanceof Error ? err.message : 'Send failed',
      })

      return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Failed to send service email' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }
  }

  const subject = typeof body.subject === 'string' ? body.subject.trim() : ''
  const messageHtml = typeof body.message_html === 'string' ? body.message_html.trim() : ''
  const selectedUserIds = Array.isArray(body.user_ids) ? (body.user_ids as string[]) : null

  if (!subject || !messageHtml) {
    return new Response(JSON.stringify({ error: 'Subject and message are required' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  // Fetch only opted-in users
  let query = supabaseAdmin.from('profiles').select('id').eq('marketing_opt_in', true)
  if (selectedUserIds && selectedUserIds.length > 0) {
    query = query.in('id', selectedUserIds)
  }
  const { data: optedInProfiles, error: profErr } = await query
  if (profErr) {
    return new Response(JSON.stringify({ error: profErr.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const recipients: Array<{ id: string; email: string }> = []
  for (const p of optedInProfiles || []) {
    const { data: uData } = await supabaseAdmin.auth.admin.getUserById(p.id)
    if (uData?.user?.email) {
      recipients.push({ id: p.id, email: uData.user.email })
    }
  }

  const { data: campaign, error: campErr } = await supabaseAdmin
    .from('email_campaigns')
    .insert({
      created_by: user.id,
      subject,
      message_html: messageHtml,
      status: 'processing',
      total_recipients: recipients.length,
    })
    .select('id')
    .single()

  if (campErr || !campaign) {
    return new Response(JSON.stringify({ error: campErr?.message || 'Failed to create campaign' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  if (recipients.length > 0) {
    await supabaseAdmin.from('email_campaign_recipients').insert(
      recipients.map((r) => ({
        campaign_id: campaign.id,
        user_id: r.id,
        email: r.email,
        status: 'pending',
      })),
    )
  }

  let sentCount = 0
  let failedCount = 0

  for (let i = 0; i < recipients.length; i += BATCH_SIZE) {
    const batch = recipients.slice(i, i + BATCH_SIZE)
    await Promise.all(
      batch.map(async (r) => {
        const unsubTokenForUser = await signUnsubscribeToken(r.id, unsubSecret)
        const unsubUrl = `${supabaseUrl}/functions/v1/send-bulk-email?unsubscribe=${encodeURIComponent(unsubTokenForUser)}`
        const html = renderMarketingEmail(subject, messageHtml, unsubUrl)

        try {
          const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ from: SENDER, to: [r.email], subject, html }),
          })
          if (!res.ok) {
            const errText = await res.text()
            throw new Error(errText)
          }
          const resJson = await res.json()
          sentCount++
          await supabaseAdmin
            .from('email_campaign_recipients')
            .update({ status: 'sent', resend_id: resJson.id ?? null, sent_at: new Date().toISOString() })
            .eq('campaign_id', campaign.id)
            .eq('user_id', r.id)
        } catch (err) {
          failedCount++
          await supabaseAdmin
            .from('email_campaign_recipients')
            .update({ status: 'failed', error_message: err instanceof Error ? err.message : 'Send failed' })
            .eq('campaign_id', campaign.id)
            .eq('user_id', r.id)
        }
      }),
    )

    if (i + BATCH_SIZE < recipients.length) {
      await new Promise((resolve) => setTimeout(resolve, 600))
    }
  }

  await supabaseAdmin
    .from('email_campaigns')
    .update({ status: 'completed', sent_count: sentCount, failed_count: failedCount })
    .eq('id', campaign.id)

  return new Response(
    JSON.stringify({ ok: true, campaign_id: campaign.id, total: recipients.length, sent: sentCount, failed: failedCount }),
    { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  )
})
