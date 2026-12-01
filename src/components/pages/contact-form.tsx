"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { contactSchema, contactTopics, type ContactPayload, type ContactResponse } from "@/lib/contact-schema";
import { cn } from "@/lib/utils";

type FieldErrors = Partial<Record<keyof ContactPayload, string>>;
type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success" }
  | { kind: "error"; message: string };

const field =
  "block w-full rounded-lg border border-px-blush-200 bg-white px-3.5 text-[0.9375rem] text-px-ink placeholder:text-px-ink/40 outline-none transition-[border-color,box-shadow] focus:border-px-magenta focus:ring-3 focus:ring-px-pink/25 aria-invalid:border-red-600 aria-invalid:ring-red-600/15";

export function ContactForm() {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [messageLength, setMessageLength] = useState(0);
  const id = (n: string) => `${uid}-${n}`;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const raw = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      topic: String(fd.get("topic") ?? ""),
      message: String(fd.get("message") ?? ""),
      consent: fd.get("consent") === "on",
      website: String(fd.get("website") ?? ""),
    };
    const parsed = contactSchema.safeParse(raw);
    if (!parsed.success) {
      const fe: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const k = issue.path[0] as keyof ContactPayload;
        if (!fe[k]) fe[k] = issue.message;
      }
      setErrors(fe);
      setStatus({ kind: "idle" });
      const first = Object.keys(fe)[0];
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setStatus({ kind: "submitting" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(parsed.data),
      });
      let body: ContactResponse | null = null;
      try {
        body = (await res.json()) as ContactResponse;
      } catch {
        body = null;
      }
      if (res.ok && body && body.ok) {
        setStatus({ kind: "success" });
        formRef.current?.reset();
        setMessageLength(0);
        return;
      }
      if (body && !body.ok && body.error === "validation") {
        setErrors(body.fieldErrors);
        setStatus({ kind: "error", message: "Please check the highlighted fields and try again." });
        return;
      }
      if (res.status === 429 || (body && !body.ok && body.error === "rate_limited")) {
        setStatus({ kind: "error", message: "Too many messages were sent from this connection. Please wait a few minutes and try again." });
        return;
      }
      setStatus({
        kind: "error",
        message:
          res.status === 404
            ? "Your message was not sent: the contact service is not available on this site yet. Nothing was delivered — please try again later."
            : "Your message was not sent because of a server problem. Nothing was delivered — please try again in a few minutes.",
      });
    } catch {
      setStatus({ kind: "error", message: "Your message was not sent. Check your internet connection and try again." });
    }
  }

  const err = (k: keyof ContactPayload) =>
    errors[k] ? (
      <p id={id(`${k}-err`)} className="mt-1.5 flex items-center gap-1 text-[0.8125rem] text-red-700">
        <AlertCircle className="size-3.5 shrink-0" aria-hidden="true" />
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof ContactPayload, hint?: string) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? id(`${k}-err`) : null, hint ?? null].filter(Boolean).join(" ") || undefined,
  });

  if (status.kind === "success") {
    return (
      <div role="status" className="rounded-2xl bg-white p-8 text-center text-px-ink shadow-xl">
        <CheckCircle2 className="mx-auto size-10 text-emerald-600" aria-hidden="true" />
        <h2 className="mt-4 font-display text-xl font-semibold">Message sent</h2>
        <p className="mt-2 text-sm text-px-ink/75">Thanks — we&apos;ve received your message and will reply to the email address you gave.</p>
        <button type="button" onClick={() => setStatus({ kind: "idle" })} className="mt-6 text-sm font-medium text-px-magenta underline underline-offset-4">
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="rounded-2xl bg-white p-6 text-px-ink shadow-[0_30px_80px_-40px_rgb(0_0_0/0.8)] md:p-8" aria-labelledby={id("title")}>
      <h2 id={id("title")} className="font-display text-xl font-semibold">Send us a message</h2>
      <p className="mt-1 text-sm text-px-ink/65">Fields marked * are required.</p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor={id("name")} className="text-sm font-medium">Name *</label>
          <input id={id("name")} name="name" autoComplete="name" required maxLength={100} className={cn(field, "mt-1.5 h-11")} {...a11y("name")} />
          {err("name")}
        </div>
        <div>
          <label htmlFor={id("email")} className="text-sm font-medium">Work email *</label>
          <input id={id("email")} name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} className={cn(field, "mt-1.5 h-11")} {...a11y("email")} />
          {err("email")}
        </div>
        <div>
          <label htmlFor={id("company")} className="text-sm font-medium">
            Company <span className="font-normal text-px-ink/55">(optional)</span>
          </label>
          <input id={id("company")} name="company" autoComplete="organization" maxLength={120} className={cn(field, "mt-1.5 h-11")} {...a11y("company")} />
          {err("company")}
        </div>
        <div>
          <label htmlFor={id("topic")} className="text-sm font-medium">Topic *</label>
          <div className="relative mt-1.5">
            <select id={id("topic")} name="topic" required defaultValue="" className={cn(field, "h-11 appearance-none pr-10")} {...a11y("topic")}>
              <option value="" disabled>Choose a topic</option>
              {contactTopics.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-px-ink/60" aria-hidden="true" />
          </div>
          {err("topic")}
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={id("message")} className="text-sm font-medium">Message *</label>
          <textarea
            id={id("message")}
            name="message"
            required
            rows={6}
            maxLength={4000}
            onChange={(e) => setMessageLength(e.target.value.length)}
            className={cn(field, "mt-1.5 resize-y py-3")}
            {...a11y("message", id("message-count"))}
          />
          <div className="flex items-start justify-between gap-3">
            {err("message") ?? <span />}
            <p id={id("message-count")} className="mt-1.5 shrink-0 text-xs text-px-ink/50">{messageLength}/4000</p>
          </div>
        </div>
        {/* Honeypot — hidden from people and assistive tech */}
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <label htmlFor={id("website")}>Website</label>
          <input id={id("website")} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="sm:col-span-2">
          <div className="flex items-start gap-3">
            <input id={id("consent")} name="consent" type="checkbox" className="mt-0.5 size-4.5 shrink-0 accent-px-magenta" {...a11y("consent")} />
            <label htmlFor={id("consent")} className="text-sm leading-relaxed text-px-ink/80">
              I agree that Pixelise may use these details to reply to my message, as described in the{" "}
              <Link href="/privacy-policy" className="font-medium text-px-magenta underline underline-offset-4">privacy policy</Link>. *
            </label>
          </div>
          {err("consent")}
        </div>
      </div>

      <div aria-live="assertive" className="mt-5">
        {status.kind === "error" ? (
          <p role="alert" className="flex gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {status.message}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={status.kind === "submitting"}
        className="mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-px-pink px-6 text-[0.9375rem] font-semibold text-white shadow-[0_6px_24px_-8px_rgb(255_37_164/0.7)] transition-colors hover:bg-px-pink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-px-magenta disabled:opacity-70 sm:w-auto"
      >
        {status.kind === "submitting" ? (
          <>
            <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Sending…
          </>
        ) : (
          "Send message"
        )}
      </button>
    </form>
  );
}
