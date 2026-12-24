export function LoadingRows({ count = 3 }) {
  return (
    <div role="status" aria-label="Loading tasks">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="flex h-15 animate-pulse items-center gap-3">
          <div className="size-5 bg-line" />
          <div className="h-3 w-40 bg-line" />
        </div>
      ))}
    </div>
  )
}

export function ErrorMessage({ error, onRetry }) {
  return (
    <div role="alert" className="py-6 text-sm text-muted">
      <p>{error.message}</p>
      <button onClick={onRetry} className="mt-2 font-medium text-brand">
        Try again
      </button>
    </div>
  )
}
