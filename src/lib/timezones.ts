const FALLBACK_TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'Asia/Dhaka',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Asia/Dubai',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Australia/Sydney',
]

export function getAllTimezones(browserTz?: string): string[] {
  let list: string[] = []
  try {
    const supported = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
      .supportedValuesOf?.('timeZone')
    if (Array.isArray(supported) && supported.length > 0) {
      list = supported
    }
  } catch {
    list = []
  }

  const base = list.length > 0 ? list : FALLBACK_TIMEZONES
  const set = new Set<string>(base)
  if (browserTz) set.add(browserTz)
  return Array.from(set)
}
