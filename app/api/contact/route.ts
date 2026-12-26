import { randomUUID } from "node:crypto";
import { z } from "zod";
import { route, fail, ok, limited } from "@/lib/http";
import { db, current } from "@/lib/server";
import { sendMail } from "@/lib/mail";
const schema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(254),
  message: z.string().trim().min(5).max(4000),
  topic: z.string().trim().max(160),
  budget: z.string().max(160),
  brief: z.string().max(3000),
  website: z.literal(""),
});
export const POST = route(
  async (req, body) => {
    const parsed = schema.safeParse(body);
    if (!parsed.success)
      return fail(
        "Check your contact details and enter a message of at least five characters.",
      );
    if (await limited(req, "contact", 10))
      return fail("Too many messages. Try again later.", 429);
    const { name, email, message, topic, budget, brief } = parsed.data;
    if ((await current()).content.settings.showForm === "no")
      return fail("The contact form is disabled.", 403);
    const sql = db(),
      id = randomUUID();
    await sql`insert into portfolio.leads(id,created,name,email,message,topic,budget,brief)
 values(${id},${Date.now()},${name},${email},${message},${topic},${budget},${brief})`;
    // The inbox remains authoritative if the email provider is unavailable.
    try {
      const to = process.env.CONTACT_TO || process.env.ADMIN_EMAIL;
      if (!to) throw new Error("Recipient missing");
      await sendMail(
        {
          to,
          reply_to: email,
          subject: "New portfolio enquiry",
          text: [name, email, topic, budget, brief, message]
            .filter(Boolean)
            .join("\n\n"),
        },
        "enquiry-" + id,
      );
      await sql`update portfolio.leads set notified=true where id=${id}`;
    } catch {
      console.warn("Enquiry saved. Email notification unavailable.");
    }
    return ok();
  },
  { max: 40000 },
);
