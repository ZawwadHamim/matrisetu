import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowRight, BellRing, CalendarX2, ClipboardPlus, ListChecks, ListOrdered, MapPinned, PhoneCall, Plus, Sparkles, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, FilterSelect, InfoNote, MotherLink, PageHeader, Panel, PriorityBadge } from '@/components/common'
import { CreateTaskDialog, ReminderDialog } from '@/components/dialogs'
import { riskLevel, useDemo } from '@/hooks/useDemoStore'
import { AREAS, TODAY } from '@/mock-data/demo'
import type { Priority, QueueItem, QueueReason, TaskType } from '@/types'
import { addDays, daysBetween } from '@/utils/date'
import { PRIORITY_RANK, PRIORITY_STYLE, displayStatus } from '@/utils/status'
import { cn } from '@/lib/utils'

const REASON: Record<QueueReason, string> = {
  missed: 'Confirmed missed ANC appointment',
  'multi-missed': 'Multiple previous missed appointments',
  risk: 'Upcoming appointment with simulated non-attendance risk',
  verification: 'Overdue attendance verification',
  routine: 'Pending routine follow-up',
}
const STATUS_LABEL: Record<QueueItem['status'], string> = { open: 'Open', 'task-created': 'Task created', resolved: 'Resolved' }

export default function FollowUp() {
  const s = useDemo()
  const [prio, setPrio] = useState('all')
  const [area, setArea] = useState('all')
  const [status, setStatus] = useState('active')
  const [kind, setKind] = useState('all')
  const [taskFor, setTaskFor] = useState<{ id: string; type: TaskType } | null>(null)
  const [reminderFor, setReminderFor] = useState<string | null>(null)

  const areaOf = (id: string) => s.mothers.find((m) => m.id === id)?.area ?? ''
  const items = s.queue
    .filter((q) => (prio === 'all' || q.priority === prio) && (area === 'all' || areaOf(q.motherId) === area) && (kind === 'all' || q.kind === kind) &&
      (status === 'all' || (status === 'active' ? q.status !== 'resolved' : q.status === status)))
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0))

  // Cases not yet in the queue: confirmed missed visits and upcoming simulated-high-risk visits.
  const suggestions = useMemo(() => {
    const inQueue = new Set(s.queue.filter((q) => q.status !== 'resolved').map((q) => q.motherId))
    const out: { motherId: string; reason: QueueReason; days?: number; priority: Priority }[] = []
    for (const a of s.appointments) {
      if (inQueue.has(a.motherId) || out.some((o) => o.motherId === a.motherId)) continue
      const m = s.mothers.find((x) => x.id === a.motherId)
      if (a.status === 'missed' && m?.followUp !== 'resolved' && a.date >= addDays(TODAY, -14)) out.push({ motherId: a.motherId, reason: 'missed', days: daysBetween(a.date, TODAY), priority: 'high' })
      else if (displayStatus(a) === 'upcoming' && a.date <= addDays(TODAY, 2) && riskLevel(a.motherId, s.riskOverride) === 'high') out.push({ motherId: a.motherId, reason: 'risk', priority: 'medium' })
    }
    return out
  }, [s.queue, s.appointments, s.mothers, s.riskOverride])

  const homeVisitTask = (id: string) => s.tasks.find((t) => t.motherId === id && t.type === 'home-visit' && t.status !== 'completed')

  return (
    <>
      <PageHeader title="Intelligent Follow-up Prioritization" subtitle="Turn missed visits, verification gaps and simulated risk signals into clear, actionable tasks for healthcare workers." />

      <div className="mb-5 grid gap-3 md:grid-cols-3">
        {[
          { icon: CalendarX2, title: 'Detect', body: 'Missed visits, overdue verifications and simulated risk signals' },
          { icon: ListOrdered, title: 'Prioritize', body: 'Suggested order — you can adjust any priority' },
          { icon: ListChecks, title: 'Act', body: 'Calls, reminders, home visits and outreach plans' },
        ].map(({ icon: Icon, title, body }, i) => (
          <div key={title} className="flex items-center gap-3 rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-mint text-teal-brand"><Icon className="size-5" aria-hidden /></span>
            <div className="min-w-0"><p className="text-sm font-bold text-navy">{i + 1}. {title}</p><p className="text-xs text-muted-foreground">{body}</p></div>
            {i < 2 && <ArrowRight className="ml-auto hidden size-4 shrink-0 text-slate-300 md:block" aria-hidden />}
          </div>
        ))}
      </div>

      <InfoNote className="mb-5">
        <strong>Operational follow-up priority is not medical urgency.</strong> It only orders administrative outreach (calls, reminders, visits). For any health concern, follow standard clinical referral protocols.
      </InfoNote>

      {suggestions.length > 0 && (
        <Panel className="mb-5" title={<span className="flex items-center gap-2"><Plus className="size-4 text-teal-brand" /> Suggested for the queue</span>} description="Cases that are not yet being followed up">
          <ul className="grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {suggestions.map((x) => (
              <li key={x.motherId} className="flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-slate-200">
                {x.reason === 'risk' ? <Sparkles className="size-4 shrink-0 text-violet-600" aria-hidden /> : <CalendarX2 className="size-4 shrink-0 text-red-600" aria-hidden />}
                <div className="min-w-0 flex-1">
                  <MotherLink id={x.motherId} />
                  <p className="truncate text-xs text-muted-foreground">{x.reason === 'missed' ? `Confirmed missed · ${x.days}d ago` : 'Simulated high risk · visit soon'}</p>
                </div>
                <Button size="sm" onClick={() => { s.addToQueue(x.motherId, x.reason, x.priority, { daysOverdue: x.days }); toast.success(`${x.motherId} added to the follow-up queue`) }}>
                  {s.t('action.addQueue').split(' ').slice(0, 2).join(' ')}
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 lg:grid-cols-4">
        <FilterSelect label="Priority" value={prio} onChange={setPrio} options={[['all', 'All priorities'], ['high', 'High'], ['medium', 'Medium'], ['low', 'Low']]} />
        <FilterSelect label="Service area" value={area} onChange={setArea} options={[['all', 'All service areas'], ...AREAS.map((a) => [a, a] as [string, string])]} />
        <FilterSelect label="Follow-up status" value={status} onChange={setStatus} options={[['active', 'Active (open + task created)'], ['open', 'Open'], ['task-created', 'Task created'], ['resolved', 'Resolved'], ['all', 'All statuses']]} />
        <FilterSelect label="Appointment type" value={kind} onChange={setKind} options={[['all', 'Upcoming & missed'], ['upcoming', 'Upcoming appointment'], ['missed', 'Missed / overdue appointment']]} />
      </div>

      {items.length === 0 ? (
        <EmptyState icon={ListOrdered} title="Queue is clear" body="No follow-ups match these filters. Great work!" />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          <AnimatePresence initial={false}>
            {items.map((q, i) => {
              const hv = homeVisitTask(q.motherId)
              return (
                <motion.li key={q.motherId} layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className={cn('rounded-xl border-l-4 bg-white p-4 ring-1 ring-slate-200', PRIORITY_STYLE[q.priority].border, q.status === 'resolved' && 'opacity-60')}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="grid size-7 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{i + 1}</span>
                      <div>
                        <MotherLink id={q.motherId} />
                        <p className="text-[11px] text-muted-foreground">{areaOf(q.motherId)} · {q.worker}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">{STATUS_LABEL[q.status]}</span>
                      <PriorityBadge priority={q.priority} manual={q.manual} />
                    </div>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-navy">{REASON[q.reason]}</p>
                  <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
                    <div className="rounded-lg bg-slate-50 px-2 py-1.5"><dt className="text-slate-500">Days overdue</dt><dd className="font-semibold text-navy">{q.daysOverdue ?? '—'}</dd></div>
                    <div className="rounded-lg bg-slate-50 px-2 py-1.5"><dt className="text-slate-500">Prev. attempts</dt><dd className="font-semibold text-navy">{q.attempts}</dd></div>
                    <div className="rounded-lg bg-slate-50 px-2 py-1.5">
                      <dt className="text-slate-500">Adjust priority</dt>
                      <dd>
                        <select aria-label={`Adjust priority for ${q.motherId}`} value={q.priority} onChange={(e) => { s.setQueuePriority(q.motherId, e.target.value as Priority); toast(`Priority for ${q.motherId} set to ${e.target.value} (manual override)`) }}
                          className="w-full bg-transparent font-semibold text-navy outline-none">
                          <option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
                        </select>
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-600"><PhoneCall className="size-3.5 text-teal-brand" aria-hidden /> Recommended: {q.action}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setTaskFor({ id: q.motherId, type: q.kind === 'missed' && q.reason !== 'verification' ? 'home-visit' : q.reason === 'verification' ? 'verification' : 'call' })}><ClipboardPlus /> Create Task</Button>
                    <Button size="sm" variant="outline" asChild><Link to={`/mothers/${q.motherId}`}><UserRound /> {s.t('action.viewProfile')}</Link></Button>
                    <Button size="sm" variant="outline" onClick={() => setReminderFor(q.motherId)}><BellRing /> {s.t('action.scheduleReminder')}</Button>
                    <Button size="sm" variant="ghost" onClick={() => { s.addToOutreach(q.motherId, hv?.id); toast.success(`${q.motherId} added to today's outreach plan`) }}
                      disabled={s.outreach.stops.includes(q.motherId)}>
                      <MapPinned /> {s.outreach.stops.includes(q.motherId) ? 'In outreach plan' : s.t('action.addOutreach')}
                    </Button>
                  </div>
                </motion.li>
              )
            })}
          </AnimatePresence>
        </ul>
      )}

      <CreateTaskDialog open={!!taskFor} onOpenChange={(o) => !o && setTaskFor(null)} motherId={taskFor?.id} defaultType={taskFor?.type} />
      <ReminderDialog motherId={reminderFor} onOpenChange={(o) => !o && setReminderFor(null)} />
    </>
  )
}
