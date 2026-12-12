import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'highlight.js/styles/github-dark.css'
import './index.css'
import './components/conversions.css'
import './components/comparisons.css'
import './components/docs.css'
import './components/guides.css'
import './components/videoBenchmarks.css'
import App from './App'

if ('scrollRestoration' in history) {
  history.scrollRestoration = 'manual'
}

const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)

const root = document.getElementById('root')!
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
