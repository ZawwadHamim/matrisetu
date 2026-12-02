import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, List, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { EmptyState, MotherLink, PageHeader, StatusBadge } from '@/components/common'
import { AppointmentDialog, ScheduleVisitDialog, followUpLabel } from '@/components/dialogs'
import { useDemo } from '@/hooks/useDemoStore'
import { TODAY } from '@/mock-data/demo'
import type { Appointment, DisplayStatus } from '@/types'
import { formatDate } from '@/utils/date'
import { displayStatus, STATUS_STYLE } from '@/utils/status'
import { cn } from '@/lib/utils'

const TABS: (DisplayStatus | 'all')[] = ['all', 'upcoming', 'overdue', 'missed', 'completed', 'rescheduled', 'cancelled']
const PAGE = 15

export default function Appointments() {
  const s = useDemo()
  const [params, setParams] = useSearchParams()
  const tab = (params.get('tab') as DisplayStatus | 'all') ?? 'all'
  const [view, setView] = useState<'table' | 'calendar'>('table')
  const [q, setQ] = useState('')
  const [limit, setLimit] = useState(PAGE)
  const [openId, setOpenId] = useState<string | null>(null)
  const scheduleOpen = params.get('schedule') === '1'

  // Deep link from the demo guide: ?open=MTR-015 opens that mother's most relevant appointment.
  const openFor = params.get('open')
  useEffect(() => {
    if (!openFor) return
    const mine = s.appointments.filter((a) => a.motherId === openFor)
    const pick = mine.find((a) => a.status === 'missed' && !a.rescheduledTo) ?? mine.find((a) => displayStatus(a) === 'overdue')
      ?? mine.filter((a) => displayStatus(a) === 'upcoming').sort((a, b) => a.date.localeCompare(b.date))[0]
    if (pick) setOpenId(pick.id)
    setParams((p) => { p.delete('open'); return p }, { replace: true })
  }, [openFor, s.appointments, setParams])

  const withStatus = useMemo(() => s.appointments.map((a) => ({ a, ds: displayStatus(a) })), [s.appointments])
  const counts = useMemo(() => Object.fromEntries(TABS.map((t) => [t, t === 'all' ? withStatus.length : withStatus.filter((x) => x.ds === t).length])), [withStatus])
  const list = withStatus
    .filter(({ a, ds }) => (tab === 'all' || ds === tab) && (!q || a.motherId.includes(q.toUpperCase().trim())))
    .sort((x, y) => (x.ds === 'upcoming' && y.ds === 'upcoming' ? x.a.date.localeCompare(y.a.date) : Math.abs(Date.parse(x.a.date) - Date.parse(TODAY)) - Math.abs(Date.parse(y.a.date) - Date.parse(TODAY))))

  const setTab = (t: string) => { setLimit(PAGE); setParams(t === 'all' ? {} : { tab: t }) }

  return (
    <>
      <PageHeader
        title={s.t('nav.appointments')}
        subtitle="Schedule, track and verify antenatal care visits. Past visits with unknown attendance are never auto-marked as missed."
        actions={<Button size="lg" onClick={() => setParams({ schedule: '1' })}><CalendarPlus /> {s.t('action.schedule')}</Button>}
      />

      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Filter by status">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              role="tab"
              aria-selected={tab === t}
              onClick={() => setTab(t)}
              className={cn('flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition',
                tab === t ? 'bg-navy text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50')}
            >
              {t !== 'all' && <span className={cn('size-2 rounded-full', STATUS_STYLE[t].dot)} aria-hidden />}
              {t === 'all' ? 'All' : s.t(`status.${t}`)}
              <span className={cn('rounded px-1 tabular-nums', tab === t ? 'bg-[#fff]/20' : 'bg-slate-100')}>{counts[t]}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 lg:w-56">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Mother ID…" className="h-9 pl-9" aria-label="Filter by mother ID" />
          </div>
          <div className="flex rounded-lg bg-white p-0.5 ring-1 ring-slate-200" role="group" aria-label="View">
            {([['table', List, 'Table'], ['calendar', CalendarDays, 'Calendar']] as const).map(([v, Icon, label]) => (
              <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={cn('flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold', view === v ? 'bg-mint text-teal-brand' : 'text-slate-500')}>
                <Icon className="size-4" aria-hidden /><span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === 'calendar' ? (
        <CalendarView items={list.map((x) => x.a)} onOpen={setOpenId} />
      ) : list.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No appointments here" body="Nothing matches this status filter right now." />
      ) : (
        <>
          <div className="hidden overflow-x-auto rounded-xl bg-white ring-1 ring-slate-200 md:block">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs text-slate-500">
                <tr>{['Mother ID', 'Scheduled', 'Visit', 'Attendance status', 'Actual visit', 'Assigned worker', 'Follow-up', ''].map((h) => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.slice(0, limit).map(({ a, ds }) => (
                  <tr key={a.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3"><MotherLink id={a.motherId} /></td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">{formatDate(a.date, s.lang, { day: 'numeric', month: 'short', year: 'numeric' })} <span className="text-slate-400">· {a.time}</span></td>
                    <td className="px-4 py-3 text-slate-600">ANC {a.visitNo}</td>
                    <td className="px-4 py-3"><StatusBadge status={ds} /></td>
                    <td className="px-4 py-3 text-slate-600">{a.actualDate ? formatDate(a.actualDate, s.lang) : '—'}</td>
                    <td className="px-4 py-3 text-slate-600">{a.worker}</td>
                    <td className="px-4 py-3 text-xs text-slate-500">{followUpLabel(s.mothers.find((m) => m.id === a.motherId)?.followUp ?? 'none')}</td>
                    <td className="px-4 py-3 text-right"><Button variant="outline" size="sm" onClick={() => setOpenId(a.id)}>Details</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="space-y-2 md:hidden">
            {list.slice(0, limit).map(({ a, ds }) => (
              <li key={a.id}>
                <button type="button" onClick={() => setOpenId(a.id)} className="flex w-full items-center gap-3 rounded-xl bg-white p-4 text-left ring-1 ring-slate-200">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono font-semibold text-teal-brand">{a.motherId} <span className="font-sans text-xs font-normal text-slate-500">· ANC {a.visitNo}</span></p>
                    <p className="text-xs text-muted-foreground">{formatDate(a.date, s.lang, { weekday: 'short', day: 'numeric', month: 'short' })} · {a.time}</p>
                  </div>
                  <StatusBadge status={ds} />
                </button>
              </li>
            ))}
          </ul>
          {limit < list.length && <div className="mt-4 flex justify-center"><Button variant="outline" onClick={() => setLimit((l) => l + PAGE)}>Show more ({list.length - limit} remaining)</Button></div>}
        </>
      )}

      <AppointmentDialog appointmentId={openId} onOpenChange={(o) => !o && setOpenId(null)} />
      <ScheduleVisitDialog open={scheduleOpen} onOpenChange={(o) => !o && setParams({})} />
    </>
  )
}

function CalendarView({ items, onOpen }: { items: Appointment[]; onOpen: (id: string) => void }) {
  const s = useDemo()
  const [month, setMonth] = useState(TODAY.slice(0, 7)) // YYYY-MM
  const [day, setDay] = useState(TODAY)
  const [y, m] = month.split('-').map(Number)
  const first = new Date(Date.UTC(y, m - 1, 1))
  const daysIn = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const lead = (first.getUTCDay() + 6) % 7 // Monday-first grid
  const cells = Array.from({ length: Math.ceil((lead + daysIn) / 7) * 7 }, (_, i) => {
    const d = i - lead + 1
    return d >= 1 && d <= daysIn ? `${month}-${String(d).padStart(2, '0')}` : null
  })
  const byDay = useMemo(() => {
    const map: Record<string, Appointment[]> = {}
    for (const a of items) (map[a.date] ??= []).push(a)
    return map
  }, [items])
  const shift = (n: number) => { const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMonth(d.toISOString().slice(0, 7)) }
  const selected = (byDay[day] ?? []).sort((a, b) => a.time.localeCompare(b.time))

  return (
    <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
      <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
        <div className="mb-3 flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => shift(-1)} aria-label="Previous month"><ChevronLeft /></Button>
          <p className="font-semibold text-navy">{formatDate(`${month}-01`, s.lang, { month: 'long', year: 'numeric' })}</p>
          <Button variant="ghost" size="icon" onClick={() => shift(1)} aria-label="Next month"><ChevronRight /></Button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <div key={d} className="py-1">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {cells.map((d, i) => {
            const list = d ? byDay[d] ?? [] : []
            return (
              <button
                key={i}
                type="button"
                disabled={!d}
                onClick={() => d && setDay(d)}
                aria-label={d ? `${d}: ${list.length} appointments` : undefined}
                className={cn('flex min-h-14 flex-col items-start rounded-lg p-1.5 text-left transition sm:min-h-20',
                  !d && 'invisible', d === day ? 'bg-mint ring-2 ring-teal-2' : 'hover:bg-slate-50 ring-1 ring-slate-100', d === TODAY && 'font-bold')}
              >
                <span className={cn('text-xs', d === TODAY ? 'grid size-5 place-items-center rounded-full bg-teal-brand text-white' : 'text-slate-600')}>{d && Number(d.slice(8))}</span>
                <span className="mt-auto flex flex-wrap gap-0.5">
                  {list.slice(0, 4).map((a) => <span key={a.id} className={cn('size-1.5 rounded-full sm:size-2', STATUS_STYLE[displayStatus(a)].dot)} />)}
                  {list.length > 4 && <span className="text-[9px] leading-none text-slate-500">+{list.length - 4}</span>}
                </span>
              </button>
            )
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-slate-500">
          {(Object.keys(STATUS_STYLE) as DisplayStatus[]).map((k) => <span key={k} className="flex items-center gap-1"><span className={cn('size-2 rounded-full', STATUS_STYLE[k].dot)} />{s.t(`status.${k}`)}</span>)}
        </div>
      </div>
      <div className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
        <p className="mb-3 font-semibold text-navy">{formatDate(day, s.lang, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        {selected.length === 0 ? <EmptyState icon={CalendarDays} title="No appointments" body="Pick another day on the calendar." /> : (
          <ul className="space-y-2">
            {selected.map((a) => (
              <li key={a.id}>
                <button type="button" onClick={() => onOpen(a.id)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ring-1 ring-slate-200 hover:bg-slate-50">
                  <span className="font-mono text-sm font-semibold text-navy">{a.time}</span>
                  <span className="font-mono text-sm font-semibold text-teal-brand">{a.motherId}</span>
                  <span className="text-xs text-muted-foreground">ANC {a.visitNo}</span>
                  <StatusBadge status={displayStatus(a)} className="ml-auto" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
