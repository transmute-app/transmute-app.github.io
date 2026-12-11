import { Link } from 'react-router-dom'

export default function InstallCTA() {
  return (
    <aside className="my-8 rounded-2xl border border-primary/25 bg-primary/5 p-6">
      <h2 className="text-xl font-semibold text-white mb-2">Convert files on your own instance</h2>
      <p className="text-text-muted mb-4">Install Transmute with Docker or choose managed hosting on PikaPods. File conversion runs on that instance.</p>
      <div className="flex flex-wrap gap-3">
        <Link to="/docs/getting-started/" className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white hover:bg-primary-dark">Install with Docker</Link>
        <a href="https://www.pikapods.com/pods?run=transmute" className="rounded-lg border border-gray-600 px-5 py-2.5 text-white hover:border-primary">Host on PikaPods</a>
      </div>
      <p className="text-sm text-text-muted mt-3">Free software; hosting costs and your instance’s resource limits still apply.</p>
    </aside>
  )
}
