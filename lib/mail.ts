import "server-only";
import { z } from "zod";

type Letter = { to: string; subject: string; text: string; reply_to?: string };

export function mailReady() {
  const from = process.env.RESEND_FROM?.trim();
  if (!process.env.RESEND_API_KEY?.trim() || !from || /[\r\n]/.test(from))
    return false;
  // Resend accepts an email address or a display name followed by <address>.
  const address = from.match(/^[^<>]*<([^<>]+)>$/)?.[1] ?? from;
  return z.email().safeParse(address).success;
}

export async function sendMail(letter: Letter, id: string) {
  if (!mailReady()) throw new Error("Email configuration incomplete");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.RESEND_API_KEY,
      "Idempotency-Key": id,
    },
    body: JSON.stringify({ ...letter, from: process.env.RESEND_FROM?.trim() }),
  });
  if (!res.ok) {
    console.error("Resend rejected email delivery. HTTP status", res.status);
    throw new Error("Delivery failed");
  }
  if (!(await res.json()).id) throw new Error("Delivery failed");
}
