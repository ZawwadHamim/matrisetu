// All records below are FICTIONAL demo data for a Round 1 prototype.
// No real people, facilities, phone numbers or addresses.
import type {
  Activity, AgeGroup, AppNotification, Appointment, Mother, Priority, QueueItem, RiskRecord, Task,
} from '@/types'
import { addDays } from '@/utils/date'

export const TODAY = '2026-12-02' // fixed demo date keeps every status consistent
export const SERVICE_AREA = 'Nobogram Union (illustrative)'
export const CLINIC = 'Nobogram Community Clinic (fictional)'
export const AREAS = ['Shapla Para', 'Kadamtola', 'Nodir Ghat', 'Bazar Mor', 'Purbo Para', 'Char Alo'] as const
export const WORKERS = ['Nasrin A. (FWA)', 'Shirin K. (FWV)', 'Rupa D. (CHCP)', 'Mitu S. (FWA)'] as const
export const DEMO_USER = WORKERS[0]
const AGES: AgeGroup[] = ['18–24', '25–29', '30–34', '35+']
const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00']

export const mid = (n: number) => `MTR-${String(n).padStart(3, '0')}`

// Hand-written records used by the demo journey and dashboard. [id, age, areaIdx, weeks, ancDone, workerIdx, priority]
type Featured = [number, AgeGroup, number, number, number, number, Priority]
const FEATURED: Featured[] = [
  [4, '25–29', 0, 20, 1, 0, 'low'],
  [9, '18–24', 3, 30, 2, 1, 'low'],
  [11, '18–24', 0, 28, 1, 0, 'high'],
  [15, '25–29', 1, 26, 2, 0, 'high'],
  [19, '30–34', 2, 36, 3, 2, 'low'],
  [23, '18–24', 4, 22, 1, 0, 'high'],
  [27, '35+', 5, 12, 0, 3, 'medium'],
  [29, '25–29', 1, 24, 2, 1, 'medium'],
  [32, '30–34', 0, 21, 1, 0, 'high'],
  [36, '18–24', 2, 31, 2, 0, 'high'],
  [41, '25–29', 3, 18, 1, 2, 'medium'],
  [45, '35+', 1, 25, 2, 3, 'medium'],
  [47, '18–24', 5, 33, 1, 0, 'high'],
  [52, '30–34', 4, 35, 3, 1, 'high'],
  [55, '25–29', 2, 16, 1, 2, 'low'],
  [58, '25–29', 3, 27, 2, 0, 'medium'],
  [60, '30–34', 5, 14, 1, 3, 'medium'],
  [63, '18–24', 4, 19, 1, 1, 'medium'],
  [67, '30–34', 0, 23, 2, 0, 'low'],
  [74, '35+', 1, 29, 2, 0, 'high'],
  [81, '25–29', 5, 15, 1, 2, 'low'],
  [88, '18–24', 2, 9, 0, 0, 'medium'],
  [90, '30–34', 3, 34, 3, 3, 'low'],
]
const featuredIds = new Set(FEATURED.map((f) => f[0]))

// Mothers outside the featured set whose risk record marks them high/medium in the risk table.
const RISK_PRIORITY: Record<number, Priority> = { 79: 'high', 93: 'high', 101: 'high', 110: 'high', 112: 'medium' }

function buildMothers(): Mother[] {
  const list: Mother[] = []
  for (let i = 1; i <= 120; i++) {
    const f = FEATURED.find((x) => x[0] === i)
    const weeks = f ? f[3] : 8 + ((i * 13) % 30)
    list.push({
      id: mid(i),
      ageGroup: f ? f[1] : AGES[(i * 7) % 4],
      area: AREAS[f ? f[2] : i % 6],
      registeredOn: addDays(TODAY, -Math.max(7, (weeks - 6) * 7)),
      gestationalWeeks: weeks,
      ancCompleted: f ? f[4] : Math.min(3, Math.floor(weeks / 10)),
      worker: WORKERS[f ? f[5] : i % 4],
      followUp: 'none',
      priority: f ? f[6] : RISK_PRIORITY[i] ?? (i % 9 === 0 ? 'medium' : 'low'),
    })
  }
  for (const m of list) {
    if (['MTR-011', 'MTR-023', 'MTR-047', 'MTR-058', 'MTR-063', 'MTR-081'].includes(m.id)) m.followUp = 'queued'
    if (m.id === 'MTR-074') m.followUp = 'in-progress'
  }
  return list
}

