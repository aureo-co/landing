# Cimiento — Landing "Aprende a invertir" · Cohort #19

This is the repository for the landing page of the financial education program **"Aprende a invertir" (Cohort #19)**, operated by **Cimiento** (Grandes Patrimonios × Zetta Ventures). 

It is a single-page application (SPA) optimized for conversions, with the main goal of directing visitors to contact the team via WhatsApp to enroll.

## 🚀 Tech Stack
- **Frontend**: React 18 + Vite 5
- **Styling**: Plain CSS (no Tailwind, Sass, CSS Modules, or component libraries)
- **Fonts**: Google Fonts (Archivo for headings/numbers, Inter for body text)
- **Architecture**: The landing is a fully static page with no routing or runtime data fetching. Its content comes from `src/data.js` plus an optional set of edits saved from the admin (`/admin`), which are baked in at build time.
- **Admin backend**: Vercel Functions (`api/`) with a shared password, content stored in a private Vercel Blob (`content.json`), and a Vercel deploy hook that rebuilds the site on save.

## 🛠️ Quick Commands

Install dependencies:
```bash
npm install
```

Start the local development server:
```bash
npm run dev
```

Build the static files for production (outputs to the `dist/` directory):
```bash
npm run build
```

`npm run dev` and `npm run build` first run `scripts/fetch-content.mjs`, which downloads the saved content from Blob into `src/content.generated.json` (gitignored). Without `BLOB_READ_WRITE_TOKEN`, or if anything fails, it writes `{}` and the build uses the defaults from `src/data.js`. The build never fails because of this step.

Preview the production build locally:
```bash
npm run preview
```

## 📁 Key File Structure
- `src/main.jsx`: React entry point; mounts the `<App />` component and imports styling sheets.
- `src/App.jsx`: Contains all visual layout structures, individual section components (Hero, Stats, Program, FAQ, etc.), and their composition. It reads content from `src/content.js`.
- `src/data.js`: **Default content dictionary**. All Spanish copywriting, session details, FAQs, testimonials, footer contacts, the legal disclaimer, and the WhatsApp phone and message (`waPhone`, `waMessage`; the `WA` link is derived from them). These are the defaults and the fallback when nothing has been saved from the admin.
- `src/content.js`: Merges the defaults from `data.js` with `src/content.generated.json` per top-level key. A saved value is used only if it has the same type as the default. `WA` is always recomputed.
- `src/styles.css`: Contains all design tokens (color variables, fonts, spacing) and responsive Flexbox layouts.
- `public/lfg.png`: Profile photo of the program presenter (Luis Felipe Giraldo). Not editable from the admin.
- `admin.html` + `src/admin/`: The admin app served at `/admin` (`schema.js` drives the generic editors, `validate.js` shares its rules with the server, `admin.css` holds its styles).
- `api/login.js`, `api/logout.js`, `api/content.js`: Vercel Functions for authentication and for reading and saving the content.
- `server/`: Helpers for the API (session cookie, request guards, content validation). They live outside `api/` so Vercel does not expose them as routes.
- `scripts/fetch-content.mjs`: Build-time download of the saved content from Blob.
- `vercel.json`: Vite build settings, the `/admin` rewrite to `/admin.html`, and `no-store` caching on `/api/*`.

## ✍️ Development Agreements & Code Style
1. **Content Separation**: Never hardcode or edit business copy, prices, or dates directly in `App.jsx`. Declare them as exports in `src/data.js`. To change live content without a code change, use the admin.
2. **Colombia Localization (es-CO)**: All user-facing content is written in Spanish using an engaging yet professional "tú" (informal) tone, and is entirely free of financial jargon.
3. **Currency Formatting**: Monetary figures must be formatted using dots as thousands separators (e.g., `$1.500.000 COP`), never commas or decimal values.
4. **Design System Constraints**:
   - Primary color tokens (`--ci-*`): `--ci-bosque` (`#0E2E26`), `--ci-pino` (`#164035`), `--ci-pino-medio` (`#1F5244`), `--ci-pino-borde` (`#2A5A4B`), `--ci-esmeralda` (`#3F8459`), `--ci-brote` (`#82C96E`), `--ci-crema` (`#F4EFE7`), `--ci-arena` (`#ECE6DB`), `--ci-tinta` (`#55605A`), `--ci-texto-acento` (`#1E4E38`), `--ci-suave` (`#D9E2DC`).
   - **Contrast Warning**: Avoid using `--ci-brote` (`#82C96E`) or `--ci-esmeralda` (`#3F8459`) as text copy on `--ci-crema` / `--ci-arena` backgrounds (fails WCAG AA accessibility contrast ratios). Use `--ci-texto-acento` (`#1E4E38`) instead.
5. **Brand Assets & Icons**: Official logos and sprite icons live in `public/brand/`. No raw emojis are used.

## 🧑‍💼 Admin: editing the content

The admin lives at `/admin`. Everyone shares one password. Edits are saved to a private Blob and a deploy hook rebuilds the site, so changes go live one to two minutes after saving.

How it works:
1. Open `/admin` and sign in. The session lasts 8 hours and is kept in a signed, `HttpOnly`, `Secure`, `SameSite=Strict` cookie.
2. Edit any section. Fields are validated in the browser and again on the server. Save is disabled until there is a valid change.
3. Save writes the full content object to the Blob (`content.json`) and calls the deploy hook.
4. If the response says the change was **not published**, it was saved but `DEPLOY_HOOK_URL` is missing or failed. Trigger a redeploy manually.
5. "Restaurar valores originales" puts the defaults from `src/data.js` back in the form. You still need to save to persist them.

Things to know:
- **Defaults vs saved content**: `src/data.js` is the fallback. Saved content overrides it per top-level key, so deleting `content.json` from the Blob returns the site to the defaults on the next build.
- **Everything is editable except**: the presenter photo, the SVG curve labels, the Cimiento Invest logo, and the `index.html` title and description.
- **Legal copy**: the footer disclaimer and the FAQ answers are editable by decision of the owner. Never add guaranteed-return claims or specific percentage figures. The admin shows a warning on these sections, but it does not block the save.
- **Concurrent edits**: saves are last-write-wins, with no conflict detection between two editors.
- **Revoking access**: change `ADMIN_PASSWORD` in Vercel. Changing `SESSION_SECRET` ends every active session.
- **Login throttling**: it is in memory and per function instance, so it is best-effort only. Use a long, unique password.

## 🌐 Deployment and setup (Vercel)

The landing is a static Vite build, and the admin API runs as Vercel Functions in the same project.

1. **Create a Blob store** in Vercel, in **Storage**. It must be **private**, because the code reads and writes with `access: 'private'`.
2. **Connect the store to the project** (Production, Preview and Development). Vercel adds `BLOB_READ_WRITE_TOKEN` automatically.
3. **Set the environment variables** in Project Settings > Environment Variables (`.env.example` lists them):
   - `ADMIN_PASSWORD`: the shared admin password.
   - `SESSION_SECRET`: at least 32 random characters, for example `openssl rand -base64 48`. The API refuses to run with a shorter secret.
   - `DEPLOY_HOOK_URL`: from Project Settings > Git > Deploy Hooks, for the production branch. Without it, saving works but does not rebuild.
4. **Redeploy**. Environment changes only apply to new deployments.

If `ADMIN_PASSWORD` or `SESSION_SECRET` is missing or too short, the API fails closed with `500 server_misconfigured`.

### Local development
- `npm run dev` serves the landing only. It does not serve `/api`, so the admin cannot load its content there.
- To run the admin locally, use the Vercel CLI (installed globally): `vercel link`, then `vercel env pull .env.local`, then add your own local `ADMIN_PASSWORD` and `SESSION_SECRET` to `.env.local` (sensitive variables are not pulled), then `vercel dev`.
- The session cookie is `Secure`. If login does not stick on plain `http://localhost`, test on a Vercel preview deployment instead.
- Pulling `BLOB_READ_WRITE_TOKEN` into `.env.local` makes `npm run dev` and `npm run build` load the real saved content.

### Adding a new editable key
1. Export it from `src/data.js` (the server validator, `src/content.js` and the admin pick it up automatically).
2. Add a field spec to a section in `src/admin/schema.js`.
3. Render it in `src/App.jsx`.
4. If it needs a special rule, add it to `src/admin/validate.js` and `server/validate.js`.
