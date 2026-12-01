/**
 * POST /api/contact
 *
 * Persists a contact request and queues a Resend notification to the inbox.
 * Never reveals whether the inbox is monitored. Honeypot field is checked
 * server-side; a filled website field silently rejects (bot protection).
 */

import { createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { contactSchema, fieldErrorsFrom } from "@/lib/contact-schema";


export async function POST(request: Request) {
  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the form and try again.", {
      fieldErrors: fieldErrorsFrom(parsed.error),
    });
  }

  const d = parsed.data;

  // Honeypot: a filled website field means a bot — reject silently.
  if (d.website && d.website !== "") {
    return ok({ id: "honeypot" });
  }

  const svc = createServiceClient();
  if (!svc) {
    return fail("unavailable", "The contact service is not available on this deployment.", {
      status: 503,
    });
  }

  const config = getConfigSafe();

  const { data, error } = await svc
    .from("contact_requests")
    .insert({
      name: d.name,
      email: d.email,
      business_name: d.company || null,
      message: d.message,
      status: "new",
    })
    .select("id")
    .single();

  if (error) {
    return fail("server_error", "Could not save your message.");
  }

  // Queue a Resend notification (best-effort — never blocks the response).
  if (config.resend) {
    await sendContactEmail(config.resend.apiKey, config.resend.fromEmail, config.contactInbox, d).catch(
      () => undefined,
    );
  }

  return ok({ id: data.id as string });
}

async function sendContactEmail(
  apiKey: string,
  fromEmail: string,
  inbox: string,
  d: { name: string; email: string; company?: string; topic: string; message: string },
): Promise<void> {
  await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: inbox,
      subject: `[Pixelise contact] ${d.topic} — from ${d.name}`,
      html: [
        `<h3>New contact request</h3>`,
        `<p><strong>Name:</strong> ${escapeHtml(d.name)}</p>`,
        `<p><strong>Email:</strong> ${escapeHtml(d.email)}</p>`,
        d.company ? `<p><strong>Company:</strong> ${escapeHtml(d.company)}</p>` : "",
        `<p><strong>Topic:</strong> ${escapeHtml(d.topic)}</p>`,
        `<p><strong>Message:</strong></p><pre>${escapeHtml(d.message)}</pre>`,
      ].join(""),
    }),
  });
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    c === "&" ? "&amp;" : c === "<" ? "&lt;" : c === ">" ? "&gt;" : c === '"' ? "&quot;" : "&#39;",
  );
}
