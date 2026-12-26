# Kushal Aleti portfolio

[Start here on Windows](START-HERE.md) · [Review and test results](AUDIT.md)

This portfolio uses Vinext, React, TypeScript, Cloudflare D1 and R2. The main visitor pages are server-rendered. Client-side motion uses GSAP, ScrollTrigger, Lenis and a separate Three.js module with a Canvas 2D projection fallback.

## Run locally

Use Node.js 22.19+ and npm. The setup command prompts for your email and generates a password. Save it when shown. Keep the server on loopback.

```sh
npm ci
npm run admin:setup
npm run dev
```

Visit [the homepage](http://127.0.0.1:5173/), [Skills](http://127.0.0.1:5173/#skills) or [Studio](http://127.0.0.1:5173/admin). The public pages work without admin setup. The admin area stays locked until configured. Select any circuit board or use the named controls for each skill. The Up and Down arrows move between controls. System reduced motion and the studio motion setting disable the scroll effects.

## Manage content

Open /admin as the site owner. Use Hero & buttons for availability and homepage copy, Identity & links for your portrait, profile and links, and Services & prices for optional numeric INR and USD starting rates. If both prices are blank the visitor sees a quote request. Review delivery and response commitments before enabling public access.

Select an item, edit it and use Apply changes. Save draft writes all current edits to the database. Preview saves pending edits first and opens an owner-only mobile or desktop preview. Publish updates the content for the current site audience. A draft remains separate from the last published version. History can load previous versions for review before republishing. A stale editor will receive a conflict instead of overwriting a newer revision.

Homepage sections can be reordered, hidden and restored. New custom sections support a title, label, description, image and link. Project and article slugs are stable URLs. Remember to update any links to a removed or renamed project. Public media uploads accept JPG, PNG, WebP, AVIF, GIF, WebM, MP4 or PDF up to 12 MB. Files can be viewed by anyone with site access and the asset URL. Upload only media intended for visitors. Deleting media is permanent and can affect older versions. The content export includes links, not binary media or the leads database.

The original photograph is displayed through a fitted SVG mask in the hero. Newly uploaded photos use a circular frame. Set the photo field to /kushal.jpeg to restore the fitted original. The project covers are illustrations, replaceable in Projects.

## Leads

Direct contact and the service questionnaire post to /api/contact. The leads inbox stores the form, optional brief and follow-up status. Reply by email opens your own email app. No external mail service sends notifications or automatic replies. Review the inbox regularly. A booking link and WhatsApp link appear only when configured. The analytics view uses session counts and approximate scroll and section activity. Events are limited by the visitor's browser settings.

## Cloudflare configuration

This GitHub copy is independent of the original hosted site. Local D1 and R2 use simulated bindings. No Cloudflare credentials are needed for local development. The build uses a placeholder D1 ID and local storage names. For a hosted Worker, configure the actual D1 database ID and name and the R2 bucket name in the binding configuration in vite.config.ts before building. Keep the binding names DB and BUCKET. Apply the migrations in drizzle/ in order using the configuration for that database. Build with npm run build. The Worker configuration is generated in dist/server/wrangler.json.

Configure ADMIN_EMAIL and ADMIN_VERIFIER as secrets for that Worker. For a separate production login, run the setup command in a fresh private checkout, save the generated password in a password manager and copy the two values from the ignored .dev.vars file into the Worker secrets. The verifier is a salt and hash. Never put the plaintext password into the Worker environment, a public variable or a commit. Use HTTPS. Email identifies the single owner and does not send a verification message. Changing the secrets invalidates sessions on that deployment.

The app relies on the Workers runtime, D1 and R2. Importing this repository into a standard Vercel project would require a separate runtime and storage adaptation. No production data, hosted secrets or prior uploads are bundled here.

## Verification

```sh
npm run typecheck
npm run lint
npm audit
npm run build
npm test
```

The integration suite runs the built Worker with isolated storage and a fresh test account. Run the build again after edits. For schema changes, update db/schema.ts and run npm run db:generate. Review the generated SQL and keep previously applied migrations unchanged.
