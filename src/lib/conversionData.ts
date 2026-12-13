import graph from '../data/conversions.json'
import formats from '../data/catalogFormats.json'

export interface MediaType {
  id?: string
  full_name?: string
  hide?: boolean
  classification?: string
  description?: string
  extensions?: string[]
  aliases?: string[]
  sample_file?: string
}

// Deployments refresh the registry before prerendering. Local builds use the same snapshot offline.
// A deployment's own format list remains authoritative for its installed converters.
export const conversions = Object.entries(graph).flatMap(([input_format, outputs]) =>
  outputs.map((output_format) => ({ input_format, output_format })),
)
export const mediaTypes: MediaType[] = formats
