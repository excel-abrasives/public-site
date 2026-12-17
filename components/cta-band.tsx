import Link from "next/link";

import { getSite } from "@/lib/api";
import { telHref } from "@/lib/site";

import { ArrowRight, Phone, WhatsApp } from "./icons";

type Props = {
  eyebrow?: string;
  title: string;
  body?: string;
  primary?: { label: string; href: string };
};

export async function CtaBand({
  eyebrow = "Next step",
  title,
  body = "Send a drawing, a sample or a description of the problem. Our application engineers reply with a specification and a trial plan — usually within one working day.",
  primary = { label: "Start an enquiry", href: "/contact" },
}: Props) {
  const site = await getSite();
  const company = site.ok ? site.data.company : null;

  return (
    <section className="relative overflow-hidden border-t border-ink/10 bg-signal-bright text-ink">
      <div className="absolute inset-0 grid-bg--paper opacity-60" aria-hidden />
      <div
        className="absolute -top-40 -right-32 h-[520px] w-[520px] rounded-full opacity-30 blur-[120px]"
        style={{ background: "radial-gradient(circle, #ffffff 0%, transparent 70%)" }}
        aria-hidden
      />

      <div className="shell relative py-16 md:py-24">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[10.5px] tracking-[0.2em] text-ink/55 uppercase">
              {eyebrow}
            </p>
            <h2 className="h2 display mt-5 max-w-[16ch] text-ink">{title}</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="max-w-md text-[15px] leading-[1.75] text-ink/70">{body}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={primary.href} className="btn btn--ink">
                {primary.label}
                <ArrowRight className="btn__arrow h-4 w-4" />
              </Link>
              {company?.phone && (
                <a
                  href={telHref(company.phone)}
                  className="btn border border-ink/25 text-ink transition-colors hover:border-ink hover:bg-ink hover:text-signal-bright"
                >
                  <Phone className="h-4 w-4" />
                  {company.phone}
                </a>
              )}
            </div>
            {company?.whatsapp && (
              <a
                href={company.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-2 font-mono text-[10.5px] tracking-[0.16em] text-ink/65 uppercase transition-colors hover:text-ink"
              >
                <WhatsApp className="h-3.5 w-3.5" />
                Or send it on WhatsApp
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
