import { useState, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Accessibility, BellRing, BrainCircuit, Globe2, HeartHandshake, Info, Languages, Lock, MapPinned, Rocket, ShieldCheck, TriangleAlert, UserRound, Users } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Logo, PageHeader, Panel } from '@/components/common'
import { LangSwitch } from '@/layouts/AppLayout'
import { useDemo } from '@/hooks/useDemoStore'
import { DEMO_USER, SERVICE_AREA } from '@/mock-data/demo'

function Toggle({ id, label, hint, checked, onChange }: { id: string; label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2.5">
      <div>
        <Label htmlFor={id} className="text-sm font-medium text-navy">{label}</Label>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function AboutBlock({ icon: Icon, title, children }: { icon: LucideIcon; title: string; children: ReactNode }) {
  return (
    <div className="rounded-xl p-4 ring-1 ring-slate-200">
      <h3 className="mb-1.5 flex items-center gap-2 text-sm font-bold text-navy"><Icon className="size-4 text-teal-brand" aria-hidden /> {title}</h3>
      <div className="space-y-1.5 text-sm leading-relaxed text-slate-600">{children}</div>
    </div>
  )
}

export default function Settings() {
  const s = useDemo()
  const [notif, setNotif] = useState({ anc: true, missed: true, tasks: true, digest: false })
  const flip = (k: keyof typeof notif) => (v: boolean) => { setNotif((n) => ({ ...n, [k]: v })); toast('Preference updated for this session only') }

  return (
    <>
      <PageHeader title={s.t('nav.settings')} subtitle="Demo preferences are kept in memory only and reset when the page is refreshed." />

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5">
          <Panel title={<span className="flex items-center gap-2"><UserRound className="size-4 text-teal-brand" /> Demo profile</span>}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-full bg-teal-brand text-base font-bold text-white">NA</span>
              <div>
                <p className="font-semibold text-navy">{DEMO_USER}</p>
                <p className="text-xs text-muted-foreground">{s.role === 'worker' ? 'Healthcare Worker' : 'Healthcare Supervisor'} · fictional profile</p>
                <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPinned className="size-3" /> {SERVICE_AREA}</p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {(['worker', 'supervisor'] as const).map((r) => (
                <button key={r} type="button" aria-pressed={s.role === r} onClick={() => s.setRole(r)}
                  className={`rounded-lg px-3 py-2 text-xs font-semibold ring-1 ${s.role === r ? 'bg-mint text-teal-brand ring-teal-2' : 'text-slate-600 ring-slate-200'}`}>
                  {r === 'worker' ? 'Healthcare Worker' : 'Supervisor'}
                </button>
              ))}
            </div>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><Languages className="size-4 text-teal-brand" /> Language</span>} description="Navigation and core workflow are translated">
            <div className="flex items-center justify-between"><span className="text-sm text-slate-700">Interface language</span><LangSwitch /></div>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><BellRing className="size-4 text-teal-brand" /> Notifications</span>}>
            <div className="divide-y divide-slate-100">
              <Toggle id="n-anc" label="Upcoming ANC reminders" checked={notif.anc} onChange={flip('anc')} />
              <Toggle id="n-missed" label="Missed appointment alerts" checked={notif.missed} onChange={flip('missed')} />
              <Toggle id="n-tasks" label="Task due notifications" checked={notif.tasks} onChange={flip('tasks')} />
              <Toggle id="n-digest" label="Daily summary for supervisors" checked={notif.digest} onChange={flip('digest')} />
            </div>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><Accessibility className="size-4 text-teal-brand" /> Accessibility</span>}>
            <div className="divide-y divide-slate-100">
              <Toggle id="a-text" label="Larger text" hint="Increases the base font size" checked={s.largeText} onChange={s.setLargeText} />
              <Toggle id="a-motion" label="Reduce motion" hint="Follows your device setting too" checked={s.reduceMotion} onChange={s.setReduceMotion} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">Statuses always use text labels alongside colour.</p>
          </Panel>
        </div>

        <div className="space-y-5 xl:col-span-2">
          <Panel title={<span className="flex items-center gap-2"><Info className="size-4 text-teal-brand" /> About MatriSetu</span>}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mint/50 p-4">
              <Logo />
              <div className="text-right">
                <p className="text-sm font-bold text-navy">Predict. Prioritize. Reach.</p>
                <p lang="bn" className="font-[family-name:var(--font-bangla)] text-sm text-teal-brand">সময়মতো মাতৃসেবা, সুস্থ আগামীর পথে।</p>
              </div>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <AboutBlock icon={HeartHandshake} title="Project purpose">
                <p>An AI-assisted follow-up and outreach platform that helps community healthcare workers make sure mothers do not miss antenatal care (ANC) appointments.</p>
              </AboutBlock>
              <AboutBlock icon={Globe2} title="Bangladesh healthcare context">
                <p>Family Welfare Assistants, Family Welfare Visitors and Community Health Care Providers support many households, often tracking visits on paper. Missed ANC visits can go unnoticed for weeks in rural and hard-to-reach areas.</p>
              </AboutBlock>
              <AboutBlock icon={BrainCircuit} title="Proposed machine learning architecture">
                <p>A future, interpretable classifier (e.g. gradient-boosted trees or logistic regression) trained on de-identified attendance history: previous missed visits, rescheduling, reminder response, booking lead time and days since last visit.</p>
                <p>Output: a non-attendance likelihood per upcoming appointment, used only to suggest extra reminders — always with healthcare-worker override and fairness checks.</p>
              </AboutBlock>
              <AboutBlock icon={Users} title="Intended users">
                <p>Community healthcare workers, FWAs, FWVs, clinic administrators and healthcare supervisors.</p>
              </AboutBlock>
              <AboutBlock icon={Rocket} title="Planned future pilot">
                <p>A small, supervised pilot with a partner union health facility, offline-first mobile support, SMS gateway integration and ethics approval before any real data is used.</p>
              </AboutBlock>
              <AboutBlock icon={Lock} title="Data privacy principles">
                <p>Anonymous IDs, data minimisation, no names/NID/phone numbers in analytics, role-based access, and consent-first design aligned with Bangladesh's data protection requirements.</p>
              </AboutBlock>
            </div>
          </Panel>

          <div className="grid gap-5 md:grid-cols-2">
            <Panel title={<span className="flex items-center gap-2"><ShieldCheck className="size-4 text-teal-brand" /> Privacy information</span>}>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">
                <li>All records are fictional and use anonymous IDs (MTR-001…).</li>
                <li>Nothing you enter is sent to a server or saved.</li>
                <li>No real authentication or account creation.</li>
              </ul>
            </Panel>
            <Panel title={<span className="flex items-center gap-2"><Globe2 className="size-4 text-teal-brand" /> SDG alignment</span>}>
              <p className="text-sm text-slate-600"><strong className="text-navy">SDG 3 — Good Health and Well-being</strong>, Target 3.1: reduce maternal mortality. MatriSetu addresses timely access to antenatal care through follow-up and outreach.</p>
            </Panel>
          </div>

          <Panel title={<span className="flex items-center gap-2"><TriangleAlert className="size-4 text-amber-500" /> Prototype limitations</span>}>
            <ul className="grid gap-x-6 gap-y-1.5 text-sm text-slate-600 md:grid-cols-2">
              {[
                'Frontend-only Round 1 prototype — no backend or database',
                'No trained AI model; all predictions are simulated',
                'Risk percentages are illustrative placeholders',
                'No real SMS, map, routing or external services',
                'Not a diagnosis, triage or medication tool',
                'Clinical effectiveness has not been evaluated',
              ].map((x) => <li key={x} className="flex gap-2"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-amber-500" />{x}</li>)}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  )
}
