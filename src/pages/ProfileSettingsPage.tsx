import { useEffect, useRef, useState } from 'react'
import { Check, AlertCircle, Upload, Trash2 } from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { PandaMascot } from '../components/PandaMascot'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'

export function ProfileSettingsPage() {
  const { user } = useAuth()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [podcastId, setPodcastId] = useState<string | null>(null)
  const [hostName, setHostName] = useState('')
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [timezone, setTimezone] = useState('UTC')
  const [podcastName, setPodcastName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [website, setWebsite] = useState('')
  const [social, setSocial] = useState('')
  const [requireApproval, setRequireApproval] = useState(true)
  const [marketingOptIn, setMarketingOptIn] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    async function loadProfile() {
      if (!user) return
      setLoading(true)
      setError(null)

      const { data: profile } = await supabase
        .from('profiles')
        .select('full_name, timezone, avatar_url, marketing_opt_in')
        .eq('id', user.id)
        .maybeSingle()

      const { data: podcast } = await supabase
        .from('podcasts')
        .select('id, name, slug, description, website, social_links, require_approval')
        .eq('host_id', user.id)
        .limit(1)
        .maybeSingle()

      if (!active) return
      setHostName(profile?.full_name || '')
      setAvatarUrl(profile?.avatar_url || null)
      setMarketingOptIn(Boolean(profile?.marketing_opt_in))
      setTimezone(profile?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC')

      if (podcast) {
        setPodcastId(podcast.id)
        setPodcastName(podcast.name || '')
        setSlug(podcast.slug || '')
        setDescription(podcast.description || '')
        setWebsite(podcast.website || '')
        const links = (podcast.social_links as Record<string, string> | null) || {}
        setSocial(links.twitter || links.x || Object.values(links)[0] || '')
        setRequireApproval(Boolean(podcast.require_approval))
      }

      setLoading(false)
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [user])

  const extractStoragePath = (publicUrl: string | null): string | null => {
    if (!publicUrl) return null
    const marker = '/storage/v1/object/public/avatars/'
    const idx = publicUrl.indexOf(marker)
    return idx === -1 ? null : decodeURIComponent(publicUrl.slice(idx + marker.length))
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file || !user || avatarBusy) return

    const allowed = ['image/jpeg', 'image/png', 'image/webp']
    if (!allowed.includes(file.type)) {
      setError('Please upload a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2 MB or smaller.')
      return
    }

    setError(null)
    setAvatarBusy(true)

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const objectPath = `${user.id}/avatar-${Date.now()}.${ext}`

    const { error: upErr } = await supabase.storage
      .from('avatars')
      .upload(objectPath, file, { contentType: file.type, upsert: false })

    if (upErr) {
      setAvatarBusy(false)
      setError(upErr.message || 'Unable to upload avatar.')
      return
    }

    const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(objectPath)
    const newUrl = urlData.publicUrl

    const { error: dbErr } = await supabase
      .from('profiles')
      .update({ avatar_url: newUrl })
      .eq('id', user.id)

    if (dbErr) {
      await supabase.storage.from('avatars').remove([objectPath])
      setAvatarBusy(false)
      setError(dbErr.message || 'Unable to save avatar URL.')
      return
    }

    const oldPath = extractStoragePath(avatarUrl)
    if (oldPath && oldPath.startsWith(`${user.id}/`)) {
      await supabase.storage.from('avatars').remove([oldPath])
    }

    setAvatarUrl(newUrl)
    setAvatarBusy(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleRemoveAvatar = async () => {
    if (!user || !avatarUrl || avatarBusy) return
    setError(null)
    setAvatarBusy(true)

    const oldPath = extractStoragePath(avatarUrl)
    const { error: dbErr } = await supabase
      .from('profiles')
      .update({ avatar_url: null })
      .eq('id', user.id)

    if (dbErr) {
      setAvatarBusy(false)
      setError(dbErr.message || 'Unable to remove avatar.')
      return
    }

    if (oldPath && oldPath.startsWith(`${user.id}/`)) {
      await supabase.storage.from('avatars').remove([oldPath])
    }

    setAvatarUrl(null)
    setAvatarBusy(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || saving) return
    setError(null)
    setSaving(true)

    const { error: profErr } = await supabase
      .from('profiles')
      .update({
        full_name: hostName.trim(),
        timezone: timezone.trim() || 'UTC',
        marketing_opt_in: marketingOptIn,
        marketing_unsubscribed_at: marketingOptIn ? null : new Date().toISOString(),
      })
      .eq('id', user.id)

    if (profErr) {
      setSaving(false)
      setError(profErr.message || 'Unable to update profile.')
      return
    }

    const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-')
    const payload = {
      host_id: user.id,
      name: podcastName.trim(),
      slug: cleanSlug,
      description: description.trim(),
      website: website.trim() || null,
      social_links: social.trim() ? { twitter: social.trim() } : {},
      require_approval: requireApproval,
      is_published: true,
    }

    if (podcastId) {
      const { error: podErr } = await supabase
        .from('podcasts')
        .update(payload)
        .eq('id', podcastId)

      if (podErr) {
        setSaving(false)
        setError(podErr.message || 'Unable to update podcast.')
        return
      }
    } else {
      const { data: inserted, error: insErr } = await supabase
        .from('podcasts')
        .insert(payload)
        .select('id')
        .single()

      if (insErr) {
        setSaving(false)
        setError(insErr.message || 'Unable to create podcast.')
        return
      }
      setPodcastId(inserted.id)
    }

    setSlug(cleanSlug)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
            Your Booking Profile
          </h1>
          <p className="text-sm text-[#4B5563] mt-1">
            Customize how your public booking page looks to clients, guests, and collaborators.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <Card className="p-6 sm:p-8">
          {loading ? (
            <div className="py-12 flex justify-center">
              <div className="w-7 h-7 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="flex flex-wrap items-center gap-5 pb-5 border-b border-[#E2EFE6]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={hostName || 'Host avatar'}
                    className="w-20 h-20 rounded-full object-cover border border-[#BBF7D0] shrink-0"
                  />
                ) : (
                  <PandaMascot variant="avatar" className="w-20 h-20 shrink-0" />
                )}
                <div className="space-y-2">
                  <div>
                    <p className="font-display font-bold text-[#111827]">Profile Photo</p>
                    <p className="text-xs text-[#4B5563] mt-0.5">
                      JPG, PNG, or WebP up to 2 MB. Shown on your public booking page.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      disabled={avatarBusy}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      {avatarBusy ? 'Uploading...' : avatarUrl ? 'Change Photo' : 'Upload Photo'}
                    </Button>
                    {avatarUrl && (
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        disabled={avatarBusy}
                        onClick={handleRemoveAvatar}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Host Name
                  </label>
                  <input
                    type="text"
                    required
                    value={hostName}
                    onChange={(e) => setHostName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Booking Page Name
                  </label>
                  <input
                    type="text"
                    required
                    value={podcastName}
                    onChange={(e) => setPodcastName(e.target.value)}
                    placeholder="e.g. Founder Stories, Design Consultations, 1:1 Coaching"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">
                  Custom Public Page Slug
                </label>
                <div className="flex items-center rounded-xl border border-[#E2EFE6] overflow-hidden">
                  <span className="px-3.5 py-2.5 bg-[#F6FBF7] text-xs sm:text-sm text-[#4B5563] border-r border-[#E2EFE6]">
                    podvanta.xyz/book/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="founder-stories"
                    className="flex-1 px-3.5 py-2.5 text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#111827] mb-1.5">
                  Bio / Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Website (optional)
                  </label>
                  <input
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#111827] mb-1.5">
                    Social Handle
                  </label>
                  <input
                    type="text"
                    value={social}
                    onChange={(e) => setSocial(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EFE6] text-sm focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#E2EFE6] flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Require Host Approval</p>
                  <p className="text-xs text-[#4B5563]">
                    New guest bookings start as Pending until you approve them.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="w-5 h-5 accent-[#15803D] cursor-pointer"
                />
              </div>

              <div className="pt-4 border-t border-[#E2EFE6] flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#111827]">Product Announcements & Updates</p>
                  <p className="text-xs text-[#4B5563]">
                    Receive occasional Podvanta updates by email (transactional booking emails are always sent).
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={marketingOptIn}
                  onChange={(e) => setMarketingOptIn(e.target.checked)}
                  className="w-5 h-5 accent-[#15803D] cursor-pointer"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" disabled={saving}>
                  {saved ? <Check className="w-4 h-4" /> : null}
                  {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </DashboardLayout>
  )
}
