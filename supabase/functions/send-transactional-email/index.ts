import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const SENDER = 'Podvanta <help@podvanta.xyz>'
const APP_URL = 'https://www.podvanta.xyz'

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

function renderEmailLayout(title: string, bodyHtml: string, ctaLabel?: string, ctaUrl?: string): string {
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
              <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:#111827;">${escapeHtml(title)}</h1>
              <div style="font-size:15px;line-height:1.6;color:#4B5563;">${bodyHtml}</div>
              ${
                ctaLabel && ctaUrl
                  ? `<div style="margin-top:24px;"><a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background:#15803D;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:14px;padding:12px 24px;border-radius:12px;">${escapeHtml(ctaLabel)}</a></div>`
                  : ''
              }
            </td>
          </tr>
          <tr>
            <td style="padding-top:28px;border-top:1px solid #E2EFE6;margin-top:28px;font-size:12px;color:#6B7280;">
              Podvanta · Book better. Connect smarter. · <a href="${APP_URL}" style="color:#15803D;text-decoration:none;">podvanta.xyz</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

async function sendResendEmail(apiKey: string, to: string, subject: string, html: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: SENDER, to: [to], subject, html }),
  })
  if (!res.ok) {
    const errText = await res.text()
    throw new Error(`Resend error (${res.status}): ${errText}`)
  }
  return await res.json()
}

