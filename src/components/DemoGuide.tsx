import { useState } from 'react'
import { Link } from 'react-router'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Route, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'
import { JOURNEY_STEPS, useDemo, type JourneyStep } from '@/hooks/useDemoStore'

const STEPS: Record<JourneyStep, [string, string]> = {
  dashboard: ['Open the dashboard', '/'],
  'view-appt': ['View MTR-015’s upcoming ANC appointment', '/appointments?open=MTR-015'],
  'open-risk': ['Open the simulated high non-attendance risk', '/risk?mother=MTR-015'],
  factors: ['Review illustrative contributing factors', '/risk?mother=MTR-015'],
  'preview-reminder': ['Preview an appointment reminder', '/risk?mother=MTR-015'],
  'missed-case': ['Open confirmed missed case MTR-032', '/appointments?open=MTR-032'],
  queue: ['Add MTR-032 to the follow-up queue', '/appointments?open=MTR-032'],
  task: ['Create a call or home-visit task for MTR-032', '/followup'],
  outreach: ['Add the home visit to the outreach planner', '/tasks'],
  complete: ['Mark the task as completed', '/tasks'],
  reschedule: ['Reschedule the missed ANC appointment', '/appointments?open=MTR-032'],
  'view-status': ['View the updated status on MTR-032’s profile', '/mothers/MTR-032'],
}

export function DemoGuide() {
  const { journey } = useDemo()
  const [open, setOpen] = useState(false)
  const done = journey.length
  const next = JOURNEY_STEPS.find((s) => !journey.includes(s))

  return (
    <div className="fixed right-4 bottom-20 z-40 w-[min(22rem,calc(100vw-2rem))] lg:bottom-4">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="mb-2 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-slate-200"
          >
            <div className="mb-1 flex items-center justify-between">
              <p className="text-sm font-bold text-navy">90-second demo journey</p>
              <span className="text-xs font-semibold text-teal-brand">{done}/12</span>
            </div>
            <Progress value={(done / 12) * 100} className="mb-3 h-1.5" />
            <ol className="max-h-[50vh] space-y-1 overflow-y-auto pr-1">
              {JOURNEY_STEPS.map((s, i) => {
                const ok = journey.includes(s)
                return (
                  <li key={s}>
                    <Link
                      to={STEPS[s][1]}
                      className={cn(
                        'flex items-start gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition hover:bg-slate-50',
                        s === next && 'bg-mint/60 hover:bg-mint',
                      )}
                    >
                      <span className={cn('mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[10px] font-bold', ok ? 'bg-teal-brand text-white' : 'bg-slate-100 text-slate-500')}>
                        {ok ? <Check className="size-3" aria-label="done" /> : i + 1}
                      </span>
                      <span className={cn(ok ? 'text-slate-400 line-through' : 'text-slate-700', s === next && 'font-semibold text-navy')}>{STEPS[s][0]}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
            <Button variant="ghost" size="sm" className="mt-2 w-full text-slate-500" onClick={() => { window.location.hash = '#/'; window.location.reload() }}>
              <RotateCcw /> Restart demo (resets all demo data)
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="ml-auto flex items-center gap-2 rounded-full bg-navy py-2 pr-3 pl-2 text-sm font-semibold text-white shadow-lg ring-1 ring-[#fff]/10 transition hover:bg-slate-800"
      >
        <span className="grid size-7 place-items-center rounded-full bg-teal-2 text-navy"><Route className="size-4" aria-hidden /></span>
        <span className="hidden sm:inline">Demo journey ·</span><span className="sm:hidden">Journey</span> {done}/12
        <ChevronDown className={cn('size-4 transition', !open && 'rotate-180')} aria-hidden />
      </button>
    </div>
  )
}
