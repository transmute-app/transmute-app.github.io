import { preload } from 'react-dom'
import { Link } from 'react-router-dom'

// Each curve runs between the two pins, through the center of the beaker.
const paths = [
  { from: 'PNG', to: 'WebP', viewBox: '0 0 600 76', curve: 'M0 0C132 -4 222 76 300 76 S477 4 600 0' },
  { from: 'MOV', to: 'MP4', viewBox: '0 0 1000 21', curve: 'M0 21C207 36 313 0 500 0 S817 11 1000 21' },
  { from: 'DOCX', to: 'PDF', viewBox: '0 0 420 52', curve: 'M0 52C98 50 147 0 210 0 S324 58 420 52' },
]

function Callout({ format, label, to }: { format: string; label: string; to: string }) {
  return (
    <Link to={to} aria-label={label} className="art-file">
      <span className="art-label">{format}</span>
      <span className="art-leader" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M0 0H66L100 100" vectorEffect="non-scaling-stroke" />
        </svg>
      </span>
    </Link>
  )
}

export default function ConversionArt() {
  preload('/art/filaments-small.webp', { as: 'image', media: '(width <= 860px)', fetchPriority: 'high' })
  preload('/art/filaments.webp', { as: 'image', media: '(width > 860px)', fetchPriority: 'high' })

  return (
    <div className="conversion-art" role="group" aria-label="Explore example file conversions">
      <div className="art-stream" />
      <a href="#workspace-preview" className="art-core" aria-label="See Transmute in action">
        <img width={200} height={200} src="/icons/beaker-white.svg" alt="" fetchPriority="high" />
      </a>
      {paths.map(({ from, to, viewBox, curve }) => {
        const source = from.toLowerCase()
        const converter = `/conversions/${source}/`
        return (
          <div key={from} className={`art-pair art-${source}`}>
            <svg className="art-light" viewBox={viewBox} preserveAspectRatio="none" aria-hidden="true">
              <path className="art-thread" d={curve} vectorEffect="non-scaling-stroke" />
              <path className="art-pass" d={curve} pathLength="100" />
              <path className="art-trace" d={curve} pathLength="100" />
            </svg>
            <Callout format={from} label={`${from} converter`} to={converter} />
            <Callout
              format={to}
              label={`${from} to ${to} instructions`}
              to={`${converter}?to=${to.toLowerCase()}#conversion-workflow`}
            />
          </div>
        )
      })}
    </div>
  )
}
