import "server-only";
type Letter = { to: string; subject: string; text: string; reply_to?: string };
export function mailReady() {
  return !!(process.env.RESEND_API_KEY && process.env.RESEND_FROM);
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
    body: JSON.stringify({ ...letter, from: process.env.RESEND_FROM }),
  });
  if (!res.ok || !(await res.json()).id) throw new Error("Delivery failed");
}
