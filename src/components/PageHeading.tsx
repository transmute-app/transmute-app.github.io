import type { ReactNode } from 'react'

export default function PageHeading({ eyebrow, children }: { eyebrow: string; children: ReactNode }) {
  return <h1 className="page-heading">
    <span className="page-heading-eyebrow">{eyebrow}</span>{' '}
    <span className="page-heading-title">{children}</span>
  </h1>
}
