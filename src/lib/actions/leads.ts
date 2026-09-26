"use server";

import { z } from "zod";
import type { FormState } from "@/lib/forms";
import { leadRepository } from "@/lib/repositories/leads";

const email = z
  .string()
  .trim()
  .min(1, "Email is required.")
  .email("Enter a valid email address.")
  .max(254);

/** Honeypot: real users leave it empty; bots usually fill it. */
const honeypot = z.string().max(0).optional();

const waitlistSchema = z.object({
  email,
  audience: z.enum(["shopper", "merchant", "developer"]),
  context: z.string().trim().max(200).optional(),
  source: z.string().trim().min(1).max(100),
  website: honeypot,
});

const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(100),
  email,
  topic: z.enum(["general", "business", "developers", "press", "security"]),
  message: z.string().trim().min(10, "Tell us a little more (at least 10 characters).").max(4000),
  website: honeypot,
});

function toFieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export async function joinWaitlist(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = waitlistSchema.safeParse({
    email: formData.get("email"),
    audience: formData.get("audience"),
    context: formData.get("context") || undefined,
    source: formData.get("source"),
    website: formData.get("website") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: "Please check the form.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    await leadRepository.save({
      kind: "waitlist",
      audience: parsed.data.audience,
      email: parsed.data.email,
      context: parsed.data.context,
      source: parsed.data.source,
      createdAt: new Date(),
    });
    return { status: "success", message: "You're on the list. We'll email you when there's news." };
  } catch {
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}

export async function sendContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = contactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    website: formData.get("website") || undefined,
  });

  if (!parsed.success) {
    return { status: "error", message: "Please check the form.", fieldErrors: toFieldErrors(parsed.error) };
  }

  try {
    await leadRepository.save({
      kind: "contact",
      name: parsed.data.name,
      email: parsed.data.email,
      topic: parsed.data.topic,
      message: parsed.data.message,
      createdAt: new Date(),
    });
    return {
      status: "success",
      message: "Thanks — your message has been received. We usually reply within a few business days.",
    };
  } catch {
    return { status: "error", message: "Something went wrong. Please try again in a moment." };
  }
}
