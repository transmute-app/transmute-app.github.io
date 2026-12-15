import Brand from './Brand'
import { Link } from 'react-router-dom'
import guides from '../content/guides/metadata.json'
import { FaGithub } from 'react-icons/fa6'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          {/* Brand */}
          <div>
            <Brand />
            <p className="mt-4 text-sm text-text-muted leading-relaxed">
              Self-hosted file converter & compressor for images, video, audio, data, documents, and more.
            </p>
          </div>

          {/* Links */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">Resources</h2>
            <ul className="space-y-2 text-sm">
              <li><Link to="/conversions/" className="text-text-muted hover:text-white">File conversions</Link></li>
              <li><Link to="/compare/" className="text-text-muted hover:text-white">Compare file converters</Link></li>
              <li>
                <Link to="/docs/getting-started/" className="text-text-muted hover:text-white transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <Link to="/docs/getting-started/" className="text-text-muted hover:text-white transition-colors">
                  Quickstart Guide
                </Link>
              </li>
              <li>
                <a href="https://github.com/transmute-app/transmute?tab=contributing-ov-file" target="_blank" rel="noopener" className="text-text-muted hover:text-white transition-colors">
                  Contributing
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">Guides</h2>
            <ul className="space-y-2 text-sm">
              {guides.map(guide => <li key={guide.path}>
                <Link to={guide.path} className="text-text-muted hover:text-white">{guide.label}</Link>
              </li>)}
            </ul>
          </div>

          {/* Community */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-3">Community</h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="https://github.com/transmute-app/transmute" target="_blank" rel="noopener" className="text-text-muted hover:text-white transition-colors">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href="https://github.com/transmute-app/transmute/issues" target="_blank" rel="noopener" className="text-text-muted hover:text-white transition-colors">
                  Report an Issue
                </a>
              </li>
              <li>
                <a href="https://github.com/transmute-app/transmute/graphs/contributors" target="_blank" rel="noopener" className="text-text-muted hover:text-white transition-colors">
                  Contributors
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="bg-white/10 h-px mb-6" />
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>
            &copy; {new Date().getFullYear()} Transmute &middot;{' '}
            <a
              href="https://github.com/transmute-app/transmute/blob/main/LICENSE"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-white"
            >
              MIT License
            </a>
          </p>
          <a
            href="https://github.com/transmute-app/transmute"
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
          >
            <FaGithub className="h-4 w-4" />
            transmute-app/transmute
          </a>
        </div>
      </div>
    </footer>
  )
}