let apptSeq = 1
const appt = (n: number, date: string, time: string, visitNo: number, status: Appointment['status'], extra: Partial<Appointment> = {}): Appointment => ({
  id: `ANC-${String(apptSeq++).padStart(4, '0')}`,
  motherId: mid(n),
  date,
  time,
  visitNo,
  status,
  worker: WORKERS[FEATURED.find((f) => f[0] === n)?.[5] ?? n % 4],
  ...extra,
})

function buildAppointments(mothers: Mother[]): Appointment[] {
  const d = (n: number) => addDays(TODAY, n)
  const list: Appointment[] = [
    // Today
    appt(4, d(0), '09:00', 2, 'completed', { actualDate: d(0) }),
    appt(19, d(0), '09:30', 4, 'completed', { actualDate: d(0) }),
    appt(27, d(0), '11:00', 1, 'scheduled'),
    appt(9, d(0), '12:00', 3, 'scheduled'),
    appt(45, d(0), '14:00', 3, 'scheduled'),
    appt(55, d(0), '15:00', 2, 'scheduled'),
    // Tomorrow and this week
    appt(15, d(1), '10:30', 3, 'scheduled'),
    appt(36, d(1), '11:30', 3, 'scheduled'),
    appt(60, d(1), '14:30', 2, 'scheduled'),
    appt(23, d(2), '10:00', 2, 'scheduled'),
    appt(41, d(3), '09:30', 2, 'scheduled'),
    appt(52, d(3), '12:00', 4, 'scheduled'),
    appt(67, d(5), '10:30', 3, 'scheduled'),
    appt(81, d(5), '11:00', 2, 'scheduled'),
    appt(88, d(6), '09:00', 1, 'scheduled'),
    // Overdue — attendance not yet verified (NOT automatically "missed")
    appt(58, d(-2), '10:00', 3, 'scheduled'),
    appt(63, d(-1), '11:30', 2, 'scheduled'),
    // Confirmed missed
    appt(32, d(-7), '10:00', 2, 'missed'),
    appt(11, d(-12), '09:30', 2, 'missed'),
    appt(74, d(-5), '11:00', 3, 'missed'),
    appt(47, d(-9), '12:00', 2, 'missed'),
    appt(47, d(-40), '10:00', 1, 'missed'),
    appt(15, d(-33), '10:00', 3, 'missed'),
    appt(15, d(-90), '11:00', 2, 'missed'),
    // Rescheduled / cancelled
    appt(29, d(-4), '10:30', 3, 'rescheduled', { rescheduledTo: d(4) }),
    appt(29, d(4), '10:30', 3, 'scheduled'),
    appt(90, d(-6), '09:00', 4, 'cancelled'),
    appt(90, d(8), '09:00', 4, 'scheduled'),
  ]
  // Past completed visits from ancCompleted, plus one future visit for non-featured mothers.
  for (const m of mothers) {
    const n = Number(m.id.slice(4))
    for (let k = 1; k <= m.ancCompleted; k++) {
      const date = addDays(m.registeredOn, (k - 1) * 30 + 3)
      if (date >= TODAY) break
      list.push(appt(n, date, TIMES[(n + k) % TIMES.length], k, 'completed', { actualDate: date }))
    }
    if (!featuredIds.has(n)) {
      list.push(appt(n, addDays(TODAY, 7 + (n % 23)), TIMES[n % TIMES.length], m.ancCompleted + 1, 'scheduled'))
    }
  }
  return list
}

export const initialMothers = buildMothers()
export const initialAppointments = buildAppointments(initialMothers)

