// Only these pre-made examples are available. Output sizes are bytes in public/demo.
export const qualities = ['Low', 'Medium', 'High'] as const
export const levels = ['Light', 'Balanced', 'Max'] as const
export type Mode = 'Convert' | 'Compress'
type Quality = (typeof qualities)[number]
type Level = (typeof levels)[number]
type Sizes = number | Record<Quality, number>
interface Asset {
  file: string
  size: number
}

export interface Sample {
  name: string
  category: 'Image' | 'Document' | 'Video' | 'Audio'
  input: string
  size: number
  preview: string
  outputs: Record<string, Sizes>
  compression?: Record<Level, Asset>
}

// Transmute uses the same lossless PNG preset for Balanced and Max.
const optimizedPNG = { file: 'photo.png', size: 204305 }

export const samples: Sample[] = [
  {
    name: 'photo',
    category: 'Image',
    input: 'png',
    size: 451054,
    preview: 'photo.png',
    outputs: {
      webp: { Low: 8890, Medium: 20548, High: 56188 },
      jpeg: { Low: 8692, Medium: 18249, High: 48045 },
      avif: { Low: 4203, Medium: 8127, High: 40276 },
    },
    compression: {
      Light: { file: 'photo-light.png', size: 210131 },
      Balanced: optimizedPNG,
      Max: optimizedPNG,
    },
  },
  {
    name: 'report',
    category: 'Document',
    input: 'docx',
    size: 24186,
    preview: 'report.html',
    outputs: { pdf: 46962, html: 1694, txt: 354 },
  },
  {
    name: 'clip',
    category: 'Video',
    input: 'mov',
    size: 73437,
    preview: 'clip-medium.mp4',
    outputs: {
      mp4: { Low: 17085, Medium: 26163, High: 36684 },
      webm: { Low: 20833, Medium: 25689, High: 31777 },
      gif: 55287,
    },
    compression: {
      Light: { file: 'clip-light.mov', size: 19146 },
      Balanced: { file: 'clip-balanced.mov', size: 14649 },
      Max: { file: 'clip-max.mov', size: 11973 },
    },
  },
  {
    name: 'chime',
    category: 'Audio',
    input: 'mp3',
    size: 78620,
    preview: 'chime-balanced.mp3',
    outputs: { wav: 211758, flac: 117130 },
    compression: {
      Light: { file: 'chime-light.mp3', size: 49155 },
      Balanced: { file: 'chime-balanced.mp3', size: 34421 },
      Max: { file: 'chime-max.mp3', size: 24600 },
    },
  },
]

export interface Choice {
  format: string
  quality: Quality
  level: Level
}

export type Preferences = Record<string, Choice>
export const defaults: Preferences = Object.fromEntries(
  samples.map((sample) => [
    sample.name,
    { format: Object.keys(sample.outputs)[0], quality: 'Medium', level: 'Balanced' },
  ]),
)

export function filename(sample: Sample) {
  return `${sample.name}.${sample.input}`
}

export function fileSize(bytes: number) {
  return bytes < 1024 ? `${bytes} B` : `${(bytes / 1024).toFixed(1)} KB`
}

export function sampleJob(sample: Sample, choice: Choice, mode: Mode, id: number, date: string) {
  const compressed = mode === 'Compress' ? sample.compression?.[choice.level] : undefined
  if (mode === 'Compress' && !compressed) throw new Error('Unavailable sample')
  const format = compressed ? sample.input : choice.format
  const output = sample.outputs[choice.format]
  const quality = compressed ? choice.level : typeof output === 'number' ? undefined : choice.quality
  const size = compressed?.size ?? (typeof output === 'number' ? output : output[choice.quality])
  const file = `${sample.name}.${format}`
  const asset = compressed?.file ?? (quality ? `${sample.name}-${quality.toLowerCase()}.${format}` : file)
  return { id, sample, mode, format, date, file, quality, size, url: `/demo/${asset}`, complete: false }
}

export type Job = ReturnType<typeof sampleJob>

// Seed both lists so visitors can try previews before running their own batch.
export const exampleJobs = [
  sampleJob(samples[0], { ...defaults.photo, format: 'jpeg', quality: 'High' }, 'Convert', 0, 'Earlier'),
  sampleJob(samples[2], { ...defaults.clip, format: 'webm' }, 'Convert', 1, 'Earlier'),
  sampleJob(samples[3], defaults.chime, 'Convert', 2, 'Earlier'),
  sampleJob(samples[3], { ...defaults.chime, level: 'Light' }, 'Compress', 3, 'Earlier'),
  sampleJob(samples[0], defaults.photo, 'Compress', 4, 'Earlier'),
].map((job) => ({ ...job, complete: true }))

// Load ZIP support only after a download request. The inputs are static site assets.
export async function downloadExamples(jobs: Job[]) {
  const { downloadZip } = await import('client-zip')
  const names = new Set<string>()
  const entries = await Promise.all(
    jobs.map(async (job) => {
      const name = names.has(job.file) ? `${job.sample.name}-${job.id}.${job.format}` : job.file
      names.add(name)
      const response = await fetch(job.url)
      if (!response.ok) throw new Error('Missing sample')
      return { name, input: response }
    }),
  )
  const url = URL.createObjectURL(await downloadZip(entries).blob())
  const link = document.createElement('a')
  link.href = url
  link.download = 'transmute-samples.zip'
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 30000)
}
