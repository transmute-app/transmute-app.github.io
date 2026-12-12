import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import Docs from './pages/Docs'
import Conversions from './pages/Conversions'
import FormatDetail from './pages/FormatDetail'
import Guide from './pages/Guide'
import Compare from './pages/Compare'
import NotFound from './pages/NotFound'

// Eager server imports avoid lazy-route reveal scripts. The browser keeps its
// lazy chunks; both sides use the same router, components and Suspense boundaries.
const pages = { Docs, Conversions, FormatDetail, Compare, Guide, NotFound }

export function render(url: string) {
  return renderToString(<StaticRouter location={url}><App pages={pages} /></StaticRouter>)
}
