import { FaImage, FaFilm, FaMusic, FaFileLines, FaBookOpen, FaDatabase, FaCube, FaFileZipper, FaFont, FaEnvelope, FaClosedCaptioning, FaFile } from 'react-icons/fa6'

const icons = { Image: FaImage, Video: FaFilm, Audio: FaMusic, Document: FaFileLines, Ebook: FaBookOpen, Comic: FaBookOpen, Data: FaDatabase, Model: FaCube, Archive: FaFileZipper, Font: FaFont, Email: FaEnvelope, Subtitle: FaClosedCaptioning, Other: FaFile }

export default function FormatIcon({ category }: { category: string }) {
  const Icon = icons[category as keyof typeof icons] ?? FaFile
  return <Icon aria-hidden="true" />
}
