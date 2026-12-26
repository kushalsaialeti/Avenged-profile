# Open the portfolio on Windows

Use Git, VS Code and Node.js 22.19 or newer. The following PowerShell commands put the repository on your D drive. Pick another parent folder if you prefer.

```powershell
Set-Location D:\
git clone https://github.com/kushalsaialeti/Avenged-profile.git
Set-Location .\Avenged-profile
code .
```

If you downloaded the ZIP, extract it and open the folder containing package.json in VS Code. Skip the clone commands. In the VS Code terminal, run

```powershell
npm.cmd ci
npm.cmd run admin:setup
npm.cmd run dev
```

Enter your own email at the setup prompt. Save the generated password immediately in your password manager. Setup prints it once. Confirm the local database migrations if asked. After the first setup, run just the last command to start the site.

- Open [the portfolio](http://127.0.0.1:5173/) or [the 3D skills section](http://127.0.0.1:5173/#skills).
- Sign in to [the local studio](http://127.0.0.1:5173/admin) using that email and password.
- Stop the server with Ctrl+C. Use `npm.cmd run admin:setup -- --rotate` and restart to change the owner email or replace a lost password. This invalidates old sessions on the updated instance.

## Editing guide

| What to change | File |
| --- | --- |
| Homepage, navigation and project sections | [app/Portfolio.tsx](app/Portfolio.tsx) |
| Default text, project data and skills | [lib/portfolio.ts](lib/portfolio.ts) |
| Interactive layers and their appearance | [app/SkillStack.tsx](app/SkillStack.tsx) and [app/skills.css](app/skills.css) |
| Page styling | [app/showcase.css](app/showcase.css) and [app/globals.css](app/globals.css) |
| Scroll effects | [app/scroll-scenes.ts](app/scroll-scenes.ts) and [app/experience.ts](app/experience.ts) |
| Portrait and project art | [app/Portrait.tsx](app/Portrait.tsx), [app/ProjectGraphic.tsx](app/ProjectGraphic.tsx) and public/ |
| Contact form | [app/Contact.tsx](app/Contact.tsx) |
| Sign-in and admin dashboard | [app/admin/Login.tsx](app/admin/Login.tsx) and [app/admin/Studio.tsx](app/admin/Studio.tsx) |
| Server endpoints | `app/api/[...parts]/route.ts` |
| Database and authentication | [db/schema.ts](db/schema.ts), [lib/server.ts](lib/server.ts) and [lib/admin.ts](lib/admin.ts) |

Local D1 and R2 data stay under .wrangler/state. Publishing in the local studio updates only your local database and takes precedence over the starter content in lib/portfolio.ts. Keep .dev.vars and the entire .wrangler folder private. Neither belongs on GitHub.
