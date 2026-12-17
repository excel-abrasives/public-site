import Image from "next/image";
import Link from "next/link";

type LogoProps = {
  className?: string;
  compact?: boolean;
  priority?: boolean;
  size?: "sm" | "md" | "lg";
};

const sizes = {
  sm: "h-9 w-9",
  md: "h-10 w-10",
  lg: "h-12 w-12",
} as const;

export function Logo({ className = "", compact = false, priority = false, size = "md" }: LogoProps) {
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
        className={`${sizes[size]} shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5`}
      />
      {!compact && (
        <span className="flex flex-col">
          <span className="text-[14px] leading-none font-semibold tracking-[0.02em] whitespace-nowrap text-chalk md:text-[15px]">
            EXCEL ABRASIVES
          </span>
          <span className="mt-1.5 font-mono text-[7.5px] leading-none tracking-[0.24em] whitespace-nowrap text-mute">
            PRECISION SINCE 1997
          </span>
        </span>
      )}
    </Link>
  );
}
