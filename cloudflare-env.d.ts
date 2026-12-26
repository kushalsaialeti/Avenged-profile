declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    ADMIN_EMAIL?: string;
    ADMIN_VERIFIER?: string;
    BUCKET?: R2Bucket;
  }
}
