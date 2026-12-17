import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function ArrowRight({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="M3 10h13M11 5l5 5-5 5" />
    </svg>
  );
}

export function ArrowUpRight({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="M6 14 14 6M7 6h7v7" />
    </svg>
  );
}

export function ChevronDown({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="m5 8 5 5 5-5" />
    </svg>
  );
}

export function Plus({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

export function Check({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="m4 10.5 4 4 8-9" />
    </svg>
  );
}

export function Menu({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} {...props}>
      <path d="M3 7h18M3 17h18" />
    </svg>
  );
}

export function Close({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

export function Phone({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="M4.5 3.5h3l1.5 4-2 1.5a10 10 0 0 0 5 5L13.5 12l4 1.5v3a1 1 0 0 1-1.1 1A14.5 14.5 0 0 1 3.5 4.6a1 1 0 0 1 1-1.1Z" />
    </svg>
  );
}

export function Mail({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <rect x="2.5" y="4.5" width="15" height="11" rx="1" />
      <path d="m3 5.5 7 5 7-5" />
    </svg>
  );
}

export function MapPin({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <path d="M10 18s6-5.2 6-9.5A6 6 0 0 0 4 8.5C4 12.8 10 18 10 18Z" />
      <circle cx="10" cy="8.4" r="2.2" />
    </svg>
  );
}

export function Clock({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" className={className} {...base} {...props}>
      <circle cx="10" cy="10" r="7" />
      <path d="M10 6v4.2l2.8 1.6" />
    </svg>
  );
}

export function WhatsApp({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden {...props}>
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.74.46 3.44 1.32 4.94L2 22l5.33-1.4a9.84 9.84 0 0 0 4.7 1.2h.01c5.43 0 9.84-4.4 9.84-9.84C21.88 6.4 17.47 2 12.04 2Zm5.76 14.02c-.24.68-1.4 1.3-1.94 1.36-.5.05-.98.24-3.3-.7-2.78-1.1-4.54-3.94-4.68-4.12-.14-.18-1.11-1.48-1.11-2.82s.7-2 .95-2.28c.24-.27.53-.34.71-.34l.51.01c.17 0 .39-.06.6.46.24.56.8 1.94.87 2.08.07.14.12.3.02.48-.1.18-.15.3-.29.46l-.43.5c-.14.14-.29.3-.13.58.16.28.72 1.18 1.54 1.9 1.06.94 1.95 1.24 2.23 1.38.28.14.44.12.6-.07.17-.2.7-.82.89-1.1.18-.28.37-.23.62-.14.25.09 1.6.75 1.87.89.28.14.46.2.53.32.07.11.07.68-.17 1.36Z" />
    </svg>
  );
}

export function Spark({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor" {...props}>
      <path d="M12 0c.7 6.6 4.7 10.7 12 12-7.3 1.3-11.3 5.4-12 12-.7-6.6-4.7-10.7-12-12 7.3-1.3 11.3-5.4 12-12Z" />
    </svg>
  );
}
