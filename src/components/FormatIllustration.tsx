const illustrations = {
  Image: (
    <>
      <rect x="5" y="9" width="46" height="38" rx="6" fillOpacity=".14" />
      <path d="m5 38 9-9q3-3 6 0l4 4 10-12q3-3 6 0l11 13v7q0 6-6 6H11q-6 0-6-6Z" fillOpacity=".28" />
      <circle cx="17" cy="20" r="4" stroke="none" />
    </>
  ),
  Video: (
    <>
      <rect x="5" y="9" width="46" height="38" rx="6" fillOpacity=".16" />
      <path d="M5 18h46M5 38h46M15 9v9m0 20v9M28 9v9m0 20v9M41 9v9m0 20v9" strokeWidth="2.2" />
      <path d="m24 23 10 5-10 5Z" />
    </>
  ),
  Audio: (
    <>
      <path d="M18 42V14l30-7v28" fill="none" />
      <path d="M18 14 48 7v9l-30 7Z" fillOpacity=".3" />
      <ellipse cx="11" cy="42" rx="7" ry="6" fillOpacity=".32" />
      <ellipse cx="41" cy="35" rx="7" ry="6" fillOpacity=".32" />
    </>
  ),
  Document: (
    <>
      <path d="M9 12q0-6 6-6h18l14 14v24q0 6-6 6H15q-6 0-6-6Z" fillOpacity=".15" />
      <path d="M33 6v10q0 4 4 4h10Z" fillOpacity=".45" />
      <path d="M18 24h6m-6 8h20m-20 8h13" />
    </>
  ),
  Data: (
    <>
      <path d="M8 15v26a20 8 0 0 0 40 0V15a20 8 0 0 0-40 0Z" fillOpacity=".14" />
      <ellipse cx="28" cy="15" rx="20" ry="8" fillOpacity=".26" />
      <path d="M8 28a20 8 0 0 0 40 0" fill="none" />
    </>
  ),
  Model: (
    <>
      <path d="m6 16 22-11 22 11v23L28 51 6 39Z" fillOpacity=".1" />
      <path d="m6 16 22 11 22-11L28 5Z" fillOpacity=".28" />
      <path d="M28 27v24L6 39V16Z" fillOpacity=".13" />
    </>
  ),
}

export default function FormatIllustration({ category }: { category: keyof typeof illustrations }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 56 56"
      width="60"
      height="60"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="2.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {illustrations[category]}
    </svg>
  )
}
