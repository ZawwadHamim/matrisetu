// Frontend UI types only — not a database schema.

export type Priority = 'high' | 'medium' | 'low'
export type AgeGroup = '18–24' | '25–29' | '30–34' | '35+'
export type FollowUpStatus = 'none' | 'queued' | 'task-created' | 'in-progress' | 'resolved'

export interface Mother {
  id: string
  ageGroup: AgeGroup
  area: string
  registeredOn: string // ISO date
  gestationalWeeks: number // at the demo date
  ancCompleted: number
  worker: string
  followUp: FollowUpStatus
  priority: Priority
  isNew?: boolean
}

// Stored status. "upcoming" vs "overdue — pending verification" is derived from the date (see utils/status).
export type AppointmentStatus = 'scheduled' | 'completed' | 'missed' | 'rescheduled' | 'cancelled'
export type DisplayStatus = 'upcoming' | 'completed' | 'missed' | 'overdue' | 'rescheduled' | 'cancelled'

export interface Appointment {
  id: string
  motherId: string
  date: string // ISO date
  time: string // HH:mm
  visitNo: number
  status: AppointmentStatus
  actualDate?: string
  rescheduledTo?: string
  worker: string
}

export type TaskType = 'call' | 'reminder' | 'home-visit' | 'verification' | 'reschedule'
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'unable'

export interface TaskEvent {
  at: string
  text: string
}

export interface Task {
  id: string
  motherId: string
  type: TaskType
  due: string
  worker: string
  priority: Priority
  status: TaskStatus
  outcome?: string
  notes: string[]
  history: TaskEvent[]
  inOutreach?: boolean
}

export type QueueReason = 'missed' | 'multi-missed' | 'risk' | 'verification' | 'routine'

export interface QueueItem {
  motherId: string
  reason: QueueReason
  daysOverdue?: number
  attempts: number
  priority: Priority
  manual?: boolean
  worker: string
  action: string
  kind: 'upcoming' | 'missed'
  status: 'open' | 'task-created' | 'resolved'
}

export interface RiskFactor {
  key: 'missed' | 'rescheduled' | 'sinceLast' | 'reminders' | 'leadTime'
  value: string
  weight: number // 0–1, illustrative bar length only
}

export interface RiskRecord {
  motherId: string
  level: Priority | 'insufficient'
  score?: number // illustrative placeholder, not a probability
  prevMissed: number
  daysSinceLast: number
  suggestion: string
  factors: RiskFactor[]
}

export type NotificationKind = 'anc-reminder' | 'missed-followup' | 'task' | 'rescheduled'

export interface AppNotification {
  id: string
  kind: NotificationKind
  title: string
  body: string
  time: string
  read: boolean
  motherId?: string
}

export interface Activity {
  id: string
  time: string
  text: string
  kind: 'register' | 'appointment' | 'followup' | 'reschedule' | 'task'
  motherId?: string
}

export type Lang = 'en' | 'bn'
export type Role = 'worker' | 'supervisor'
