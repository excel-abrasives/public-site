"use client";

import { useMemo, useRef, useState } from "react";

import { products } from "@/lib/products";
import { company } from "@/lib/site";

import { ArrowUpRight, Check, Mail, WhatsApp } from "./icons";

type Status = "idle" | "submitting" | "success";

type Fields = {
  name: string;
  company: string;
  email: string;
  phone: string;
  product: string;
  quantity: string;
  message: string;
};

const empty: Fields = {
  name: "",
  company: "",
  email: "",
  phone: "",
  product: "",
  quantity: "",
  message: "",
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function EnquiryForm() {
  const [fields, setFields] = useState<Fields>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [reference, setReference] = useState("");
  const panel = useRef<HTMLDivElement>(null);

  const set = (key: keyof Fields) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    setFields((previous) => ({ ...previous, [key]: event.target.value }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
  };

  const summary = useMemo(() => {
    const lines = [
      `Name: ${fields.name}`,
      fields.company && `Company: ${fields.company}`,
      `Email: ${fields.email}`,
      fields.phone && `Phone: ${fields.phone}`,
      fields.product && `Product interest: ${fields.product}`,
      fields.quantity && `Annual quantity: ${fields.quantity}`,
      "",
      fields.message,
    ].filter(Boolean);
    return lines.join("\n");
  }, [fields]);

  const mailto = `${company.email.href}?subject=${encodeURIComponent(
    `Product enquiry${fields.product ? ` — ${fields.product}` : ""}${
      fields.company ? ` — ${fields.company}` : ""
    }`,
  )}&body=${encodeURIComponent(summary)}`;

  const whatsapp = `${company.whatsapp.href}?text=${encodeURIComponent(
    `Enquiry from ${fields.name || "the website"}\n\n${summary}`,
  )}`;

  function validate() {
    const next: Partial<Record<keyof Fields, string>> = {};
    if (!fields.name.trim()) next.name = "Please tell us your name.";
    if (!fields.email.trim()) {
      next.email = "We need an email address to reply.";
    } else if (!emailPattern.test(fields.email.trim())) {
      next.email = "That email address looks incomplete.";
    }
    if (!fields.message.trim() || fields.message.trim().length < 12) {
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
    // Demonstration only: no backend is wired up. The form simulates the
    // request so the interaction can be reviewed, then offers real fallbacks.
    await new Promise((resolve) => setTimeout(resolve, 900));
    setReference(`EX-${Date.now().toString().slice(-6)}`);
    setStatus("success");
    requestAnimationFrame(() =>
      panel.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
    );
  }

  if (status === "success") {
    return (
      <div ref={panel} className="border border-signal/40 bg-panel p-7 md:p-10">
        <span className="flex h-12 w-12 items-center justify-center bg-signal text-ink">
          <Check className="h-6 w-6" />
        </span>
        <p className="eyebrow mt-6 text-signal">Enquiry prepared</p>
        <h3 className="h3 mt-3 text-chalk">
          Thank you, {fields.name.split(" ")[0] || "there"}. Your enquiry is ready to send.
        </h3>
        <p className="mt-4 max-w-lg text-[14px] leading-relaxed text-mute">
          Reference <span className="font-mono text-chalk">{reference}</span>. Because this site
          is a front-end preview, nothing has left your browser yet — send the same details
          straight to our sales desk with one of the buttons below.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <a href={mailto} className="btn btn--signal">
            Email the enquiry
            <Mail className="h-4 w-4" />
          </a>
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn--ghost"
          >
            Send on WhatsApp
            <WhatsApp className="h-4 w-4" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setFields(empty);
            setReference("");
          }}
          className="mt-6 font-mono text-[10px] tracking-[0.18em] text-mute-2 uppercase underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
        >
          Start another enquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="border border-line bg-panel p-6 md:p-8">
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
          label="Work email"
          name="email"
          type="email"
          value={fields.email}
          onChange={set("email")}
          error={errors.email}
          autoComplete="email"
          required
        />
        <Field
          label="Phone"
          name="phone"
          type="tel"
          value={fields.phone}
          onChange={set("phone")}
          autoComplete="tel"
        />

        <div className="sm:col-span-1">
          <label htmlFor="product" className="eyebrow block">
            Product interest
          </label>
          <div className="relative">
            <select
              id="product"
              name="product"
              value={fields.product}
              onChange={set("product")}
              className="mt-2 h-12 w-full appearance-none border border-line bg-paper pr-9 pl-3 text-[14px] text-chalk focus:border-signal focus:outline-none"
            >
              <option value="">Not sure yet</option>
              {products.map((product) => (
                <option key={product.slug} value={product.name}>
                  {product.name}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 20 20"
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 mt-1 h-3.5 w-3.5 -translate-y-1/2 text-mute-2"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path d="m5 8 5 5 5-5" />
            </svg>
          </div>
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
        <label htmlFor="message" className="eyebrow block">
          Application <span className="text-signal">*</span>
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
          className={`mt-2 w-full resize-y border bg-paper px-3 py-3 text-[14px] leading-relaxed text-chalk placeholder:text-mute-2 focus:outline-none ${
            errors.message ? "border-danger" : "border-line focus:border-signal"
          }`}
        />
        {errors.message && (
          <p id="message-error" className="mt-2 font-mono text-[10.5px] text-danger">
            {errors.message}
          </p>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 md:flex-row md:items-center md:justify-between">
        <p className="max-w-[26ch] font-mono text-[10px] leading-relaxed tracking-[0.08em] text-mute-2 uppercase">
          No mailing list. Your details go to the sales desk only.
        </p>
        <button
          type="submit"
          disabled={status === "submitting"}
          className="btn btn--signal w-full md:w-auto"
        >
          {status === "submitting" ? (
            <>
              <span
                className="h-3.5 w-3.5 animate-spin rounded-full border border-ink/30 border-t-ink"
                aria-hidden
              />
              Preparing…
            </>
          ) : (
            <>
              Send enquiry
              <ArrowUpRight className="btn__arrow h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-5">
        <span className="font-mono text-[10px] tracking-[0.14em] text-mute-2 uppercase">
          Prefer not to use forms?
        </span>
        <a
          href={`${company.email.href}`}
          className="flex items-center gap-2 text-[12.5px] text-chalk transition-colors hover:text-signal"
        >
          <Mail className="h-3.5 w-3.5" />
          {company.email.display}
        </a>
        <a
          href={company.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-[12.5px] text-chalk transition-colors hover:text-signal"
        >
          <WhatsApp className="h-3.5 w-3.5" />
          {company.phone.display}
        </a>
      </div>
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
      <label htmlFor={name} className="eyebrow block">
        {label}
        {required && <span className="text-signal"> *</span>}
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
        className={`mt-2 h-12 w-full border bg-paper px-3 text-[14px] text-chalk placeholder:text-mute-2 focus:outline-none ${
          error ? "border-danger" : "border-line focus:border-signal"
        }`}
      />
      {error && (
        <p id={`${name}-error`} className="mt-2 font-mono text-[10.5px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
