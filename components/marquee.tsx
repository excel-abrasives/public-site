import type { CSSProperties, ReactNode } from "react";

type Props = {
  children: ReactNode;
  duration?: number;
  reverse?: boolean;
  fade?: boolean;
  className?: string;
};

export function Marquee({
  children,
  duration = 42,
  reverse = false,
  fade = true,
  className = "",
}: Props) {
  return (
    <div
      className={`marquee ${reverse ? "marquee--reverse" : ""} ${
        fade ? "" : "marquee--plain"
      } ${className}`}
    >
      <div
        className="marquee__track"
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        <div className="marquee__group">{children}</div>
        <div className="marquee__group" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  );
}