const ev = (at: string, text: string) => ({ at, text })
export const initialTasks: Task[] = [
  { id: 'T-1001', motherId: 'MTR-011', type: 'call', due: TODAY, worker: WORKERS[0], priority: 'high', status: 'pending', notes: [], history: [ev('2026-11-21', 'Task created after confirmed missed ANC 2'), ev('2026-11-24', 'Call attempt 1 — no answer'), ev('2026-11-28', 'Call attempt 2 — no answer')] },
  { id: 'T-1002', motherId: 'MTR-074', type: 'home-visit', due: addDays(TODAY, 1), worker: WORKERS[0], priority: 'high', status: 'in-progress', notes: ['Family asked for an afternoon visit.'], history: [ev('2026-11-28', 'Task created after confirmed missed ANC 3'), ev('2026-11-30', 'Status → In Progress')] },
  { id: 'T-1003', motherId: 'MTR-058', type: 'verification', due: TODAY, worker: WORKERS[0], priority: 'medium', status: 'pending', notes: [], history: [ev('2026-12-01', 'Created: appointment overdue, attendance unknown')] },
  { id: 'T-1004', motherId: 'MTR-063', type: 'verification', due: addDays(TODAY, 1), worker: WORKERS[1], priority: 'medium', status: 'pending', notes: [], history: [ev('2026-12-02', 'Created: appointment overdue, attendance unknown')] },
  { id: 'T-1005', motherId: 'MTR-023', type: 'reminder', due: addDays(TODAY, 1), worker: WORKERS[0], priority: 'high', status: 'pending', notes: [], history: [ev('2026-11-30', 'Created from simulated risk insight')] },
  { id: 'T-1006', motherId: 'MTR-036', type: 'reminder', due: TODAY, worker: WORKERS[0], priority: 'medium', status: 'in-progress', notes: [], history: [ev('2026-12-01', 'Reminder drafted')] },
  { id: 'T-1007', motherId: 'MTR-029', type: 'reschedule', due: addDays(TODAY, -3), worker: WORKERS[1], priority: 'medium', status: 'completed', outcome: 'Appointment rescheduled', notes: [], history: [ev('2026-11-28', 'Created'), ev('2026-11-29', 'Rescheduled ANC 3 to 6 Dec')] },
  { id: 'T-1008', motherId: 'MTR-047', type: 'call', due: addDays(TODAY, -1), worker: WORKERS[0], priority: 'high', status: 'unable', outcome: 'No answer after 3 attempts', notes: ['Consider a home visit.'], history: [ev('2026-11-24', 'Created'), ev('2026-12-01', 'Marked unable to contact')] },
  { id: 'T-1009', motherId: 'MTR-019', type: 'call', due: addDays(TODAY, -2), worker: WORKERS[2], priority: 'low', status: 'completed', outcome: 'Reached — confirmed attendance', notes: [], history: [ev('2026-11-29', 'Created'), ev('2026-11-30', 'Completed')] },
  { id: 'T-1010', motherId: 'MTR-081', type: 'home-visit', due: addDays(TODAY, 3), worker: WORKERS[2], priority: 'low', status: 'pending', notes: [], history: [ev('2026-12-01', 'Routine follow-up scheduled')] },
  { id: 'T-1011', motherId: 'MTR-055', type: 'call', due: addDays(TODAY, -4), worker: WORKERS[2], priority: 'low', status: 'completed', outcome: 'Reached — reminder delivered', notes: [], history: [ev('2026-11-27', 'Created'), ev('2026-11-28', 'Completed')] },
]

export const initialQueue: QueueItem[] = [
  { motherId: 'MTR-011', reason: 'missed', daysOverdue: 12, attempts: 2, priority: 'high', worker: WORKERS[0], action: 'Phone call, then home visit if unreachable', kind: 'missed', status: 'task-created' },
  { motherId: 'MTR-047', reason: 'multi-missed', daysOverdue: 9, attempts: 3, priority: 'high', worker: WORKERS[0], action: 'Home visit to reschedule ANC 2', kind: 'missed', status: 'open' },
  { motherId: 'MTR-074', reason: 'missed', daysOverdue: 5, attempts: 1, priority: 'high', worker: WORKERS[0], action: 'Home visit (in progress)', kind: 'missed', status: 'task-created' },
  { motherId: 'MTR-023', reason: 'risk', attempts: 0, priority: 'high', worker: WORKERS[0], action: 'Send reminder 2 days before visit', kind: 'upcoming', status: 'task-created' },
  { motherId: 'MTR-058', reason: 'verification', daysOverdue: 2, attempts: 0, priority: 'medium', worker: WORKERS[0], action: 'Verify attendance with clinic register', kind: 'missed', status: 'open' },
  { motherId: 'MTR-063', reason: 'verification', daysOverdue: 1, attempts: 0, priority: 'medium', worker: WORKERS[1], action: 'Verify attendance with clinic register', kind: 'missed', status: 'open' },
  { motherId: 'MTR-081', reason: 'routine', attempts: 0, priority: 'low', worker: WORKERS[2], action: 'Routine check-in call', kind: 'upcoming', status: 'open' },
]

