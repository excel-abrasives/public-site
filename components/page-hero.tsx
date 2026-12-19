import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  eyebrow: string;
  title: ReactNode;
  body?: string;
  meta?: { label: string; value: string }[];
  aside?: ReactNode;
  breadcrumb?: { label: string; href: string }[];
};

export function PageHero({ eyebrow, title, body, meta, aside, breadcrumb }: Props) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line bg-ink pt-[72px] md:pt-[84px]">
      <div className="absolute inset-0 grid-bg opacity-45" aria-hidden />
      <div
        className="absolute -top-24 right-0 h-[420px] w-[420px] rounded-full opacity-[0.09] blur-[110px]"
        style={{ background: "radial-gradient(circle, #fff41f 0%, transparent 70%)" }}
        aria-hidden
      />

      <div className="shell relative">
        <div className="pt-10 pb-14 md:pt-14 md:pb-20">
          {breadcrumb && (
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-2 font-mono text-[10px] tracking-[0.16em] text-mute-2 uppercase">
                {breadcrumb.map((item, index) => (
                  <li key={item.href} className="flex items-center gap-2">
                    {index > 0 && <span className="text-line">/</span>}
                    <Link href={item.href} className="transition-colors hover:text-chalk">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-3">
                <span className="flex h-1.5 w-1.5 bg-signal" aria-hidden />
                {eyebrow}
              </p>
              <h1 className="h1 display mt-6 max-w-[18ch] text-chalk">{title}</h1>
            </div>

            <div className="lg:col-span-5">
              {body && <p className="lede max-w-md">{body}</p>}
              {aside}
            </div>
          </div>

          {meta && meta.length > 0 && (
            <dl className="mt-12 grid grid-cols-2 gap-px border border-line bg-line sm:grid-cols-4">
              {meta.map((item) => (
                <div key={item.label} className="bg-ink px-5 py-5">
                  <dt className="font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-[15px] text-chalk">{item.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}
