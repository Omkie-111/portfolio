import { z } from "zod";
import { profile } from "@/content/profile";

/**
 * Contact form handler.
 *
 * Returns 503 when RESEND_API_KEY is unset — the client treats that as a signal
 * to hand off to the visitor's mail client rather than showing an error, so the
 * form stays useful on a deployment with no mail provider configured.
 */

const bodySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.email("That doesn't look like an email address").max(200),
  message: z
    .string()
    .trim()
    .min(10, "Message is a little short")
    .max(4000, "Message is too long"),
  /** Honeypot — hidden in the DOM, so a value means a bot filled it. */
  company: z.string().max(200).optional().default(""),
  /** Milliseconds between form mount and submit. */
  elapsedMs: z.number().nonnegative().optional().default(0),
});

/** Submissions faster than this are not humans reading a form. */
const MIN_ELAPSED_MS = 2_000;

const RATE_LIMIT = { max: 3, windowMs: 10 * 60 * 1000 } as const;

/**
 * Best-effort in-memory rate limit.
 *
 * Per-instance only — a serverless deployment may run several instances, so
 * this raises the cost of abuse rather than eliminating it. The honeypot and
 * timing check do most of the real work. Swap in a shared store (Upstash,
 * Vercel KV) if the endpoint ever attracts sustained attention.
 */
const hits = new Map<string, number[]>();

function rateLimited(key: string): boolean {
  const now = Date.now();
  const window = (hits.get(key) ?? []).filter(
    (at) => now - at < RATE_LIMIT.windowMs,
  );

  if (window.length >= RATE_LIMIT.max) {
    hits.set(key, window);
    return true;
  }

  window.push(now);
  hits.set(key, window);

  // Opportunistic cleanup so the map can't grow without bound.
  if (hits.size > 5_000) {
    for (const [k, v] of hits) {
      if (v.every((at) => now - at >= RATE_LIMIT.windowMs)) hits.delete(k);
    }
  }
  return false;
}

function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return Response.json(
      { error: "Mail provider not configured." },
      { status: 503 },
    );
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(raw);
  if (!parsed.success) {
    return Response.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid submission." },
      { status: 400 },
    );
  }

  const { name, email, message, company, elapsedMs } = parsed.data;

  // Silent 200 for bot signals: telling a bot why it failed only helps it.
  if (company.trim() !== "" || elapsedMs < MIN_ELAPSED_MS) {
    return Response.json({ ok: true });
  }

  if (rateLimited(clientIp(request))) {
    return Response.json(
      { error: "Too many messages from this address. Try again shortly." },
      { status: 429 },
    );
  }

  try {
    // Imported lazily so the SDK isn't loaded on deployments without a key.
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);

    const { error } = await resend.emails.send({
      // Must be an address on a domain verified in Resend. The default is
      // Resend's shared test sender, which can only deliver to the account
      // owner — fine here, since the only recipient is Om.
      from: process.env.CONTACT_FROM_EMAIL ?? "onboarding@resend.dev",
      to: profile.email,
      replyTo: email,
      subject: `Portfolio — ${name}`,
      text: [
        `From: ${name} <${email}>`,
        "",
        message,
        "",
        "—",
        "Sent from the contact form on the portfolio site.",
      ].join("\n"),
    });

    if (error) {
      console.error("[contact] resend error:", error);
      return Response.json(
        { error: "Couldn't send that. Please email me directly." },
        { status: 502 },
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[contact] unexpected error:", error);
    return Response.json(
      { error: "Couldn't send that. Please email me directly." },
      { status: 500 },
    );
  }
}
