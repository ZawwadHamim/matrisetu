import type { Appointment, DisplayStatus, Priority, TaskStatus } from '@/types'
import { TODAY } from '@/mock-data/demo'

// A past appointment with unknown attendance is "overdue — pending verification", never auto-missed.
export function displayStatus(a: Appointment, today = TODAY): DisplayStatus {
  if (a.status === 'scheduled') return a.date < today ? 'overdue' : 'upcoming'
  return a.status
}

// Tailwind classes; colour is always paired with a text label in the UI.
export const STATUS_STYLE: Record<DisplayStatus, { badge: string; dot: string; hex: string }> = {
  upcoming: { badge: 'bg-blue-50 text-blue-700 ring-blue-200', dot: 'bg-blue-600', hex: '#2563EB' },
  completed: { badge: 'bg-green-50 text-green-700 ring-green-200', dot: 'bg-green-600', hex: '#16A34A' },
  missed: { badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-600', hex: '#DC2626' },
  overdue: { badge: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500', hex: '#D97706' },
  rescheduled: { badge: 'bg-purple-50 text-purple-700 ring-purple-200', dot: 'bg-purple-600', hex: '#9333EA' },
  cancelled: { badge: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400', hex: '#94A3B8' },
}

export const PRIORITY_STYLE: Record<Priority, { badge: string; dot: string; hex: string; border: string }> = {
  high: { badge: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-600', hex: '#DC2626', border: 'border-l-red-600' },
  medium: { badge: 'bg-amber-50 text-amber-800 ring-amber-200', dot: 'bg-amber-500', hex: '#D97706', border: 'border-l-amber-500' },
  low: { badge: 'bg-green-50 text-green-700 ring-green-200', dot: 'bg-green-600', hex: '#16A34A', border: 'border-l-green-600' },
}

export const TASK_STYLE: Record<TaskStatus, string> = {
  pending: 'bg-slate-100 text-slate-700 ring-slate-200',
  'in-progress': 'bg-blue-50 text-blue-700 ring-blue-200',
  completed: 'bg-green-50 text-green-700 ring-green-200',
  unable: 'bg-red-50 text-red-700 ring-red-200',
}

export const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

export const trimester = (weeks: number) => (weeks < 14 ? '1st trimester' : weeks < 28 ? '2nd trimester' : '3rd trimester')

// Per-mother appointment summary used by lists and profiles.
export function motherSummary(motherId: string, appointments: Appointment[], today = TODAY) {
  const mine = appointments.filter((a) => a.motherId === motherId)
  const next = mine.filter((a) => a.status === 'scheduled' && a.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0]
  const overdue = mine.some((a) => displayStatus(a, today) === 'overdue')
  const missed = mine.filter((a) => a.status === 'missed').length
  const state: DisplayStatus | 'none' = overdue ? 'overdue' : next ? 'upcoming' : 'none'
  return { next, overdue, missed, state, all: mine }
}