function formatUtc(iso: string, tz: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: tz || 'UTC',
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const resendKey = Deno.env.get('RESEND_API_KEY') ?? ''
  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? ''
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''

  if (!resendKey || !supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Email service not configured' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }

  const type = typeof body.type === 'string' ? body.type : ''
  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  try {
    if (type === 'welcome') {
      const authHeader = req.headers.get('Authorization') ?? ''
      const token = authHeader.replace(/^Bearer\s+/i, '')
      const { data: { user }, error: userErr } = await supabaseAdmin.auth.getUser(token)
      if (userErr || !user || !user.email) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const { data: profile } = await supabaseAdmin
        .from('profiles')
        .select('full_name, welcome_email_sent_at')
        .eq('id', user.id)
        .maybeSingle()

      if (profile?.welcome_email_sent_at) {
        return new Response(JSON.stringify({ ok: true, already_sent: true }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const name = profile?.full_name || user.email.split('@')[0]
      const html = renderEmailLayout(
        `Welcome to Podvanta, ${name}!`,
        `<p>Your account is ready. Create your personal booking page, set your weekly availability, and share one clean link with guests, clients, and collaborators.</p>`,
        'Open Your Dashboard',
        `${APP_URL}/dashboard`,
      )

      await sendResendEmail(resendKey, user.email, 'Welcome to Podvanta!', html)
      await supabaseAdmin
        .from('profiles')
        .update({ welcome_email_sent_at: new Date().toISOString() })
        .eq('id', user.id)

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (type === 'booking_created') {
      const bookingId = typeof body.booking_id === 'string' ? body.booking_id : ''
      if (!bookingId) {
        return new Response(JSON.stringify({ error: 'Missing booking_id' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const { data: booking, error: bkErr } = await supabaseAdmin
        .from('bookings')
        .select('id, podcast_id, guest_name, guest_email, topic, start_time_utc, guest_timezone, status')
        .eq('id', bookingId)
        .maybeSingle()

      if (bkErr || !booking) {
        return new Response(JSON.stringify({ error: 'Booking not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const { data: podcast } = await supabaseAdmin
        .from('podcasts')
        .select('name, slug, host_id')
        .eq('id', booking.podcast_id)
        .single()

      const guestWhen = formatUtc(booking.start_time_utc, booking.guest_timezone)
      const isConfirmed = booking.status === 'confirmed'
      const guestHtml = renderEmailLayout(
        isConfirmed ? 'Booking Confirmed!' : 'Booking Request Received',
        `<p>Hi ${escapeHtml(booking.guest_name)},</p>
         <p>Your booking with <strong>${escapeHtml(podcast?.name || 'Host')}</strong> is <strong>${escapeHtml(booking.status)}</strong>.</p>
         <p><strong>Topic:</strong> ${escapeHtml(booking.topic)}<br/>
         <strong>When:</strong> ${escapeHtml(guestWhen)} (${escapeHtml(booking.guest_timezone)})</p>`,
        'View Booking Page',
        `${APP_URL}/book/${podcast?.slug || ''}`,
      )

      await sendResendEmail(
        resendKey,
        booking.guest_email,
        isConfirmed ? `Confirmed: ${podcast?.name || 'Podvanta'}` : `Request received: ${podcast?.name || 'Podvanta'}`,
        guestHtml,
      )

      if (podcast?.host_id) {
        const { data: hostAuth } = await supabaseAdmin.auth.admin.getUserById(podcast.host_id)
        const hostEmail = hostAuth?.user?.email
        if (hostEmail) {
          const hostHtml = renderEmailLayout(
            'New Booking Received',
            `<p><strong>${escapeHtml(booking.guest_name)}</strong> (${escapeHtml(booking.guest_email)}) booked a session on <strong>${escapeHtml(podcast.name)}</strong>.</p>
             <p><strong>Topic:</strong> ${escapeHtml(booking.topic)}<br/>
             <strong>Status:</strong> ${escapeHtml(booking.status)}</p>`,
            'Manage Bookings',
            `${APP_URL}/dashboard/bookings`,
          )
          await sendResendEmail(resendKey, hostEmail, `New booking from ${booking.guest_name}`, hostHtml)
        }
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    if (type === 'booking_status_updated') {
      const authHeader = req.headers.get('Authorization') ?? ''
      const token = authHeader.replace(/^Bearer\s+/i, '')
      const { data: { user }, error: userErr } = await supabaseAdmin.auth.getUser(token)
      if (userErr || !user) {
        return new Response(JSON.stringify({ error: 'Unauthorized' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const bookingId = typeof body.booking_id === 'string' ? body.booking_id : ''
      const { data: booking } = await supabaseAdmin
        .from('bookings')
        .select('id, podcast_id, guest_name, guest_email, topic, start_time_utc, guest_timezone, status')
        .eq('id', bookingId)
        .maybeSingle()

      if (!booking) {
        return new Response(JSON.stringify({ error: 'Booking not found' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const { data: podcast } = await supabaseAdmin
        .from('podcasts')
        .select('name, slug, host_id')
        .eq('id', booking.podcast_id)
        .single()

      if (!podcast || podcast.host_id !== user.id) {
        return new Response(JSON.stringify({ error: 'Forbidden' }), {
          status: 403,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
      }

      const guestWhen = formatUtc(booking.start_time_utc, booking.guest_timezone)
      const isConfirmed = booking.status === 'confirmed'
      const guestHtml = renderEmailLayout(
        isConfirmed ? 'Your Booking is Confirmed!' : 'Booking Cancelled',
        `<p>Hi ${escapeHtml(booking.guest_name)},</p>
         <p>Your booking for <strong>${escapeHtml(podcast.name)}</strong> (${escapeHtml(booking.topic)}) on <strong>${escapeHtml(guestWhen)}</strong> (${escapeHtml(booking.guest_timezone)}) has been <strong>${escapeHtml(booking.status)}</strong>.</p>`,
        'View Booking Page',
        `${APP_URL}/book/${podcast.slug}`,
      )

      await sendResendEmail(
        resendKey,
        booking.guest_email,
        isConfirmed ? `Confirmed: ${podcast.name}` : `Cancelled: ${podcast.name}`,
        guestHtml,
      )

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ error: 'Unsupported email type' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    console.error('send-transactional-email error:', err)
    return new Response(JSON.stringify({ error: err instanceof Error ? err.message : 'Email failed' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
