import postgres from "postgres";
export function connect(url) {
  if (!url) throw new Error("Configure the Supabase PostgreSQL connection.");
  const target = new URL(url);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(target.hostname);
  const ca = process.env.SUPABASE_CA_PEM?.replaceAll("\\n", "\n");
  const ssl = local
    ? false
    : { rejectUnauthorized: true, ...(ca ? { ca } : {}) };
  return postgres(url, {
    prepare: false,
    ssl,
    max: 3,
    connect_timeout: 8,
    idle_timeout: 15,
    max_lifetime: 60 * 15,
  });
}
