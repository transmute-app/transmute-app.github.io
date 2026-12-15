import { Link } from 'react-router-dom'
import { FaArrowLeft } from 'react-icons/fa6'
import { useSEO } from '../hooks/useSEO'

export default function NotFound() {
  useSEO({
    title: 'Page Not Found',
    noindex: true,
    description: 'The page you are looking for does not exist.',
  })

  return (
    <div className="flex flex-col items-center justify-center py-32 px-4 text-center relative min-h-[60vh]">
      <div className="relative">
        <h1 className="text-8xl sm:text-9xl font-bold mb-2 text-primary-light">404</h1>
        <p className="text-xl text-text-muted mb-8">
          Page not found. The route you're looking for doesn't exist.
        </p>
        <Link
          to="/"
          className="primary"
        >
          <FaArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  )
}
