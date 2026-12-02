import type { ComponentType, ReactNode } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { EmptyState } from '@/components/common'
import { DemoProvider, useDemo } from '@/hooks/useDemoStore'
import AppLayout from '@/layouts/AppLayout'
import Dashboard from '@/pages/Dashboard'
import Mothers from '@/pages/Mothers'
import MotherProfile from '@/pages/MotherProfile'
import Appointments from '@/pages/Appointments'
import RiskInsights from '@/pages/RiskInsights'
import FollowUp from '@/pages/FollowUp'
import Tasks from '@/pages/Tasks'
import Outreach from '@/pages/Outreach'
import Reminders from '@/pages/Reminders'
import Analytics from '@/pages/Analytics'
import Settings from '@/pages/Settings'
import Welcome from '@/pages/Welcome'

// Not lazy-loaded: one failed page download on a weak phone connection blanked the app until refresh.
const PAGES: [string, ComponentType][] = [
  ['/', Dashboard],
  ['/mothers', Mothers],
  ['/mothers/:id', MotherProfile],
  ['/appointments', Appointments],
  ['/risk', RiskInsights],
  ['/followup', FollowUp],
  ['/tasks', Tasks],
  ['/outreach', Outreach],
  ['/reminders', Reminders],
  ['/analytics', Analytics],
  ['/settings', Settings],
]

function Motion({ children }: { children: ReactNode }) {
  const { reduceMotion, dark } = useDemo()
  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>
      {children}
      <Toaster position="top-right" theme={dark ? 'dark' : 'light'} richColors closeButton />
    </MotionConfig>
  )
}

// HashRouter: works on any static host (Vercel, Netlify, GitHub Pages) without rewrite rules.
export default function App() {
  return (
    <DemoProvider>
      <Motion>
      <TooltipProvider delayDuration={200}>
        <HashRouter>
          <Routes>
            <Route path="/welcome" element={<Welcome />} />
            <Route element={<AppLayout />}>
              {PAGES.map(([path, Page]) => (
                <Route key={path} path={path} element={<Page />} />
              ))}
              <Route path="*" element={<EmptyState title="Page not found" body="This demo page does not exist." action={<Link to="/" className="text-sm font-semibold text-teal-brand">Back to overview</Link>} />} />
            </Route>
          </Routes>
        </HashRouter>
      </TooltipProvider>
      </Motion>
    </DemoProvider>
  )
}
