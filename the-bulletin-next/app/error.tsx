'use client'

//Shows when an unexpected error occurs on the page
export default function Error({
  error,
  reset,
}: {
  error: Error
  reset: () => void
}) {
  return (
    <div className="text-center py-16">
      <h2 className="font-serif text-2xl font-bold text-gray-900 mb-3">
        Something went wrong
      </h2>
      <p className="text-gray-500 text-sm mb-6">
        {error.message || 'An unexpected error occurred.'}
      </p>
      <button
        onClick={reset}
        className="px-5 py-2 bg-gray-900 text-white rounded-lg text-sm font-semibold hover:opacity-80 transition-opacity"
      >
        Try again
      </button>
    </div>
  )
}