const f = (missed: string, resch: string, since: string, rem: string, lead: string, w: number[]): RiskRecord['factors'] => [
  { key: 'missed', value: missed, weight: w[0] },
  { key: 'rescheduled', value: resch, weight: w[1] },
  { key: 'sinceLast', value: since, weight: w[2] },
  { key: 'reminders', value: rem, weight: w[3] },
  { key: 'leadTime', value: lead, weight: w[4] },
]
export const riskRecords: RiskRecord[] = [
  { motherId: 'MTR-015', level: 'high', score: 82, prevMissed: 2, daysSinceLast: 61, suggestion: 'Reminder today + confirmation call tomorrow morning', factors: f('2 of 4 visits', '1 reschedule', '61 days', 'Last reminder unacknowledged', 'Booked 34 days ahead', [0.9, 0.45, 0.8, 0.6, 0.35]) },
  { motherId: 'MTR-023', level: 'high', score: 76, prevMissed: 1, daysSinceLast: 48, suggestion: 'Send reminder 2 days before visit', factors: f('1 of 2 visits', '2 reschedules', '48 days', 'No reminder on record', 'Booked 30 days ahead', [0.6, 0.75, 0.6, 0.7, 0.3]) },
  { motherId: 'MTR-036', level: 'high', score: 71, prevMissed: 1, daysSinceLast: 44, suggestion: 'Confirmation call the day before', factors: f('1 of 3 visits', '1 reschedule', '44 days', '1 reminder delivered', 'Booked 28 days ahead', [0.6, 0.45, 0.55, 0.3, 0.3]) },
  { motherId: 'MTR-052', level: 'high', score: 68, prevMissed: 1, daysSinceLast: 52, suggestion: 'Reminder + help planning travel to clinic', factors: f('1 of 4 visits', 'None', '52 days', 'No reminder on record', 'Booked 41 days ahead', [0.55, 0.1, 0.65, 0.7, 0.5]) },
  { motherId: 'MTR-079', level: 'high', score: 66, prevMissed: 1, daysSinceLast: 47, suggestion: 'Reminder two days before', factors: f('1 of 2 visits', '1 reschedule', '47 days', 'No reminder on record', 'Booked 35 days ahead', [0.55, 0.45, 0.6, 0.7, 0.4]) },
  { motherId: 'MTR-093', level: 'high', score: 63, prevMissed: 1, daysSinceLast: 40, suggestion: 'Confirmation call', factors: f('1 of 3 visits', 'None', '40 days', '1 reminder unacknowledged', 'Booked 30 days ahead', [0.55, 0.1, 0.5, 0.6, 0.35]) },
  { motherId: 'MTR-101', level: 'high', score: 61, prevMissed: 0, daysSinceLast: 58, suggestion: 'Reminder + check preferred visit time', factors: f('0 of 2 visits', '2 reschedules', '58 days', 'No reminder on record', 'Booked 45 days ahead', [0.1, 0.75, 0.75, 0.7, 0.55]) },
  { motherId: 'MTR-110', level: 'high', score: 58, prevMissed: 1, daysSinceLast: 36, suggestion: 'Reminder two days before', factors: f('1 of 3 visits', 'None', '36 days', 'No reminder on record', 'Booked 29 days ahead', [0.55, 0.1, 0.45, 0.7, 0.3]) },
  { motherId: 'MTR-041', level: 'medium', score: 48, prevMissed: 0, daysSinceLast: 35, suggestion: 'Standard reminder 1 day before', factors: f('0 of 1 visits', '1 reschedule', '35 days', 'No reminder on record', 'Booked 21 days ahead', [0.1, 0.45, 0.45, 0.6, 0.2]) },
  { motherId: 'MTR-045', level: 'medium', score: 44, prevMissed: 0, daysSinceLast: 33, suggestion: 'Standard reminder 1 day before', factors: f('0 of 2 visits', '1 reschedule', '33 days', '1 reminder delivered', 'Booked 25 days ahead', [0.1, 0.45, 0.4, 0.3, 0.25]) },
  { motherId: 'MTR-060', level: 'medium', score: 33, prevMissed: 0, daysSinceLast: 30, suggestion: 'Standard reminder 1 day before', factors: f('0 of 1 visits', 'None', '30 days', 'No reminder on record', 'Booked 20 days ahead', [0.1, 0.1, 0.4, 0.6, 0.2]) },
  { motherId: 'MTR-112', level: 'medium', score: 29, prevMissed: 0, daysSinceLast: 28, suggestion: 'Standard reminder 1 day before', factors: f('0 of 3 visits', '1 reschedule', '28 days', '2 reminders delivered', 'Booked 18 days ahead', [0.1, 0.4, 0.35, 0.2, 0.2]) },
  { motherId: 'MTR-067', level: 'low', score: 16, prevMissed: 0, daysSinceLast: 26, suggestion: 'Routine reminder only', factors: f('0 of 2 visits', 'None', '26 days', '2 reminders delivered', 'Booked 14 days ahead', [0.05, 0.05, 0.3, 0.1, 0.15]) },
  { motherId: 'MTR-070', level: 'low', score: 12, prevMissed: 0, daysSinceLast: 24, suggestion: 'Routine reminder only', factors: f('0 of 3 visits', 'None', '24 days', '3 reminders delivered', 'Booked 12 days ahead', [0.05, 0.05, 0.25, 0.1, 0.1]) },
  { motherId: 'MTR-097', level: 'low', score: 9, prevMissed: 0, daysSinceLast: 20, suggestion: 'Routine reminder only', factors: f('0 of 2 visits', 'None', '20 days', '2 reminders delivered', 'Booked 10 days ahead', [0.05, 0.05, 0.2, 0.1, 0.1]) },
  { motherId: 'MTR-088', level: 'insufficient', prevMissed: 0, daysSinceLast: 0, suggestion: 'Manual review by healthcare worker', factors: [] },
]

