import { Link } from 'react-router-dom'

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="Transmute home">
      <img src="/icons/beaker-red.svg" width="32" height="32" alt="" />
      Transmute
    </Link>
  )
}
