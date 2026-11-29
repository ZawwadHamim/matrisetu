import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { BrainCircuit, ClipboardPlus, Database, Eye, MessageSquareText, ShieldCheck, UserCog, UserRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { InfoNote, MotherLink, PageHeader, Panel, PriorityBadge, SimBanner, SimTag } from '@/components/common'
import { CreateTaskDialog, ReminderDialog } from '@/components/dialogs'
import { JOURNEY, riskLevel, useDemo } from '@/hooks/useDemoStore'
import { riskRecords } from '@/mock-data/demo'
import type { Priority, RiskRecord } from '@/types'
import { formatDate } from '@/utils/date'
import { motherSummary, PRIORITY_STYLE } from '@/utils/status'
import { cn } from '@/lib/utils'

const FACTOR_LABEL: Record<RiskRecord['factors'][number]['key'], string> = {
  missed: 'Previous missed appointments',
  rescheduled: 'Previous rescheduling history',
  sinceLast: 'Time since last ANC visit',
  reminders: 'Reminder history',
  leadTime: 'Appointment booking lead time',
}
const LEVEL_CARD = [
  { level: 'high', title: 'High predicted non-attendance risk', tone: 'border-t-red-600' },
  { level: 'medium', title: 'Medium predicted non-attendance risk', tone: 'border-t-amber-500' },
  { level: 'low', title: 'Low predicted non-attendance risk', tone: 'border-t-green-600' },
] as const

export default function RiskInsights() {
  const s = useDemo()
  const [params, setParams] = useSearchParams()
  const selected = params.get('mother')
  const [filter, setFilter] = useState<'all' | Priority | 'insufficient'>('all')

  const rows = useMemo(() => riskRecords.map((r) => ({ r, level: riskLevel(r.motherId, s.riskOverride)!, next: motherSummary(r.motherId, s.appointments).next })), [s.riskOverride, s.appointments])
  const count = (l: string) => rows.filter((x) => x.level === l).length
  const shown = rows.filter((x) => filter === 'all' || x.level === filter)

  return (
    <>
      <PageHeader title="AI-Powered Attendance Risk Insights" subtitle="Proposed machine learning insights to identify upcoming appointments that may need additional reminders or support." />
      <SimBanner>
        <strong>Simulated AI predictions for demonstration only. No trained model is connected.</strong>{' '}
        Percentages are illustrative placeholders, not validated probabilities. They never classify clinical pregnancy risk.
      </SimBanner>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {LEVEL_CARD.map(({ level, title, tone }) => (
          <button key={level} type="button" onClick={() => setFilter(filter === level ? 'all' : level)} aria-pressed={filter === level}
            className={cn('rounded-xl border-t-4 bg-white p-4 text-left ring-1 ring-slate-200 transition hover:shadow-md', tone, filter === level && 'ring-2 ring-teal-2')}>
            <p className="text-3xl font-bold text-navy tabular-nums">{count(level)}</p>
            <p className="text-xs font-medium text-muted-foreground">{title}</p>
            <SimTag className="mt-2">Simulated</SimTag>
          </button>
        ))}
        <button type="button" onClick={() => setFilter(filter === 'insufficient' ? 'all' : 'insufficient')} aria-pressed={filter === 'insufficient'}
          className={cn('rounded-xl border-t-4 border-t-slate-400 bg-white p-4 text-left ring-1 ring-slate-200 transition hover:shadow-md', filter === 'insufficient' && 'ring-2 ring-teal-2')}>
          <p className="text-3xl font-bold text-navy tabular-nums">{count('insufficient')}</p>
          <p className="text-xs font-medium text-muted-foreground">Insufficient historical data</p>
          <span className="mt-2 inline-block text-[11px] font-semibold text-slate-500">Manual review required</span>
        </button>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <Panel title="Risk assessment" description="Upcoming ANC appointments with a simulated non-attendance estimate" action={filter !== 'all' && <Button variant="ghost" size="sm" onClick={() => setFilter('all')}>Clear filter</Button>} contentClassName="px-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>{['Mother ID', 'Upcoming ANC', 'Simulated risk', 'Illustrative score*', 'Prev. missed', 'Days since last visit', 'Suggested follow-up', ''].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map(({ r, level, next }) => (
                  <tr key={r.motherId} className={cn('hover:bg-slate-50/70', selected === r.motherId && 'bg-mint/40')}>
                    <td className="px-4 py-3"><MotherLink id={r.motherId} /></td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{next ? `${formatDate(next.date, s.lang)} · ANC ${next.visitNo}` : '—'}</td>
                    <td className="px-4 py-3">{level === 'insufficient' ? <span className="text-xs font-semibold text-slate-500">Insufficient data</span> : <PriorityBadge priority={level} manual={!!s.riskOverride[r.motherId]} />}</td>
                    <td className="px-4 py-3">
                      {r.score === undefined ? '—' : (
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full" style={{ width: `${r.score}%`, background: level === 'insufficient' ? '#94A3B8' : PRIORITY_STYLE[level].hex }} /></div>
                          <span className="font-semibold text-navy tabular-nums">{r.score}%</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-center text-slate-600">{r.prevMissed}</td>
                    <td className="px-4 py-3 text-center text-slate-600">{r.daysSinceLast || '—'}</td>
                    <td className="max-w-52 px-4 py-3 text-xs text-slate-600">{r.suggestion}</td>
                    <td className="px-4 py-3 text-right"><Button size="sm" variant="outline" onClick={() => setParams({ mother: r.motherId })}><Eye /> Explain</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="px-4 pt-3 text-[11px] text-muted-foreground">* Every percentage is an illustrative placeholder for the prototype, not a validated probability.</p>
        </Panel>

        <div className="space-y-5">
          <Panel title={<span className="flex items-center gap-2"><BrainCircuit className="size-4 text-teal-brand" /> Proposed model</span>} description="Planned for a future pilot — not implemented">
            <ul className="space-y-2 text-sm text-slate-700">
              <li className="flex gap-2"><Database className="mt-0.5 size-4 shrink-0 text-slate-400" /> Inputs: attendance history, rescheduling, reminder history, booking lead time, days since last visit.</li>
              <li className="flex gap-2"><BrainCircuit className="mt-0.5 size-4 shrink-0 text-slate-400" /> Output: a non-attendance likelihood per upcoming appointment, used only to suggest extra reminders.</li>
              <li className="flex gap-2"><ShieldCheck className="mt-0.5 size-4 shrink-0 text-slate-400" /> Model performance: <strong>not evaluated</strong> — no accuracy metrics are claimed.</li>
            </ul>
          </Panel>
          <InfoNote>No mother is denied care or removed from routine follow-up because of a low simulated risk score. Healthcare workers can override every level.</InfoNote>
        </div>
      </div>

      <ExplainSheet motherId={selected} onClose={() => setParams({})} />
    </>
  )
}

function ExplainSheet({ motherId, onClose }: { motherId: string | null; onClose: () => void }) {
  const s = useDemo()
  const rec = riskRecords.find((r) => r.motherId === motherId)
  const [sms, setSms] = useState(false)
  const [task, setTask] = useState(false)
  const { mark } = s

  useEffect(() => {
    if (motherId === JOURNEY.risk) { mark('open-risk'); mark('factors') }
  }, [motherId, mark])

  if (!rec) return null
  const level = riskLevel(rec.motherId, s.riskOverride)!
  const next = motherSummary(rec.motherId, s.appointments).next

  const preview = () => setSms(true)

  return (
    <>
      <Sheet open={!!motherId && !task} onOpenChange={(o) => !o && onClose()}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="border-b">
            <SheetTitle className="font-mono text-xl">{rec.motherId}</SheetTitle>
            <SheetDescription>{next ? `Upcoming ANC ${next.visitNo} · ${formatDate(next.date, s.lang, { weekday: 'short', day: 'numeric', month: 'short' })} ${next.time}` : 'No upcoming appointment'}</SheetDescription>
            <SimTag className="mt-1" />
          </SheetHeader>

          <div className="space-y-5 px-4 pb-6">
            {level === 'insufficient' ? (
              <div className="rounded-xl bg-slate-50 p-4 text-center ring-1 ring-slate-200">
                <Database className="mx-auto mb-2 size-8 text-slate-400" aria-hidden />
                <p className="font-semibold text-navy">Insufficient historical data — manual review required.</p>
                <p className="mt-1 text-xs text-muted-foreground">Newly registered mothers have too little visit history for any estimate. Use your own judgement for follow-up.</p>
              </div>
            ) : (
              <div className="rounded-xl p-4 ring-1 ring-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-slate-600">Simulated non-attendance risk</span>
                  <PriorityBadge priority={level} manual={!!s.riskOverride[rec.motherId]} />
                </div>
                <p className="mt-2 text-4xl font-bold text-navy tabular-nums">{rec.score}%</p>
                <p className="text-xs text-muted-foreground">Illustrative placeholder — not a validated probability.</p>
              </div>
            )}

            {rec.factors.length > 0 && (
              <section>
                <h3 className="mb-1 text-sm font-semibold text-navy">Example contributing factors</h3>
                <p className="mb-3 text-xs text-muted-foreground">These are proposed model inputs shown for illustration, not actual model-generated explanations.</p>
                <ul className="space-y-3">
                  {rec.factors.map((f) => (
                    <li key={f.key}>
                      <div className="mb-1 flex justify-between gap-2 text-xs"><span className="font-medium text-slate-700">{FACTOR_LABEL[f.key]}</span><span className="text-slate-500">{f.value}</span></div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-gradient-to-r from-teal-2 to-teal-brand" style={{ width: `${f.weight * 100}%` }} /></div>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="rounded-xl bg-mint/50 p-4">
              <h3 className="text-sm font-semibold text-navy">Suggested reminder</h3>
              <p className="mt-1 text-sm text-slate-700">{rec.suggestion}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={preview}><MessageSquareText /> {s.t('action.previewReminder')}</Button>
                <Button size="sm" variant="outline" onClick={() => setTask(true)}><ClipboardPlus /> {s.t('action.createTask')}</Button>
                <Button size="sm" variant="ghost" asChild><Link to={`/mothers/${rec.motherId}`}><UserRound /> Review maternal profile</Link></Button>
              </div>
            </section>

            <section className="rounded-xl p-4 ring-1 ring-slate-200">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-navy"><UserCog className="size-4 text-teal-brand" /> Healthcare worker override</h3>
              <p className="mt-1 mb-3 text-xs text-muted-foreground">Your knowledge of the family always takes priority over a simulated estimate.</p>
              <Select value={s.riskOverride[rec.motherId] ?? ''} onValueChange={(v) => { s.setRiskOverride((o) => ({ ...o, [rec.motherId]: v as Priority })); toast.success(`Level for ${rec.motherId} set to ${v} by healthcare worker (demo)`) }}>
                <SelectTrigger className="w-full" aria-label="Override level"><SelectValue placeholder="Set level manually…" /></SelectTrigger>
                <SelectContent>{(['high', 'medium', 'low'] as const).map((p) => <SelectItem key={p} value={p}>{s.t(`prio.${p}`)}</SelectItem>)}</SelectContent>
              </Select>
            </section>

            <InfoNote>A low simulated score never removes anyone from routine follow-up.</InfoNote>
          </div>
        </SheetContent>
      </Sheet>

      <ReminderDialog motherId={sms ? rec.motherId : null} onOpenChange={setSms} />

      <CreateTaskDialog open={task} onOpenChange={setTask} motherId={rec.motherId} defaultType="reminder" />
    </>
  )
}
