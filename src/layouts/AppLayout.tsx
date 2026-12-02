import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import {
  BarChart3, Bell, BellRing, BrainCircuit, CalendarDays, ChevronsLeft, ClipboardList, FlaskConical, HelpCircle, LayoutDashboard,
  ListOrdered, LogOut, MapPin, Menu, Moon, Route, Search, Settings, Sun, Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Logo } from '@/components/common'
import { DemoGuide } from '@/components/DemoGuide'
import { cn } from '@/lib/utils'
import { useDemo } from '@/hooks/useDemoStore'
import { DEMO_USER, SERVICE_AREA, TODAY } from '@/mock-data/demo'
import type { TKey } from '@/utils/i18n'
import { formatDate } from '@/utils/date'

interface NavItem { to: string; key: TKey; icon: LucideIcon }
const WORKFLOW: NavItem[] = [
  { to: '/', key: 'nav.overview', icon: LayoutDashboard },
  { to: '/mothers', key: 'nav.mothers', icon: Users },
  { to: '/appointments', key: 'nav.appointments', icon: CalendarDays },
  { to: '/risk', key: 'nav.risk', icon: BrainCircuit },
  { to: '/followup', key: 'nav.followup', icon: ListOrdered },
  { to: '/tasks', key: 'nav.tasks', icon: ClipboardList },
  { to: '/outreach', key: 'nav.outreach', icon: Route },
  { to: '/reminders', key: 'nav.reminders', icon: BellRing },
]
const INSIGHTS: NavItem[] = [
  { to: '/analytics', key: 'nav.analytics', icon: BarChart3 },
  { to: '/settings', key: 'nav.settings', icon: Settings },
]
const MOBILE: NavItem[] = [WORKFLOW[0], WORKFLOW[1], WORKFLOW[2], WORKFLOW[5], WORKFLOW[6]]

