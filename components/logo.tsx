import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  className?: string;
  compact?: boolean;
  priority?: boolean;
  size?: "xs" | "sm" | "md" | "lg";
  tone?: "light" | "dark";
};

// Each tile is a circle: radius = diameter / 2 (concentric formula, see globals.css).
const sizes = {
  xs: "h-11 w-11 rounded-[22px]",
  sm: "h-9 w-9 rounded-[18px]",
  md: "h-10 w-10 rounded-[20px]",
  lg: "h-12 w-12 rounded-[24px]",
} as const;

export function Logo({
  className = "",
  compact = false,
  priority = false,
  size = "md",
  tone = "light",
}: LogoProps) {
  const dark = tone === "dark";
  return (
    <Link
      href="/"
      aria-label="Excel Abrasives — home"
      className={`group flex items-center gap-3 ${className}`}
    >
      <Image
        src="/images/brand/logo-chip.png"
        alt=""
        width={320}
        height={320}
        priority={priority}
        sizes="48px"
        className={`${sizes[size]} shrink-0 object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5`}
      />
      {!compact && (
        <span className="flex flex-col">
          <span
            className={`text-[14px] leading-none font-bold tracking-[-0.01em] whitespace-nowrap [font-stretch:108%] md:text-[15px] ${
              dark ? "text-chalk" : "text-ink"
            }`}
          >
            EXCEL ABRASIVES
          </span>
          <span
            className={`mt-1.5 text-[11px] leading-none font-semibold tracking-[0.08em] whitespace-nowrap uppercase ${
              dark ? "text-chalk/70" : "text-muted-2"
            }`}
          >
            Precision since 1997
          </span>
        </span>
      )}
    </Link>
  );
}
