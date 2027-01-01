import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Mail, Search, Send, ShieldAlert } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Badge } from '../components/ui/Badge'
import { supabase } from '../lib/supabase'

interface AdminUserRow {
  id: string
  email: string
  full_name: string
  marketing_opt_in: boolean
  marketing_unsubscribed_at: string | null
}

interface CampaignResult {
  campaign_id: string
  total: number
  sent: number
  failed: number
}

export function AdminEmailsPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([])
  const [loading, setLoading] = useState(true)
  const [forbidden, setForbidden] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [mode, setMode] = useState<'marketing' | 'service'>('marketing')
  const [search, setSearch] = useState('')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [serviceRecipientId, setServiceRecipientId] = useState<string>('')
  const [servicePurpose, setServicePurpose] = useState<'account' | 'booking' | 'support' | 'service'>('service')
  const [subject, setSubject] = useState('')
  const [messageHtml, setMessageHtml] = useState('<p>Hi there,</p>\n<p>We have an important update regarding your Podvanta account.</p>')
  const [confirming, setConfirming] = useState(false)
  const [sending, setSending] = useState(false)
  const [result, setResult] = useState<CampaignResult | null>(null)
  const [serviceSuccess, setServiceSuccess] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadUsers() {
      setLoading(true)
      setError(null)
      const { data, error: fnErr } = await supabase.functions.invoke('send-bulk-email', {
        body: { action: 'list_users' },
      })

      if (!active) return
      if (fnErr) {
        if (fnErr.message?.includes('403') || fnErr.message?.toLowerCase().includes('forbidden')) {
          setForbidden(true)
        } else {
          setError(fnErr.message || 'Unable to load recipients.')
        }
        setLoading(false)
        return
      }

      if (data?.error) {
        if (String(data.error).toLowerCase().includes('forbidden')) {
          setForbidden(true)
        } else {
          setError(data.error)
        }
      } else {
        setUsers((data?.users as AdminUserRow[]) || [])
      }
      setLoading(false)
    }

    loadUsers()
    return () => {
      active = false
    }
  }, [])

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) => u.email.toLowerCase().includes(q) || u.full_name.toLowerCase().includes(q)
    )
  }, [users, search])

  const toggleUser = (u: AdminUserRow) => {
    if (mode === 'service') {
      setServiceRecipientId(u.id)
      return
    }
    if (!u.marketing_opt_in || u.marketing_unsubscribed_at) return
    setSelectedIds((prev) =>
      prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
    )
  }

  const handleSendCampaign = async () => {
    if (sending || !subject.trim() || !messageHtml.trim()) return
    if (mode === 'marketing' && selectedIds.length === 0) return
    if (mode === 'service' && !serviceRecipientId) return

    setSending(true)
    setError(null)
    setResult(null)
    setServiceSuccess(null)

    if (mode === 'service') {
      const { data, error: fnErr } = await supabase.functions.invoke('send-bulk-email', {
        body: {
          action: 'send_service_email',
          recipient_user_id: serviceRecipientId,
          purpose: servicePurpose,
          subject: subject.trim(),
          message_html: messageHtml.trim(),
        },
      })
      setSending(false)
      setConfirming(false)
      if (fnErr || data?.error) {
        setError(fnErr?.message || data?.error || 'Failed to send service email.')
        return
      }
      setServiceSuccess(`Service email (${servicePurpose}) sent to ${data.recipient_email}.`)
      return
    }

    const { data, error: fnErr } = await supabase.functions.invoke('send-bulk-email', {
      body: {
        action: 'send',
        subject: subject.trim(),
        message_html: messageHtml.trim(),
        user_ids: selectedIds,
      },
    })

    setSending(false)
    setConfirming(false)

    if (fnErr || data?.error) {
      setError(fnErr?.message || data?.error || 'Failed to send campaign.')
      return
    }

    setResult(data as CampaignResult)
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Admin Email Center
            </h1>
            <p className="text-sm text-[#4B5563] mt-1">
              Send opted-in marketing campaigns or individual service emails.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              variant={mode === 'marketing' ? 'primary' : 'outline'}
              onClick={() => {
                setMode('marketing')
                setConfirming(false)
                setError(null)
              }}
            >
              Marketing Campaign
            </Button>
            <Button
              type="button"
              size="sm"
              variant={mode === 'service' ? 'primary' : 'outline'}
              onClick={() => {
                setMode('service')
                setConfirming(false)
                setError(null)
              }}
            >
              Individual Service Email
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-7 h-7 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          </div>
        ) : forbidden ? (
          <Card className="p-8 text-center space-y-3">
            <ShieldAlert className="w-10 h-10 text-red-500 mx-auto" />
            <h2 className="font-display text-lg font-bold text-[#111827]">Admin Access Required</h2>
            <p className="text-sm text-[#4B5563]">
              Only authorized Podvanta administrators can access bulk email campaigns.
            </p>
          </Card>
        ) : (
          <>
            {error && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {result && (
              <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-sm text-[#15803D] flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>
                  Campaign completed: <strong>{result.sent}</strong> sent,{' '}
                  <strong>{result.failed}</strong> failed (of {result.total} selected).
                </span>
              </div>
            )}

            {serviceSuccess && (
              <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] text-sm text-[#15803D] flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{serviceSuccess}</span>
              </div>
            )}

            <div className="grid lg:grid-cols-12 gap-6 items-start">
              {/* Recipient Selector */}
              <Card className="lg:col-span-5 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#111827]">
                    {mode === 'service'
                      ? 'Select 1 User (Service Email)'
                      : `Recipients (${selectedIds.length} selected)`}
                  </h2>
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-[#4B5563] absolute left-3 top-3" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by email..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#E2EFE6]">
                  {filteredUsers.map((u) => {
                    const eligible =
                      mode === 'service'
                        ? true
                        : u.marketing_opt_in && !u.marketing_unsubscribed_at
                    const checked =
                      mode === 'service'
                        ? serviceRecipientId === u.id
                        : selectedIds.includes(u.id)
                    return (
                      <label
                        key={u.id}
                        className={`py-2.5 flex items-center justify-between gap-2 text-sm ${
                          eligible ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <input
                            type={mode === 'service' ? 'radio' : 'checkbox'}
                            name={mode === 'service' ? 'service_recipient' : undefined}
                            disabled={!eligible}
                            checked={checked}
                            onChange={() => toggleUser(u)}
                            className="w-4 h-4 accent-[#15803D]"
                          />
                          <div className="truncate">
                            <p className="font-medium text-[#111827] truncate">{u.email}</p>
                            {u.full_name && (
                              <p className="text-xs text-[#4B5563] truncate">{u.full_name}</p>
                            )}
                          </div>
                        </div>
                        <Badge variant={eligible ? 'confirmed' : 'neutral'}>
                          {eligible ? 'Opted In' : 'Not Opted In'}
                        </Badge>
                      </label>
                    )
                  })}
                </div>
              </Card>

              {/* Composer & Preview */}
              <Card className="lg:col-span-7 p-5 space-y-4">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#15803D]" />
                  <h2 className="font-display text-base font-bold text-[#111827]">
                    {mode === 'service' ? 'Compose Service Email' : 'Compose Marketing Email'}
                  </h2>
                </div>

                {mode === 'service' && (
                  <div>
                    <label className="block text-xs font-medium text-[#4B5563] mb-1">
                      Service Purpose (No promotional content)
                    </label>
                    <select
                      value={servicePurpose}
                      onChange={(e) =>
                        setServicePurpose(
                          e.target.value as 'account' | 'booking' | 'support' | 'service'
                        )
                      }
                      className="w-full px-3.5 py-2 rounded-xl border border-[#E2EFE6] text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                    >
                      <option value="account">Account Notice</option>
                      <option value="booking">Booking Support</option>
                      <option value="support">Customer Support</option>
                      <option value="service">Service Update</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">Subject</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Podvanta Product Update"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#4B5563] mb-1">
                    HTML Message
                  </label>
                  <textarea
                    rows={5}
                    value={messageHtml}
                    onChange={(e) => setMessageHtml(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E2EFE6] text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>

                <div className="p-4 rounded-xl bg-[#F6FBF7] border border-[#E2EFE6]">
                  <p className="text-xs font-semibold text-[#4B5563] mb-2">Preview</p>
                  <div
                    className="text-sm text-[#111827] prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: messageHtml }}
                  />
                </div>

                {!confirming ? (
                  <Button
                    disabled={
                      (mode === 'marketing' ? selectedIds.length === 0 : !serviceRecipientId) ||
                      !subject.trim() ||
                      !messageHtml.trim()
                    }
                    onClick={() => setConfirming(true)}
                  >
                    <Send className="w-4 h-4" />
                    {mode === 'service'
                      ? 'Review & Send Service Email'
                      : `Review & Send (${selectedIds.length})`}
                  </Button>
                ) : (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                    <p className="text-sm font-semibold text-amber-900">
                      {mode === 'service'
                        ? `Confirm sending "${subject}" (${servicePurpose}) to the selected user?`
                        : `Confirm sending "${subject}" to ${selectedIds.length} opted-in recipient(s)?`}
                    </p>
                    <div className="flex gap-2">
                      <Button disabled={sending} onClick={handleSendCampaign}>
                        {sending ? 'Sending...' : 'Confirm & Send Now'}
                      </Button>
                      <Button
                        variant="outline"
                        disabled={sending}
                        onClick={() => setConfirming(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}
