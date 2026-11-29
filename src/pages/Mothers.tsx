import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { Search, ShieldAlert, UserPlus, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { AncDots, EmptyState, FilterSelect, PageHeader, PriorityBadge, StatusBadge } from '@/components/common'
import { Field, followUpLabel } from '@/components/dialogs'
import { useDemo } from '@/hooks/useDemoStore'
import { AREAS, TODAY, WORKERS, mid } from '@/mock-data/demo'
import type { AgeGroup } from '@/types'
import { addDays, formatDate } from '@/utils/date'
import { motherSummary, trimester } from '@/utils/status'

const PAGE = 20

export default function Mothers() {
  const s = useDemo()
  const nav = useNavigate()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState('')
  const [area, setArea] = useState('all')
  const [appt, setAppt] = useState('all')
  const [prio, setPrio] = useState('all')
  const [limit, setLimit] = useState(PAGE)
  const registerOpen = params.get('register') === '1'

  const rows = useMemo(() => s.mothers.map((m) => ({ m, sum: motherSummary(m.id, s.appointments) })), [s.mothers, s.appointments])
  const filtered = rows.filter(({ m, sum }) =>
    (!q || m.id.includes(q.toUpperCase().trim())) &&
    (area === 'all' || m.area === area) &&
    (prio === 'all' || m.priority === prio) &&
    (appt === 'all' || (appt === 'missed' ? sum.missed > 0 && m.followUp !== 'resolved' : sum.state === appt)))
  const clear = () => { setQ(''); setArea('all'); setAppt('all'); setPrio('all') }

  return (
    <>
      <PageHeader
        title={s.t('nav.mothers')}
        subtitle="Anonymous maternal records in your service area. No names, NID numbers, phone numbers or addresses are stored."
        actions={<Button size="lg" onClick={() => setParams({ register: '1' })}><UserPlus /> Register New Mother</Button>}
      />

      <div className="mb-4 grid gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input value={q} onChange={(e) => { setQ(e.target.value); setLimit(PAGE) }} placeholder="Search anonymous ID…" className="h-9 pl-9" aria-label="Search by anonymous mother ID" />
        </div>
        <FilterSelect label="Service area" value={area} onChange={setArea} options={[['all', 'All service areas'], ...AREAS.map((a) => [a, a] as [string, string])]} />
        <FilterSelect label="ANC appointment status" value={appt} onChange={setAppt} options={[['all', 'All ANC statuses'], ['upcoming', s.t('status.upcoming')], ['overdue', s.t('status.overdue')], ['missed', 'Has unresolved missed visit'], ['none', 'No upcoming visit']]} />
        <FilterSelect label="Follow-up priority" value={prio} onChange={setPrio} options={[['all', 'All priorities'], ['high', s.t('prio.high')], ['medium', s.t('prio.medium')], ['low', s.t('prio.low')]]} />
      </div>

      <p className="mb-2 text-xs text-muted-foreground">Showing {Math.min(limit, filtered.length)} of {filtered.length} fictional records</p>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No mothers match these filters" body="Try a different service area or clear the filters." action={<Button variant="outline" size="sm" onClick={clear}>Clear filters</Button>} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl bg-white ring-1 ring-slate-200 md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500">
                <tr>
                  {['Mother ID', 'Age group', 'Pregnancy stage', 'ANC done', 'Next appointment', 'Follow-up', 'Assigned worker'].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.slice(0, limit).map(({ m, sum }) => (
                  <tr key={m.id} onClick={() => nav(`/mothers/${m.id}`)} className="cursor-pointer transition hover:bg-mint/30">
                    <td className="px-4 py-3">
                      <a href={`#/mothers/${m.id}`} className="font-mono font-semibold text-teal-brand hover:underline" onClick={(e) => e.stopPropagation()}>{m.id}</a>
                      {m.isNew && <span className="ml-2 rounded bg-teal-brand px-1.5 py-0.5 text-[10px] font-bold text-white">NEW</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{m.ageGroup}</td>
                    <td className="px-4 py-3 text-slate-600">{trimester(m.gestationalWeeks)} <span className="text-slate-400">· {m.gestationalWeeks} wks</span></td>
                    <td className="px-4 py-3"><AncDots n={m.ancCompleted} /></td>
                    <td className="px-4 py-3">
                      {sum.state === 'overdue' ? <StatusBadge status="overdue" /> : sum.next ? (
                        <span className="text-slate-700">{formatDate(sum.next.date, s.lang)} <span className="text-slate-400">· ANC {sum.next.visitNo}</span></span>
                      ) : <span className="text-slate-400">Not scheduled</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col items-start gap-1">
                        <PriorityBadge priority={m.priority} />
                        <span className="text-[11px] text-muted-foreground">{followUpLabel(m.followUp)}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{m.worker}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-2 md:hidden">
            {filtered.slice(0, limit).map(({ m, sum }) => (
              <li key={m.id}>
                <button type="button" onClick={() => nav(`/mothers/${m.id}`)} className="w-full rounded-xl bg-white p-4 text-left ring-1 ring-slate-200 active:bg-slate-50">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-teal-brand">{m.id}{m.isNew && <span className="ml-2 rounded bg-teal-brand px-1.5 py-0.5 text-[10px] font-bold text-white">NEW</span>}</span>
                    <PriorityBadge priority={m.priority} />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">{m.ageGroup} · {trimester(m.gestationalWeeks)} ({m.gestationalWeeks} wks) · {m.area}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    <AncDots n={m.ancCompleted} />
                    {sum.state === 'overdue' ? <StatusBadge status="overdue" /> : sum.next ? <span className="text-slate-600">Next: {formatDate(sum.next.date, s.lang)}</span> : <span className="text-slate-400">Not scheduled</span>}
                  </div>
                </button>
              </li>
            ))}
          </ul>

          {limit < filtered.length && (
            <div className="mt-4 flex justify-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>Show {Math.min(PAGE, filtered.length - limit)} more</Button>
            </div>
          )}
        </>
      )}

      <RegisterDialog open={registerOpen} onOpenChange={(o) => !o && setParams({})} />
    </>
  )
}


const AGES: AgeGroup[] = ['18–24', '25–29', '30–34', '35+']

function RegisterDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const s = useDemo()
  const nav = useNavigate()
  const nextId = mid(Math.max(...s.mothers.map((m) => Number(m.id.slice(4)))) + 1)
  const blank = { age: '' as AgeGroup | '', regDate: TODAY, weeks: '', area: '', worker: WORKERS[0] as string, prev: '0', next: addDays(TODAY, 14) }
  const [f, setF] = useState(blank)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (k: keyof typeof blank) => (v: string) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })) }

  const submit = () => {
    const e: Record<string, string> = {}
    const weeks = Number(f.weeks)
    if (!f.age) e.age = 'Select an age group.'
    if (!f.regDate || f.regDate > TODAY) e.regDate = 'Registration date cannot be in the future.'
    if (!f.weeks || !Number.isInteger(weeks) || weeks < 4 || weeks > 42) e.weeks = 'Enter whole weeks between 4 and 42.'
    if (!f.area) e.area = 'Select a general service area.'
    if (!f.next || f.next <= TODAY) e.next = 'Next ANC visit must be after today.'
    setErrors(e)
    if (Object.keys(e).length) return
    s.registerMother(
      { id: nextId, ageGroup: f.age as AgeGroup, area: f.area, registeredOn: f.regDate, gestationalWeeks: weeks, ancCompleted: Number(f.prev), worker: f.worker },
      { date: f.next, time: '10:00' },
    )
    toast.success(`${nextId} registered (demo only — cleared on refresh)`, { action: { label: 'View profile', onClick: () => nav(`/mothers/${nextId}`) } })
    setF(blank)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Register New Mother</DialogTitle>
          <DialogDescription>Demonstration form. The record lives only in this browser tab.</DialogDescription>
        </DialogHeader>
        <div className="flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900 ring-1 ring-amber-200">
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          Do not enter real names, NID numbers, phone numbers or exact residential addresses.
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Anonymous Mother ID (auto-generated)">
            <Input value={nextId} readOnly className="bg-slate-50 font-mono" />
          </Field>
          <Field label="Age group" error={errors.age}>
            <Select value={f.age} onValueChange={set('age')}>
              <SelectTrigger className="w-full" aria-invalid={!!errors.age}><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>{AGES.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Pregnancy registration date" error={errors.regDate} htmlFor="reg-date">
            <Input id="reg-date" type="date" max={TODAY} value={f.regDate} onChange={(e) => set('regDate')(e.target.value)} aria-invalid={!!errors.regDate} />
          </Field>
          <Field label="Gestational age (weeks)" error={errors.weeks} htmlFor="reg-weeks">
            <Input id="reg-weeks" type="number" inputMode="numeric" min={4} max={42} placeholder="e.g. 14" value={f.weeks} onChange={(e) => set('weeks')(e.target.value)} aria-invalid={!!errors.weeks} />
          </Field>
          <Field label="General service area" error={errors.area}>
            <Select value={f.area} onValueChange={set('area')}>
              <SelectTrigger className="w-full" aria-invalid={!!errors.area}><SelectValue placeholder="Select…" /></SelectTrigger>
              <SelectContent>{AREAS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Assigned healthcare worker">
            <Select value={f.worker} onValueChange={set('worker')}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{WORKERS.map((w) => <SelectItem key={w} value={w}>{w}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Previous ANC visits completed">
            <Select value={f.prev} onValueChange={set('prev')}>
              <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>{['0', '1', '2', '3'].map((n) => <SelectItem key={n} value={n}>{n} visit{n === '1' ? '' : 's'}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Next scheduled ANC visit" error={errors.next} htmlFor="reg-next">
            <Input id="reg-next" type="date" min={addDays(TODAY, 1)} value={f.next} onChange={(e) => set('next')(e.target.value)} aria-invalid={!!errors.next} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{s.t('action.cancel')}</Button>
          <Button onClick={submit}><UserPlus /> Register (demo)</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

