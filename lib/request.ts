export async function request<T = { ok: boolean }>(
  path: string,
  body?: unknown,
) {
  const file = typeof File !== "undefined" && body instanceof File;
  const res = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    cache: "no-store",
    headers: {
      "X-Portfolio": "1",
      ...(body && !file ? { "Content-Type": "application/json" } : {}),
    },
    body: file ? (body as File) : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data)
    throw new Error(
      data &&
        typeof data === "object" &&
        "error" in data &&
        typeof data.error === "string"
        ? data.error
        : "Could not reach the server. Please try again.",
    );
  return data as T;
}
export function track(action: string, value = 0, path = location.pathname) {
  try {
    if (
      !document.querySelector('.site[data-connected="true"]') ||
      location.search.includes("preview=1") ||
      navigator.doNotTrack === "1"
    )
      return;
    const session =
      sessionStorage.ksession ||
      (sessionStorage.ksession = crypto.randomUUID());
    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Portfolio": "1" },
      body: JSON.stringify({ path, session, action, value }),
      keepalive: true,
    }).catch(() => {});
  } catch {}
}
