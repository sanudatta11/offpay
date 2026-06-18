"use client"

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-6">
      <div className="text-center max-w-md">
        <h2 className="text-2xl font-bold text-white mb-2">Something went wrong</h2>
        <p className="text-sm text-neutral-400 mb-6">
          {error.message || "An unexpected error occurred. Please try again."}
        </p>
        <button
          onClick={reset}
          className="bg-offpay-lime text-black font-bold px-6 py-3 rounded-xl text-xs uppercase hover:bg-offpay-lime-dark transition-colors"
        >
          Try again
        </button>
      </div>
    </div>
  )
}
