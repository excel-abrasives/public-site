import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: ReactNode;
  body?: string;
  meta?: { label: string; value: string }[];
  aside?: ReactNode;
  breadcrumb?: { label: string; href: string }[];
};

export function PageHero({ title, body, meta, aside, breadcrumb }: Props) {
  return (
    <section className="border-b border-rule bg-paper">
      <div className="shell pt-8 pb-10 md:pt-11 md:pb-14">
        {breadcrumb && (
          <nav aria-label="Breadcrumb" className="mb-7">
            <ol className="flex flex-wrap items-center gap-2 text-[12px] text-muted">
              {breadcrumb.map((item, index) => (
                <li key={item.href} className="flex items-center gap-2">
                  {index > 0 && (
                    <span className="text-muted-2" aria-hidden>
                      /
                    </span>
                  )}
                  <Link
                    href={item.href}
                    className="underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-current"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="lg:col-span-7">
            <h1 className="h1 display text-ink">{title}</h1>
          </div>

          <div className="lg:col-span-5">
            {body && <p className="lede max-w-xl">{body}</p>}
            {aside}
          </div>
        </div>

        {meta && meta.length > 0 && (
          <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-3 border-t border-rule pt-5">
            {meta.map((item) => (
              <div key={item.label} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                <dt className="label text-muted-2">{item.label}</dt>
                <dd className="text-[13px] font-semibold text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
