import { Link } from 'react-router-dom'
import { LuArrowRight, LuCloud, LuCloudUpload, LuFilm, LuGlobe, LuServer, LuWorkflow } from 'react-icons/lu'
import { comparisons } from '../content/comparisons'
import './comparisons.css'

const icons: Record<string, typeof LuCloud> = {
  convertx: LuServer,
  vert: LuGlobe,
  convertio: LuCloudUpload,
  zamzar: LuWorkflow,
  handbrake: LuFilm,
}

export default function ComparisonCards() {
  return (
    <div className="comparison-cards">
      {comparisons.map((entry) => {
        const Icon = icons[entry.slug] ?? LuCloud
        return (
          <Link to={`/compare/${entry.slug}/`} className="comparison-card" key={entry.slug} data-tool={entry.slug}>
            <div className="comparison-card-heading">
              <span className="tool-icon">
                <Icon aria-hidden="true" />
              </span>
              <div>
                <h3>{entry.name}</h3>
                <span>{entry.eyebrow}</span>
              </div>
            </div>
            <p>{entry.summary}</p>
            <span className="comparison-card-link">
              Transmute vs {entry.name}
              <LuArrowRight aria-hidden="true" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
