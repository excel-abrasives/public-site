type Props = {
  title?: string;
  message?: string;
  className?: string;
  tone?: "light" | "dark";
};

/**
 * Honest fallback shown when the backend public API is unreachable or returns
 * an error. Used instead of silently swapping in stale static catalogue data.
 */
export function ApiErrorState({
  title = "The catalogue is taking a moment.",
  message = "We could not reach our product service just now. Please try again shortly, or contact our sales desk directly.",
  className = "",
  tone = "light",
}: Props) {
  const dark = tone === "dark";
  return (
    <div
      role="status"
      className={`glass ${dark ? "glass--dark" : ""} rounded-card px-6 py-12 text-center ${className}`}
    >
      <p className={`label ${dark ? "text-signal" : "text-signal-ink"}`}>Service unavailable</p>
      <h2 className={`h3 mt-3 ${dark ? "text-chalk" : "text-ink"}`}>{title}</h2>
      <p
        className={`mx-auto mt-3 max-w-md text-[14px] leading-relaxed ${
          dark ? "text-chalk/75" : "text-muted"
        }`}
      >
        {message}
      </p>
    </div>
  );
}

export function ApiLoading({
  label = "Loading catalogue…",
  className = "",
  tone = "light",
}: {
  label?: string;
  className?: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`glass ${dark ? "glass--dark" : ""} rounded-card px-6 py-12 text-center text-[12px] font-semibold tracking-[0.06em] uppercase ${
        dark ? "text-chalk/80" : "text-muted"
      } ${className}`}
    >
      {label}
    </div>
  );
}
