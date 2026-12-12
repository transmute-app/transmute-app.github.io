import { Link } from 'react-router-dom'
import { FaArrowRight, FaCloud, FaServer, FaFilm, FaGlobe } from 'react-icons/fa6'
import { comparisons } from '../content/comparisons'
import './comparisons.css'

const icons: Record<string, typeof FaCloud> = { convertx: FaServer, vert: FaGlobe, handbrake: FaFilm }

export default function ComparisonCards() {
  return <div className="comparison-cards">
    {comparisons.map((entry) => {
      const Icon = icons[entry.slug] ?? FaCloud
      return <Link to={`/compare/${entry.slug}/`} className={`comparison-card comparison-card--${entry.slug}`} key={entry.slug}>
        <div className="comparison-card-top"><span className="comparison-eyebrow">{entry.eyebrow}</span><FaArrowRight aria-hidden="true" /></div>
        <div className="comparison-brand-path" aria-hidden="true"><span><Icon /></span><i /><img src="/icons/beaker-red-bg.png" alt="" width="52" height="52" /></div>
        <h3>{entry.name}</h3>
        <p>{entry.summary}</p>
        <span className="comparison-card-link">Transmute vs {entry.name}<FaArrowRight aria-hidden="true" /></span>
      </Link>
    })}
  </div>
}
