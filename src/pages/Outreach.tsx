import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { ArrowDown, ArrowUp, Check, Clock, Footprints, ListChecks, MapPinned, Route, Save, Shuffle, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { EmptyState, IllustrativeTag, PageHeader, Panel, PriorityBadge } from '@/components/common'
import { useDemo } from '@/hooks/useDemoStore'
import { AREAS, CLINIC } from '@/mock-data/demo'
import type { Priority } from '@/types'
import { PRIORITY_RANK, PRIORITY_STYLE } from '@/utils/status'
import { cn } from '@/lib/utils'

// Fictional schematic coordinates (SVG units). Not real geography.
const CLINIC_XY = { x: 300, y: 205 }
const AREA_XY: Record<string, { x: number; y: number }> = {
  'Shapla Para': { x: 120, y: 105 }, Kadamtola: { x: 470, y: 85 }, 'Nodir Ghat': { x: 95, y: 285 },
  'Bazar Mor': { x: 345, y: 120 }, 'Purbo Para': { x: 515, y: 250 }, 'Char Alo': { x: 255, y: 330 },
}
const ROUTE_ORDER = ['Bazar Mor', 'Kadamtola', 'Purbo Para', 'Char Alo', 'Nodir Ghat', 'Shapla Para'] // fixed illustrative loop
const KM_PER_UNIT = 0.012
const VISIT_MIN: Record<Priority, number> = { high: 35, medium: 25, low: 20 }

interface Candidate { motherId: string; area: string; priority: Priority; reason: string; taskId?: string }

export default function Outreach() {
  const s = useDemo()
  const { outreach, setOutreach } = s
  const [reorder, setReorder] = useState(false)

  const candidates = useMemo(() => {
    const map = new Map<string, Candidate>()
    const area = (id: string) => s.mothers.find((m) => m.id === id)?.area ?? AREAS[0]
    for (const t of s.tasks) if (t.type === 'home-visit' && t.status !== 'completed') map.set(t.motherId, { motherId: t.motherId, area: area(t.motherId), priority: t.priority, reason: `Home visit task ${t.id}`, taskId: t.id })
    for (const q of s.queue) if (q.status !== 'resolved' && !map.has(q.motherId)) map.set(q.motherId, { motherId: q.motherId, area: area(q.motherId), priority: q.priority, reason: q.reason === 'missed' || q.reason === 'multi-missed' ? 'Missed ANC follow-up' : q.reason === 'verification' ? 'Attendance verification' : q.reason === 'risk' ? 'Simulated risk — reminder visit' : 'Routine follow-up' })
    for (const id of outreach.stops) if (!map.has(id)) map.set(id, { motherId: id, area: area(id), priority: 'medium', reason: 'Added manually' })
    return [...map.values()].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority])
  }, [s.tasks, s.queue, s.mothers, outreach.stops])

  const byId = Object.fromEntries(candidates.map((c) => [c.motherId, c]))
  const stops = outreach.stops.filter((id) => byId[id])
  const pos = (id: string) => {
    const c = byId[id]
    const sameArea = stops.filter((x) => byId[x].area === c.area)
    const k = sameArea.indexOf(id)
    const base = AREA_XY[c.area]
    return { x: base.x + (k % 3) * 26 - 13, y: base.y + 22 + Math.floor(k / 3) * 24 }
  }
  const points = [CLINIC_XY, ...stops.map(pos), CLINIC_XY]
  const units = points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0)
  const km = stops.length ? units * KM_PER_UNIT : 0
  const minutes = stops.length ? Math.round((km / 10) * 60 + stops.reduce((m, id) => m + VISIT_MIN[byId[id].priority], 0)) : 0
  const areas = [...new Set(stops.map((id) => byId[id].area))]
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ')

  const toggle = (c: Candidate) => {
    if (outreach.stops.includes(c.motherId)) setOutreach((o) => ({ ...o, saved: false, generated: false, stops: o.stops.filter((x) => x !== c.motherId) }))
    else s.addToOutreach(c.motherId, c.taskId)
  }
  const move = (i: number, d: -1 | 1) => setOutreach((o) => {
    const list = o.stops.filter((id) => byId[id])
    const j = i + d
    if (j < 0 || j >= list.length) return o
    ;[list[i], list[j]] = [list[j], list[i]]
    return { ...o, stops: list, saved: false }
  })
  const generate = () => {
    setOutreach((o) => ({ ...o, generated: true, saved: false, stops: [...o.stops].sort((a, b) => ROUTE_ORDER.indexOf(byId[a]?.area) - ROUTE_ORDER.indexOf(byId[b]?.area)) }))
    toast.success('Demo route generated — illustrative ordering, not real route optimisation')
  }
  const visit = (id: string) => {
    setOutreach((o) => ({ ...o, visited: o.visited.includes(id) ? o.visited.filter((x) => x !== id) : [...o.visited, id] }))
    const task = s.tasks.find((t) => t.motherId === id && t.type === 'home-visit' && t.status !== 'completed')
    if (!outreach.visited.includes(id)) toast.success(`Visit to ${id} marked done`, task ? { action: { label: `Complete ${task.id}`, onClick: () => { s.setTaskStatus(task, 'completed', 'Home visit completed'); toast.success(`${task.id} completed`) } } } : undefined)
  }

  const grouped = AREAS.map((a) => ({ area: a, list: candidates.filter((c) => c.area === a) })).filter((g) => g.list.length)

  return (
    <>
      <PageHeader
        title="Community Outreach & Route Planner"
        subtitle="Group today's follow-up cases by service area and plan an illustrative visit route from the community clinic."
        actions={
          <>
            <Button variant="outline" asChild><Link to="/tasks"><ListChecks /> View Follow-up Tasks</Link></Button>
            <Button onClick={() => { setOutreach((o) => ({ ...o, saved: true })); toast.success(`Demo outreach plan saved · ${stops.length} visits (this session only)`) }} disabled={!stops.length}><Save /> Save Demo Outreach Plan</Button>
          </>
        }
      />

      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          { label: 'Planned visits', value: stops.length, icon: MapPinned },
          { label: 'Selected service areas', value: areas.length, icon: Sparkles },
          { label: 'Travel distance', value: `${km.toFixed(1)} km`, icon: Footprints, ill: true },
          { label: 'Estimated duration', value: `${Math.floor(minutes / 60)}h ${minutes % 60}m`, icon: Clock, ill: true },
          { label: 'Completed visits', value: `${outreach.visited.filter((v) => stops.includes(v)).length}/${stops.length}`, icon: Check },
        ].map(({ label, value, icon: Icon, ill }) => (
          <div key={label} className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="size-4 text-teal-brand" aria-hidden />{label}</div>
            <p className="mt-1 text-xl font-bold text-navy tabular-nums">{value}</p>
            {ill && <p className="text-[10px] font-medium text-slate-400">Illustrative</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,380px)_1fr]">
        <Panel title="Today's planned follow-up cases" description="Select mothers for outreach. Visit durations are illustrative.">
          {grouped.length === 0 ? <EmptyState title="No follow-up cases" body="Add cases from the follow-up queue." /> : (
            <div className="space-y-4">
              {grouped.map(({ area, list }) => (
                <div key={area}>
                  <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase"><MapPinned className="size-3" /> {area}</p>
                  <ul className="space-y-1.5">
                    {list.map((c) => {
                      const on = outreach.stops.includes(c.motherId)
                      return (
                        <li key={c.motherId}>
                          <label className={cn('flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ring-1 transition', on ? 'bg-mint/40 ring-teal-2/60' : 'ring-slate-200 hover:bg-slate-50')}>
                            <Checkbox checked={on} onCheckedChange={() => toggle(c)} aria-label={`Include ${c.motherId}`} />
                            <div className="min-w-0 flex-1">
                              <p className="font-mono text-sm font-semibold text-teal-brand">{c.motherId}</p>
                              <p className="truncate text-xs text-muted-foreground">{c.reason} · ~{VISIT_MIN[c.priority]} min</p>
                            </div>
                            <PriorityBadge priority={c.priority} />
                          </label>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <div className="space-y-5">
          <Panel
            title="Schematic outreach map"
            description="Fictional locations — not real residences, no live map service"
            action={<IllustrativeTag />}
          >
            <div className="overflow-hidden rounded-xl bg-[#F0FDF9] ring-1 ring-teal-100">
              <svg viewBox="0 0 600 420" className="h-auto w-full" role="img" aria-label={`Schematic map with ${stops.length} numbered visit stops starting from the community clinic`}>
                <defs>
                  <pattern id="field" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14L14 0" stroke="#D1FAE5" strokeWidth="2" /></pattern>
                </defs>
                <rect width="600" height="420" fill="url(#field)" />
                <path d="M0 360C110 320 170 410 300 395S500 340 600 380V420H0Z" fill="#BAE6FD" opacity=".7" />
                <path d="M0 360C110 320 170 410 300 395S500 340 600 380" fill="none" stroke="#7DD3FC" strokeWidth="3" />
                <text x="470" y="402" fontSize="11" fill="#0369A1" fontStyle="italic">River (illustrative)</text>
                {Object.values(AREA_XY).map((p, i) => <path key={i} d={`M${CLINIC_XY.x},${CLINIC_XY.y} Q${(p.x + CLINIC_XY.x) / 2 + 20},${(p.y + CLINIC_XY.y) / 2 - 20} ${p.x},${p.y}`} stroke="#E2E8F0" strokeWidth="6" fill="none" strokeLinecap="round" />)}
                {Object.entries(AREA_XY).map(([name, p]) => (
                  <g key={name}>
                    <circle cx={p.x} cy={p.y} r="44" fill="#FFFFFF" opacity=".55" />
                    <text x={p.x} y={p.y - 6} textAnchor="middle" fontSize="12" fontWeight="600" fill="#334155">{name}</text>
                  </g>
                ))}
                {stops.length > 0 && (
                  <motion.path key={path + outreach.generated} d={path} fill="none" stroke="#0F766E" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"
                    strokeDasharray={outreach.generated ? undefined : '8 8'} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.1, ease: 'easeInOut' }} />
                )}
                <g>
                  <rect x={CLINIC_XY.x - 18} y={CLINIC_XY.y - 18} width="36" height="36" rx="9" fill="#0F172A" />
                  <path d={`M${CLINIC_XY.x} ${CLINIC_XY.y - 8}v16M${CLINIC_XY.x - 8} ${CLINIC_XY.y}h16`} stroke="#14B8A6" strokeWidth="4" strokeLinecap="round" />
                  <text x={CLINIC_XY.x} y={CLINIC_XY.y - 26} textAnchor="middle" fontSize="11" fontWeight="700" fill="#0F172A" paintOrder="stroke" stroke="#F0FDF9" strokeWidth="4">Community Clinic · Start</text>
                </g>
                {stops.map((id, i) => {
                  const p = pos(id)
                  const done = outreach.visited.includes(id)
                  return (
                    <g key={id}>
                      <circle cx={p.x} cy={p.y} r="13" fill={done ? '#16A34A' : PRIORITY_STYLE[byId[id].priority].hex} stroke="#fff" strokeWidth="3" />
                      <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#fff">{done ? '✓' : i + 1}</text>
                    </g>
                  )
                })}
              </svg>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
              {(['high', 'medium', 'low'] as const).map((p) => <span key={p} className="flex items-center gap-1"><span className={cn('size-2.5 rounded-full', PRIORITY_STYLE[p].dot)} />{s.t(`prio.${p}`)} priority</span>)}
              <span className="flex items-center gap-1"><span className="size-2.5 rounded-full bg-green-600" />Visited</span>
              <span className="ml-auto">Start: {CLINIC}</span>
            </div>
          </Panel>

          <Panel
            title="Visit order"
            description={outreach.generated ? 'Demo route generated · illustrative ordering' : 'Selection order · generate a demo route to group by area'}
            action={
              <div className="flex gap-2">
                <Button size="sm" variant={reorder ? 'secondary' : 'outline'} onClick={() => setReorder((r) => !r)} disabled={stops.length < 2}><Shuffle /> {reorder ? 'Done' : 'Reorder Stops'}</Button>
                <Button size="sm" onClick={generate} disabled={!stops.length}><Route /> Generate Demo Route</Button>
              </div>
            }
          >
            {stops.length === 0 ? <EmptyState icon={MapPinned} title="No stops yet" body="Select mothers from the list to build a plan." /> : (
              <ol className="space-y-1.5">
                {stops.map((id, i) => {
                  const c = byId[id]
                  const done = outreach.visited.includes(id)
                  return (
                    <motion.li layout key={id} className="flex items-center gap-3 rounded-xl px-3 py-2 ring-1 ring-slate-200">
                      <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white', done ? 'bg-green-600' : 'bg-teal-brand')}>{done ? <Check className="size-4" /> : i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-sm font-semibold text-navy">{id}</p>
                        <p className="truncate text-xs text-muted-foreground">{c.area} · {c.reason}</p>
                      </div>
                      {reorder ? (
                        <div className="flex gap-1">
                          <Button size="icon-sm" variant="outline" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${id} up`}><ArrowUp /></Button>
                          <Button size="icon-sm" variant="outline" onClick={() => move(i, 1)} disabled={i === stops.length - 1} aria-label={`Move ${id} down`}><ArrowDown /></Button>
                        </div>
                      ) : (
                        <Button size="sm" variant={done ? 'secondary' : 'outline'} onClick={() => visit(id)}>{done ? 'Visited' : 'Mark visited'}</Button>
                      )}
                    </motion.li>
                  )
                })}
              </ol>
            )}
            {outreach.saved && <p className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-green-700"><Check className="size-3.5" /> Demo plan saved for this session</p>}
          </Panel>
        </div>
      </div>
    </>
  )
}
