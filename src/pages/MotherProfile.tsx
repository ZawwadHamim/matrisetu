import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, CalendarCheck2, CalendarClock, CalendarPlus, CalendarX2, ClipboardPlus, Flag, RefreshCcw, Sparkles, UserRound, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AncDots, EmptyState, Panel, PriorityBadge, SimTag, StatusBadge, TaskStatusBadge } from '@/components/common'
import { AppointmentDialog, CreateTaskDialog, ScheduleVisitDialog, followUpLabel } from '@/components/dialogs'
import { JOURNEY, riskLevel, useDemo } from '@/hooks/useDemoStore'
import { TODAY, riskRecords } from '@/mock-data/demo'
import type { Appointment, DisplayStatus } from '@/types'
import { formatDate } from '@/utils/date'
import { displayStatus, motherSummary, trimester } from '@/utils/status'
import { cn } from '@/lib/utils'

const ICON: Record<DisplayStatus, typeof CalendarCheck2> = {
  upcoming: CalendarClock, completed: CalendarCheck2, missed: CalendarX2, overdue: Flag, rescheduled: RefreshCcw, cancelled: XCircle,
}
const TONE: Record<DisplayStatus, string> = {
  upcoming: 'bg-blue-600', completed: 'bg-green-600', missed: 'bg-red-600', overdue: 'bg-amber-500', rescheduled: 'bg-purple-600', cancelled: 'bg-slate-400',
}

