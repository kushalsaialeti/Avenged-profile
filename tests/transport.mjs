// Loaded only by the integration test's child process. Never use live provider keys here.
import { appendFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
const upstream = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input.url ?? input);
  if (url.hostname === "api.resend.com") {
    const message = await new Request(input, init).json();
    if (message.reply_to === "failure@example.test")
      return new Response(null, { status: 503 });
    appendFileSync(process.env.TEST_OUTBOX, JSON.stringify(message) + "\n", {
      mode: 0o600,
    });
    return Response.json({ id: randomUUID() });
  }
  if (url.hostname === "api.cloudinary.com") {
    if (url.pathname.endsWith("/destroy"))
      return Response.json({ result: "ok" });
    const id = decodeURIComponent(url.pathname.split("/upload/")[1]);
    return Response.json({
      public_id: id,
      resource_type: "image",
      format: "webp",
      bytes: 400,
      secure_url:
        "https://res.cloudinary.com/test/image/upload/" + id + ".webp",
    });
  }
  return upstream(input, init);
};
