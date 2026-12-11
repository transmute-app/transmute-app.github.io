import { Link } from 'react-router-dom'
import { SITE_URL } from '../seo'

interface Crumb { label: string; path: string }

export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: `${SITE_URL}${item.path}`,
    })),
  }
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }} />
      <nav aria-label="Breadcrumb" className="text-sm text-text-muted mb-6">
        <ol className="flex flex-wrap gap-2">
          {items.map((item, index) => (
            <li key={item.path} className="flex gap-2">
              {index > 0 && <span aria-hidden="true">/</span>}
              {index === items.length - 1
                ? <span aria-current="page">{item.label}</span>
                : <Link to={item.path} className="hover:text-white">{item.label}</Link>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}
