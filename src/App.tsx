import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { lazy, Suspense, useEffect, type ComponentType } from 'react'
import guides from './content/guides/metadata.json'
import Layout from './components/Layout'
import Home from './pages/Home'
import AnalyticsEvents from './components/AnalyticsEvents'

const Guide = lazy(() => import('./pages/Guide'))
const Compare = lazy(() => import('./pages/Compare'))
const Docs = lazy(() => import('./pages/Docs'))
const Conversions = lazy(() => import('./pages/Conversions'))
const FormatDetail = lazy(() => import('./pages/FormatDetail'))
const NotFound = lazy(() => import('./pages/NotFound'))

function ScrollToTop() {
  const { key, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
    }
  }, [hash, key])
  return null
}

/** Redirects paths without a trailing slash to the same path with one. */
function TrailingSlash() {
  const { pathname, search, hash } = useLocation()
  if (pathname !== '/' && !pathname.endsWith('/')) {
    return <Navigate to={`${pathname}/${search}${hash}`} replace />
  }
  return null
}

function PageSkeleton() {
  return (
    <div className="min-h-[80vh] max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="animate-pulse space-y-6">
        <div className="h-8 bg-surface-light/40 rounded-lg w-1/3" />
        <div className="h-4 bg-surface-light/30 rounded w-2/3" />
        <div className="h-4 bg-surface-light/30 rounded w-1/2" />
        <div className="h-64 bg-surface-light/20 rounded-2xl mt-8" />
      </div>
    </div>
  )
}

export interface AppPages {
  Docs: ComponentType
  Conversions: ComponentType
  FormatDetail: ComponentType
  Guide: ComponentType<{ guide: (typeof guides)[number] }>
  Compare: ComponentType
  NotFound: ComponentType
}

const lazyPages: AppPages = { Docs, Conversions, FormatDetail, Compare, Guide, NotFound }

function App({ pages = lazyPages }: { pages?: AppPages }) {
  const { Docs, Conversions, FormatDetail, Compare, Guide, NotFound } = pages
  return (
    <>
    <AnalyticsEvents />
    <ScrollToTop />
    <TrailingSlash />
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        {guides.map(guide => <Route key={guide.path} path={guide.path}
          element={<Suspense fallback={<PageSkeleton />}><Guide guide={guide} /></Suspense>} />)}
        <Route path="/compare/" element={<Suspense fallback={<PageSkeleton />}><Compare /></Suspense>} />
        <Route path="/compare/:slug/" element={<Suspense fallback={<PageSkeleton />}><Compare /></Suspense>} />
        <Route path="/docs/" element={<Suspense fallback={<PageSkeleton />}><Docs /></Suspense>} />
        <Route path="/docs/:slug/" element={<Suspense fallback={<PageSkeleton />}><Docs /></Suspense>} />
        <Route path="/conversions/" element={<Suspense fallback={<PageSkeleton />}><Conversions /></Suspense>} />
        <Route path="/conversions/:format/" element={<Suspense fallback={<PageSkeleton />}><FormatDetail /></Suspense>} />
        <Route path="*" element={<Suspense fallback={<PageSkeleton />}><NotFound /></Suspense>} />
      </Route>
    </Routes>
    </>
  )
}

export default App
