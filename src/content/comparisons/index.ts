import type { ComponentType } from 'react'

const modules = import.meta.glob<{ default: ComponentType; frontmatter: { title: string; description: string } }>('./*.mdx', { eager: true })
export const comparisons = Object.entries(modules).map(([file, module]) => ({
  slug: file.replace('./', '').replace('.mdx', ''),
  ...module.frontmatter,
  Component: module.default,
}))
