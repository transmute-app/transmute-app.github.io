import graph from '../data/conversions.json'
import formats from '../../public/reference_data/media_types.json'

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

// Reviewed snapshot of the compatibility registry. Refresh with npm run refresh-conversions.
// A deployment's own format list remains authoritative for its installed converters.
export const conversions = Object.entries(graph).flatMap(([input_format, outputs]) =>
  outputs.map((output_format) => ({ input_format, output_format })),
)
export const mediaTypes: MediaType[] = formats
