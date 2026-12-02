import { useMemo, useState } from 'react'
import type { ReactElement } from 'react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { CalendarCheck2, CalendarClock, CalendarX2, CheckCircle2, ClipboardList, Globe2, HeartPulse, Users } from 'lucide-react'
import { FilterSelect, IllustrativeTag, InfoNote, KpiCard, PageHeader, Panel } from '@/components/common'
import { useDemo, useKpis } from '@/hooks/useDemoStore'
import { AREAS, WORKERS } from '@/mock-data/demo'
import { MONTHLY } from '@/mock-data/analytics'

const AREA_COLORS = ['#0F766E', '#14B8A6', '#2563EB', '#D97706', '#9333EA', '#64748B']
const tip = { contentStyle: { borderRadius: 10, border: '1px solid var(--border)', background: 'var(--popover)', fontSize: 12 } }
const axis = { tickLine: false, axisLine: false, fontSize: 12, stroke: 'var(--muted-foreground)' } as const

function ChartPanel({ title, description, children, className }: { title: string; description?: string; children: ReactElement; className?: string }) {
  return (
    <Panel title={title} description={description} action={<IllustrativeTag />} className={className}>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>
      </div>
    </Panel>
  )
}

export default function Analytics() {
  const s = useDemo()
  const k = useKpis()
  const [range, setRange] = useState('6')
  const [area, setArea] = useState('all')

  const areaCounts = useMemo(() => AREAS.map((a) => ({ name: a, value: s.mothers.filter((m) => m.area === a).length })), [s.mothers])
  const share = area === 'all' ? 1 : (areaCounts.find((a) => a.name === area)!.value / s.mothers.length)
  const data = MONTHLY.slice(-Number(range)).map((m) => ({
    ...m,
    scheduled: Math.round(m.scheduled * share), completed: Math.round(m.completed * share), missed: Math.round(m.missed * share), rescheduled: Math.round(m.rescheduled * share),
  }))
  const sum = (key: 'scheduled' | 'completed' | 'missed') => data.reduce((n, m) => n + m[key], 0)
  const workload = WORKERS.map((w, i) => ({
    name: w.split(' (')[0],
    open: s.tasks.filter((t) => t.worker === w && (t.status === 'pending' || t.status === 'in-progress')).length + [9, 7, 5, 6][i],
    done: s.tasks.filter((t) => t.worker === w && t.status === 'completed').length + [8, 6, 5, 4][i],
  }))
  const last = data[data.length - 1]
  const attendance = Math.round((sum('completed') / sum('scheduled')) * 100)

  return (
    <>
      <PageHeader
        title="Analytics & Social Impact"
        subtitle="Supervisor view of attendance, follow-up performance and workload. All figures are fictional demonstration data."
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
            <FilterSelect label="Date range" value={range} onChange={setRange} options={[['3', 'Last 3 months'], ['6', 'Last 6 months']]} />
            <FilterSelect label="Service area" value={area} onChange={setArea} options={[['all', 'All service areas'], ...AREAS.map((a) => [a, a] as [string, string])]} />
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <KpiCard label="Total Registered Mothers" value={area === 'all' ? k.registered : areaCounts.find((a) => a.name === area)!.value} icon={Users} />
        <KpiCard label="Scheduled ANC Appointments" value={sum('scheduled')} icon={CalendarClock} tone="blue" hint={`Last ${range} months`} />
        <KpiCard label="Completed Appointments" value={sum('completed')} icon={CalendarCheck2} tone="green" />
        <KpiCard label="Confirmed Missed Appointments" value={sum('missed')} icon={CalendarX2} tone="red" />
        <KpiCard label="Pending Follow-ups" value={area === 'all' ? k.pending : Math.round(k.pending * share)} icon={ClipboardList} tone="amber" />
        <KpiCard label="Completed Follow-ups" value={area === 'all' ? k.completedFu : Math.round(k.completedFu * share)} icon={CheckCircle2} tone="navy" />
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Illustrative data. Area views are proportionally scaled demo figures.</p>

      <div className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <ChartPanel title="Monthly ANC appointment trends" className="xl:col-span-2">
          <LineChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" {...axis} /><YAxis {...axis} width={32} />
            <Tooltip {...tip} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Line type="monotone" dataKey="scheduled" name="Scheduled" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line type="monotone" dataKey="completed" name="Completed" stroke="#0F766E" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ChartPanel>

        <ChartPanel title="Service-area distribution" description="Registered mothers per area">
          <PieChart>
            <Pie data={areaCounts} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={2}>
              {areaCounts.map((a, i) => <Cell key={a.name} fill={AREA_COLORS[i]} opacity={area === 'all' || area === a.name ? 1 : 0.25} />)}
            </Pie>
            <Tooltip {...tip} /><Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
          </PieChart>
        </ChartPanel>

        <ChartPanel title="Completed vs. missed appointments">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" {...axis} /><YAxis {...axis} width={32} />
            <Tooltip {...tip} cursor={{ fill: 'var(--muted)' }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="completed" name="Completed" stackId="a" fill="#0F766E" />
            <Bar dataKey="missed" name="Confirmed missed" stackId="a" fill="#DC2626" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ChartPanel>

        <ChartPanel title="Follow-up completion rate" description="% of follow-ups completed within the month">
          <AreaChart data={data}>
            <defs><linearGradient id="fu" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#14B8A6" stopOpacity={0.35} /><stop offset="1" stopColor="#14B8A6" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" {...axis} /><YAxis {...axis} width={36} domain={[0, 100]} unit="%" />
            <Tooltip {...tip} formatter={(v) => [`${v}%`, 'Completion rate']} />
            <Area type="monotone" dataKey="followupRate" stroke="#0F766E" strokeWidth={2.5} fill="url(#fu)" />
          </AreaChart>
        </ChartPanel>

        <ChartPanel title="Average follow-up response time" description="Days from missed visit to first contact">
          <LineChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" {...axis} /><YAxis {...axis} width={32} unit="d" />
            <Tooltip {...tip} formatter={(v) => [`${v} days`, 'Avg. response']} />
            <Line type="monotone" dataKey="responseDays" stroke="#D97706" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ChartPanel>

        <ChartPanel title="Healthcare worker workload" description="Open vs. completed follow-up tasks">
          <BarChart data={workload} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid horizontal={false} stroke="var(--border)" />
            <XAxis type="number" {...axis} /><YAxis type="category" dataKey="name" {...axis} width={72} />
            <Tooltip {...tip} cursor={{ fill: 'var(--muted)' }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="open" name="Open" stackId="w" fill="#D97706" />
            <Bar dataKey="done" name="Completed" stackId="w" fill="#16A34A" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ChartPanel>

        <ChartPanel title="Rescheduled appointments">
          <BarChart data={data}>
            <CartesianGrid vertical={false} stroke="var(--border)" />
            <XAxis dataKey="month" {...axis} /><YAxis {...axis} width={32} allowDecimals={false} />
            <Tooltip {...tip} cursor={{ fill: 'var(--muted)' }} />
            <Bar dataKey="rescheduled" name="Rescheduled" fill="#9333EA" radius={[6, 6, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ChartPanel>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.3fr_1fr]">
        <Panel title="Proposed impact metrics" description="Indicators MatriSetu would track in a pilot · current values are illustrative" contentClassName="px-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr><th className="px-4 py-2.5 font-semibold">Indicator</th><th className="px-4 py-2.5 font-semibold">How it is measured</th><th className="px-4 py-2.5 text-right font-semibold">Illustrative value</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {[
                  ['ANC appointment attendance rate', 'Completed ÷ scheduled ANC visits', `${attendance}%`],
                  ['Missed appointment rate', 'Confirmed missed ÷ scheduled visits', `${Math.round((sum('missed') / sum('scheduled')) * 100)}%`],
                  ['Follow-up completion rate', 'Completed ÷ created follow-up tasks', `${last.followupRate}%`],
                  ['Average follow-up response time', 'Days from missed visit to first contact', `${last.responseDays} days`],
                  ['Unresolved missed appointments', 'Missed visits without completed follow-up', String(s.queue.filter((q) => q.kind === 'missed' && q.status !== 'resolved').length)],
                  ['Outreach workload & travel efficiency', 'Visits per outreach day · km per visit', `${s.outreach.stops.length} visits planned`],
                ].map(([a, b, c]) => (
                  <tr key={a}><td className="px-4 py-3 font-medium text-navy">{a}</td><td className="px-4 py-3 text-slate-600">{b}</td><td className="px-4 py-3 text-right font-semibold text-teal-brand tabular-nums">{c}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <section className="rounded-2xl bg-navy p-6 text-white">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-xl bg-[#4C9F38]"><HeartPulse className="size-6" aria-hidden /></span>
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal-2 uppercase">SDG 3 · Good Health and Well-being</p>
              <h2 className="text-lg font-bold">Supporting UN SDG Target 3.1</h2>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">
            Target 3.1 aims to reduce the global maternal mortality ratio. Regular antenatal care is one of the ways mothers stay connected to the health system during pregnancy.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            MatriSetu focuses on one practical gap: making sure missed or at-risk ANC appointments are noticed early and followed up with timely reminders, calls and home visits. Timely follow-up <em>may</em> help more mothers keep their scheduled antenatal care.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {['Earlier detection of missed visits', 'Clear, prioritised outreach for health workers', 'Better visibility for supervisors'].map((x) => (
              <li key={x} className="flex items-center gap-2"><Globe2 className="size-4 text-teal-2" aria-hidden />{x}</li>
            ))}
          </ul>
          <InfoNote className="mt-5 bg-[#fff]/10 text-slate-200 [&_svg]:text-teal-2">
            This prototype has not been deployed and has not reduced maternal mortality or changed real-world health outcomes. Impact would need to be measured in a future pilot.
          </InfoNote>
        </section>
      </div>
    </>
  )
}
