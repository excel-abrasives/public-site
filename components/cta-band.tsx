import Link from "next/link";

import { getSite } from "@/lib/api";
import { telHref } from "@/lib/site";

import { ArrowRight, Phone, WhatsApp } from "./icons";

type Props = {
  title: string;
  body?: string;
  primary?: { label: string; href: string };
  fullHeight?: boolean;
};

export async function CtaBand({
  title,
  body = "Send a drawing, a sample or a description of the problem. Our application engineers reply with a specification and a trial plan — usually within one working day.",
  primary = { label: "Start an enquiry", href: "/contact" },
  fullHeight = false,
}: Props) {
  const site = await getSite();
  const company = site.ok ? site.data.company : null;

  return (
    <section
      className={`on-dark relative overflow-hidden bg-ink-2 text-chalk ${
        fullHeight ? "flex min-h-[100svh] items-center" : ""
      }`}
    >
      <div className={`shell w-full ${fullHeight ? "py-14 md:py-20" : "py-10 md:py-14"}`}>
        <div className="glass glass--dark rounded-card px-6 py-8 md:px-10 md:py-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <h2 className="h2 display max-w-[18ch] text-chalk">{title}</h2>
            </div>
            <div className="lg:col-span-5">
              <p className="max-w-md text-[15px] leading-[1.72] text-chalk/75">{body}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={primary.href} className="btn btn--signal">
                  {primary.label}
                  <ArrowRight className="btn__arrow h-4 w-4" />
                </Link>
                {company?.phone && (
                  <a
                    href={telHref(company.phone)}
                    className="glass glass--dark btn text-chalk hover:bg-chalk/10 hover:text-signal"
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
                  className="mt-4 inline-flex min-h-9 items-center gap-2 text-[12px] font-semibold tracking-[0.06em] text-chalk/75 uppercase underline decoration-transparent underline-offset-4 transition-colors hover:text-signal hover:decoration-current"
                >
                  <WhatsApp className="h-3.5 w-3.5" />
                  Or send it on WhatsApp
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
