// In-memory demo state. Nothing is persisted — a page refresh resets the demo.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type {
  Activity, AppNotification, Appointment, Lang, Mother, Priority, QueueItem, QueueReason, RiskRecord, Role, Task, TaskStatus, TaskType,
} from '@/types'
import {
  DEMO_USER, TODAY, initialActivities, initialAppointments, initialMothers, initialNotifications, initialQueue, initialTasks, riskRecords,
} from '@/mock-data/demo'
import { dict, type TKey } from '@/utils/i18n'
import { addDays } from '@/utils/date'
import { displayStatus } from '@/utils/status'

export const JOURNEY = { risk: 'MTR-015', missed: 'MTR-032' } as const
export const JOURNEY_STEPS = [
  'dashboard', 'view-appt', 'open-risk', 'factors', 'preview-reminder', 'missed-case',
  'queue', 'task', 'outreach', 'complete', 'reschedule', 'view-status',
] as const
export type JourneyStep = (typeof JOURNEY_STEPS)[number]

export interface Reminder { id: string; motherId: string; sendOn: string; message: string }
export interface Outreach { stops: string[]; generated: boolean; saved: boolean; visited: string[] }

const clock = () => new Date().toTimeString().slice(0, 5)
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`

function useDemoState() {
  const [role, setRole] = useState<Role>('worker')
  const [lang, setLang] = useState<Lang>('en')
  const [dark, setDark] = useState(false)
  const [largeText, setLargeText] = useState(false)
  const [reduceMotion, setReduceMotion] = useState(false)
  const [mothers, setMothers] = useState<Mother[]>(initialMothers)
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments)
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [queue, setQueue] = useState<QueueItem[]>(initialQueue)
  const [notifications, setNotifications] = useState<AppNotification[]>(initialNotifications)
  const [activities, setActivities] = useState<Activity[]>(initialActivities)
  const [riskOverride, setRiskOverride] = useState<Record<string, Priority>>({})
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [outreach, setOutreach] = useState<Outreach>({ stops: ['MTR-074', 'MTR-047'], generated: false, saved: false, visited: [] })
  const [journey, setJourney] = useState<JourneyStep[]>([])

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.classList.toggle('large-text', largeText)
    document.documentElement.classList.toggle('dark', dark)
  }, [lang, largeText, dark])

  const t = useCallback((k: TKey) => dict[lang][k] ?? dict.en[k], [lang])
  const mark = useCallback((s: JourneyStep) => setJourney((j) => (j.includes(s) ? j : [...j, s])), [])
  const log = (text: string, kind: Activity['kind'], motherId?: string) =>
    setActivities((a) => [{ id: uid('A'), time: clock(), text, kind, motherId }, ...a])
  const patchMother = (id: string, patch: Partial<Mother>) => setMothers((ms) => ms.map((m) => (m.id === id ? { ...m, ...patch } : m)))
  const patchQueue = (motherId: string, patch: Partial<QueueItem>) =>
    setQueue((q) => q.map((i) => (i.motherId === motherId && i.status !== 'resolved' ? { ...i, ...patch } : i)))

  const scheduleAppointment = (motherId: string, date: string, time: string, visitNo: number, worker: string = DEMO_USER) => {
    setAppointments((as) => [...as, { id: uid('ANC'), motherId, date, time, visitNo, status: 'scheduled', worker }])
    log(`ANC ${visitNo} scheduled for ${motherId} on ${date}`, 'appointment', motherId)
  }

  const registerMother = (m: Omit<Mother, 'followUp' | 'priority'>, next?: { date: string; time: string }) => {
    setMothers((ms) => [{ ...m, followUp: 'none', priority: 'low', isNew: true }, ...ms])
    log(`New mother registered: ${m.id}`, 'register', m.id)
    if (next) scheduleAppointment(m.id, next.date, next.time, m.ancCompleted + 1, m.worker)
  }

  const markAttended = (a: Appointment) => {
    setAppointments((as) => as.map((x) => (x.id === a.id ? { ...x, status: 'completed', actualDate: TODAY } : x)))
    setMothers((ms) => ms.map((m) => (m.id === a.motherId ? { ...m, ancCompleted: m.ancCompleted + 1 } : m)))
    setQueue((q) => q.map((i) => (i.motherId === a.motherId && i.reason === 'verification' ? { ...i, status: 'resolved' } : i)))
    log(`ANC ${a.visitNo} attendance recorded for ${a.motherId}`, 'appointment', a.motherId)
  }

  const markMissed = (a: Appointment) => {
    setAppointments((as) => as.map((x) => (x.id === a.id ? { ...x, status: 'missed' } : x)))
    setNotifications((n) => [{ id: uid('N'), kind: 'missed-followup', title: `Confirmed missed visit — ${a.motherId}`, body: `ANC ${a.visitNo} marked as confirmed missed. Consider adding to the follow-up queue.`, time: clock(), read: false, motherId: a.motherId }, ...n])
    log(`ANC ${a.visitNo} for ${a.motherId} marked as confirmed missed`, 'appointment', a.motherId)
  }

  const reschedule = (a: Appointment, date: string, time: string) => {
    setAppointments((as) => [
      // A confirmed missed visit stays 'missed' (history matters); others become 'rescheduled'.
      ...as.map((x) => (x.id === a.id ? { ...x, status: x.status === 'missed' ? x.status : 'rescheduled' as const, rescheduledTo: date } : x)),
      { id: uid('ANC'), motherId: a.motherId, date, time, visitNo: a.visitNo, status: 'scheduled', worker: a.worker },
    ])
    setNotifications((n) => [{ id: uid('N'), kind: 'rescheduled', title: `Appointment rescheduled — ${a.motherId}`, body: `ANC ${a.visitNo} moved to ${date}, ${time}.`, time: clock(), read: false, motherId: a.motherId }, ...n])
    log(`ANC ${a.visitNo} for ${a.motherId} rescheduled to ${date}`, 'reschedule', a.motherId)
    if (a.status === 'missed') {
      patchMother(a.motherId, { followUp: 'resolved' })
      patchQueue(a.motherId, { status: 'resolved' })
    }
    if (a.motherId === JOURNEY.missed) mark('reschedule')
  }

  const addToQueue = (motherId: string, reason: QueueReason, priority: Priority, extra: Partial<QueueItem> = {}) => {
    setQueue((q) => (q.some((i) => i.motherId === motherId && i.status !== 'resolved') ? q : [{
      motherId, reason, priority, attempts: 0, worker: DEMO_USER, kind: reason === 'risk' || reason === 'routine' ? 'upcoming' : 'missed', status: 'open',
      action: reason === 'missed' ? 'Phone call, then home visit to reschedule' : reason === 'risk' ? 'Extra reminder + confirmation call' : 'Review and contact',
      ...extra,
    }, ...q]))
    patchMother(motherId, { followUp: 'queued' })
    log(`${motherId} added to the follow-up priority queue`, 'followup', motherId)
    if (motherId === JOURNEY.missed) mark('queue')
  }

  const setQueuePriority = (motherId: string, priority: Priority) => patchQueue(motherId, { priority, manual: true })

  const createTask = (input: { motherId: string; type: TaskType; due: string; priority: Priority; worker?: string; note?: string }) => {
    const id = `T-${1012 + tasks.length - initialTasks.length}`
    setTasks((ts) => [{
      id, motherId: input.motherId, type: input.type, due: input.due, worker: input.worker ?? DEMO_USER, priority: input.priority,
      status: 'pending', notes: input.note ? [input.note] : [], history: [{ at: TODAY, text: 'Task created' }],
    }, ...ts])
    patchQueue(input.motherId, { status: 'task-created' })
    patchMother(input.motherId, { followUp: 'task-created' })
    log(`Follow-up task ${id} created for ${input.motherId}`, 'task', input.motherId)
    if (input.motherId === JOURNEY.missed) mark('task')
    return id
  }

  const updateTask = (id: string, patch: Partial<Task>, historyText?: string) =>
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch, history: historyText ? [...t.history, { at: TODAY, text: historyText }] : t.history } : t)))

  const setTaskStatus = (task: Task, status: TaskStatus, outcome?: string) => {
    updateTask(task.id, { status, outcome: outcome ?? task.outcome }, `Status → ${dict.en[`task.${status}` as TKey]}${outcome ? ` (${outcome})` : ''}`)
    if (status === 'completed') {
      patchMother(task.motherId, { followUp: 'resolved' })
      log(`Follow-up ${task.id} completed for ${task.motherId}`, 'followup', task.motherId)
      if (task.motherId === JOURNEY.missed) mark('complete')
    } else if (status === 'in-progress') patchMother(task.motherId, { followUp: 'in-progress' })
  }

  const addNote = (task: Task, note: string) => updateTask(task.id, { notes: [...task.notes, note] }, 'Note added')

  const addToOutreach = (motherId: string, taskId?: string) => {
    setOutreach((o) => ({ ...o, saved: false, stops: o.stops.includes(motherId) ? o.stops : [...o.stops, motherId] }))
    if (taskId) updateTask(taskId, { inOutreach: true }, 'Added to outreach plan')
    if (motherId === JOURNEY.missed) mark('outreach')
  }

  const scheduleReminder = (motherId: string, message: string, sendOn = addDays(TODAY, 1)) => {
    setReminders((r) => [{ id: uid('R'), motherId, sendOn, message }, ...r])
    setNotifications((n) => [{ id: uid('N'), kind: 'anc-reminder', title: `Demo reminder scheduled — ${motherId}`, body: `Simulated SMS queued for ${sendOn}. No real SMS will be sent.`, time: clock(), read: false, motherId }, ...n])
  }

  const markRead = (id?: string) => setNotifications((n) => n.map((x) => (!id || x.id === id ? { ...x, read: true } : x)))

  return {
    role, setRole, lang, setLang, dark, setDark, largeText, setLargeText, reduceMotion, setReduceMotion, t,
    mothers, appointments, tasks, queue, notifications, activities, riskOverride, reminders, outreach, journey,
    setRiskOverride, setOutreach, mark,
    registerMother, scheduleAppointment, markAttended, markMissed, reschedule,
    addToQueue, setQueuePriority, createTask, updateTask, setTaskStatus, addNote, addToOutreach, scheduleReminder, markRead,
  }
}

export type DemoStore = ReturnType<typeof useDemoState>
const Ctx = createContext<DemoStore | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  return <Ctx.Provider value={useDemoState()}>{children}</Ctx.Provider>
}

export function useDemo() {
  const s = useContext(Ctx)
  if (!s) throw new Error('useDemo must be used inside <DemoProvider>')
  return s
}

// KPI = the figure from the brief + whatever changed during this demo session, so numbers stay consistent.
const upcoming7 = (as: Appointment[]) => as.filter((a) => displayStatus(a) === 'upcoming' && a.date <= addDays(TODAY, 7)).length
const missedCount = (as: Appointment[]) => as.filter((a) => a.status === 'missed').length
const openTasks = (ts: Task[]) => ts.filter((t) => t.status === 'pending' || t.status === 'in-progress').length
const doneTasks = (ts: Task[]) => ts.filter((t) => t.status === 'completed').length
export const riskLevel = (motherId: string, override: Record<string, Priority>): RiskRecord['level'] | undefined =>
  override[motherId] ?? riskRecords.find((r) => r.motherId === motherId)?.level
const highRisk = (o: Record<string, Priority>) => riskRecords.filter((r) => riskLevel(r.motherId, o) === 'high').length

export function useKpis() {
  const s = useDemo()
  return useMemo(() => ({
    registered: s.mothers.length,
    upcoming: 18 + upcoming7(s.appointments) - upcoming7(initialAppointments),
    missed: 12 + missedCount(s.appointments) - missedCount(initialAppointments),
    pending: 16 + openTasks(s.tasks) - openTasks(initialTasks),
    completedFu: 24 + doneTasks(s.tasks) - doneTasks(initialTasks),
    highRisk: highRisk(s.riskOverride),
  }), [s.mothers, s.appointments, s.tasks, s.riskOverride])
}
