import type { Lang } from '@/types'

const DAY = 86_400_000
const toUTC = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export const addDays = (iso: string, n: number) => new Date(toUTC(iso) + n * DAY).toISOString().slice(0, 10)
export const daysBetween = (from: string, to: string) => Math.round((toUTC(to) - toUTC(from)) / DAY)

export function formatDate(iso: string, lang: Lang = 'en', opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat(lang === 'bn' ? 'bn-BD' : 'en-GB', { ...opts, timeZone: 'UTC' }).format(toUTC(iso))
}
