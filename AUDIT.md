# Migration checks · 26 December 2026

## Changes and verification

| Area | Result |
| --- | --- |
| Runtime | The production build contains file-based App Router pages, dynamic project and article pages, and Node route handlers. The previous Vinext, Workers, D1 and R2 setup is no longer required. |
| Public site | Chromium checks at 320, 390, 820, 1024, 1366 and 1440 pixels confirmed the introduction and availability clocks fit within the tested first screens. Detail pages, contact and studio login were checked at 360 pixels and desktop width. |
| Navigation | Tested mobile navigation, scroll to Work and Skills, keyboard selection of a skill, US city switching and a reduced-motion page load. |
| Identity | Tested incorrect passwords, the code request cooldown, challenge binding, single use, expiry, the five-attempt limit and the required second step. The six-digit code is verified against a keyed digest. |
| Sessions | Checked production cookie flags and database expiry for seven and 21 days. Tested an absent device cookie, replacement by another sign-in, stale logout, explicit logout and server-side expiration. Replaced sessions fail API authorization immediately. Open studio tabs also check again when visible and once a minute. |
| Editing | Verified a private draft, protected previews, public publishing, revision retrieval, conflicting edits, malformed content rejection and a JSON backup round trip. Publishing reports missing media. |
| Contact and analytics | Verified contact capture, reply-to, rejected spam fields, failed notification handling, the leads inbox, status changes and activity totals. |
| Uploads | Verified size limits, server-signed fields, tampered ticket rejection, metadata verification, public redirect, deletion and protection for media in use. |
| Request origin | Corrected valid local submissions being rejected when Next built its internal URL with another hostname. Cross-origin submissions are still rejected. |
| Dependencies | The npm audit run reported zero known vulnerabilities in the locked dependencies. This result is specific to the time of the check. |

## How to reproduce

Run `npm ci`, `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`. Without a test database, the public route tests run and the PostgreSQL suite skips.

For the integration suite, use a **disposable local PostgreSQL instance** whose test account can create databases. Set `TEST_DATABASE_URL` in the test shell. It must use the loopback host 127.0.0.1. The suite creates and drops a randomly named database using that connection. The normal application DATABASE_URL is never the integration test target.

```powershell
$env:TEST_DATABASE_URL = 'postgres://testowner@127.0.0.1:5432/postgres'
npm.cmd test
Remove-Item Env:TEST_DATABASE_URL
```

The example assumes local authentication has already been configured for the test account. The automated suite uses a temporary Next production server and substitutes local email and media responses in the test process. The browser checks were performed separately in Chromium.

A fresh install, ESLint, type generation, TypeScript, the production build, the full PostgreSQL test suite and the dependency audit passed. The setup script also passed password verification, overwrite protection and rotation checks. npm warns that ESLint 9 is deprecated. The locked React, accessibility and import lint plugins declare support through ESLint 9, so the development toolchain stays on that major for now.

## Operating limits

- No live Supabase migration, Resend delivery, Cloudinary upload or Vercel deployment was performed during these checks. Use the [setup checklist](START-HERE.md) to verify the configured accounts.
- The owner limit applies to a single active browser session across the database. Multiple tabs in the same browser profile share cookies. The device cookie is a browser credential and provides no hardware attestation.
- The sign-in flow uses custom owner authentication backed by Supabase PostgreSQL. Credential rotation uses the setup script. Save edits before logging in elsewhere.
- Rate limits use Vercel-provided address headers on Vercel. Other hosts use a shared fallback bucket. Configure trusted client addressing if moving to another proxy.
- Media is public. The server verifies uploads before registering them. A browser closed after transfer but before confirmation may leave an unregistered Cloudinary asset. Check the Cloudinary library before removing orphan files.
- Analytics events expire during subsequent visits after 90 days. Enquiries remain until an owner deletes them. Failed notification emails are flagged in the studio. There is no background email retry queue.
- The first screen was checked for visual fit. No timed comprehension study with visitors was performed.
