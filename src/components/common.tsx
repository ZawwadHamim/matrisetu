import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { FlaskConical, Info, Inbox } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardAction } from '@/components/ui/card'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useDemo } from '@/hooks/useDemoStore'
import type { DisplayStatus, Priority, TaskStatus } from '@/types'
import { PRIORITY_STYLE, STATUS_STYLE, TASK_STYLE } from '@/utils/status'

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="11" fill="#0F766E" />
        <path d="M7 27c4-9 9-13 13-13s9 4 13 13" fill="none" stroke="#CCFBF1" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 27v-5M20 27v-9M28 27v-5" stroke="#14B8A6" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="20" cy="10" r="3.2" fill="#FFFFFF" />
      </svg>
      <div className="leading-tight">
        <div className={cn('text-lg font-bold tracking-tight', light ? 'text-white' : 'text-navy')}>
          Matri<span className="text-teal-2">Setu</span>
        </div>
        <div className={cn('text-[10px] font-medium tracking-wide uppercase', light ? 'text-slate-400' : 'text-muted-foreground')}>
          মাতৃসেতু
        </div>
      </div>
    </div>
  )
}

const pill = 'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap'

export function StatusBadge({ status, className }: { status: DisplayStatus; className?: string }) {
  const { t } = useDemo()
  const s = STATUS_STYLE[status]
  return (
    <span className={cn(pill, s.badge, className)}>
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      {t(`status.${status}`)}
    </span>
  )
}

export function PriorityBadge({ priority, manual, className }: { priority: Priority; manual?: boolean; className?: string }) {
  const { t } = useDemo()
  const s = PRIORITY_STYLE[priority]
  return (
    <span className={cn(pill, s.badge, className)} title={t('prio.label')}>
      <span className={cn('size-1.5 rounded-full', s.dot)} aria-hidden />
      {t(`prio.${priority}`)}
      {manual && <span className="opacity-70">· manual</span>}
    </span>
  )
}

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  const { t } = useDemo()
  return <span className={cn(pill, TASK_STYLE[status])}>{t(`task.${status}`)}</span>
}

export function SimTag({ className, children = 'Simulated AI Prediction — Prototype Only' }: { className?: string; children?: ReactNode }) {
  return (
    <span className={cn(pill, 'bg-violet-50 text-violet-700 ring-violet-200', className)}>
      <FlaskConical className="size-3" aria-hidden />
      {children}
    </span>
  )
}

export function IllustrativeTag({ className }: { className?: string }) {
  return <span className={cn(pill, 'bg-slate-50 text-slate-500 ring-slate-200', className)}>Illustrative data</span>
}

export function PageHeader({ title, subtitle, actions, children }: { title: string; subtitle?: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-navy sm:text-[1.65rem]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{subtitle}</p>}
        {children}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function KpiCard({ label, value, icon: Icon, tone = 'teal', hint, onClick }: {
  label: string; value: number | string; icon: LucideIcon; tone?: 'teal' | 'red' | 'amber' | 'green' | 'blue' | 'navy'; hint?: string; onClick?: () => void
}) {
  const tones = {
    teal: 'bg-mint text-teal-brand', red: 'bg-red-50 text-red-600', amber: 'bg-amber-50 text-amber-600',
    green: 'bg-green-50 text-green-600', blue: 'bg-blue-50 text-blue-600', navy: 'bg-slate-100 text-navy',
  }
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="group flex w-full items-start gap-3 rounded-xl bg-card p-4 text-left shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-1 ring-slate-200/80 transition enabled:hover:shadow-md enabled:hover:ring-teal-2/40 disabled:cursor-default"
    >
      <span className={cn('grid size-10 shrink-0 place-items-center rounded-lg', tones[tone])}>
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="block text-2xl font-bold tabular-nums text-navy">{value}</span>
        <span className="block text-xs leading-snug font-medium text-muted-foreground">{label}</span>
        {hint && <span className="mt-0.5 block text-[11px] text-slate-400">{hint}</span>}
      </span>
    </motion.button>
  )
}

export function Panel({ title, description, action, children, className, contentClassName }: {
  title: ReactNode; description?: ReactNode; action?: ReactNode; children: ReactNode; className?: string; contentClassName?: string
}) {
  return (
    <Card className={cn('gap-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] ring-slate-200/80', className)}>
      <CardHeader>
        <CardTitle className="text-[0.95rem] font-semibold text-navy">{title}</CardTitle>
        {description && <CardDescription className="text-xs">{description}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className={contentClassName}>{children}</CardContent>
    </Card>
  )
}

export function SimBanner({ children }: { children: ReactNode }) {
  return (
    <div role="note" className="mb-5 flex items-start gap-3 rounded-xl border border-violet-200 bg-violet-50/70 px-4 py-3 text-sm text-violet-900">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-violet-600" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function InfoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-start gap-2 rounded-lg bg-blue-50/70 px-3 py-2 text-xs text-blue-900', className)}>
      <Info className="mt-0.5 size-3.5 shrink-0 text-info" aria-hidden />
      <div>{children}</div>
    </div>
  )
}

export function EmptyState({ title, body, icon: Icon = Inbox, action }: { title: string; body?: string; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 px-6 py-10 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-mint text-teal-brand">
        <Icon className="size-6" aria-hidden />
      </span>
      <p className="font-semibold text-navy">{title}</p>
      {body && <p className="max-w-sm text-sm text-muted-foreground">{body}</p>}
      {action}
    </div>
  )
}

export function Hint({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

export function MotherLink({ id }: { id: string }) {
  return (
    <a href={`#/mothers/${id}`} className="font-mono text-[0.8rem] font-semibold text-teal-brand hover:underline">
      {id}
    </a>
  )
}

export function AncDots({ n, total = 4 }: { n: number; total?: number }) {
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${n} of ${total} ANC visits completed`}>
      {Array.from({ length: total }, (_, i) => <span key={i} className={`size-2 rounded-full ${i < n ? 'bg-teal-brand' : 'bg-slate-200'}`} />)}
      <span className="ml-1 text-xs font-medium text-slate-600">{n}/{total}</span>
    </span>
  )
}

export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="h-9 w-full" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>{options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
  )
}
