# Portfolio audit

Reviewed the exported version 2 application and tested the changes locally on Linux with Node.js 24, Chromium and Cloudflare Workers emulation. The test data and credentials are disposable.

## Findings and changes

| Area | What changed | How it was checked |
| --- | --- | --- |
| Admin access | The old development server automatically granted owner access. Both development and production now require an owner email and a generated password. The Worker checks the session before loading the studio, drafts or private API data. | Signed out requests to studio, analytics, revision history and editing routes received 403. A wrong password received 401. Valid credentials opened the dashboard. |
| Session management | A fresh random cookie identifies each session. D1 stores its digest, with an eight-hour lifetime. Logout removes the record. The production cookie is Secure, HttpOnly, SameSite Strict and host-only. Admin and preview responses request private, no-store caching. | The compiled Worker passed cookie checks, logout with replay of the old cookie, and simulated expiry. |
| Login and form handling | Added a login limit of eight attempts per IP per fixed 15-minute window, origin checking, and explicit POST form methods so disabled JavaScript cannot place a password or enquiry into the URL. | Cross-origin login was rejected and a ninth attempt in a test window returned 429. |
| Skills and movement | Replaced static skill tabs with a layered circuit board. Each layer uses the same editable skill list as the résumé. Added navigation, keyboard controls, scroll-linked assembly, section lines, project reveals and hero movement. Native effects remain functional independently of GSAP. | Switched skills, navigated by keyboard and changed motion preferences. Fixed a clipped heading after switching to reduced motion. Checked widths of 320, 390, 820, 950, 1024, 1101, 1280 and 1440 pixels. |
| Studio and data | Updated validation and request types. Kept the separation between public, draft and preview content. Corrected time-dependent dashboard calculations. | Saved a draft, checked preview isolation, confirmed a stale save returned 409, submitted a contact request, checked the inbox, and uploaded, retrieved and removed a local media file. |
| Dependencies | Updated the framework, React, Vite, Cloudflare tooling and validation packages. Scoped npm overrides pin patched esbuild and fflate versions used by development tools. | The initial npm audit reported 37 findings including four critical. The updated lockfile reported zero known advisories on the final audit. Recheck as advisories change. |

## Checks and limits

- A clean npm install, TypeScript check, production build and integration tests passed. ESLint reported zero errors and 15 image optimization warnings. The portfolio still serves local and CMS files through ordinary image elements. Check actual image sizes and caching on the production host before choosing an image service.
- All 16 seeded visitor routes responded successfully. An unknown project returned 404. The login screen and named controls were checked in Chromium. Physical phones, Safari, Firefox, real network latency and live hosting were outside this test.
- Run `npm run build` followed by `npm test` for the isolated Worker suite. It provisions temporary storage, applies both SQL migrations and exercises the production authentication code without production secrets.
- This is a single-owner login. Password rotation is performed from the owner's terminal. There is no public registration, email delivery, password recovery via email or second factor.
- No production storage, existing hosted site or Vercel deployment was changed. Run the setup in [START-HERE.md](START-HERE.md) for local use. See [README.md](README.md) for hosting requirements.
