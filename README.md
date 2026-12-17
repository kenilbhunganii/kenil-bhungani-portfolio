# Kenil S. Bhungani — 3D AI portfolio

Multilingual (English, French, Gujarati, Hindi) 3D portfolio with a private CMS.

Next.js 15 · React 19 · TypeScript · Three.js · GSAP · MySQL 8 · Drizzle ORM · Zod

## Run it on Windows

### 1. Install once
- Node.js 22 LTS: `winget install OpenJS.NodeJS.LTS` (or https://nodejs.org)
- MySQL 8: https://dev.mysql.com/downloads/installer/ (remember the root password you choose)

Close and reopen PowerShell afterwards.

### 2. Create the database
In the Start menu open **MySQL 8.x Command Line Client**, enter your root password, then paste (choose your own password in place of `ChooseADbPassword1`):

```sql
CREATE DATABASE kenil_portfolio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'portfolio'@'localhost' IDENTIFIED BY 'ChooseADbPassword1';
GRANT ALL PRIVILEGES ON kenil_portfolio.* TO 'portfolio'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Configure
Unzip the project, open PowerShell in the `kenil-bhungani-portfolio` folder:

```powershell
Copy-Item .env.example .env
notepad .env
```

Set these three lines and save:
- `DATABASE_URL=mysql://portfolio:ChooseADbPassword1@127.0.0.1:3306/kenil_portfolio`
- `AUTH_SECRET=` any random text of 32 or more characters
- `ADMIN_PASSWORD=` the admin password you want (12+ characters)

### 4. Install, set up, run
```powershell
npm ci
npm run db:migrate
npm run db:seed
npm run dev
```

(If PowerShell says running scripts is disabled: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or type `npm.cmd` instead of `npm`.)

- Website: http://localhost:3000
- Admin: http://localhost:3000/admin

### 5. First admin sign-in
With the default `MAIL_TRANSPORT=file`, no email is sent. Each message is saved as an HTML file in the `.mail` folder. Open it with `explorer .mail`.

1. Sign in at `/admin` with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. A verification email appears in `.mail`; open it and click the link.
2. Sign in again. A 6-digit code appears in `.mail`; enter it.

From then on, every sign-in asks for a fresh code.

## Real email (Hostinger)
In `.env`:
```
MAIL_TRANSPORT=smtp
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=me@kenilbhungani.com
SMTP_PASSWORD=<your mailbox password>
```
Restart the app. Contact messages are always stored in the database, even if email delivery fails.

## Editing content
Everything is under `/admin`: projects (images, links, order, draft/published, all four languages), profile and avatar, experience, education, skills, homepage text, SEO, and contact messages.

The large decorative "Kenil Bhungani" lettering on the hero is in `src/engine/body.html` (class `mark`).

## Commands
| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` then `npm start` | Production build and server |
| `npm run typecheck` / `npm run lint` | TypeScript / ESLint |
| `npm test` | Unit tests (no database needed) |
| `npm run test:integration` | API, auth and CMS tests against the production build. Run `npm run build` first. Use a development database: it writes and removes test rows, clears rate limits and empties `.mail` |
| `npm run db:generate` | New migration after editing `src/db/schema.ts` |
| `npm run db:migrate` / `npm run db:seed` | Apply migrations / add starting content (never overwrites existing content) |

## Deploying to Hostinger
This is a Node.js application. You need a Hostinger plan that runs Node.js apps (check this in hPanel) or a VPS. Uploading the files to `public_html` as a static site will not work.

1. Create a MySQL database and user.
2. Upload the project without `node_modules`, `.next` or your local `.env`.
3. Set the variables from `.env.example` on the server, with:
   - `APP_URL=https://kenilbhungani.com` (exact address; it is used for the CSRF check and email links)
   - a new `AUTH_SECRET` and `ADMIN_PASSWORD`
   - `MAIL_TRANSPORT=smtp` and the SMTP values (admin login needs email to deliver codes)
   - `TRUST_PROXY=true` if the app sits behind Hostinger's or your own reverse proxy, so rate limits apply per visitor
4. Run `npm ci`, `npm run db:migrate`, `npm run db:seed`, `npm run build`, then start with `npm start`.
5. Serve it over HTTPS.
6. Back up the database and `storage/uploads/` (images uploaded in the admin), and keep that folder when you redeploy.

## Project layout
```
src/app          routes: /[locale], /admin, /api, /media
src/lib          auth, email, i18n, validation, content loading
src/db           Drizzle schema and seed content
src/engine       homepage markup
public/engine    3D engine scripts, styles, models and textures
public/vendor    self-hosted Three.js, GSAP and fonts
drizzle          SQL migrations
scripts          migrate and seed
tests            unit and integration tests
docs             permission notice and third-party licences
```
