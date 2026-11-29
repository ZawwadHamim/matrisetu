import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import {
  BellRing, CalendarClock, CheckCircle2, ClipboardCheck, ClipboardPlus, Columns3, Home, List, MapPinned, PhoneCall, StickyNote, UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { EmptyState, MotherLink, PageHeader, PriorityBadge, TaskStatusBadge } from '@/components/common'
import { CreateTaskDialog, Field, RescheduleDialog } from '@/components/dialogs'
import { useDemo } from '@/hooks/useDemoStore'
import { TODAY } from '@/mock-data/demo'
import type { Task, TaskStatus, TaskType } from '@/types'
import { formatDate } from '@/utils/date'
import { displayStatus, PRIORITY_RANK, PRIORITY_STYLE } from '@/utils/status'
import { cn } from '@/lib/utils'

const COLUMNS: TaskStatus[] = ['pending', 'in-progress', 'completed', 'unable']
const COLUMN_TONE: Record<TaskStatus, string> = { pending: 'bg-slate-400', 'in-progress': 'bg-blue-600', completed: 'bg-green-600', unable: 'bg-red-600' }
const TYPE_ICON: Record<TaskType, LucideIcon> = { call: PhoneCall, reminder: BellRing, 'home-visit': Home, verification: ClipboardCheck, reschedule: CalendarClock }
const OUTCOMES = [
  'Reached — will attend next visit',
  'Reached — appointment rescheduled',
  'Reached — attended at another facility',
  'Family requested a home visit',
  'No answer',
  'Contact unavailable',
]

export default function Tasks() {
  const s = useDemo()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<'kanban' | 'list'>('kanban')
  const [openId, setOpenId] = useState<string | null>(null)
  const sorted = [...s.tasks].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || a.due.localeCompare(b.due))

  return (
    <>
      <PageHeader
        title={s.t('nav.tasks')}
        subtitle="Phone calls, reminders, home visits, verifications and rescheduling — tracked from creation to outcome."
        actions={
          <>
            <div className="flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200" role="group" aria-label="View">
              {([['kanban', Columns3, 'Board'], ['list', List, 'List']] as const).map(([v, Icon, label]) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn('flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold', view === v ? 'bg-mint text-teal-brand' : 'text-slate-500')}>
                  <Icon className="size-4" aria-hidden />{label}
                </button>
              ))}
            </div>
            <Button size="lg" onClick={() => setParams({ new: '1' })}><ClipboardPlus /> Create Task</Button>
          </>
        }
      />

      {view === 'kanban' ? (
        <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
          {COLUMNS.map((col) => {
            const list = sorted.filter((t) => t.status === col)
            return (
              <section key={col} className="w-[82vw] max-w-xs shrink-0 snap-start rounded-2xl bg-slate-100/80 p-3 sm:w-72 lg:w-auto lg:max-w-none" aria-label={s.t(`task.${col}`)}>
                <header className="mb-3 flex items-center gap-2 px-1">
                  <span className={cn('size-2 rounded-full', COLUMN_TONE[col])} aria-hidden />
                  <h2 className="text-sm font-bold text-navy">{s.t(`task.${col}`)}</h2>
                  <span className="ml-auto rounded-md bg-white px-1.5 text-xs font-semibold text-slate-500 tabular-nums">{list.length}</span>
                </header>
                <div className="space-y-2">
                  {list.length === 0 && <p className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400">No tasks</p>}
                  {list.map((t) => <TaskCard key={t.id} task={t} onOpen={() => setOpenId(t.id)} />)}
                </div>
              </section>
            )
          })}
        </div>
      ) : sorted.length === 0 ? <EmptyState title="No tasks yet" /> : (
        <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-slate-50 text-left text-xs text-slate-500">
              <tr>{['Task', 'Mother ID', 'Type', 'Due', 'Assigned worker', 'Priority', 'Status', ''].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-600">{t.id}</td>
                  <td className="px-4 py-3"><MotherLink id={t.motherId} /></td>
                  <td className="px-4 py-3 text-slate-700">{s.t(`type.${t.type}`)}</td>
                  <td className={cn('px-4 py-3', t.due < TODAY && t.status !== 'completed' ? 'font-semibold text-red-600' : 'text-slate-600')}>{formatDate(t.due, s.lang)}</td>
                  <td className="px-4 py-3 text-slate-600">{t.worker}</td>
                  <td className="px-4 py-3"><PriorityBadge priority={t.priority} /></td>
                  <td className="px-4 py-3"><StatusSelect task={t} /></td>
                  <td className="px-4 py-3 text-right"><Button variant="outline" size="sm" onClick={() => setOpenId(t.id)}>Open</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <TaskSheet taskId={openId} onClose={() => setOpenId(null)} />
      <CreateTaskDialog open={params.get('new') === '1'} onOpenChange={(o) => !o && setParams({})} defaultType="call" />
    </>
  )
}

function TaskCard({ task: t, onOpen }: { task: Task; onOpen: () => void }) {
  const s = useDemo()
  const Icon = TYPE_ICON[t.type]
  const overdue = t.due < TODAY && t.status !== 'completed'
  return (
    <motion.button layout type="button" onClick={onOpen} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}
      className={cn('w-full rounded-xl border-l-4 bg-white p-3 text-left shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:shadow-md', PRIORITY_STYLE[t.priority].border)}>
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] font-semibold text-slate-400">{t.id}</span>
        <PriorityBadge priority={t.priority} />
      </div>
      <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-navy"><Icon className="size-4 text-teal-brand" aria-hidden /> {s.t(`type.${t.type}`)}</p>
      <p className="mt-0.5 font-mono text-xs font-semibold text-teal-brand">{t.motherId}</p>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-[11px] text-muted-foreground">
        <span className={cn(overdue && 'font-semibold text-red-600')}>Due {formatDate(t.due, s.lang)}{overdue && ' · overdue'}</span>
        <span>{t.worker.split(' (')[0]}</span>
      </div>
      {(t.inOutreach || t.outcome) && (
        <div className="mt-2 flex flex-wrap gap-1">
          {t.inOutreach && <span className="inline-flex items-center gap-1 rounded bg-mint px-1.5 py-0.5 text-[10px] font-semibold text-teal-brand"><MapPinned className="size-3" /> In outreach plan</span>}
          {t.outcome && <span className="truncate rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">{t.outcome}</span>}
        </div>
      )}
    </motion.button>
  )
}