function NavGroup({ label, items, collapsed, onNavigate }: { label: string; items: NavItem[]; collapsed: boolean; onNavigate?: () => void }) {
  const { t } = useDemo()
  return (
    <div className="space-y-0.5">
      {!collapsed && <p className="px-3 pt-4 pb-1.5 text-[10px] font-semibold tracking-widest text-slate-500 uppercase">{label}</p>}
      {collapsed && <div className="my-3 h-px bg-sidebar-border" />}
      {items.map(({ to, key, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          onClick={onNavigate}
          title={collapsed ? t(key) : undefined}
          className={({ isActive }) => cn(
            'group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition',
            isActive ? 'bg-teal-brand text-white shadow-sm' : 'text-slate-300 hover:bg-sidebar-accent hover:text-white',
            collapsed && 'justify-center px-0',
          )}
        >
          <Icon className="size-[1.1rem] shrink-0" aria-hidden />
          {!collapsed && <span className="truncate">{t(key)}</span>}
        </NavLink>
      ))}
    </div>
  )
}

function SidebarBody({ collapsed, onNavigate, onHelp }: { collapsed: boolean; onNavigate?: () => void; onHelp: () => void }) {
  const { t, role } = useDemo()
  return (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 items-center px-4', collapsed && 'justify-center px-0')}>
        {collapsed ? <Logo light className="[&>div]:hidden" /> : <Logo light />}
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        <NavGroup label={t('nav.workflow')} items={WORKFLOW} collapsed={collapsed} onNavigate={onNavigate} />
        <NavGroup label={t('nav.insights')} items={INSIGHTS} collapsed={collapsed} onNavigate={onNavigate} />
      </nav>
      <div className="space-y-2 border-t border-sidebar-border p-3">
        {!collapsed && (
          <div className="rounded-xl bg-sidebar-accent/70 p-3">
            <div className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-teal-2 text-sm font-bold text-navy">NA</span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-semibold text-white">{DEMO_USER}</p>
                <p className="text-[11px] text-slate-400">{role === 'worker' ? 'Demo healthcare worker' : 'Demo supervisor view'}</p>
              </div>
            </div>
            <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-400">
              <MapPin className="size-3" aria-hidden /> {t('nav.area')}: {SERVICE_AREA}
            </p>
          </div>
        )}
        <button
          type="button"
          onClick={onHelp}
          className={cn('flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-sidebar-accent hover:text-white', collapsed && 'justify-center px-0')}
        >
          <HelpCircle className="size-[1.1rem]" aria-hidden /> {!collapsed && t('nav.help')}
        </button>
      </div>
    </div>
  )
}

function GlobalSearch() {
  const { mothers, t } = useDemo()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const results = useMemo(() => {
    const k = q.trim().toUpperCase().replace(/^MTR-?/, '')
    if (!k) return []
    return mothers.filter((m) => m.id.slice(4).includes(k) || m.area.toUpperCase().includes(k)).slice(0, 6)
  }, [q, mothers])
  const go = (id: string) => { setQ(''); nav(`/mothers/${id}`) }
  return (
    <div className="relative w-full max-w-xs">
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && results[0] && go(results[0].id)}
        placeholder={t('nav.search')}
        aria-label={t('nav.search')}
        className="h-9 w-full rounded-lg bg-slate-100 pr-3 pl-9 text-sm outline-none ring-teal-2/50 placeholder:text-slate-400 focus:bg-white focus:ring-2"
      />
      {q && (
        <div className="absolute top-11 left-0 z-50 w-full overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-slate-200">
          {results.length === 0 ? (
            <p className="px-3 py-3 text-sm text-muted-foreground">No fictional record matches “{q}”.</p>
          ) : results.map((m) => (
            <button key={m.id} type="button" onClick={() => go(m.id)} className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50">
              <span className="font-mono font-semibold text-teal-brand">{m.id}</span>
              <span className="text-xs text-muted-foreground">{m.area} · {m.gestationalWeeks} wks</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function PrototypeBadge({ className }: { className?: string }) {
  const { t } = useDemo()
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap text-amber-800 ring-1 ring-amber-200', className)}>
      <FlaskConical className="size-3" aria-hidden /> {t('app.prototype')}
    </span>
  )
}

export function LangSwitch() {
  const { lang, setLang } = useDemo()
  return (
    <div role="group" aria-label="Language" className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
      {(['en', 'bn'] as const).map((l) => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          onClick={() => setLang(l)}
          className={cn('rounded-md px-2.5 py-1 transition', lang === l ? 'bg-white text-teal-brand shadow-sm' : 'text-slate-500 hover:text-navy')}
        >
          {l === 'en' ? 'EN' : 'বাং'}
        </button>
      ))}
    </div>
  )
}

export function ThemeToggle() {
  const { dark, setDark, t } = useDemo()
  const label = t(dark ? 'action.lightMode' : 'action.darkMode')
  return (
    <Button variant="ghost" size="icon-lg" onClick={() => setDark(!dark)} aria-label={label} title={label}>
      {dark ? <Sun /> : <Moon />}
    </Button>
  )
}

export default function AppLayout() {
  const s = useDemo()
  const loc = useLocation()
  const nav = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [help, setHelp] = useState(false)
  const unread = s.notifications.filter((n) => !n.read).length
  const current = [...WORKFLOW, ...INSIGHTS].find((n) => (n.to === '/' ? loc.pathname === '/' : loc.pathname.startsWith(n.to)))

  useEffect(() => window.scrollTo(0, 0), [loc.pathname])

  return (
    <div className="min-h-dvh bg-background">
      <aside className={cn('fixed inset-y-0 left-0 z-30 hidden bg-sidebar transition-[width] lg:block', collapsed ? 'w-[72px]' : 'w-64')}>
        <SidebarBody collapsed={collapsed} onHelp={() => setHelp(true)} />
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-5 -right-3 grid size-6 place-items-center rounded-full bg-white text-slate-600 shadow ring-1 ring-slate-200 hover:text-teal-brand"
        >
          <ChevronsLeft className={cn('size-3.5 transition', collapsed && 'rotate-180')} />
        </button>
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-72 border-0 bg-sidebar p-0">
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody collapsed={false} onNavigate={() => setMobileOpen(false)} onHelp={() => { setMobileOpen(false); setHelp(true) }} />
        </SheetContent>
      </Sheet>

      <div className={cn('transition-[padding]', collapsed ? 'lg:pl-[72px]' : 'lg:pl-64')}>
        <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <Button variant="ghost" size="icon-lg" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu />
            </Button>
            <div className="min-w-0 flex-1 lg:flex-none">
              <p className="truncate text-base font-semibold text-navy">{current ? s.t(current.key) : 'MatriSetu'}</p>
              <p className="hidden text-[11px] text-muted-foreground sm:block">
                {formatDate(TODAY, s.lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} · demo date
              </p>
            </div>
            <div className="hidden flex-1 justify-center px-4 md:flex"><GlobalSearch /></div>
            <PrototypeBadge className="hidden xl:inline-flex" />
            <LangSwitch />
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-lg" className="relative" aria-label={`${s.t('nav.notifications')} (${unread} unread)`}>
                  <Bell />
                  {unread > 0 && <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel>{s.t('nav.notifications')}</DropdownMenuLabel>
                {s.notifications.slice(0, 4).map((n) => (
                  <DropdownMenuItem key={n.id} onClick={() => { s.markRead(n.id); if (n.motherId) nav(`/mothers/${n.motherId}`) }} className="flex-col items-start gap-0.5">
                    <span className={cn('text-sm', !n.read && 'font-semibold')}>{!n.read && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-info align-middle" />}{n.title}</span>
                    <span className="text-xs text-muted-foreground">{n.body}</span>
                  </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/reminders" className="justify-center font-semibold text-teal-brand">Open Reminder Center</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" aria-label="Demo user menu" className="grid size-9 shrink-0 place-items-center rounded-full bg-teal-brand text-sm font-bold text-white ring-2 ring-mint">NA</button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="leading-tight">{DEMO_USER}<br /><span className="text-xs font-normal text-muted-foreground">Fictional demo profile</span></DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild><Link to="/settings"><Settings /> {s.t('nav.settings')}</Link></DropdownMenuItem>
                <DropdownMenuItem onClick={() => setHelp(true)}><HelpCircle /> {s.t('nav.help')}</DropdownMenuItem>
                <DropdownMenuItem asChild><Link to="/welcome"><LogOut /> {s.t('nav.signout')}</Link></DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex items-center gap-2 px-4 pb-3 md:hidden">
            <GlobalSearch />
            <PrototypeBadge className="hidden min-[420px]:inline-flex" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] px-4 pt-6 pb-28 sm:px-6 lg:pb-12">
          <Outlet />
        </main>
      </div>

      <nav aria-label="Primary mobile" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {MOBILE.map(({ to, key, icon: Icon }) => (
          <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('flex min-h-16 flex-col items-center justify-center gap-1 text-[10.5px] font-medium', isActive ? 'text-teal-brand' : 'text-slate-500')}>
            <Icon className="size-5" aria-hidden />
            <span className="max-w-full truncate px-1">{s.t(key)}</span>
          </NavLink>
        ))}
      </nav>

      <DemoGuide />

      <Dialog open={help} onOpenChange={setHelp}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{s.t('nav.help')}</DialogTitle>
            <DialogDescription>MatriSetu is a Round 1 frontend prototype. Everything here is fictional demo data.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 text-sm text-slate-700">
            <p><strong>Try the guided journey:</strong> use the “Demo journey” button in the bottom-right corner. It walks through MTR-015 (simulated risk) and MTR-032 (confirmed missed visit) in about 90 seconds.</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>No backend, database, real authentication or patient data.</li>
              <li>Risk scores are illustrative placeholders — no trained model is connected.</li>
              <li>No real SMS is sent and no live map is used.</li>
              <li>Refreshing the page resets all demo changes.</li>
            </ul>
            <p className="text-muted-foreground">MatriSetu supports follow-up and outreach. It does not diagnose, predict pregnancy complications, recommend medication or triage emergencies.</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
