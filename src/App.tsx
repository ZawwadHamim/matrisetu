import { lazy, Suspense, type ComponentType, type ReactNode } from 'react'
import { HashRouter, Link, Route, Routes } from 'react-router'
import { MotionConfig } from 'framer-motion'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/common'
import { DemoProvider, useDemo } from '@/hooks/useDemoStore'
import AppLayout from '@/layouts/AppLayout'
import Welcome from '@/pages/Welcome'

const PAGES: [string, ComponentType][] = [
  ['/', lazy(() => import('@/pages/Dashboard'))],
  ['/mothers', lazy(() => import('@/pages/Mothers'))],
  ['/mothers/:id', lazy(() => import('@/pages/MotherProfile'))],
  ['/appointments', lazy(() => import('@/pages/Appointments'))],
  ['/risk', lazy(() => import('@/pages/RiskInsights'))],
  ['/followup', lazy(() => import('@/pages/FollowUp'))],
  ['/tasks', lazy(() => import('@/pages/Tasks'))],
  ['/outreach', lazy(() => import('@/pages/Outreach'))],
  ['/reminders', lazy(() => import('@/pages/Reminders'))],
  ['/analytics', lazy(() => import('@/pages/Analytics'))],
  ['/settings', lazy(() => import('@/pages/Settings'))],
]

function PageLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-64 animate-pulse rounded-md bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl bg-slate-200" />)}
      </div>
      <Skeleton className="h-72 rounded-xl bg-slate-200" />
    </div>
  )
}

function Motion({ children }: { children: ReactNode }) {
  const { reduceMotion } = useDemo()
  return <MotionConfig reducedMotion={reduceMotion ? 'always' : 'user'}>{children}</MotionConfig>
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
                <Route key={path} path={path} element={<Suspense fallback={<PageLoading />}><Page /></Suspense>} />
              ))}
              <Route path="*" element={<EmptyState title="Page not found" body="This demo page does not exist." action={<Link to="/" className="text-sm font-semibold text-teal-brand">Back to overview</Link>} />} />
            </Route>
          </Routes>
        </HashRouter>
        <Toaster position="top-right" richColors closeButton />
      </TooltipProvider>
      </Motion>
    </DemoProvider>
  )
}
