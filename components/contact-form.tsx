"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Check } from "./icons";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "error"; message: string }
  | { kind: "handoff" };

/**
 * Contact form.
 *
 * `emailEnabled` reflects whether RESEND_API_KEY is configured on the server.
 * When it isn't, the same form hands off to the visitor's mail client with the
 * message prefilled instead of failing — the site is useful either way.
 */
export function ContactForm({ email, emailEnabled }: { email: string; emailEnabled: boolean }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  /**
   * When the form became interactive, compared server-side: a submission
   * arriving milliseconds later is not a human reading a form.
   *
   * Stamped in an effect rather than in `useRef(Date.now())` — reading the
   * clock during render is impure. The effect always runs before a submit is
   * possible, because onSubmit is a React handler and so only exists after
   * hydration.
   */
  const startedAt = useRef<number | null>(null);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function buildMailto(name: string, from: string, message: string) {
    const subject = `Portfolio enquiry — ${name || from || "hello"}`;
    const body = `${message}\n\n—\n${name}\n${from}`;
    return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);

    const payload = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      message: String(data.get("message") ?? ""),
      company: String(data.get("company") ?? ""), // honeypot
      elapsedMs:
        startedAt.current === null ? 0 : Date.now() - startedAt.current,
    };

    if (!emailEnabled) {
      window.location.href = buildMailto(payload.name, payload.email, payload.message);
      setStatus({ kind: "handoff" });
      return;
    }

    setStatus({ kind: "sending" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setStatus({ kind: "sent" });
        form.reset();
        startedAt.current = Date.now();
        return;
      }

      // Server has no mail provider configured after all — hand off instead of
      // showing the visitor a dead end.
      if (res.status === 503) {
        window.location.href = buildMailto(payload.name, payload.email, payload.message);
        setStatus({ kind: "handoff" });
        return;
      }

      const body = (await res.json().catch(() => null)) as
        | { error?: string }
        | null;

      setStatus({
        kind: "error",
        message:
          body?.error ??
          (res.status === 429
            ? "Too many messages from this address. Try again shortly."
            : "Something went wrong. Please email me directly."),
      });
    } catch {
      setStatus({
        kind: "error",
        message: "Network error. Please email me directly.",
      });
    }
  }

  if (status.kind === "sent") {
    return (
      <div className="flex items-start gap-3 rounded-sm border border-accent/40 bg-accent-muted p-5">
        <Check className="mt-0.5 size-4 shrink-0 text-accent" />
        <div>
          <p className="text-sm font-medium text-fg">Message sent.</p>
          <p className="mt-1 text-sm text-fg-muted">
            I&rsquo;ll get back to you at the address you gave.
          </p>
        </div>
      </div>
    );
  }

  const disabled = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} className="max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" required disabled={disabled} />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          disabled={disabled}
        />
      </div>

      <div className="mt-4">
        <label
          htmlFor="message"
          className="block font-mono text-2xs uppercase tracking-[0.08em] text-fg-subtle"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={5}
          required
          minLength={10}
          maxLength={4000}
          disabled={disabled}
          className="mt-1.5 w-full resize-y rounded-sm border border-rule bg-surface px-3 py-2 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent disabled:opacity-60"
          placeholder="What are you working on?"
        />
      </div>

      {/* Honeypot. Hidden from sight and from assistive tech; bots fill it in. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="company">Company</label>
        <input id="company" name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={disabled}
          className="group inline-flex h-10 items-center gap-2 rounded-sm bg-fg px-4 font-mono text-xs text-bg transition-opacity hover:opacity-88 disabled:opacity-50"
        >
          {disabled ? "Sending…" : emailEnabled ? "Send message" : "Compose email"}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </button>

        {!emailEnabled ? (
          <p className="font-mono text-2xs text-fg-subtle">
            Opens your mail app
          </p>
        ) : null}
      </div>

      <p aria-live="polite" className="mt-3 text-sm">
        {status.kind === "error" ? (
          <span className="text-fg">
            {status.message}{" "}
            <a
              href={`mailto:${email}`}
              className="underline decoration-accent underline-offset-4"
            >
              {email}
            </a>
          </span>
        ) : status.kind === "handoff" ? (
          <span className="text-fg-muted">
            Your mail app should have opened with the message ready to send.
          </span>
        ) : null}
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  disabled,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block font-mono text-2xs uppercase tracking-[0.08em] text-fg-subtle"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        disabled={disabled}
        autoComplete={autoComplete}
        maxLength={200}
        className="mt-1.5 h-10 w-full rounded-sm border border-rule bg-surface px-3 text-sm text-fg outline-none transition-colors placeholder:text-fg-subtle focus:border-accent disabled:opacity-60"
      />
    </div>
  );
}
