import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  Cloud,
  CloudOff,
  Loader2,
  RotateCcw,
  UploadCloud,
} from 'lucide-react'
import { DashboardLayout } from '../components/DashboardLayout'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { WeeklyScheduleSection } from '../components/availability/WeeklyScheduleSection'
import { SpecificDateOverridesSection } from '../components/availability/SpecificDateOverridesSection'
import { BookingSettingsSection } from '../components/availability/BookingSettingsSection'
import { useAuth } from '../contexts/AuthContext'
import { supabase } from '../lib/supabase'
import {
  deserializeWeeklyRules,
  emptyWeeklySchedule,
  normalizeSnapshot,
  serializeWeeklyRules,
  snapshotsEqual,
  validateDateOverrides,
  validateWeeklySchedule,
} from '../lib/availabilityUtils'
import type {
  AutosaveStatus,
  AvailabilitySnapshot,
  DateOverride,
  PodcastOption,
} from '../types/availability'

const AUTOSAVE_DEBOUNCE_MS = 650

function defaultSnapshot(): AvailabilitySnapshot {
  return {
    duration_minutes: 45,
    notice_hours: 24,
    buffer_minutes: 15,
    weekly_rules: emptyWeeklySchedule(),
    exceptions: [],
  }
}

export function AvailabilityPage() {
  const { user } = useAuth()
  const [podcasts, setPodcasts] = useState<PodcastOption[]>([])
  const [selectedPodcastId, setSelectedPodcastId] = useState<string | null>(null)

  const [draft, setDraft] = useState<AvailabilitySnapshot>(defaultSnapshot)
  const [published, setPublished] = useState<AvailabilitySnapshot>(defaultSnapshot)

  const [loading, setLoading] = useState(true)
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle')
  const [publishing, setPublishing] = useState(false)
  const [publishSuccess, setPublishSuccess] = useState(false)
  const [discarding, setDiscarding] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Monotonic revision counter to prevent stale autosave responses from overwriting newer drafts
  const revisionRef = useRef(0)
  const debounceTimerRef = useRef<number | null>(null)
  const isHydratingRef = useRef(false)

  // Load podcasts for the authenticated host
  useEffect(() => {
    let active = true
    async function loadPodcasts() {
      if (!user) return
      setLoading(true)
      setError(null)

      const { data, error: podErr } = await supabase
        .from('podcasts')
        .select('id, title, slug, duration_minutes, notice_hours, buffer_minutes')
        .eq('host_id', user.id)
        .order('created_at', { ascending: true })

      if (!active) return
      if (podErr) {
        setError('Unable to load your podcasts.')
        setLoading(false)
        return
      }

      const list = (data || []) as PodcastOption[]
      setPodcasts(list)
      if (list.length > 0) {
        setSelectedPodcastId((prev) =>
          prev && list.some((p) => p.id === prev) ? prev : list[0].id
        )
      } else {
        setSelectedPodcastId(null)
        setLoading(false)
      }
    }

    loadPodcasts()
    return () => {
      active = false
    }
  }, [user])

  // Load published availability + any existing draft for the selected podcast
  useEffect(() => {
    let active = true
    async function loadPodcastAvailability() {
      if (!user || !selectedPodcastId) return
      const pod = podcasts.find((p) => p.id === selectedPodcastId)
      if (!pod) return

      setLoading(true)
      setError(null)
      setPublishSuccess(false)
      setConfirmDiscard(false)
      isHydratingRef.current = true

      const [rulesRes, excRes, draftRes] = await Promise.all([
        supabase
          .from('availability_rules')
          .select('weekday, start_time, end_time, is_active')
          .eq('podcast_id', pod.id)
          .eq('is_active', true)
          .order('start_time', { ascending: true }),
        supabase
          .from('availability_exceptions')
          .select('exception_date, is_available, custom_slots')
          .eq('podcast_id', pod.id)
          .order('exception_date', { ascending: true }),
        supabase
          .from('availability_drafts')
          .select(
            'duration_minutes, notice_hours, buffer_minutes, weekly_rules, exceptions, revision'
          )
          .eq('podcast_id', pod.id)
          .eq('host_id', user.id)
          .maybeSingle(),
      ])

      if (!active) return

      if (rulesRes.error || excRes.error) {
        setError('Unable to load published availability.')
        isHydratingRef.current = false
        setLoading(false)
        return
      }

      const publishedSnap = normalizeSnapshot({
        duration_minutes: pod.duration_minutes,
        notice_hours: pod.notice_hours,
        buffer_minutes: pod.buffer_minutes,
        weekly_rules: deserializeWeeklyRules(rulesRes.data || []),
        exceptions: ((excRes.data || []) as DateOverride[]).map((e) => ({
          exception_date: String(e.exception_date),
          is_available: Boolean(e.is_available),
          custom_slots: Array.isArray(e.custom_slots) ? e.custom_slots : [],
        })),
      })

      setPublished(publishedSnap)

      if (draftRes.data && !draftRes.error) {
        const d = draftRes.data
        const draftSnap = normalizeSnapshot({
          duration_minutes: d.duration_minutes,
          notice_hours: d.notice_hours,
          buffer_minutes: d.buffer_minutes,
          weekly_rules: deserializeWeeklyRules(
            Array.isArray(d.weekly_rules) ? d.weekly_rules : []
          ),
          exceptions: Array.isArray(d.exceptions) ? d.exceptions : [],
        })
        revisionRef.current = Number(d.revision || 1)
        setDraft(draftSnap)
        setAutosaveStatus('saved')
      } else {
        revisionRef.current = 0
        setDraft(publishedSnap)
        setAutosaveStatus('idle')
      }

      isHydratingRef.current = false
      setLoading(false)
    }

    loadPodcastAvailability()
    return () => {
      active = false
    }
  }, [user, selectedPodcastId, podcasts])

  const persistDraft = useCallback(
    async (snapshotToSave: AvailabilitySnapshot, targetRevision: number) => {
      if (!user || !selectedPodcastId) return

      setAutosaveStatus('saving')

      const payload = {
        podcast_id: selectedPodcastId,
        host_id: user.id,
        duration_minutes: snapshotToSave.duration_minutes,
        notice_hours: snapshotToSave.notice_hours,
        buffer_minutes: snapshotToSave.buffer_minutes,
        weekly_rules: serializeWeeklyRules(snapshotToSave.weekly_rules),
        exceptions: snapshotToSave.exceptions,
        revision: targetRevision,
        updated_at: new Date().toISOString(),
      }

      const { error: upsertErr } = await supabase
        .from('availability_drafts')
        .upsert(payload, { onConflict: 'podcast_id' })

      // Ignore stale response if a newer revision has already been queued
      if (targetRevision !== revisionRef.current) return

      if (upsertErr) {
        setAutosaveStatus('error')
      } else {
        setAutosaveStatus('saved')
      }
    },
    [user, selectedPodcastId]
  )

  const scheduleAutosave = useCallback(
    (nextSnapshot: AvailabilitySnapshot) => {
      if (isHydratingRef.current || !selectedPodcastId || !user) return

      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current)
      }

      revisionRef.current += 1
      const targetRev = revisionRef.current
      setAutosaveStatus('saving')

      debounceTimerRef.current = window.setTimeout(() => {
        persistDraft(nextSnapshot, targetRev)
      }, AUTOSAVE_DEBOUNCE_MS)
    },
    [persistDraft, selectedPodcastId, user]
  )

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        window.clearTimeout(debounceTimerRef.current)
      }
    }
  }, [])

  const updateDraft = (updater: (prev: AvailabilitySnapshot) => AvailabilitySnapshot) => {
    setError(null)
    setPublishSuccess(false)
    setDraft((prev) => {
      const next = updater(prev)
      scheduleAutosave(next)
      return next
    })
  }

  const hasUnpublishedChanges = useMemo(
    () => !snapshotsEqual(draft, published),
    [draft, published]
  )

  const weeklyValidation = useMemo(
    () => validateWeeklySchedule(draft.weekly_rules),
    [draft.weekly_rules]
  )

  const overridesValidation = useMemo(
    () => validateDateOverrides(draft.exceptions),
    [draft.exceptions]
  )

  const handlePublish = async () => {
    if (!selectedPodcastId || publishing) return
    setError(null)
    setPublishSuccess(false)

    if (!weeklyValidation.valid) {
      setError(weeklyValidation.firstError || 'Fix weekly schedule errors before publishing.')
      return
    }
    if (!overridesValidation.valid) {
      setError(
        overridesValidation.firstError || 'Fix date override errors before publishing.'
      )
      return
    }

    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current)
    }

    setPublishing(true)
    const normalized = normalizeSnapshot(draft)

    const { error: rpcErr } = await supabase.rpc('publish_podcast_availability_v2', {
      p_podcast_id: selectedPodcastId,
      p_duration_minutes: normalized.duration_minutes,
      p_notice_hours: normalized.notice_hours,
      p_buffer_minutes: normalized.buffer_minutes,
      p_rules: serializeWeeklyRules(normalized.weekly_rules),
      p_exceptions: normalized.exceptions,
    })

    setPublishing(false)

    if (rpcErr) {
      setError(rpcErr.message || 'Unable to publish availability. Please try again.')
      return
    }

    setPublished(normalized)
    setDraft(normalized)
    setAutosaveStatus('idle')
    setPublishSuccess(true)
    setTimeout(() => setPublishSuccess(false), 3000)
  }

  const handleDiscardDraft = async () => {
    if (!user || !selectedPodcastId || discarding) return
    if (debounceTimerRef.current) {
      window.clearTimeout(debounceTimerRef.current)
    }

    setDiscarding(true)
    setError(null)

    const { error: delErr } = await supabase
      .from('availability_drafts')
      .delete()
      .eq('podcast_id', selectedPodcastId)
      .eq('host_id', user.id)

    setDiscarding(false)
    setConfirmDiscard(false)

    if (delErr) {
      setError('Unable to discard draft. Please try again.')
      return
    }

    revisionRef.current += 1
    setDraft(published)
    setAutosaveStatus('idle')
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header + Podcast Switcher + Publish Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Availability 2.0
            </h1>
            <p className="text-sm text-[#4B5563] mt-1">
              Changes autosave as a private draft. Publish when you&apos;re ready for guests to book.
            </p>
          </div>

          {podcasts.length > 1 && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-[#4B5563]">Podcast:</label>
              <select
                value={selectedPodcastId || ''}
                onChange={(e) => setSelectedPodcastId(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-[#E5E7EB] bg-white text-sm font-medium text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#22C55E]"
              >
                {podcasts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Draft / Publish Status Bar */}
        {!loading && selectedPodcastId && (
          <Card className="p-4 sm:p-5 bg-[#F0FDF4]/70 border-[#BBF7D0]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                {/* Autosave indicator */}
                {autosaveStatus === 'saving' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#374151]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#22C55E]" />
                    Saving...
                  </span>
                )}
                {autosaveStatus === 'saved' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <Cloud className="w-3.5 h-3.5" />
                    Draft saved
                  </span>
                )}
                {autosaveStatus === 'error' && (
                  <button
                    type="button"
                    onClick={() => persistDraft(draft, revisionRef.current)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                  >
                    <CloudOff className="w-3.5 h-3.5" />
                    Save failed — Retry
                  </button>
                )}

                {/* Pending / Published badge */}
                {hasUnpublishedChanges ? (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                    Unpublished changes
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white text-[#15803D] border border-[#BBF7D0]">
                    Live &amp; up to date
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {hasUnpublishedChanges && !confirmDiscard && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setConfirmDiscard(true)}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Discard Draft
                  </Button>
                )}

                {confirmDiscard && (
                  <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-red-200">
                    <span className="text-xs font-medium text-red-700">
                      Revert to published?
                    </span>
                    <button
                      type="button"
                      disabled={discarding}
                      onClick={handleDiscardDraft}
                      className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                    >
                      {discarding ? 'Discarding...' : 'Yes, discard'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDiscard(false)}
                      className="text-xs font-medium text-[#4B5563] hover:underline cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                <Button
                  type="button"
                  onClick={handlePublish}
                  disabled={publishing}
                >
                  {publishSuccess ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <UploadCloud className="w-4 h-4" />
                  )}
                  {publishing
                    ? 'Publishing...'
                    : publishSuccess
                      ? 'Published!'
                      : 'Save & Publish'}
                </Button>
              </div>
            </div>
          </Card>
        )}

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="py-12 flex justify-center">
            <div className="w-7 h-7 rounded-full border-3 border-[#22C55E] border-t-transparent animate-spin" />
          </div>
        ) : !selectedPodcastId ? (
          <Card className="p-8 text-center space-y-4">
            <p className="text-sm text-[#4B5563]">
              Create your podcast profile first before configuring availability.
            </p>
            <Link to="/dashboard/profile" className="inline-block">
              <Button>Go to Podcast Profile</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-6">
              <WeeklyScheduleSection
                schedule={draft.weekly_rules}
                errorsByDay={weeklyValidation.errorsByDay}
                onChange={(weekly_rules) =>
                  updateDraft((prev) => ({ ...prev, weekly_rules }))
                }
              />

              <SpecificDateOverridesSection
                overrides={draft.exceptions}
                errorsByDate={overridesValidation.errorsByDate}
                onChange={(exceptions) =>
                  updateDraft((prev) => ({ ...prev, exceptions }))
                }
              />
            </div>

            <div className="lg:col-span-4 space-y-6">
              <BookingSettingsSection
                durationMinutes={draft.duration_minutes}
                noticeHours={draft.notice_hours}
                bufferMinutes={draft.buffer_minutes}
                onChange={(patch) =>
                  updateDraft((prev) => ({ ...prev, ...patch }))
                }
              />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
