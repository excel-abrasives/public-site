import Image from "next/image";

import { getSite } from "@/lib/api";
import { telHref } from "@/lib/site";

import { CtaButton } from "./cta-button";
import { Phone, WhatsApp } from "./icons";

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
        <div className="grid flex-1 grid-cols-1 gap-8 py-8 lg:grid-cols-12 lg:grid-rows-[1fr] lg:items-stretch lg:gap-12">
          <h2 className="display-logo display-xl max-w-[14ch] text-ink lg:col-span-7 lg:self-center">
            {title}
          </h2>
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-ink/15 bg-ink lg:col-span-5 lg:aspect-[5/4] lg:h-auto lg:min-h-[300px] lg:self-center">
            <Image
              src="/images/sections/diamond-tooling.jpg"
              alt="Diamond and CBN tooling — cup wheels, profile wheels, cutters and core drills"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover object-center"
            />
          </div>
        </div>

        <div className="grid gap-6 border-t border-ink/20 pt-6 md:grid-cols-12 md:items-end md:gap-10">
          <p className="max-w-xl text-[15px] leading-[1.7] text-ink/80 md:col-span-5">{body}</p>
          <div className="flex flex-col gap-3 md:col-span-7 md:items-end">
            <CtaButton href={primary.href} size="lg" tone="ink">
              {primary.label}
            </CtaButton>
            {(company?.phone || company?.whatsapp) && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {company?.phone && (
                  <a
                    href={telHref(company.phone)}
                    className="inline-flex min-h-11 items-center gap-2 py-1 text-[12px] font-semibold tracking-[0.06em] text-ink/75 uppercase underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {company.phone}
                  </a>
                )}
                {company?.whatsapp && (
                  <a
                    href={company.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 py-1 text-[12px] font-semibold tracking-[0.06em] text-ink/75 uppercase underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
                  >
                    <WhatsApp className="h-3.5 w-3.5" />
                    Or send it on WhatsApp
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
