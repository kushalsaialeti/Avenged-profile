# Kushal Aleti · Portfolio

A full-stack portfolio built with the Next.js App Router. I build custom solutions and agentic frameworks. My profile and project cards sit alongside a rotating dotted globe. It shows the current time and my availability in India, the Middle East and the United States, one region at a time. Visitors can choose a region, try live projects and explore the technical decisions behind them. The studio manages the public content, regional clocks, project actions and interactive features.

![Portfolio homepage with profile cards, a rotating dotted globe and the active region’s clock](docs/portfolio.jpg)

[Mobile preview](docs/mobile.jpg) · [Project showcase](docs/work.jpg) · [Preview on hover](docs/project-preview.jpg) · [Skills](docs/skills.jpg) · [Set up on Windows and Vercel](START-HERE.md) · [Verification and limitations](AUDIT.md)

## Local preview

Use Node.js 22.19 or later. Development was tested on Node 24.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). On Windows PowerShell, use `npm.cmd` if script execution is disabled. With no database URL the site renders its bundled content, lets visitors copy a message to send on LinkedIn and skips analytics. Set up the services before using the studio.

## Architecture

| Area | Implementation |
| --- | --- |
| Pages | Next.js 16, React 19, TypeScript. File-based routes under `app` with shared server rendering in `app/PublicPage.tsx`. |
| Visual design | Custom CSS, local fonts, Lucide icons and Next Image for bundled artwork. |
| Motion | GSAP, ScrollTrigger, Lenis, CSS 3D transforms and Three.js for the portrait effect. The site respects reduced motion. |
| Availability | A 3D globe projected onto Canvas with draggable rotation, keyboard controls and regional clocks using Intl. Availability is set by the owner. The times reflect local clock changes. |
| Work | Project screens scroll vertically beside a pinned description, highlights and technology list. Hover to preview a screen or open the gallery. Small screens and reduced motion keep each description with its preview. |
| Search and résumé | The navbar opens a cmdk search with Ctrl/⌘ K. The résumé page displays the published PDF with React-PDF, a stable share link and a download action. |
| Server | Node.js route handlers under `app/api` with Zod validation and private, uncached responses. |
| Database | Supabase PostgreSQL via Postgres.js. The private `portfolio` schema has row-level security and no public client access. |
| Owner login | Only the configured admin email can request a single-use code via Resend. The owner enters that code in the same browser. PostgreSQL stores the challenge and active session digests. |
| Enquiries | Stored in PostgreSQL before Resend sends a notification. The visitor is the reply-to address. Configure WhatsApp, LinkedIn, X.com and Google Meet booking URLs in **Identity & links**. Missing links use form requests, with meeting proposals recorded in the visitor’s time zone and UTC. |
| Media | Signed uploads from the studio directly to Cloudinary. The server verifies the asset through Cloudinary before storing its metadata and CDN link. Bundled demo files are in `public`. |
| Source and hosting | GitHub and a standard Next.js deployment on Vercel or another Node host. No Cloudflare runtime bindings are required. |

## Project map

- `app/page.tsx`, `app/work/[slug]/page.tsx` and `app/blog/[slug]/page.tsx` are the home and detail routes. About, work, services, contact, résumé, blog and uses have their own pages.
- `app/Portfolio.tsx`, `app/Portrait.tsx`, `app/WorkHours.tsx` and `app/SkillStack.tsx` control the visitor experience.
- `app/globals.css`, `app/showcase.css` `app/skills.css` and `app/polish.css` contain the public styles.
- `lib/portfolio.ts` contains starting content. After the first publish the database takes precedence.
- `app/admin` holds sign-in, the editor, mobile preview, publishing, revision history, analytics, media and enquiries.
- `lib/admin.ts`, `lib/mail.ts`, `lib/media.ts`, `lib/http.ts` and `lib/server.ts` hold server logic.
- `supabase/migrations` defines the database. `scripts` contains setup commands.

## Globe and skill artwork

The globe in `app/globe.ts` uses a local land grid in `app/land.ts` sampled from [Natural Earth](https://www.naturalearthdata.com/) through [world-atlas](https://github.com/topojson/world-atlas). The map needs no external tiles or API key. Auto-rotation pauses off screen and under reduced motion. Select a region or use the arrow keys on the globe to focus a city.

`app/Tech.tsx` pairs names with local SVGs from [Simple Icons](https://simpleicons.org/) ([license](public/licenses/simple-icons.md)), illustrative Lucide icons or an owner-selected image. The names remain visible when icons are disabled.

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
