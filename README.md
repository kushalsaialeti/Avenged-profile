# Kushal Aleti · Portfolio

A full-stack portfolio built with the Next.js App Router. The opening screen introduces my work through two problems I’ve solved, tracking stock by colour for Blush & Bae and filtering a catalogue of 74,128 products for IntentCart. Visitors can explore project decisions, read engineering notes and send a project brief.

![Portfolio homepage with an interactive portrait, project links and three regional clocks](docs/portfolio.jpg)

[Mobile preview](docs/mobile.jpg) · [Set up on Windows and Vercel](START-HERE.md) · [Verification and limitations](AUDIT.md)

## Local preview

Use Node.js 22.19 or later. Development was tested on Node 24.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` if script execution is disabled. With no database URL the site renders its bundled content, offers a LinkedIn contact link and skips analytics. Set up the services before using the studio.

## Architecture

| Area | Implementation |
| --- | --- |
| Pages | Next.js 16, React 19, TypeScript. File-based routes under `app` with shared server rendering in `app/PublicPage.tsx`. |
| Visual design | Custom CSS, local fonts, Lucide icons and Next Image for bundled artwork. |
| Motion | GSAP, ScrollTrigger, Lenis, CSS 3D transforms and Three.js for the portrait effect. The site respects reduced motion. |
| Availability | Browser Intl clocks for Kolkata, New York and Dubai. US and Middle East cities are selectable. Clocks indicate local time, without implying live online status. |
| Server | Node.js route handlers under `app/api` with Zod validation and private, uncached responses. |
| Database | Supabase PostgreSQL via Postgres.js. The private `portfolio` schema has row-level security and no public client access. |
| Owner login | A custom email and password check followed by a single-use code emailed via Resend. PostgreSQL stores the challenge and active session digests. |
| Enquiries | Stored in PostgreSQL before Resend sends a notification. The visitor is the reply-to address. |
| Media | Signed uploads from the studio directly to Cloudinary. The server verifies the asset through Cloudinary before storing its metadata and CDN link. Bundled demo files are in `public`. |
| Source and hosting | GitHub and a standard Next.js deployment on Vercel or another Node host. No Cloudflare runtime bindings are required. |

## Project map

- `app/page.tsx`, `app/work/[slug]/page.tsx` and `app/blog/[slug]/page.tsx` are the home and detail routes. About, work, services, contact, résumé, blog, lab and uses have their own pages.
- `app/Portfolio.tsx`, `app/Portrait.tsx`, `app/WorkHours.tsx` and `app/SkillStack.tsx` control the visitor experience.
- `app/globals.css`, `app/showcase.css` and `app/skills.css` contain the public styles.
- `lib/portfolio.ts` contains starting content. After the first publish the database takes precedence.
- `app/admin` holds sign-in, the editor, mobile preview, publishing, revision history, analytics, media and enquiries.
- `lib/admin.ts`, `lib/mail.ts`, `lib/media.ts`, `lib/http.ts` and `lib/server.ts` hold server logic.
- `supabase/migrations` defines the database. `scripts` contains setup commands.

## API paths

| Path under /api | Method | Purpose |
| --- | --- | --- |
| login, verify, logout | POST | Start a challenge, verify it, end the current session |
| session, studio, stats, revision/[id] | GET | Check access and read owner data |
| save, lead | POST | Save or publish a version and update enquiries |
| upload, upload/complete, remove | POST | Sign, confirm and delete media |
| media/[id] | GET | Redirect a public file to the Cloudinary CDN |
| contact, track | POST | Receive enquiries and record first-party visit events |

## Development checks

```sh
npm run lint
npm run typecheck
npm run build
npm test
npm audit
```

Run the production build before the tests. The full integration suite is opt-in and uses a disposable local PostgreSQL database. See [AUDIT.md](AUDIT.md).
