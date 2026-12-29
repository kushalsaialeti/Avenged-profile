# Run the portfolio and connect the services

## 1. Open your existing project in VS Code

Run these commands in PowerShell. If `git status` lists changes you want to keep, commit or stash those changes before pulling.

```powershell
Set-Location 'D:\portfolioks\Avenged-profile'
git status
git switch main
git pull --ff-only origin main
node --version
npm.cmd ci
code .
npm.cmd run dev
```

Use Node.js 22.19 or newer. The `.cmd` launcher works in PowerShell without changing the machine’s script policy. If you have no local clone, run `git clone https://github.com/kushalsaialeti/Avenged-profile.git` inside your preferred parent folder first. A ZIP download can also be extracted and opened directly. Skip Git commands in an extracted ZIP.

Visit [the portfolio](http://localhost:3000). The public preview works without accounts. Stop the server with Ctrl+C before changing the environment file.

## 2. Configure the server

Create the local environment file once. Keep it private and out of Git.

```powershell
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm.cmd run admin:setup
code .env.local
```

Enter the one email address allowed to access the studio. The command saves that address and a random session secret in `.env.local`. Copy both values to the host’s private environment settings. If you already have `ADMIN_EMAIL` and `AUTH_SECRET`, you can keep them. The studio ignores the old `ADMIN_VERIFIER` setting. Switching to email codes invalidates previous sessions and pending codes.

| Variable | Value to provide |
| --- | --- |
| DATABASE_URL | A dedicated [Supabase](https://supabase.com/dashboard) project’s PostgreSQL URI. In Connect, use the transaction pooler URI for serverless runtime connections. Insert the URL-encoded database password. |
| MIGRATION_DATABASE_URL | Optional direct or session-pooler PostgreSQL URI for the same database, using its owner. Keep this on the machine that runs migrations. |
| SUPABASE_CA_PEM | Optional trusted CA certificate from the database project if its direct connection needs a custom CA. Use literal `\n` between lines. |
| ADMIN_EMAIL, AUTH_SECRET | One owner address and the secret from the setup command. Keep these server-side. |
| RESEND_API_KEY | A sending key from [Resend](https://resend.com/api-keys). |
| RESEND_FROM | An address on a [verified sending domain](https://resend.com/domains), for example `Portfolio <hello@yourdomain.com>`. |
| CONTACT_TO | Optional recipient for enquiries. Defaults to ADMIN_EMAIL. |
| CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET | The cloud name and API credentials for the same product environment in [Cloudinary](https://console.cloudinary.com/). |
| APP_ORIGIN | Optional canonical HTTPS origin, such as `https://yourdomain.com`. Leave blank locally and on dynamic preview URLs. If set, form submissions must come from this origin. |

These are server settings. Keep the original variable names without a `NEXT_PUBLIC_` prefix. The app uses Supabase PostgreSQL and a custom owner login. Supabase Auth, browser keys, separate Express hosting and unsigned upload presets are unnecessary.

## 3. Apply the schema and test locally

```powershell
npm.cmd run db:check
if ($LASTEXITCODE -eq 0) { npm.cmd run db:migrate }
```

The check runs a read-only connection test on DATABASE_URL and any separate migration URI. It reports which file supplies each variable without displaying the URL. The commands use the Next.js development environment by default. An empty `DATABASE_URL=` in `.env.local` takes priority over a value in `.env`. Fill in that line or remove the blank override. Check shell variables and `.env.development.local` too if the reported source differs from what you expect.

For local use, copy the **Session pooler** URI from **Connect** in your Supabase project into DATABASE_URL. Replace the password placeholder with the URL-encoded database password. You can leave MIGRATION_DATABASE_URL and SUPABASE_CA_PEM blank for this setup. Keep connection strings private.

After the migration succeeds, run `npm.cmd run dev` once. If Next already lists a server for this folder, use its URL. To restart, press Ctrl+C in the terminal running the original server first.

The migration targets MIGRATION_DATABASE_URL when supplied and otherwise uses DATABASE_URL. It creates the private portfolio schema. Alternatively, run the SQL in [the migration](supabase/migrations/202612260001_portfolio.sql) through the Supabase SQL Editor under the same database owner used at runtime.

1. Open [the studio](http://localhost:3000/admin) and enter the configured admin email. Other addresses are rejected. Open the code from Resend and enter its six digits in the same browser. Codes expire after 10 minutes and allow five incorrect guesses. Wait 30 seconds between requests.
2. Leave **Remember me** clear for a fixed seven-day session or select it for 21 days. Every new login needs a code. Completing verification in another browser replaces the current session. Save unfinished edits before switching devices.
3. Open **Hero & buttons**, edit some text, and select **Save draft**. Check the preview and the public page separately. Select **Publish** when ready.
4. Upload a small image under **Media library**. Open its link, then use it on a draft. The limit is 12 MB per file. Supported files are JPG, PNG, WebP, AVIF, GIF, MP4, WebM and PDF. Confirm that your Cloudinary account allows PDF delivery before linking a résumé. Uploaded media is public, even when linked only in a draft.
5. Submit a test message through **Contact**. Check both **Leads inbox** and the notification mailbox. If notification delivery fails, the studio retains the enquiry and marks the failed alert.

To change the owner inbox or rotate the session secret, use `npm.cmd run admin:setup -- --rotate`. Update `ADMIN_EMAIL` and `AUTH_SECRET` on the host and restart or redeploy. Previous sessions and pending codes will stop working there.

If sign-in returns HTTP 503, run `npm.cmd run db:check` and check the Resend settings. Use a full email address on a verified sending domain for `RESEND_FROM`. A display name alone cannot send a code. This sender is separate from `ADMIN_EMAIL`, the only recipient of sign-in codes.

### Manage the public site in /admin

Start with **Save draft**, review both preview sizes, then choose **Publish**. Use **History** to load an earlier version into the editor.

| To change | Studio controls |
| --- | --- |
| Headline and availability | **Hero & buttons** edits the headline, introduction, status and links. The ring around the profile photo is green when available. Turning availability off makes the ring amber and overrides every city. Availability means willingness to work across that region, independent of its current time. |
| Hero interaction | In **Globe settings**, choose the size, dot colours, rotation speed, seconds per region, clock format, status messages, location markers and layout on mobile. The globe shows one clock at a time. **Theme** controls site-wide motion. |
| Time zones | **Globe time zones** starts with India (Kolkata), the Middle East (Dubai) and the United States (New York). Edit a row to set its heading, city, IANA zone, short label, coordinates, availability and optional custom messages. Local clocks and UTC offsets reflect seasonal changes. Use a year-round short label such as ET for New York. |
| Rotation order | Drag or use the arrow buttons in **Globe time zones**. The first three visible rows appear by default. Other rows remain saved. To include more or fewer, change **Time zones in rotation** in **Globe settings**. |
| Contact buttons | Open **Contact page** to edit the form, switch individual channels on or off and change their labels. Enter your full LinkedIn and X.com profile URLs, a WhatsApp link starting with `https://wa.me/` followed by the international number in digits, and a public appointment booking URL for a schedule with Google Meet enabled. Save and publish the links. |
| Reply and meeting requests | With the contact form enabled, a channel without a link lets the visitor request a reply or propose a meeting time. The inbox and email notification include their preference. Confirm proposed meetings manually and send the Meet link. |
| Skill artwork | **Skills** edits each layer and its comma-separated technologies. In **Skill icons**, enter the matching technology name and a public image URL or a PNG from **Media library**. The same override appears on project technology lists. |
| Live demos | **Projects** → **Live project URL** accepts the deployed site. Enable **Show live project link** and optionally set a custom label. Leave the URL empty for private projects. The case study is a separate action. |
| Project screens | In **Projects**, add screenshots to **Gallery**, one URL per line. The first image opens the gallery. Enable **Allow live preview** only for HTTPS apps that support embedding. Visitors can still open the live site in a separate tab. |
| Project showcase | Under **Projects**, set a tagline, accent colour, stack and highlights for each project. **Site features** controls pinned details, the eye cursor and interactive previews. Edit **View project** for the text around the eye and **Built with** for the technology heading under **Public labels**. |
| Résumé | Upload a PDF in **Identity & links → Résumé PDF** or select an existing PDF. Save a draft, preview it, then publish. The share button links to the published résumé page. Downloads use the PDF itself. Leave the field blank to display the empty message, or turn off the page in **Site features**. |
| Search | Use the navbar search or Ctrl/⌘ K to find pages, projects, technologies and posts. **Site features** can disable search. |
| Main menu | Home and the first three visible links appear in the bar. Drag rows in **Navigation** to change which links go under **More**. Edit the More label in **Public labels**. |
| Homepage and links | **Homepage sections**, **Navigation**, **Page copy** and **Footer links** control order, labels, links and calls to action. Check custom links after hiding pages. |
| Public text and search previews | **Public labels** edits headings, prompts and buttons for the hero, work, writing, résumé and search. Use **Search metadata** for page titles and descriptions, **Identity & links** for the homepage defaults and browser icon, and individual projects or posts for their own metadata. |
| Enquiries and pricing | Edit **Project brief** questions and match their project types under **Services & prices**. **Site features** can turn off the planner, contact form or pricing. |
| Public features | **Site features** controls optional pages, filters, project buttons, skill layers, technology icons, scrolling effects, analytics and other interactions. Disabled optional pages return 404. |

Account credentials and email, database and storage keys stay in the server environment. This update uses the existing database schema. Older content receives defaults for missing controls. The original starter headline and introduction upgrade automatically when unchanged. Review custom copy and project URLs in the preview.

## 4. Carry over optional changes from the previous site

The repository includes the refreshed portfolio copy and bundled artwork. If the old studio has additional edits, open its **History** and choose **Export content**. In the new studio use **History → Load backup**, choose your own `portfolio-content.json`, then save a draft. The export includes the old hero settings, so review them before publishing. Re-upload any old hosted assets through **Media library** and replace their links. The editor checks linked media before publishing.

This import covers editorial content. Historical enquiries, analytics, revisions, passwords, sessions and binary media are separate from the JSON export. Keep the old site and database available until any records you need have been transferred and checked.

## 5. Deploy to Vercel

1. Import [Avenged-profile](https://github.com/kushalsaialeti/Avenged-profile) into [Vercel](https://vercel.com/new). Choose the repository root, Next.js preset, Node 24 and branch `main`.
2. Use the standard Next.js build and output settings. Remove any old Vite, Workers, static export or `dist` overrides.
3. Add the server variables from step 2 to the deployment’s environment settings. The migration URI can stay local. Use a separate database and credentials for preview environments to avoid publishing test data or replacing the production session.
4. Apply the production migration once, then deploy. Recheck the owner login, contact email, media delivery and a draft preview on the deployed origin before moving a domain.

If a domain redirects to a different host, set APP_ORIGIN to the final origin or leave it blank to use the incoming host. Production cookies require HTTPS. For local development use localhost.

### “Database setup is incomplete” on Vercel

This message means the running deployment has no value for `DATABASE_URL`. The public site can still display starter content. The login request stops before it tries to connect to PostgreSQL.

1. In the Vercel project serving your domain, open **Settings → Environment Variables** and select **Production**. Values in your local `.env.local` stay on your machine.
2. Add `DATABASE_URL` as a secret. Use the **Transaction pooler** URI from Supabase **Connect** with the URL-encoded database password. Keep the pooler username and port from that URI. If your connection needs the Supabase CA, include `SUPABASE_CA_PEM` as described in step 2.
3. For sign-in, set `ADMIN_EMAIL`, a private random `AUTH_SECRET` of at least 32 characters, `RESEND_API_KEY` and `RESEND_FROM`. Never give these variables a `NEXT_PUBLIC_` prefix. Keep `MIGRATION_DATABASE_URL` local.
4. Save the settings and [redeploy](https://vercel.com/docs/environment-variables/managing-environment-variables) the production commit. Wait for **Ready**, then open `/admin` on the production domain. An older deployment URL still uses its original environment.

### Homepage 500 and login 503 with `getaddrinfo ENOTFOUND`

If Vercel **Logs** names a host like `db.<project-ref>.supabase.co`, the deployment has a database URL but cannot resolve the direct host. In Supabase **Connect**, select **Transaction pooler** and copy the complete [shared pooler URI](https://supabase.com/docs/guides/database/connecting-to-postgres). Its username is `postgres.<project-ref>`, its hostname ends in `.pooler.supabase.com`, and its port is `6543`. Changing just the port leaves the direct hostname in place.

Replace the password placeholder with the URL-encoded database password. Save the URI as the Production `DATABASE_URL` secret and redeploy the same commit. Verify the homepage loads before requesting an admin code. The portfolio’s public domain belongs in neither the database host nor the database username.