export const initialNotifications: AppNotification[] = [
  { id: 'N-1', kind: 'anc-reminder', title: 'ANC 3 reminder due — MTR-015', body: 'Appointment tomorrow at 10:30. Simulated high non-attendance risk.', time: '08:05', read: false, motherId: 'MTR-015' },
  { id: 'N-2', kind: 'missed-followup', title: 'Confirmed missed visit — MTR-032', body: 'ANC 2 was missed 7 days ago. Not yet in the follow-up queue.', time: '08:00', read: false, motherId: 'MTR-032' },
  { id: 'N-3', kind: 'task', title: 'Task T-1003 due today', body: 'Attendance verification for MTR-058.', time: '07:45', read: false, motherId: 'MTR-058' },
  { id: 'N-4', kind: 'anc-reminder', title: 'ANC 2 reminder due — MTR-023', body: 'Appointment in 2 days at 10:00.', time: 'Yesterday', read: false, motherId: 'MTR-023' },
  { id: 'N-5', kind: 'rescheduled', title: 'Appointment rescheduled — MTR-029', body: 'ANC 3 moved to 6 Dec, 10:30.', time: 'Yesterday', read: true, motherId: 'MTR-029' },
  { id: 'N-6', kind: 'task', title: 'Task T-1008 unable to contact', body: 'MTR-047 — 3 call attempts without answer.', time: '1 Dec', read: true, motherId: 'MTR-047' },
]

export const initialActivities: Activity[] = [
  { id: 'A-1', time: '09:42', text: 'ANC 4 attendance recorded for MTR-019', kind: 'appointment', motherId: 'MTR-019' },
  { id: 'A-2', time: '09:10', text: 'ANC 2 attendance recorded for MTR-004', kind: 'appointment', motherId: 'MTR-004' },
  { id: 'A-3', time: 'Yesterday', text: 'Follow-up call completed for MTR-019', kind: 'followup', motherId: 'MTR-019' },
  { id: 'A-4', time: 'Yesterday', text: 'New mother registered: MTR-088', kind: 'register', motherId: 'MTR-088' },
  { id: 'A-5', time: '29 Nov', text: 'ANC 3 for MTR-029 rescheduled to 6 Dec', kind: 'reschedule', motherId: 'MTR-029' },
]
