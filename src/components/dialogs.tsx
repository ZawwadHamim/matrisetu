import { useEffect, useState, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { CalendarClock, CheckCircle2, ClipboardPlus, ListPlus, Sparkles, UserRound, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { JOURNEY, riskLevel, useDemo } from '@/hooks/useDemoStore'
import { TODAY, WORKERS, riskRecords } from '@/mock-data/demo'
import type { Appointment, Priority, TaskType } from '@/types'
import { addDays, daysBetween, formatDate } from '@/utils/date'
import { displayStatus } from '@/utils/status'
import { PriorityBadge, SimTag, StatusBadge } from './common'
import { SmsPreview, SMS_BN, SMS_EN } from './visuals'

const TIMES = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30']

export function Field({ label, error, children, htmlFor }: { label: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={htmlFor} className="text-xs font-semibold text-slate-700">{label}</Label>
      {children}
      {error && <p role="alert" className="text-xs font-medium text-red-600">{error}</p>}
    </div>
  )
}

export function MotherIdInput({ value, onChange, id = 'mother-id' }: { value: string; onChange: (v: string) => void; id?: string }) {
  const { mothers } = useDemo()
  return (
    <>
      <Input id={id} list={`${id}-list`} value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} placeholder="MTR-___" className="font-mono" />
      <datalist id={`${id}-list`}>{mothers.map((m) => <option key={m.id} value={m.id} />)}</datalist>
    </>
  )
}

function TimeSelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
      <SelectContent>{TIMES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
    </Select>
  )
}

/* ---------- Appointment details ---------- */

