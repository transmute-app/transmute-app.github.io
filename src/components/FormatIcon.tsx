import {
  LuArchive,
  LuImage,
  LuFilm,
  LuMusic,
  LuFileText,
  LuBookOpen,
  LuDatabase,
  LuBox,
  LuFileArchive,
  LuType,
  LuMail,
  LuCaptions,
  LuFile,
  LuPaperclip,
  LuText,
} from 'react-icons/lu'

const icons: Record<string, typeof LuFile> = {
  Image: LuImage,
  Video: LuFilm,
  Audio: LuMusic,
  Document: LuFileText,
  Ebook: LuBookOpen,
  Comic: LuBookOpen,
  Data: LuDatabase,
  Model: LuBox,
  Archive: LuFileArchive,
  Font: LuType,
  Email: LuMail,
  Subtitle: LuCaptions,
}

// A folded sheet already supplies the file outline.
const paperIcons: typeof icons = { ...icons, Document: LuText, Archive: LuArchive, Other: LuPaperclip }

export default function FormatIcon({ category, onPaper }: { category: string; onPaper?: boolean }) {
  const Icon = (onPaper ? paperIcons : icons)[category] ?? LuFile
  return <Icon aria-hidden="true" />
}