function StatusSelect({ task }: { task: Task }) {
  const s = useDemo()
  return (
    <Select value={task.status} onValueChange={(v) => { s.setTaskStatus(task, v as TaskStatus); toast.success(`${task.id} moved to ${s.t(`task.${v as TaskStatus}`)}`) }}>
      <SelectTrigger size="sm" className="w-40" aria-label={`Status of ${task.id}`}><SelectValue /></SelectTrigger>
      <SelectContent>{COLUMNS.map((c) => <SelectItem key={c} value={c}>{s.t(`task.${c}`)}</SelectItem>)}</SelectContent>
    </Select>
  )
}

function TaskSheet({ taskId, onClose }: { taskId: string | null; onClose: () => void }) {
  const s = useDemo()
  const t = s.tasks.find((x) => x.id === taskId)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const [resched, setResched] = useState(false)
  if (!t) return null
  const Icon = TYPE_ICON[t.type]
  // The appointment to reschedule: a missed/overdue one first, otherwise the next upcoming.
  const mine = s.appointments.filter((a) => a.motherId === t.motherId)
  const target = mine.find((a) => a.status === 'missed' && !a.rescheduledTo) ?? mine.find((a) => displayStatus(a) === 'overdue') ?? mine.find((a) => displayStatus(a) === 'upcoming')

  const addNote = () => {
    if (!note.trim()) return setNoteError('Write a short note first.')
    s.addNote(t, note.trim())
    setNote('')
    toast.success('Note added (fictional, demo only)')
  }

  return (
    <>
      <Sheet open={!!taskId && !resched} onOpenChange={(o) => !o && onClose()}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b">
            <SheetTitle className="flex items-center gap-2"><Icon className="size-5 text-teal-brand" /> {s.t(`type.${t.type}`)}</SheetTitle>
            <SheetDescription>{t.id} · for <MotherLink id={t.motherId} /></SheetDescription>
            <div className="flex flex-wrap gap-2 pt-1"><TaskStatusBadge status={t.status} /><PriorityBadge priority={t.priority} /></div>
          </SheetHeader>
          <div className="space-y-5 px-4 pb-6">
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted-foreground">Due date</dt><dd className="font-medium text-navy">{formatDate(t.due, s.lang, { weekday: 'short', day: 'numeric', month: 'short' })}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Assigned worker</dt><dd className="font-medium text-navy">{t.worker}</dd></div>
            </dl>

            <Field label="Change status"><StatusSelect task={t} /></Field>

            <Field label="Follow-up outcome (illustrative)">
              <Select value={t.outcome ?? ''} onValueChange={(v) => { s.updateTask(t.id, { outcome: v }, `Outcome recorded: ${v}`); toast.success('Outcome recorded') }}>
                <SelectTrigger className="w-full"><SelectValue placeholder="Select an outcome…" /></SelectTrigger>
                <SelectContent>{OUTCOMES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </Field>

            <div className="grid gap-2 sm:grid-cols-2">
              <Button disabled={t.status === 'completed'} onClick={() => setConfirm(true)}><CheckCircle2 /> Mark completed</Button>
              <Button variant="outline" disabled={!target} onClick={() => setResched(true)}><CalendarClock /> Reschedule appointment</Button>
              {t.type === 'home-visit' && (
                <Button variant="outline" disabled={t.inOutreach} onClick={() => { s.addToOutreach(t.motherId, t.id); toast.success(`${t.id} added to the outreach plan`, { action: { label: 'Open planner', onClick: () => { window.location.hash = '#/outreach' } } }) }}>
                  <MapPinned /> {t.inOutreach ? 'In outreach plan' : s.t('action.addOutreach')}
                </Button>
              )}
              <Button variant="ghost" asChild><Link to={`/mothers/${t.motherId}`}><UserRound /> {s.t('action.viewProfile')}</Link></Button>
            </div>

            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy"><StickyNote className="size-4 text-teal-brand" /> Notes</h3>
              {t.notes.length > 0 && <ul className="mb-2 space-y-1.5">{t.notes.map((n, i) => <li key={i} className="rounded-lg bg-amber-50/70 px-3 py-2 text-sm text-slate-700">{n}</li>)}</ul>}
              <Textarea rows={2} value={note} onChange={(e) => { setNote(e.target.value); setNoteError('') }} placeholder="Add a fictional note — no personal details" aria-invalid={!!noteError} aria-label="New note" />
              {noteError && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{noteError}</p>}
              <Button size="sm" variant="outline" className="mt-2" onClick={addNote}>Add note</Button>
            </section>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-navy">Follow-up history</h3>
              <ol className="relative space-y-3 border-l-2 border-slate-100 pl-4">
                {[...t.history].reverse().map((h, i) => (
                  <li key={i} className="relative">
                    <span className={cn('absolute top-1.5 -left-[1.4rem] size-2.5 rounded-full ring-4 ring-white', i === 0 ? 'bg-teal-brand' : 'bg-slate-300')} />
                    <p className="text-sm text-slate-700">{h.text}</p>
                    <p className="text-[11px] text-slate-400">{formatDate(h.at, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </SheetContent>
      </Sheet>

      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Mark {t.id} as completed?</AlertDialogTitle>
            <AlertDialogDescription>{t.outcome ? `Outcome: ${t.outcome}.` : 'Tip: record an outcome first so supervisors can see what happened.'} This is a demo action.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{s.t('action.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { s.setTaskStatus(t, 'completed'); toast.success(`${t.id} completed for ${t.motherId}`) }}>Mark completed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <RescheduleDialog appointment={resched && target ? target : null} onOpenChange={(o) => !o && setResched(false)} />
    </>
  )
}
