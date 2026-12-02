import { useState } from 'react'
import { useNavigate } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowRight, BellRing, BrainCircuit, HeartHandshake, ListOrdered, Route, ShieldCheck, Stethoscope, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/common'
import { HeroIllustration } from '@/components/visuals'
import { LangSwitch, PrototypeBadge, ThemeToggle } from '@/layouts/AppLayout'
import { useDemo } from '@/hooks/useDemoStore'
import { cn } from '@/lib/utils'
import type { Role } from '@/types'

const PILLARS = [
  { icon: BrainCircuit, title: 'Predict', body: 'Proposed ML flags upcoming visits that may need extra reminders.' },
  { icon: ListOrdered, title: 'Prioritize', body: 'A follow-up queue the healthcare worker can always override.' },
  { icon: Route, title: 'Reach', body: 'Reminders and organised community outreach visits.' },
]

export default function Welcome() {
  const { t, role, setRole } = useDemo()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')

  return (
    <div className="min-h-dvh bg-background lg:bg-[linear-gradient(90deg,var(--background)_50%,#0F172A_50%)]">
      <div className="mx-auto grid min-h-dvh max-w-7xl lg:grid-cols-[1.1fr_1fr]">
        <section className="relative flex flex-col justify-between gap-8 overflow-hidden px-6 py-8 sm:px-10 lg:py-12">
          <div className="flex items-center justify-between gap-4">
            <Logo />
            <div className="flex items-center gap-2 lg:hidden"><LangSwitch /><ThemeToggle /></div>
          </div>
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="max-w-xl">
            <PrototypeBadge className="mb-5" />
            <h1 className="text-4xl leading-[1.1] font-extrabold tracking-tight text-navy sm:text-5xl">
              Predict. <span className="text-teal-brand">Prioritize.</span> Reach.
            </h1>
            <p className="mt-3 text-lg font-medium text-slate-600">Connecting Mothers to Timely Care.</p>
            <p lang="bn" className="mt-1 font-[family-name:var(--font-bangla)] text-base text-teal-brand">সময়মতো মাতৃসেবা, সুস্থ আগামীর পথে।</p>
            <p className="mt-5 text-[15px] leading-relaxed text-slate-600">{t('login.intro')}</p>
          </motion.div>
          <HeroIllustration className="mx-auto w-full max-w-md drop-shadow-sm" />
          <div className="grid gap-3 sm:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-xl bg-white p-3.5 ring-1 ring-slate-200">
                <Icon className="mb-2 size-5 text-teal-brand" aria-hidden />
                <p className="text-sm font-bold text-navy">{title}</p>
                <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex items-center justify-center bg-navy px-6 py-10 sm:px-10">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="w-full max-w-md">
            <div className="mb-6 hidden items-center justify-end gap-2 text-white lg:flex"><LangSwitch /><ThemeToggle /></div>
            <form onSubmit={(e) => { e.preventDefault(); nav('/') }} className="rounded-2xl bg-white p-6 shadow-2xl sm:p-8" aria-describedby="demo-note">
              <div className="mb-6 flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-xl bg-mint text-teal-brand"><HeartHandshake className="size-6" aria-hidden /></span>
                <div>
                  <h2 className="text-xl font-bold text-navy">{t('login.welcome')}</h2>
                  <p className="text-xs text-muted-foreground">Aethermind 2026 · SDG 3 — Target 3.1</p>
                </div>
              </div>

              <fieldset className="mb-5">
                <legend className="mb-2 text-xs font-semibold text-slate-700">{t('login.role')}</legend>
                <div className="grid grid-cols-2 gap-2">
                  {([['worker', Stethoscope, t('login.worker')], ['supervisor', Users, t('login.supervisor')]] as const).map(([r, Icon, label]) => (
                    <button
                      key={r}
                      type="button"
                      aria-pressed={role === r}
                      onClick={() => setRole(r as Role)}
                      className={cn(
                        'flex min-h-20 flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center text-sm font-semibold transition',
                        role === r ? 'border-teal-brand bg-mint/50 text-teal-brand' : 'border-slate-200 text-slate-600 hover:border-slate-300',
                      )}
                    >
                      <Icon className="size-5" aria-hidden /> {label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="space-y-4">
                <div className="grid gap-1.5">
                  <Label htmlFor="email" className="text-xs font-semibold text-slate-700">{t('login.email')}</Label>
                  <Input id="email" type="email" autoComplete="off" placeholder="demo@matrisetu.example" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10" />
                </div>
                <div className="grid gap-1.5">
                  <Label htmlFor="pw" className="text-xs font-semibold text-slate-700">{t('login.password')}</Label>
                  <Input id="pw" type="password" autoComplete="off" placeholder="••••••••" value={pw} onChange={(e) => setPw(e.target.value)} className="h-10" />
                </div>
              </div>

              <Button type="submit" size="lg" className="mt-6 h-11 w-full text-base">
                {t('login.explore')} <ArrowRight />
              </Button>
              <p id="demo-note" className="mt-4 flex items-start gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-teal-brand" aria-hidden /> {t('login.note')}
              </p>
            </form>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><BellRing className="size-3.5" aria-hidden /> No real SMS</span>
              <span className="flex items-center gap-1.5"><BrainCircuit className="size-3.5" aria-hidden /> No trained model</span>
              <span className="flex items-center gap-1.5"><ShieldCheck className="size-3.5" aria-hidden /> No patient data</span>
            </div>
          </motion.div>
        </section>
      </div>
    </div>
  )
}