export function AppointmentDialog({ appointmentId, onOpenChange }: { appointmentId: string | null; onOpenChange: (o: boolean) => void }) {
  const s = useDemo()
  const nav = useNavigate()
  const a = s.appointments.find((x) => x.id === appointmentId)
  const [confirmMissed, setConfirmMissed] = useState(false)
  const [resched, setResched] = useState(false)
  const [task, setTask] = useState(false)
  const { mark } = s

  useEffect(() => {
    if (a?.motherId === JOURNEY.risk) mark('view-appt')
    if (a?.motherId === JOURNEY.missed) mark('missed-case')
  }, [a?.motherId, mark])

  if (!a) return null
  const mother = s.mothers.find((m) => m.id === a.motherId)
  const ds = displayStatus(a)
  const risk = riskLevel(a.motherId, s.riskOverride)
  const queued = s.queue.some((q) => q.motherId === a.motherId && q.status !== 'resolved')
  const go = (to: string) => { onOpenChange(false); nav(to) }

  const rows: [string, ReactNode][] = [
    ['Anonymous Mother ID', <span key="id" className="font-mono font-semibold">{a.motherId}</span>],
    ['Scheduled date', `${formatDate(a.date, s.lang, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })} · ${a.time}`],
    ['ANC visit number', `ANC ${a.visitNo}`],
    ['Attendance status', <StatusBadge key="st" status={ds} />],
    ['Actual visit date', a.actualDate ? formatDate(a.actualDate, s.lang, { day: 'numeric', month: 'short', year: 'numeric' }) : '—'],
    ['Assigned healthcare worker', a.worker],
    ['Follow-up status', mother ? followUpLabel(mother.followUp) : '—'],
  ]
  if (a.rescheduledTo) rows.push(['Rescheduled to', formatDate(a.rescheduledTo, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })])

  return (
    <>
      <Dialog open={!!appointmentId && !resched && !task} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Appointment details</DialogTitle>
            <DialogDescription>{a.id} · demonstration record (fictional)</DialogDescription>
          </DialogHeader>
          {ds === 'overdue' && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
              The date has passed but attendance is not yet recorded. Please verify with the clinic register before marking it as missed.
            </div>
          )}
          <dl className="divide-y divide-slate-100 rounded-lg ring-1 ring-slate-200">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="text-right font-medium text-navy">{v}</dd>
              </div>
            ))}
          </dl>
          {risk && ds === 'upcoming' && (
            <button
              type="button"
              onClick={() => go(`/risk?mother=${a.motherId}`)}
              className="flex items-center justify-between gap-3 rounded-lg bg-violet-50 px-3 py-2.5 text-left ring-1 ring-violet-200 transition hover:bg-violet-100"
            >
              <span className="flex flex-col gap-1">
                <span className="flex items-center gap-2 text-sm font-semibold text-violet-900">
                  <Sparkles className="size-4" aria-hidden /> Simulated non-attendance risk:{' '}
                  {risk === 'insufficient' ? 'Insufficient data' : <PriorityBadge priority={risk} />}
                </span>
                <SimTag />
              </span>
              <span className="text-xs font-semibold text-violet-700">Open insight →</span>
            </button>
          )}
          <DialogFooter className="flex-wrap gap-2 sm:justify-start">
            {(ds === 'upcoming' || ds === 'overdue') && (
              <>
                <Button onClick={() => { s.markAttended(a); toast.success(`Attendance recorded for ${a.motherId} (demo)`) }}>
                  <CheckCircle2 /> {s.t('action.markAttended')}
                </Button>
                {ds === 'overdue' && (
                  <Button variant="destructive" onClick={() => setConfirmMissed(true)}>
                    <XCircle /> {s.t('action.markMissed')}
                  </Button>
                )}
              </>
            )}
            {ds === 'missed' && !queued && !a.rescheduledTo && (
              <Button onClick={() => { s.addToQueue(a.motherId, 'missed', 'high', { daysOverdue: Math.max(0, daysBetween(a.date, TODAY)) }); toast.success(`${a.motherId} added to the follow-up queue`) }}>
                <ListPlus /> {s.t('action.addQueue')}
              </Button>
            )}
            {(ds === 'upcoming' || ds === 'overdue' || (ds === 'missed' && !a.rescheduledTo)) && (
              <Button variant="outline" onClick={() => setResched(true)}><CalendarClock /> {s.t('action.reschedule')}</Button>
            )}
            <Button variant="outline" onClick={() => setTask(true)}><ClipboardPlus /> {s.t('action.createTask')}</Button>
            <Button variant="ghost" onClick={() => go(`/mothers/${a.motherId}`)}><UserRound /> {s.t('action.viewProfile')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmMissed} onOpenChange={setConfirmMissed}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm missed appointment?</AlertDialogTitle>
            <AlertDialogDescription>
              Only confirm after verifying that {a.motherId} did not attend ANC {a.visitNo}. The mother stays in routine follow-up either way.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{s.t('action.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { s.markMissed(a); toast.warning(`ANC ${a.visitNo} for ${a.motherId} marked as confirmed missed (demo)`) }}>
              {s.t('action.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RescheduleDialog appointment={resched ? a : null} onOpenChange={(o) => !o && setResched(false)} />
      <CreateTaskDialog open={task} onOpenChange={setTask} motherId={a.motherId} defaultType={ds === 'missed' ? 'call' : ds === 'overdue' ? 'verification' : 'reminder'} />
    </>
  )
}

export function followUpLabel(f: string) {
  return { none: 'No active follow-up', queued: 'In follow-up queue', 'task-created': 'Task created', 'in-progress': 'Follow-up in progress', resolved: 'Resolved' }[f] ?? f
}

/* ---------- Reschedule ---------- */

export function RescheduleDialog({ appointment, onOpenChange }: { appointment: Appointment | null; onOpenChange: (o: boolean) => void }) {
  const s = useDemo()
  const [date, setDate] = useState(addDays(TODAY, 3))
  const [time, setTime] = useState('10:00')
  const [error, setError] = useState('')
  if (!appointment) return null
  const submit = () => {
    if (!date || date <= TODAY) return setError('Choose a date after today.')
    s.reschedule(appointment, date, time)
    toast.success(`ANC ${appointment.visitNo} for ${appointment.motherId} rescheduled to ${formatDate(date, s.lang)} (demo)`)
    onOpenChange(false)
  }
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{s.t('action.reschedule')}</DialogTitle>
          <DialogDescription>{appointment.motherId} · ANC {appointment.visitNo} · originally {formatDate(appointment.date, s.lang)}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="New date" error={error} htmlFor="resched-date">
            <Input id="resched-date" type="date" min={addDays(TODAY, 1)} value={date} onChange={(e) => { setDate(e.target.value); setError('') }} aria-invalid={!!error} />
          </Field>
          <Field label="Time"><TimeSelect value={time} onChange={setTime} /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{s.t('action.cancel')}</Button>
          <Button onClick={submit}>{s.t('action.save')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Create follow-up task ---------- */

const TASK_TYPES: TaskType[] = ['call', 'reminder', 'home-visit', 'verification', 'reschedule']

export function CreateTaskDialog({ open, onOpenChange, motherId, defaultType = 'call', onCreated }: {
  open: boolean; onOpenChange: (o: boolean) => void; motherId?: string; defaultType?: TaskType; onCreated?: (id: string) => void
}) {
  const s = useDemo()
  const [mother, setMother] = useState(motherId ?? '')
  const [type, setType] = useState<TaskType>(defaultType)
  const [due, setDue] = useState(addDays(TODAY, 1))
  const [priority, setPriority] = useState<Priority>('high')
  const [worker, setWorker] = useState<string>(WORKERS[0])
  const [note, setNote] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setMother(motherId ?? '')
    setType(defaultType)
    const q = s.queue.find((x) => x.motherId === motherId)
    setPriority(q?.priority ?? s.mothers.find((m) => m.id === motherId)?.priority ?? 'medium')
    setErrors({})
    setNote('')
  }, [open, motherId, defaultType])

  const submit = () => {
    const e: Record<string, string> = {}
    if (!s.mothers.some((m) => m.id === mother)) e.mother = 'Enter an existing anonymous ID, e.g. MTR-032.'
    if (!due || due < TODAY) e.due = 'Due date cannot be in the past.'
    setErrors(e)
    if (Object.keys(e).length) return
    const id = s.createTask({ motherId: mother, type, due, priority, worker, note: note.trim() || undefined })
    toast.success(`Task ${id} created — ${s.t(`type.${type}`)} for ${mother}`)
    onOpenChange(false)
    onCreated?.(id)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{s.t('action.createTask')}</DialogTitle>
          <DialogDescription>Administrative follow-up only — not a clinical referral. Demo data stays in this browser tab.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Anonymous Mother ID" error={errors.mother} htmlFor="task-mother">
            <MotherIdInput id="task-mother" value={mother} onChange={setMother} />
          </Field>
          <Field label="Task type">
            <Select value={type} onValueChange={(v) => setType(v as TaskType)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{TASK_TYPES.map((t) => <SelectItem key={t} value={t}>{s.t(`type.${t}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Due date" error={errors.due} htmlFor="task-due">
            <Input id="task-due" type="date" min={TODAY} value={due} onChange={(e) => setDue(e.target.value)} aria-invalid={!!errors.due} />
          </Field>
          <Field label="Suggested priority">
            <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{(['high', 'medium', 'low'] as const).map((p) => <SelectItem key={p} value={p}>{s.t(`prio.${p}`)}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Assigned healthcare worker">
            <Select value={worker} onValueChange={setWorker}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{WORKERS.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Note (optional, fictional)" htmlFor="task-note">
            <Textarea id="task-note" rows={1} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Prefers afternoon visit" />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{s.t('action.cancel')}</Button>
          <Button onClick={submit}><ClipboardPlus /> Create task</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Schedule ANC visit ---------- */

export function ScheduleVisitDialog({ open, onOpenChange, motherId }: { open: boolean; onOpenChange: (o: boolean) => void; motherId?: string }) {
  const s = useDemo()
  const [mother, setMother] = useState(motherId ?? '')
  const [date, setDate] = useState(addDays(TODAY, 7))
  const [time, setTime] = useState('10:00')
  const [errors, setErrors] = useState<Record<string, string>>({})
  useEffect(() => { if (open) { setMother(motherId ?? ''); setErrors({}) } }, [open, motherId])

  const m = s.mothers.find((x) => x.id === mother)
  const submit = () => {
    const e: Record<string, string> = {}
    if (!m) e.mother = 'Enter an existing anonymous ID.'
    if (!date || date < TODAY) e.date = 'Choose today or a future date.'
    setErrors(e)
    if (!m || Object.keys(e).length) return
    s.scheduleAppointment(m.id, date, time, m.ancCompleted + 1, m.worker)
    toast.success(`ANC ${m.ancCompleted + 1} scheduled for ${m.id} on ${formatDate(date, s.lang)} (demo)`)
    onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{s.t('action.schedule')}</DialogTitle>
          <DialogDescription>Creates a temporary demonstration appointment.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <Field label="Anonymous Mother ID" error={errors.mother} htmlFor="sched-mother">
            <MotherIdInput id="sched-mother" value={mother} onChange={setMother} />
          </Field>
          {m && <p className="-mt-2 text-xs text-muted-foreground">Next visit: ANC {m.ancCompleted + 1} · {m.area} · {m.worker}</p>}
          {m && riskRecords.some((r) => r.motherId === m.id) && <SimTag className="-mt-1" />}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Date" error={errors.date} htmlFor="sched-date">
              <Input id="sched-date" type="date" min={TODAY} value={date} onChange={(e) => setDate(e.target.value)} aria-invalid={!!errors.date} />
            </Field>
            <Field label="Time"><TimeSelect value={time} onChange={setTime} /></Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{s.t('action.cancel')}</Button>
          <Button onClick={submit}><CalendarClock /> Schedule</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Reminder preview + schedule (simulated SMS) ---------- */

export function ReminderDialog({ motherId, onOpenChange }: { motherId: string | null; onOpenChange: (o: boolean) => void }) {
  const s = useDemo()
  const [lang, setLang] = useState<'bn' | 'en'>('bn')
  const { mark } = s
  useEffect(() => { if (motherId === JOURNEY.risk) mark('preview-reminder') }, [motherId, mark])
  if (!motherId) return null
  const message = lang === 'bn' ? SMS_BN : SMS_EN
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Reminder preview · {motherId}</DialogTitle>
          <DialogDescription>Generic wording with no medical details.</DialogDescription>
        </DialogHeader>
        <div className="mb-1 flex justify-center gap-1 text-xs" role="group" aria-label="Message language">
          {(['bn', 'en'] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-md px-2.5 py-1 font-semibold ${lang === l ? 'bg-mint text-teal-brand' : 'text-slate-500'}`}>
              {l === 'bn' ? 'বাংলা' : 'English'}
            </button>
          ))}
        </div>
        <SmsPreview message={message} />
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
          <Button onClick={() => { s.scheduleReminder(motherId, message); toast.success(`Demo reminder scheduled for ${motherId} — no real SMS sent`); onOpenChange(false) }}>
            Schedule demo reminder
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
