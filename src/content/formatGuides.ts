export interface FormatGuide {
  title: string
  description: string
  intro: string
  steps?: string[]
  sections: { title: string; text: string }[]
  related: string[]
}

export const formatGuides: Record<string, FormatGuide> = {
  png: {
    title: 'PNG Converter — WebP, JPEG, AVIF & More',
    description: 'Convert PNG images to WebP, JPEG, AVIF and other formats on your own Transmute instance. Compare transparency, quality and output choices.',
    intro: 'Convert PNG images for websites, photo sharing, or documents. Choose WebP or AVIF for a smaller image with transparency, or JPEG when the destination requires it.',
    sections: [
      { title: 'WebP, JPEG or AVIF?', text: 'WebP and AVIF support transparency and adjustable quality. JPEG is useful for photographs when the receiving app expects it, but it cannot keep a transparent background. Compare file size and visible detail on your own image; a different extension alone does not guarantee a smaller file.' },
      { title: 'What happens to a transparent PNG?', text: 'When exporting PNG to JPEG, Transmute places transparent pixels on a white background. For logos, cutouts and interface assets that need transparent edges, choose WebP or another alpha-capable output and inspect the result against its intended background.' },
      { title: 'Can I make the PNG smaller without changing its format?', text: 'Use Compress mode in your Transmute workspace to keep PNG as the output. Converting to a lossy format changes the image representation; keep the original if you need to edit it again.' },
    ],
    related: ['webp', 'jpeg', 'avif', 'tiff'],
  },
  mp4: {
    title: 'MP4 Converter — WebM, MKV, MP3 & More',
    description: 'Convert MP4 video to WebM, MKV, audio and animation formats with self-hosted Transmute. Choose an output for video playback, audio or compression.',
    intro: 'Convert an MP4 into another video format, export its audio, or make an animation. Choose the output according to where the result will play.',
    sections: [
      { title: 'Keep the video or export just the audio?', text: 'WebM and MKV are video outputs. MP3 and WAV are audio outputs: the result will have no picture, and the source needs an audio track. GIF, WebP and APNG are image-animation outputs, so they do not carry the video’s sound.' },
      { title: 'Will changing the container improve quality?', text: 'A new file extension cannot restore detail missing from the source. Transmute can re-encode the video; do not assume a lossless container-only remux. Higher quality usually costs more space or processing time. Check motion, audio sync and playback in the target app.' },
      { title: 'Just need a smaller MP4?', text: 'Choose Compress mode to keep MP4 as the format, then select an available compression level. This is a different job from converting MP4 to WebM or extracting MP3 audio. Keep the source so you can compare the result.' },
    ],
    related: ['webm', 'mkv', 'mov', 'mp3'],
  },
  fb2: {
    title: 'FB2 Converter — EPUB, KEPUB, PDF & More',
    description: 'Convert FictionBook FB2 ebooks to EPUB, KEPUB or PDF on your Transmute instance. Choose reflowable ebooks for reading or fixed pages for printing.',
    intro: 'Move a FictionBook ebook to your reader’s preferred format. EPUB keeps text reflowable, KEPUB targets Kobo, and PDF gives you fixed pages for sharing or printing.',
    sections: [
      { title: 'EPUB or PDF for an FB2 book?', text: 'Choose EPUB for a reader that lets you change font size and reflow text. Choose PDF when page layout matters more than adjustable text. After conversion, check chapter breaks, illustrations, footnotes and the table of contents in the app you will use.' },
      { title: 'Reading on Kobo?', text: 'Choose KEPUB when you want Kobo’s ebook format. Transmute writes the result with a .kepub.epub suffix; keep that full filename suffix when transferring the book. EPUB is also useful when you want to share a DRM-free copy across different reader apps.' },
    ],
    related: ['epub', 'kepub', 'pdf', 'azw3'],
  },
  parquet: {
    title: 'Parquet Converter — CSV, Excel & JSON',
    description: 'Export Parquet tables to CSV, Excel XLSX or JSON with self-hosted Transmute. Understand schema, data-type and spreadsheet limitations before converting.',
    intro: 'Export a Parquet table for a spreadsheet or another data tool. Choose CSV for a plain table, XLSX for Excel, or JSON for a record-oriented interchange format.',
    sections: [
      { title: 'What changes when I export to CSV?', text: 'CSV stores text values rather than Parquet’s typed column schema. When importing the result elsewhere, specify how dates, nulls and identifiers should be read. Nested values may need additional handling. Compare row counts and representative records before using the export.' },
      { title: 'Can I open a large Parquet file in Excel?', text: 'XLSX is convenient for reviewing a table, but a spreadsheet is not a replacement for a columnar dataset. Excel limits worksheet size, and the conversion reads the Parquet table into a dataframe in server memory. For large data, check available memory and use a data-analysis tool when a spreadsheet cannot hold the result.' },
      { title: 'Is the Parquet metadata preserved?', text: 'Treat this as an export of table values, not a complete copy of the Parquet file. Its storage layout, compression and metadata do not transfer directly to CSV or Excel. Keep the original Parquet file if those properties matter to downstream processing.' },
    ],
    related: ['csv', 'xlsx', 'json', 'feather'],
  },
  tgs: {
    title: 'TGS Converter - Create & Convert Telegram Stickers | Transmute',
    description: 'Create Telegram stickers from GIF, WebM, MP4, PNG, WebP or SVG with experimental TGS export. Convert TGS to GIF, WebP, APNG, MP4 or Lottie JSON.',
    intro: 'Try experimental TGS export to turn simple artwork or a short loop into a Telegram sticker. Already have a .tgs file? Convert it to GIF, WebP, APNG or MP4, or extract the Lottie JSON.',
    steps: [
      'Upload a GIF, WebM, MP4, PNG, WebP or SVG to your Transmute instance, or start with an existing TGS sticker.',
      'Choose TGS to create a sticker. For an existing sticker, choose an image or video format for playback, or JSON to inspect the animation.',
      'Download the result and preview it. If the sticker loses detail, try fewer colors and simpler shapes.',
    ],
    sections: [
      { title: 'How do I convert WebM or MP4 to TGS?', text: 'Trim the clip to three seconds or less. Transmute traces the frames into vector shapes, so a simple loop with flat colors works best. Detailed footage can exceed the 64 KiB TGS limit. For a video sticker, try Telegram WebM instead.' },
      { title: 'Can I convert GIF or WebP to TGS?', text: 'Yes. Keep animations to three seconds or less. The exporter may simplify colors and motion to fit the sticker. If tracing fails, try removing shadows or large areas of partial transparency.' },
      { title: 'How do I prepare a PNG or SVG for TGS export?', text: 'Use a PNG with clear outlines or a static SVG with simple paths and shapes. Remove filters, masks and embedded images from SVG artwork. A still image stays still in the TGS file.' },
      { title: 'Should I convert TGS to GIF or WebP?', text: 'Choose GIF for broad compatibility. Try animated WebP or APNG for smoother transparent edges. Preview the animation in the app where you plan to share it.' },
      { title: 'What is a TGS file?', text: 'A TGS file is a gzip-compressed Lottie JSON document used for Telegram animated stickers. Choose JSON to unpack the original animation data or MP4 to render it as a video.' },
    ],
    related: ['gif', 'webp', 'json', 'telegram-webm'],
  },
  kepub: {
    title: 'EPUB to KEPUB & KEPUB to EPUB Converter for Kobo',
    description: 'Convert EPUB to KEPUB for Kobo, or KEPUB back to EPUB, on your own Transmute instance. Get .kepub.epub output and practical ebook conversion guidance.',
    intro: 'Prepare an ebook for Kobo or convert a KEPUB book to a more widely supported format. Transmute uses Calibre on your own server, with EPUB and KEPUB conversion in both directions.',
    steps: ['Upload a DRM-free EPUB or KEPUB book to your Transmute instance.', 'Choose KEPUB for Kobo output, or EPUB to convert a KEPUB book back to EPUB.', 'Download the result. KEPUB output uses the .kepub.epub filename suffix. Transfer it to your reader and check the table of contents and chapter layout.'],
    sections: [
      { title: 'Why does my KEPUB file end in .kepub.epub?', text: 'That compound extension is intentional: Transmute writes KEPUB output as book.kepub.epub. Preserve the suffix when transferring it to your Kobo. Changing a filename alone is not a substitute for converting the ebook.' },
      { title: 'Can I convert PDF to KEPUB?', text: 'PDF is an available input, but its fixed page layout can produce awkward reading order, line breaks or spacing in a reflowable ebook. Start from EPUB when you have it, and review converted PDFs on the target reader before relying on the result.' },
      { title: 'Does this remove DRM?', text: 'No DRM-removal workflow is provided here. Use a DRM-free book you are entitled to convert. Keep the source file and check images, links and chapter navigation after changing ebook formats.' },
    ],
    related: ['epub', 'pdf', 'mobi', 'azw3'],
  },
  sav: {
    title: 'SPSS SAV to CSV, Excel & JSON Converter',
    description: 'Export SPSS SAV data to CSV, Excel XLSX or JSON with self-hosted Transmute. Learn about metadata limitations and a practical SAV-to-PDF workflow.',
    intro: 'Export the rows and columns in an SPSS .sav dataset to a spreadsheet or data exchange format. Run Transmute on infrastructure you control when the dataset should stay within your own environment.',
    steps: ['Upload the SPSS .sav dataset to your Transmute instance.', 'Select CSV for a plain table, XLSX for Excel, or JSON for a data pipeline.', 'Download the output and compare row counts, column names, missing values and representative records with the source.'],
    sections: [
      { title: 'Does this work with game save files?', text: 'This converter is for SPSS statistical datasets. Some games also use the .sav extension, but those files have unrelated structures and cannot be treated as SPSS tables.' },
      { title: 'Can I convert SAV to PDF?', text: 'PDF is not a direct output of the SAV data converter. Export to XLSX first, open the workbook in a spreadsheet application, choose the columns and print area you need, then export to PDF. A spreadsheet step gives you control over page size and wide tables.' },
      { title: 'Will SPSS labels and statistical metadata survive?', text: 'Treat these exports as table conversions, not complete SPSS project migrations. The converter reads the dataset into a dataframe and does not carry the separate SPSS metadata object through to the output. Preserve the original and verify labels, missing-value rules and data types before analysis. SAV is an input format here, not an output target.' },
    ],
    related: ['dta', 'csv', 'xlsx', 'json'],
  },
  dta: {
    title: 'Stata DTA to CSV, Excel & JSON Converter',
    description: 'Convert Stata DTA datasets to CSV, Excel XLSX or JSON on your own server. Follow export steps and check types, labels and missing values.',
    intro: 'Make a Stata .dta dataset available to spreadsheet tools and data pipelines. Transmute reads the table and exports it to formats such as CSV, XLSX and JSON on your own instance.',
    steps: ['Upload your Stata .dta file to Transmute.', 'Choose CSV for interchange, XLSX for a spreadsheet, or another supported data output below.', 'Download the export and verify row counts, categorical values, dates and missing values before using it.'],
    sections: [
      { title: 'DTA to Excel or CSV?', text: 'XLSX is convenient for spreadsheet review. CSV is a plain-text table that works with many tools, but does not retain spreadsheet formatting or a schema describing column types. Set the correct import options in your destination tool, especially for dates and identifiers with leading zeros.' },
      { title: 'Can I convert DTA to PDF?', text: 'There is no direct DTA-to-PDF output in the data converter. Export to XLSX, open the spreadsheet, set a print area and export a PDF there. This lets you choose a readable layout rather than squeezing an entire dataset onto pages.' },
      { title: 'Is this a complete Stata project migration?', text: 'No. Converting a dataset does not convert Stata analysis scripts or reproduce statistical results. Keep the original .dta file and validate the exported values and types. DTA is supported as an input, not as an output target.' },
    ],
    related: ['sav', 'csv', 'xlsx', 'parquet'],
  },
  cbz: {
    title: 'ZIP to CBZ & CBZ to PDF: Comic Book Converter',
    description: 'Convert ZIP comic archives to CBZ, or export CBZ to PDF or ZIP with Transmute. Learn when renaming is enough and how to check comic page order.',
    intro: 'Package comic pages for a reader or turn a CBZ comic into a PDF. A CBZ is a ZIP archive of images, so the right workflow depends on whether you need to change the container or create a document.',
    steps: ['Upload a ZIP archive of comic images or a CBZ comic to your Transmute instance.', 'Select CBZ for a ZIP comic archive, or PDF or ZIP for a CBZ input.', 'Download the result and check page order, image orientation and readability in your comic reader.'],
    sections: [
      { title: 'Do I need a converter to change ZIP to CBZ?', text: 'If the ZIP already contains the comic images in the right order, making a copy and changing its extension from .zip to .cbz may be all your reader needs. Transmute is useful when you want a repeatable web workflow or need a different output such as PDF.' },
      { title: 'Why are my comic pages out of order?', text: 'Readers often use filename order. Number image files consistently, such as 001.jpg, 002.jpg and 003.jpg, before creating the archive. Check the result in your target reader because nested folders and extra files can affect how an archive is displayed.' },
      { title: 'What about CBR to CBZ?', text: 'CBR uses a RAR container; CBZ uses ZIP. Simply changing a .cbr suffix to .cbz does not change the archive type. Use the CBR conversion page to check the available outputs for that input.' },
    ],
    related: ['cbr', 'cb7', 'zip', 'pdf'],
  },
  blp: {
    title: 'BLP to PNG Converter for Blizzard Textures',
    description: 'Convert Blizzard BLP textures to PNG and other image formats with self-hosted Transmute. Check transparency, image dimensions and texture details.',
    intro: 'Export a Blizzard BLP texture to PNG for inspection or editing in a conventional image tool. Transmute handles the conversion on your own instance.',
    steps: ['Upload the .blp texture to Transmute.', 'Select PNG to inspect image detail and transparency, or choose another supported output.', 'Download the image and check its dimensions, alpha channel and appearance before editing or reusing it.'],
    sections: [
      { title: 'Will PNG keep all of the BLP texture information?', text: 'PNG stores an image, not every game-specific texture setting. Do not assume that mipmaps, compression settings or other texture metadata survive an export. Keep the original BLP and test any edited asset in its intended application.' },
      { title: 'Can I convert PNG to BLP?', text: 'The compatibility list includes image inputs for BLP output. A successful file conversion does not guarantee that the texture meets a particular game’s requirements. Check dimensions, transparency and the target game’s accepted texture settings.' },
    ],
    related: ['png', 'tga', 'dds', 'webp'],
  },
}