export default function MotherProfile() {
  const { id = '' } = useParams()
  const s = useDemo()
  const [appt, setAppt] = useState<string | null>(null)
  const [schedule, setSchedule] = useState(false)
  const [task, setTask] = useState(false)
  const m = s.mothers.find((x) => x.id === id)
  const sum = useMemo(() => motherSummary(id, s.appointments), [id, s.appointments])
  const tasks = s.tasks.filter((t) => t.motherId === id)
  const risk = riskLevel(id, s.riskOverride)
  const rec = riskRecords.find((r) => r.motherId === id)
  const { mark, journey } = s
  const rescheduled = journey.includes('reschedule')

  useEffect(() => {
    if (id === JOURNEY.missed) mark('missed-case')
    if (id === JOURNEY.missed && rescheduled) mark('view-status')
  }, [id, rescheduled, mark])

  if (!m) return <EmptyState icon={UserRound} title={`No record for ${id}`} body="This fictional ID does not exist in the demo data." action={<Button asChild variant="outline" size="sm"><Link to="/mothers">Back to mothers</Link></Button>} />

  const sorted = [...sum.all].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const byStatus = (f: (a: Appointment) => boolean) => sorted.filter(f)
  const scheduled = byStatus((a) => a.status === 'scheduled')
  const completed = byStatus((a) => a.status === 'completed')
  const missed = byStatus((a) => a.status === 'missed')
  const todayIdx = sorted.findIndex((a) => a.date >= TODAY)

  return (
    <>
      <Link to="/mothers" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-teal-brand"><ArrowLeft className="size-4" /> {s.t('nav.mothers')}</Link>

      <div className="mb-6 flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-teal-brand to-[#0B5E58] p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <span className="grid size-14 place-items-center rounded-2xl bg-[#fff]/15 ring-1 ring-[#fff]/20"><UserRound className="size-7" aria-hidden /></span>
          <div>
            <h1 className="font-mono text-2xl font-bold">{m.id}</h1>
            <p className="text-sm text-teal-50/90">{m.ageGroup} · {trimester(m.gestationalWeeks)} ({m.gestationalWeeks} weeks) · {m.area}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <PriorityBadge priority={m.priority} className="bg-white" />
              <span className="rounded-full bg-[#fff]/15 px-2 py-0.5 text-xs font-medium ring-1 ring-[#fff]/25">{followUpLabel(m.followUp)}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" size="lg" onClick={() => setSchedule(true)} className="bg-white text-teal-brand hover:bg-mint"><CalendarPlus /> {s.t('action.schedule')}</Button>
          <Button size="lg" onClick={() => setTask(true)} className="bg-navy text-white hover:bg-navy/80"><ClipboardPlus /> {s.t('action.createTask')}</Button>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5">
          <Panel title="Profile overview">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              {[
                ['Age group', m.ageGroup],
                ['Service area', m.area],
                ['Registered', formatDate(m.registeredOn, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })],
                ['Gestational age', `${m.gestationalWeeks} weeks`],
                ['Assigned worker', m.worker],
                ['Missed visits', String(sum.missed)],
              ].map(([k, v]) => (
                <div key={k}><dt className="text-xs text-muted-foreground">{k}</dt><dd className="font-medium text-navy">{v}</dd></div>
              ))}
              <div className="col-span-2"><dt className="mb-1 text-xs text-muted-foreground">ANC visits completed</dt><dd><AncDots n={m.ancCompleted} /></dd></div>
            </dl>
          </Panel>

          <Panel title="Suggested outreach priority" description="Operational priority for follow-up — not a clinical assessment">
            <div className="space-y-3">
              <div className="flex items-center justify-between"><span className="text-sm text-slate-600">Follow-up priority</span><PriorityBadge priority={s.queue.find((q) => q.motherId === id && q.status !== 'resolved')?.priority ?? m.priority} /></div>
              {rec && (
                <Link to={`/risk?mother=${id}`} className="block rounded-xl bg-violet-50 p-3 ring-1 ring-violet-200 transition hover:bg-violet-100">
                  <p className="flex items-center gap-2 text-sm font-semibold text-violet-900">
                    <Sparkles className="size-4" aria-hidden /> Simulated non-attendance risk: {risk === 'insufficient' ? 'Insufficient data' : <PriorityBadge priority={risk!} />}
                    {rec.score !== undefined && <span className="text-xs font-normal">· illustrative {rec.score}%</span>}
                  </p>
                  <SimTag className="mt-2" />
                </Link>
              )}
              <p className="text-xs text-muted-foreground">Every mother remains in routine follow-up regardless of any simulated score.</p>
            </div>
          </Panel>

          <Panel title="Follow-up history">
            {tasks.length === 0 ? <p className="text-sm text-muted-foreground">No follow-up tasks yet.</p> : (
              <ul className="space-y-3">
                {tasks.map((t) => (
                  <li key={t.id} className="rounded-xl p-3 ring-1 ring-slate-200">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-navy">{t.id} · {s.t(`type.${t.type}`)}</span>
                      <TaskStatusBadge status={t.status} />
                    </div>
                    {t.outcome && <p className="mt-1 text-xs text-slate-600">Outcome: {t.outcome}</p>}
                    <ul className="mt-2 space-y-0.5 border-l-2 border-slate-100 pl-3">
                      {t.history.map((h, i) => <li key={i} className="text-[11px] text-muted-foreground">{formatDate(h.at, s.lang)} — {h.text}</li>)}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>

        <Panel className="xl:col-span-2" title="Pregnancy & ANC timeline" description="The maternal care journey from registration onward">
          <ol className="relative ml-3 border-l-2 border-slate-100">
            <TimelineItem tone="bg-teal-brand" icon={UserRound} date={formatDate(m.registeredOn, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })} title="Pregnancy registered" detail={`Registered by ${m.worker} in ${m.area}`} />
            {sorted.map((a, i) => {
              const ds = displayStatus(a)
              return (
                <Fragment key={a.id}>
                  {i === todayIdx && <TodayMarker />}
                  <TimelineItem
                    tone={TONE[ds]}
                    icon={ICON[ds]}
                    date={`${formatDate(a.date, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })} · ${a.time}`}
                    title={`ANC ${a.visitNo}`}
                    badge={<StatusBadge status={ds} />}
                    detail={a.rescheduledTo ? `Moved to ${formatDate(a.rescheduledTo, s.lang)}` : a.actualDate ? `Attended ${formatDate(a.actualDate, s.lang)}` : a.worker}
                    onClick={() => setAppt(a.id)}
                  />
                </Fragment>
              )
            })}
            {todayIdx === -1 && <TodayMarker />}
          </ol>

          <Tabs defaultValue="scheduled" className="mt-6">
            <TabsList>
              <TabsTrigger value="scheduled">Scheduled ({scheduled.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed ({completed.length})</TabsTrigger>
              <TabsTrigger value="missed">Missed ({missed.length})</TabsTrigger>
            </TabsList>
            {([['scheduled', scheduled], ['completed', completed], ['missed', missed]] as const).map(([k, list]) => (
              <TabsContent key={k} value={k}>
                {list.length === 0 ? <p className="py-4 text-sm text-muted-foreground">No {k} appointments.</p> : (
                  <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
                    {list.map((a) => (
                      <li key={a.id}>
                        <button type="button" onClick={() => setAppt(a.id)} className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-slate-50">
                          <span className="font-medium text-navy">ANC {a.visitNo}</span>
                          <span className="text-muted-foreground">{formatDate(a.date, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })} · {a.time}</span>
                          <StatusBadge status={displayStatus(a)} className="ml-auto" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </Panel>
      </div>

      <AppointmentDialog appointmentId={appt} onOpenChange={(o) => !o && setAppt(null)} />
      <ScheduleVisitDialog open={schedule} onOpenChange={setSchedule} motherId={id} />
      <CreateTaskDialog open={task} onOpenChange={setTask} motherId={id} defaultType={sum.missed ? 'home-visit' : 'call'} />
    </>
  )
}

function TimelineItem({ tone, icon: Icon, date, title, detail, badge, onClick }: {
  tone: string; icon: typeof CalendarCheck2; date: string; title: string; detail?: string; badge?: ReactNode; onClick?: () => void
}) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <motion.li initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} className="relative mb-4 pl-7 last:mb-0">
      <span className={cn('absolute top-1 -left-[0.82rem] grid size-6 place-items-center rounded-full text-white ring-4 ring-white', tone)}>
        <Icon className="size-3.5" aria-hidden />
      </span>
      <Comp type={onClick ? 'button' : undefined} onClick={onClick} className={cn('w-full rounded-xl px-3 py-2 text-left', onClick && 'transition hover:bg-slate-50')}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-navy">{title}</span>
          {badge}
        </div>
        <p className="text-xs text-muted-foreground">{date}{detail ? ` · ${detail}` : ''}</p>
      </Comp>
    </motion.li>
  )
}

function TodayMarker() {
  return (
    <li className="relative mb-4 pl-7">
      <span className="absolute top-1.5 -left-[0.45rem] size-3 rounded-full bg-teal-2 ring-4 ring-mint" />
      <span className="text-[11px] font-bold tracking-wider text-teal-brand uppercase">Today · demo date</span>
    </li>
  )
}
