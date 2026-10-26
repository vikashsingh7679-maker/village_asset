export function LoadingPlaceholder({ label = "Loading village information…" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="card border-village-200 bg-village-50 p-8"
    >
      <p className="text-lg font-semibold text-ink">{label}</p>
      <p className="mt-2 text-base text-muted">
        Please wait a moment. This page is preparing a simple view of sample assets.
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="h-16 rounded-xl bg-village-100" />
        <div className="h-16 rounded-xl bg-village-100" />
        <div className="h-16 rounded-xl bg-village-100" />
      </div>
    </div>
  );
}

export function ErrorPlaceholder({
  title = "This page could not be shown",
  message = "Something went wrong while loading this screen. You can try again, or go back to the dashboard.",
  onRetry,
}) {
  return (
    <div role="alert" className="card border-red-200 bg-red-50 p-8">
      <h3 className="text-xl font-bold text-red-950">{title}</h3>
      <p className="mt-2 max-w-xl text-base leading-relaxed text-red-900">{message}</p>
      {onRetry ? (
        <button type="button" className="btn btn-primary mt-5" onClick={onRetry}>
          Try again
        </button>
      ) : null}
    </div>
  );
}
