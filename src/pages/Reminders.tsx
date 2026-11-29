import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { BellRing, CalendarClock, CalendarX2, CheckCheck, ClipboardList, Eye, MailCheck, RefreshCcw, Send } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EmptyState, MotherLink, PageHeader, Panel } from '@/components/common'
import { ReminderDialog } from '@/components/dialogs'
import { SmsPreview, SMS_BN, SMS_EN } from '@/components/visuals'
import { useDemo } from '@/hooks/useDemoStore'
import { TODAY } from '@/mock-data/demo'
import type { NotificationKind } from '@/types'
import { addDays, formatDate } from '@/utils/date'
import { displayStatus } from '@/utils/status'
import { cn } from '@/lib/utils'

const KINDS: { kind: NotificationKind | 'all'; label: string; icon: LucideIcon }[] = [
  { kind: 'all', label: 'All', icon: BellRing },
  { kind: 'anc-reminder', label: 'Upcoming ANC reminders', icon: CalendarClock },
  { kind: 'missed-followup', label: 'Missed appointment follow-up', icon: CalendarX2 },
  { kind: 'task', label: 'Worker task notifications', icon: ClipboardList },
  { kind: 'rescheduled', label: 'Rescheduled appointments', icon: RefreshCcw },
]
const KIND_TONE: Record<NotificationKind, string> = {
  'anc-reminder': 'bg-blue-50 text-blue-600', 'missed-followup': 'bg-red-50 text-red-600', task: 'bg-amber-50 text-amber-600', rescheduled: 'bg-purple-50 text-purple-600',
}

export default function Reminders() {
  const s = useDemo()
  const [kind, setKind] = useState<NotificationKind | 'all'>('all')
  const [previewFor, setPreviewFor] = useState<string | null>(null)
  const [smsLang, setSmsLang] = useState<'bn' | 'en'>('bn')

  const due = s.appointments
    .filter((a) => displayStatus(a) === 'upcoming' && a.date <= addDays(TODAY, 3))
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
  const scheduled = new Set(s.reminders.map((r) => r.motherId))
  const list = s.notifications.filter((n) => kind === 'all' || n.kind === kind)
  const unread = s.notifications.filter((n) => !n.read).length

  return (
    <>
      <PageHeader
        title="Reminder & Notification Center"
        subtitle="Prepare appointment reminders and keep track of follow-up notifications."
        actions={<Button variant="outline" onClick={() => { s.markRead(); toast.success('All notifications marked as read') }} disabled={!unread}><CheckCheck /> Mark all as read</Button>}
      />
      <div className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 ring-1 ring-amber-200">
        Simulation only — no real SMS will be sent. No phone numbers are collected or stored.
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        <div className="min-w-0 space-y-5">
          <Panel title="Upcoming ANC reminders" description="Appointments in the next 3 days">
            <ul className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
              {due.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2.5">
                  <span className="grid size-8 place-items-center rounded-lg bg-blue-50 text-blue-600"><CalendarClock className="size-4" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <MotherLink id={a.motherId} />
                    <p className="text-xs text-muted-foreground">ANC {a.visitNo} · {formatDate(a.date, s.lang, { weekday: 'short', day: 'numeric', month: 'short' })} {a.time}</p>
                  </div>
                  {scheduled.has(a.motherId) && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700 ring-1 ring-green-200"><MailCheck className="size-3" /> Demo reminder scheduled</span>}
                  <div className="flex gap-1.5">
                    <Button size="sm" variant="outline" onClick={() => setPreviewFor(a.motherId)}><Eye /> Preview Reminder</Button>
                    <Button size="sm" disabled={scheduled.has(a.motherId)} onClick={() => { s.scheduleReminder(a.motherId, SMS_BN); toast.success(`Demo reminder scheduled for ${a.motherId} — no real SMS sent`) }}><Send /> Schedule</Button>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Notifications" description={`${unread} unread`}>
            <div className="-mx-1 mb-3 flex gap-1 overflow-x-auto px-1 pb-1">
              {KINDS.map(({ kind: k, label, icon: Icon }) => (
                <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}
                  className={cn('flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap', kind === k ? 'bg-navy text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200')}>
                  <Icon className="size-3.5" aria-hidden /> {label}
                </button>
              ))}
            </div>
            {list.length === 0 ? <EmptyState icon={BellRing} title="You're all caught up" body="No notifications of this type." /> : (
              <ul className="space-y-2">
                {list.map((n) => {
                  const Icon = KINDS.find((k) => k.kind === n.kind)!.icon
                  return (
                    <li key={n.id} className={cn('flex items-start gap-3 rounded-xl px-3 py-3 ring-1', n.read ? 'ring-slate-200' : 'bg-blue-50/40 ring-blue-200')}>
                      <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', KIND_TONE[n.kind])}><Icon className="size-4" aria-hidden /></span>
                      <div className="min-w-0 flex-1">
                        <p className={cn('text-sm text-navy', !n.read && 'font-semibold')}>{n.title}</p>
                        <p className="text-xs text-muted-foreground">{n.body}</p>
                        <div className="mt-1.5 flex flex-wrap gap-3 text-xs">
                          <span className="text-slate-400">{n.time}</span>
                          {n.motherId && <Link to={`/mothers/${n.motherId}`} className="font-semibold text-teal-brand hover:underline">View profile</Link>}
                          {!n.read && <button type="button" onClick={() => s.markRead(n.id)} className="font-semibold text-slate-600 hover:text-navy">Mark as read</button>}
                        </div>
                      </div>
                      {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-info" aria-label="Unread" />}
                    </li>
                  )
                })}
              </ul>
            )}
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="SMS preview" description="Generic wording · no clinical details">
            <div className="mb-3 flex justify-center gap-1 text-xs" role="group" aria-label="Message language">
              {(['bn', 'en'] as const).map((l) => (
                <button key={l} type="button" aria-pressed={smsLang === l} onClick={() => setSmsLang(l)} className={cn('rounded-md px-2.5 py-1 font-semibold', smsLang === l ? 'bg-mint text-teal-brand' : 'text-slate-500')}>{l === 'bn' ? 'বাংলা' : 'English'}</button>
              ))}
            </div>
            <SmsPreview message={smsLang === 'bn' ? SMS_BN : SMS_EN} />
          </Panel>
          <Panel title="Scheduled demo reminders" description="This session only">
            {s.reminders.length === 0 ? <p className="text-sm text-muted-foreground">None yet. Schedule one from the list.</p> : (
              <ul className="space-y-2">
                {s.reminders.map((r) => (
                  <li key={r.id} className="flex items-center justify-between rounded-lg px-3 py-2 text-sm ring-1 ring-slate-200">
                    <MotherLink id={r.motherId} />
                    <span className="text-xs text-muted-foreground">Sends {formatDate(r.sendOn, s.lang)} (simulated)</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>

      <ReminderDialog motherId={previewFor} onOpenChange={(o) => !o && setPreviewFor(null)} />
    </>
  )
}
