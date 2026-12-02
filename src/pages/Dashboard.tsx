import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  AlertTriangle, CalendarCheck2, CalendarClock, CalendarPlus, CalendarX2, CheckCircle2, ClipboardList, ClipboardPlus, MapPin,
  RefreshCcw, Route, Sparkles, UserPlus, Users,
} from 'lucide-react'
import { IllustrativeTag, KpiCard, MotherLink, Panel, PageHeader, PriorityBadge, StatusBadge } from '@/components/common'
import { AppointmentDialog } from '@/components/dialogs'
import { Button } from '@/components/ui/button'
import { riskLevel, useDemo, useKpis } from '@/hooks/useDemoStore'
import { SERVICE_AREA, TODAY } from '@/mock-data/demo'
import { WEEKLY_ATTENDANCE } from '@/mock-data/analytics'
import { addDays } from '@/utils/date'
import { displayStatus, PRIORITY_RANK } from '@/utils/status'
import type { Activity } from '@/types'

const ACTIVITY_ICON: Record<Activity['kind'], typeof Users> = {
  register: UserPlus, appointment: CalendarCheck2, followup: CheckCircle2, reschedule: RefreshCcw, task: ClipboardList,
}

export default function Dashboard() {
  const s = useDemo()
  const k = useKpis()
  const nav = useNavigate()
  const [openAppt, setOpenAppt] = useState<string | null>(null)
  const { mark } = s
  useEffect(() => mark('dashboard'), [mark])

  const days = useMemo(() => [TODAY, addDays(TODAY, 1)].map((d) => ({
    date: d,
    items: s.appointments.filter((a) => a.date === d && a.status !== 'rescheduled').sort((a, b) => a.time.localeCompare(b.time)),
  })), [s.appointments])

  const queue = useMemo(() => s.queue.filter((q) => q.status !== 'resolved')
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || (b.daysOverdue ?? 0) - (a.daysOverdue ?? 0)).slice(0, 5), [s.queue])

  const quick = [
    { label: s.t('action.register'), icon: UserPlus, to: '/mothers?register=1' },
    { label: s.t('action.schedule'), icon: CalendarPlus, to: '/appointments?schedule=1' },
    { label: s.t('action.viewMissed'), icon: CalendarX2, to: '/appointments?tab=missed' },
    { label: s.t('action.createTask'), icon: ClipboardPlus, to: '/tasks?new=1' },
    { label: s.t('action.planOutreach'), icon: Route, to: '/outreach' },
  ]

  return (
    <>
      <PageHeader title={s.t('dash.greeting')} subtitle={s.t('dash.subtitle')}>
        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-mint/70 px-2.5 py-1 text-xs font-medium text-teal-brand">
          <MapPin className="size-3.5" aria-hidden /> {SERVICE_AREA} · Bangladesh · 6 paras
        </p>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label={s.t('kpi.registered')} value={k.registered} icon={Users} tone="teal" onClick={() => nav('/mothers')} />
        <KpiCard label={s.t('kpi.upcoming')} value={k.upcoming} icon={CalendarClock} tone="blue" hint="Next 7 days" onClick={() => nav('/appointments?tab=upcoming')} />
        <KpiCard label={s.t('kpi.missed')} value={k.missed} icon={CalendarX2} tone="red" onClick={() => nav('/appointments?tab=missed')} />
        <KpiCard label={s.t('kpi.pending')} value={k.pending} icon={ClipboardList} tone="amber" onClick={() => nav('/tasks')} />
        <KpiCard label={s.t('kpi.completedFu')} value={k.completedFu} icon={CheckCircle2} tone="green" onClick={() => nav('/tasks')} />
        <KpiCard label={s.t('kpi.highRisk')} value={k.highRisk} icon={Sparkles} tone="navy" hint="Simulated" onClick={() => nav('/risk')} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title={`${s.t('dash.today')}`}
          description={s.t('dash.todayTomorrow')}
          action={<Button variant="ghost" size="sm" asChild><Link to="/appointments">{s.t('action.viewAll')}</Link></Button>}
        >
          <div className="space-y-4">
            {days.map(({ date, items }, i) => (
              <div key={date}>
                <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{i === 0 ? 'Today' : 'Tomorrow'}</p>
                <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
                  {items.map((a) => {
                    const r = riskLevel(a.motherId, s.riskOverride)
                    return (
                      <li key={a.id}>
                        <button type="button" onClick={() => setOpenAppt(a.id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1.5 px-3 py-2.5 text-left transition hover:bg-slate-50">
                          <span className="w-12 font-mono text-sm font-semibold text-navy tabular-nums">{a.time}</span>
                          <span className="font-mono text-sm font-semibold text-teal-brand">{a.motherId}</span>
                          <span className="text-xs text-muted-foreground">ANC {a.visitNo}</span>
                          {r === 'high' && displayStatus(a) === 'upcoming' && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700 ring-1 ring-violet-200">
                              <Sparkles className="size-3" aria-hidden /> Simulated high risk
                            </span>
                          )}
                          <StatusBadge status={displayStatus(a)} className="ml-auto" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </Panel>

        <Panel
          title={s.t('dash.queue')}
          description="Operational follow-up priority — not medical urgency"
          action={<Button variant="ghost" size="sm" asChild><Link to="/followup">{s.t('action.viewAll')}</Link></Button>}
        >
          <ul className="space-y-2">
            {queue.map((q, i) => (
              <li key={q.motherId} className="flex items-center gap-3 rounded-xl px-3 py-2.5 ring-1 ring-slate-200">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-100 text-xs font-bold text-slate-600">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <MotherLink id={q.motherId} />
                  <p className="truncate text-xs text-muted-foreground">
                    {{ missed: 'Confirmed missed ANC', 'multi-missed': 'Multiple missed visits', risk: 'Simulated non-attendance risk', verification: 'Attendance verification', routine: 'Routine follow-up' }[q.reason]}
                    {q.daysOverdue ? ` · ${q.daysOverdue}d overdue` : ''}
                  </p>
                </div>
                <PriorityBadge priority={q.priority} />
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="xl:col-span-2" title={s.t('dash.attendance')} description="Completed vs. missed ANC visits per week" action={<IllustrativeTag />}>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={WEEKLY_ATTENDANCE} barGap={4}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="week" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
                <YAxis tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" width={28} />
                <Tooltip cursor={{ fill: 'var(--muted)' }} contentStyle={{ borderRadius: 10, border: '1px solid var(--border)', background: 'var(--popover)', fontSize: 12 }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="completed" name="Completed" fill="#0F766E" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Bar dataKey="missed" name="Confirmed missed" fill="#DC2626" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title={s.t('dash.quick')}>
          <div className="grid gap-2">
            {quick.map(({ label, icon: Icon, to }) => (
              <Link key={to} to={to} className="group flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-navy ring-1 ring-slate-200 transition hover:bg-mint/50 hover:ring-teal-2/50">
                <span className="grid size-8 place-items-center rounded-lg bg-mint text-teal-brand"><Icon className="size-4" aria-hidden /></span>
                {label}
                <span className="ml-auto text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-teal-brand">→</span>
              </Link>
            ))}
          </div>
        </Panel>

        <Panel className="xl:col-span-2" title={s.t('dash.activity')}>
          <ol className="relative space-y-3 border-l border-slate-200 pl-5">
            {s.activities.slice(0, 7).map((a) => {
              const Icon = ACTIVITY_ICON[a.kind]
              return (
                <li key={a.id} className="relative">
                  <span className="absolute top-0.5 -left-[1.95rem] grid size-6 place-items-center rounded-full bg-white text-teal-brand ring-1 ring-slate-200">
                    <Icon className="size-3.5" aria-hidden />
                  </span>
                  <p className="text-sm text-slate-700">{a.text}</p>
                  <p className="text-[11px] text-slate-400">{a.time}</p>
                </li>
              )
            })}
          </ol>
        </Panel>

        <Panel title="Guardrails" description="How MatriSetu keeps people in charge">
          <ul className="space-y-2.5 text-sm text-slate-700">
            {[
              'Simulated predictions only suggest extra reminders — they never remove anyone from routine care.',
              'Past visits with unknown attendance stay “Overdue — Pending Verification”.',
              'Healthcare workers can override every priority.',
            ].map((x) => (
              <li key={x} className="flex gap-2"><AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-500" aria-hidden />{x}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <AppointmentDialog appointmentId={openAppt} onOpenChange={(o) => !o && setOpenAppt(null)} />
    </>
  )
}
