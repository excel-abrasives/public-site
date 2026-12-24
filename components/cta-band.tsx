import Link from "next/link";

import { getSite } from "@/lib/api";
import { telHref } from "@/lib/site";

import { ArrowRight, Phone, WhatsApp } from "./icons";

type Props = {
  title: string;
  body?: string;
  primary?: { label: string; href: string };
};

export async function CtaBand({
  title,
  body = "Send a drawing, a sample or a description of the problem. Our application engineers reply with a specification and a trial plan — usually within one working day.",
  primary = { label: "Start an enquiry", href: "/contact" },
}: Props) {
  const site = await getSite();
  const company = site.ok ? site.data.company : null;

  return (
    <section className="relative flex min-h-[100svh] items-stretch overflow-hidden bg-signal text-ink">
      <div className="shell flex w-full flex-col justify-between py-10 md:py-14">
        <div className="flex flex-1 items-center">
          <h2 className="display display-xl max-w-[20ch] text-ink">{title}</h2>
        </div>

        <div className="grid gap-6 border-t border-ink/20 pt-6 md:grid-cols-12 md:items-end md:gap-10">
          <p className="max-w-xl text-[15px] leading-[1.7] text-ink/80 md:col-span-5">{body}</p>
          <div className="flex flex-wrap items-center gap-3 md:col-span-7 md:justify-end">
            <Link href={primary.href} className="btn btn--ink h-[52px] px-7 text-[13px]">
              {primary.label}
              <ArrowRight className="btn__arrow h-4 w-4" />
            </Link>
            {company?.phone && (
              <a href={telHref(company.phone)} className="btn btn--outline h-[52px] px-7 text-[13px]">
                <Phone className="h-4 w-4" />
                {company.phone}
              </a>
            )}
            {company?.whatsapp && (
              <a
                href={company.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-2 px-1 text-[12px] font-semibold tracking-[0.06em] text-ink/80 uppercase underline decoration-transparent underline-offset-4 transition-colors hover:text-ink hover:decoration-current"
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
