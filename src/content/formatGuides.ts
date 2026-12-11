export interface FormatGuide {
  title: string
  description: string
  intro: string
  steps: string[]
  sections: { title: string; text: string }[]
  related: string[]
}

export const formatGuides: Record<string, FormatGuide> = {
  tgs: {
    title: 'TGS to GIF, WebP & JSON: Telegram Sticker Converter',
    description: 'Convert Telegram TGS stickers to GIF, WebP, APNG or Lottie JSON with self-hosted Transmute. Learn which directions work and how to preserve animation.',
    intro: 'Turn an existing Telegram animated sticker into a shareable animation or unpack its Lottie JSON. Transmute processes the file on your own instance. This website documents the converter; it does not accept file uploads.',
    steps: ['Open your Transmute instance and upload the .tgs sticker.', 'Choose GIF for broad compatibility, WebP or APNG for an animated image, or JSON for the underlying Lottie document.', 'Run the conversion, download the result, and preview it in the application where you intend to use it.'],
    sections: [
      { title: 'Can I convert MP4, WebM, GIF or PNG to TGS?', text: 'Transmute currently reads TGS files; it does not create them. Renaming a video or image to .tgs will not work. TGS contains a compressed Lottie animation, so creating a Telegram animated sticker requires a compatible animation authoring and export workflow. The conversion directions below show the supported paths.' },
      { title: 'TGS to GIF or WebP: which should I choose?', text: 'Choose GIF when the destination requires it. Try animated WebP or APNG when your destination supports them and you need to preserve transparency. Rendering turns the vector animation into pixels, so inspect motion, edges and file size after export. Animation outputs require the renderer in your Transmute deployment; JSON extraction does not.' },
      { title: 'What is a TGS file?', text: 'A TGS file is a gzip-compressed Lottie JSON document used for Telegram animated stickers. Exporting to JSON unpacks that document; it does not turn the sticker into a video. Keep the original TGS if you may need its vector animation again.' },
    ],
    related: ['gif', 'webp', 'apng', 'json'],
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
