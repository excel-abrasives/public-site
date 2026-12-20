"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { SiteCompany } from "@/lib/api";
import { mailtoHref } from "@/lib/site";

import { ArrowUpRight, Check, ChevronDown, Mail, WhatsApp } from "./icons";

type Status = "idle" | "submitting" | "success" | "error";

type ProductOption = {
  id: string;
  slug: string;
  name: string;
};

type Props = {
  products: ProductOption[];
  initialProductId?: string;
  sourcePage?: string;
  company: SiteCompany | null;
};

type Fields = {
  name: string;
  company: string;
  email: string;
  phone: string;
  productId: string;
  quantity: string;
  message: string;
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme?: "dark" | "light" | "auto";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ) => string;
  reset: (widgetId?: string) => void;
  remove?: (widgetId?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function emptyFields(productId: string): Fields {
  return {
    name: "",
    company: "",
    email: "",
    phone: "",
    productId,
    quantity: "",
    message: "",
  };
}

export function EnquiryForm({
  products,
  initialProductId = "",
  sourcePage = "/contact",
  company,
}: Props) {
  const [fields, setFields] = useState<Fields>(() => emptyFields(initialProductId));
  const [website, setWebsite] = useState("");
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [successId, setSuccessId] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileUnavailable, setTurnstileUnavailable] = useState(false);
  const turnstileContainer = useRef<HTMLDivElement>(null);
  const turnstileWidget = useRef<string | null>(null);

  const renderTurnstile = useCallback(() => {
    if (!turnstileSiteKey || !turnstileContainer.current || !window.turnstile) return;
    if (turnstileWidget.current) return;
    try {
      turnstileWidget.current = window.turnstile.render(turnstileContainer.current, {
        sitekey: turnstileSiteKey,
        theme: "light",
        callback: (token) => {
          setTurnstileToken(token);
          setTurnstileUnavailable(false);
        },
        "expired-callback": () => setTurnstileToken(""),
        "error-callback": () => setTurnstileToken(""),
      });
    } catch {
      setTurnstileUnavailable(true);
    }
  }, [turnstileSiteKey]);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    let cancelled = false;

    const onLoad = () => {
      if (!cancelled) renderTurnstile();
    };

    if (window.turnstile) {
      onLoad();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[data-turnstile-script="true"]',
      );
      if (existing) {
        existing.addEventListener("load", onLoad);
        if (window.turnstile) onLoad();
      } else {
        const script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.turnstileScript = "true";
        script.addEventListener("load", onLoad);
        script.addEventListener("error", () => {
          if (!cancelled) setTurnstileUnavailable(true);
        });
        document.head.appendChild(script);
      }
    }

    return () => {
      cancelled = true;
      const script = document.querySelector<HTMLScriptElement>(
        'script[data-turnstile-script="true"]',
      );
      script?.removeEventListener("load", onLoad);
      const widgetId = turnstileWidget.current;
      if (widgetId && window.turnstile?.remove) {
        try {
          window.turnstile.remove(widgetId);
        } catch {
          // Widget container may already be gone.
        }
      }
      turnstileWidget.current = null;
    };
  }, [turnstileSiteKey, renderTurnstile]);

  function resetTurnstile() {
    setTurnstileToken("");
    const widgetId = turnstileWidget.current;
    if (widgetId && window.turnstile) {
      try {
        window.turnstile.reset(widgetId);
      } catch {
        // Ignore if the widget was not initialised.
      }
    }
  }

  const selectedProduct = products.find((product) => product.id === fields.productId);
  const usingProductSlugPrefill = Boolean(initialProductId);

  const set = (key: keyof Fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFields((previous) => ({ ...previous, [key]: event.target.value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    if (status === "error") {
      setStatus("idle");
      setSubmitError("");
    }
  };

  const summary = useMemo(() => {
    const lines = [
      `Name: ${fields.name}`,
      fields.company && `Company: ${fields.company}`,
      fields.phone && `Phone: ${fields.phone}`,
      fields.email && `Email: ${fields.email}`,
      selectedProduct && `Product interest: ${selectedProduct.name}`,
      fields.quantity && `Annual quantity: ${fields.quantity}`,
      "",
      fields.message,
    ].filter(Boolean);
    return lines.join("\n");
  }, [fields, selectedProduct]);

  const mailto = company?.email
    ? `${mailtoHref(company.email)}?subject=${encodeURIComponent(
        `Product enquiry${selectedProduct ? ` — ${selectedProduct.name}` : ""}${
          fields.company ? ` — ${fields.company}` : ""
        }`,
      )}&body=${encodeURIComponent(summary)}`
    : null;

  const whatsapp = company?.whatsapp
    ? `${company.whatsapp}?text=${encodeURIComponent(
        `Enquiry from ${fields.name || "the website"}\n\n${summary}`,
      )}`
    : null;

  function validate() {
    const next: Partial<Record<keyof Fields, string>> = {};
    if (!fields.name.trim()) next.name = "Please tell us your name.";
    if (!fields.phone.trim()) {
      next.phone = "We need a phone number to reach you.";
    }
    if (fields.email.trim() && !emailPattern.test(fields.email.trim())) {
      next.email = "That email address looks incomplete.";
    }
    if (!fields.message.trim()) {
      next.message = "A sentence about the application helps us specify correctly.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    if (!validate()) return;

    setStatus("submitting");
    setSubmitError("");

    const payload: Record<string, string> = {
      name: fields.name.trim(),
      phone: fields.phone.trim(),
      message: fields.message.trim(),
      website,
      sourcePage,
    };
    if (fields.company.trim()) payload.company = fields.company.trim();
    if (fields.email.trim()) payload.email = fields.email.trim();
    if (fields.productId) payload.productId = fields.productId;
    if (fields.quantity.trim()) payload.quantity = fields.quantity.trim();
    if (turnstileToken) payload.turnstileToken = turnstileToken;

    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json().catch(() => null)) as
        | { id?: string | null; error?: { message?: string; code?: string } }
        | null;

      if (res.ok) {
        setSuccessId(typeof data?.id === "string" ? data.id : null);
        setStatus("success");
        requestAnimationFrame(() =>
          panel.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
        );
        return;
      }

      setSubmitError(
        data?.error?.message ||
          "We could not send your enquiry. Please try again or call us.",
      );
      setStatus("error");
      resetTurnstile();
    } catch {
      setSubmitError(
        "Could not reach the enquiry service. Please check your connection and try again, or call us.",
      );
      setStatus("error");
      resetTurnstile();
    }
  }

  if (status === "success") {
    return (
      <div
        ref={panel}
        className="rounded-card border border-rule bg-surface p-7 shadow-[0_20px_40px_-34px_rgba(18,35,46,0.4)] md:p-10"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-chip bg-signal text-ink">
          <Check className="h-5 w-5" />
        </span>
        <h3 className="h3 mt-5 text-ink">
          Thank you, {fields.name.split(" ")[0] || "there"}. Your enquiry has been sent.
        </h3>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
          {successId ? (
            <>
              Reference{" "}
              <span className="font-mono text-[14px] font-medium text-ink tabular">
                {successId}
              </span>
              .{" "}
            </>
          ) : (
            "We have received your details. "
          )}
          Our sales desk will review it and reply within one working day.
        </p>

        {(mailto || whatsapp) && (
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            {mailto && (
              <a href={mailto} className="btn btn--outline">
                Email a copy of the enquiry
                <Mail className="h-4 w-4" />
              </a>
            )}
            {whatsapp && (
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline"
              >
                Send on WhatsApp
                <WhatsApp className="h-4 w-4" />
              </a>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setFields(emptyFields(initialProductId));
            setWebsite("");
            setSuccessId(null);
            setSubmitError("");
            resetTurnstile();
          }}
          className="mt-6 inline-flex min-h-9 items-center text-[12px] font-semibold tracking-[0.06em] text-link uppercase underline underline-offset-4 transition-colors hover:text-link-deep"
        >
          Start another enquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-card border border-rule bg-surface p-5 shadow-[0_20px_40px_-36px_rgba(18,35,46,0.35)] sm:p-7 md:p-8"
    >
      <input
        name="website"
        type="text"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        hidden
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label="Your name"
          name="name"
          value={fields.name}
          onChange={set("name")}
          error={errors.name}
          autoComplete="name"
          required
        />
        <Field
          label="Company"
          name="company"
          value={fields.company}
          onChange={set("company")}
          autoComplete="organization"
        />
        <Field
          label="Phone"
          name="phone"
          type="tel"
          value={fields.phone}
          onChange={set("phone")}
          error={errors.phone}
          autoComplete="tel"
          required
        />
        <Field
          label="Work email (optional)"
          name="email"
          type="email"
          value={fields.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
        />

        <div className="sm:col-span-1">
          <label htmlFor="productId" className="block text-[12px] font-semibold tracking-[0.06em] text-ink uppercase">
            Product interest
          </label>
          <div className="relative">
            <select
              id="productId"
              name="productId"
              value={fields.productId}
              onChange={set("productId")}
              className="mt-2 h-12 w-full appearance-none rounded-chip border border-rule bg-paper pr-9 pl-3.5 text-[15px] text-ink transition-colors focus:border-link focus:bg-surface"
            >
              <option value="">Not sure yet</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3 mt-1 h-3.5 w-3.5 -translate-y-1/2 text-muted-2"
            />
          </div>
          {usingProductSlugPrefill && selectedProduct && (
            <p className="mt-2 text-[12px] text-muted">
              Prefilled from {selectedProduct.name}
            </p>
          )}
        </div>

        <Field
          label="Annual quantity"
          name="quantity"
          value={fields.quantity}
          onChange={set("quantity")}
          placeholder="e.g. 500 pcs / month"
        />
      </div>

      <div className="mt-5">
        <label htmlFor="message" className="block text-[12px] font-semibold tracking-[0.06em] text-ink uppercase">
          Application <span className="text-danger">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          value={fields.message}
          onChange={set("message")}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? "message-error" : undefined}
          placeholder="Material, machine, bore or disc size, finish target — and what is failing today."
          className={`mt-2 w-full resize-y rounded-chip border bg-paper px-3.5 py-3 text-[15px] leading-relaxed text-ink transition-colors placeholder:text-muted-2 focus:bg-surface ${
            errors.message ? "border-danger" : "border-rule focus:border-link"
          }`}
        />
        {errors.message && (
          <p id="message-error" className="mt-2 text-[12.5px] font-medium text-danger">
            {errors.message}
          </p>
        )}
      </div>

      {turnstileSiteKey && (
        <div className="mt-6">
          <div ref={turnstileContainer} />
          {turnstileUnavailable && (
            <p className="mt-2 text-[12px] leading-relaxed text-muted">
              Verification could not load. You can still send the enquiry — if it is
              rejected, use phone or WhatsApp.
            </p>
          )}
        </div>
      )}

      {status === "error" && submitError && (
        <div
          role="alert"
          className="mt-6 rounded-chip border border-danger/40 bg-danger/5 px-4 py-3 text-[13.5px] leading-relaxed text-danger"
        >
          {submitError}
        </div>
      )}

      <div className="mt-6 flex flex-col gap-4 border-t border-rule pt-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[46ch] text-[12px] leading-relaxed text-muted">
          {company?.email ? (
            <>
              Enquiries go to{" "}
              <a
                href={mailtoHref(company.email)}
                className="font-medium text-ink underline decoration-rule underline-offset-2 transition-colors hover:text-link"
              >
                {company.email}
              </a>
              .
            </>
          ) : (
            "Your enquiry goes to our sales desk only."
          )}{" "}
          We reply within one working day.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn btn--signal w-full md:w-auto md:min-w-[176px]"
        >
          {status === "submitting" ? (
            <>
              <span
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-ink/25 border-t-ink"
                aria-hidden
              />
              Sending…
            </>
          ) : (
            <>
              Send enquiry
              <ArrowUpRight className="btn__arrow h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {(company?.email || company?.whatsapp) && (
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-rule pt-5">
          <span className="text-[12px] text-muted">Prefer not to use forms?</span>
          {company?.email && (
            <a
              href={mailtoHref(company.email)}
              className="inline-flex min-h-9 items-center gap-2 text-[13px] font-medium text-link transition-colors hover:text-link-deep"
            >
              <Mail className="h-3.5 w-3.5" />
              {company.email}
            </a>
          )}
          {company?.whatsapp && (
            <a
              href={company.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-9 items-center gap-2 text-[13px] font-medium text-link transition-colors hover:text-link-deep"
            >
              <WhatsApp className="h-3.5 w-3.5" />
              {company.phone}
            </a>
          )}
        </div>
      )}
    </form>
  );
}

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
};

function Field({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  placeholder,
  autoComplete,
  required,
}: FieldProps) {
  return (
    <div>
      <label htmlFor={name} className="block text-[12px] font-semibold tracking-[0.06em] text-ink uppercase">
        {label}
        {required && <span className="text-danger"> *</span>}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`mt-2 h-12 w-full rounded-chip border bg-paper px-3.5 text-[15px] text-ink transition-colors placeholder:text-muted-2 focus:bg-surface ${
          error ? "border-danger" : "border-rule focus:border-link"
        }`}
      />
      {error && (
        <p id={`${name}-error`} className="mt-2 text-[12.5px] font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
