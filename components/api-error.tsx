type Props = {
  title?: string;
  message?: string;
  tone?: "dark" | "paper";
  className?: string;
};

/**
 * Honest fallback shown when the backend public API is unreachable or returns
 * an error. Used instead of silently swapping in stale static catalogue data.
 */
export function ApiErrorState({
  title = "The catalogue is taking a moment.",
  message = "We could not reach our product service just now. Please try again shortly, or contact our sales desk directly.",
  tone = "dark",
  className = "",
}: Props) {
  const paper = tone === "paper";
  return (
    <div
      role="status"
      className={`border px-6 py-12 text-center ${
        paper ? "border-paper-line bg-white/40" : "border-line bg-panel/40"
      } ${className}`}
    >
      <p
        className={`font-mono text-[9.5px] tracking-[0.18em] uppercase ${
          paper ? "text-ink-paper/60" : "text-signal"
        }`}
      >
        Service unavailable
      </p>
      <h2
        className={`h3 mt-3 ${paper ? "text-ink-paper" : "text-chalk"}`}
      >
        {title}
      </h2>
      <p
        className={`mx-auto mt-3 max-w-md text-[13.5px] leading-relaxed ${
          paper ? "text-mute-paper" : "text-mute"
        }`}
      >
        {message}
      </p>
    </div>
  );
}

export function ApiLoading({
  label = "Loading catalogue…",
  tone = "dark",
}: {
  label?: string;
  tone?: "dark" | "paper";
}) {
  const paper = tone === "paper";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`border px-6 py-12 text-center font-mono text-[10px] tracking-[0.18em] uppercase ${
        paper
          ? "border-paper-line bg-white/30 text-mute-paper"
          : "border-line bg-panel/30 text-mute-2"
      }`}
    >
      {label}
    </div>
  );
}
