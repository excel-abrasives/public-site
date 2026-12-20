type Props = {
  title?: string;
  message?: string;
  className?: string;
};

/**
 * Honest fallback shown when the backend public API is unreachable or returns
 * an error. Used instead of silently swapping in stale static catalogue data.
 */
export function ApiErrorState({
  title = "The catalogue is taking a moment.",
  message = "We could not reach our product service just now. Please try again shortly, or contact our sales desk directly.",
  className = "",
}: Props) {
  return (
    <div
      role="status"
      className={`rounded-card border border-rule bg-surface px-6 py-12 text-center ${className}`}
    >
      <p className="label text-signal-ink">Service unavailable</p>
      <h2 className="h3 mt-3 text-ink">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-muted">{message}</p>
    </div>
  );
}

export function ApiLoading({
  label = "Loading catalogue…",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`rounded-card border border-rule bg-surface px-6 py-12 text-center text-[12px] font-semibold tracking-[0.06em] text-muted uppercase ${className}`}
    >
      {label}
    </div>
  );
}
