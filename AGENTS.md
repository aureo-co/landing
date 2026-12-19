# AGENTS.md

This file provides guidance to agents when working with code in this repository.

## 1. Stack & Critical Commands
- **Stack**: React 18 (Vite 5) + Plain CSS (no Tailwind, Sass, CSS Modules, or UI libraries). The admin backend is Vercel Functions (`api/`) + Vercel Blob. `@vercel/blob` is the only extra dependency and is used server-side and in the build script only.
- **No Test/Lint Suite**: There are no tests, linters, or TypeScript configured. Standard commands like `npm run lint` or `npm test` do not exist. To run a single test is not applicable.
- **Verification**: Run `npm run build` to verify clean compilation (it must produce `dist/index.html`, `dist/admin.html` and `dist/encuesta.html`). View in browser at mobile (`~390px`) and desktop (`~1440px`) widths.
- **Build step**: `npm run dev` and `npm run build` first run `scripts/fetch-content.mjs`, which writes `src/content.generated.json` (gitignored) from the saved Blob content, or `{}` when there is no token or on any error. Never commit that file and never make the build depend on it succeeding.
- **Local admin**: `npm run dev` does not serve `/api`. Use the globally installed Vercel CLI (`vercel dev`) or a Vercel preview deployment to test the admin.

## 2. Code Style & Architecture
- **File Directory Map**:
  - `src/App.jsx`: Component logic and layout composition. Imports content with `import D from './content.js';`.
  - `src/data.js`: Default content: all copywriting, lists, and the WhatsApp phone and message (`waPhone`, `waMessage`; `WA` is derived).
  - `src/content.js`: Merges `data.js` defaults with `src/content.generated.json` per top-level key (type-checked; `WA` is recomputed, never stored).
  - `src/styles.css`: Scoped global CSS variables, tokens, and layouts for the landing.
  - `admin.html`, `src/admin/`: Admin app at `/admin` (`schema.js` drives generic editors, `validate.js` reuses `server/validate.js`, `admin.css` holds its styles; it does not import `styles.css` or `content.js`).
  - `encuesta.html`, `src/survey/`: Survey page at `/encuesta` (`questions.js` holds the fixed copy and the `ENDPOINT` constant, `Survey.jsx` the flow, `survey.css` the styles scoped under `.sv`; it does not import `styles.css`, `content.js` or `data.js`). Linked from the "Librería" dropdown in the landing nav (`library` export in `data.js`).
  - `api/` (`login`, `logout`, `content`) and `server/` (session, guards, validation): Vercel Functions and their helpers. Helpers stay outside `api/` so they are not exposed as routes.
- **Content Separation**: All user-facing text, arrays, lists, FAQS, and WhatsApp URLs **must** be stored as exported constants in `src/data.js`. Do not inline copy in `src/App.jsx`. `data.js` holds the defaults and the fallback; the live content may be overridden from the admin (saved to Blob and baked in at build time).
- **Adding or renaming a content key**: export it from `src/data.js`, add a field spec in `src/admin/schema.js`, and render it in `src/App.jsx`. `server/validate.js` derives its expected shape from the `data.js` exports (every export except `WA`), so key names, types and tuple lengths in `data.js` are the contract. `src/content.js` only checks the top-level type of a saved value, so if you change the nested shape of an existing key, previously saved content of the old shape is still used as-is by the landing until it is re-saved from the admin (the server then validates it against the new shape). Update the saved content, or handle both shapes, when changing a shape. If a key needs a special rule (format or range), add it to `server/validate.js` and the message in `src/admin/validate.js`.
- **Content shape rules**: `data.js` exports must stay JSON-serializable (no functions, no `undefined`). Saved objects replace the whole default object (shallow merge), so the admin always sends complete objects.
- **Colombia Localization (es-CO)**: All copy is in Spanish ("tú" form, calm, no hype). Currency **must** use dot-thousands formatting: `$1.500.000 COP` (never commas or decimals). Dates must match the Colombian format (e.g., "18 nov", "25 nov", "15 dic", "28 ene").
- **Styling**: Styles are flat, scoped to `:root` variables in `src/styles.css`. Layout relies on flexbox wrapping for responsiveness with a single major mobile breakpoint at `640px`.
- **Accessibility & Contrast**:
  - Touch targets must be $\ge$ 44px. Use `aria-expanded` and `aria-controls` on the Faq buttons.
  - Do not use `--ci-brote` (`#82C96E`) or `--ci-esmeralda` (`#3F8459`) as text on `--ci-crema` (insufficient contrast). Use `--ci-texto-acento` (`#1E4E38`) instead.
- **Design Tokens**:
  - Scoped to `:root` in `src/styles.css` and `src/admin/admin.css`: `--ci-bosque` (`#0E2E26`), `--ci-pino` (`#164035`), `--ci-pino-medio` (`#1F5244`), `--ci-pino-borde` (`#2A5A4B`), `--ci-pino-borde-suave` (`#366B5A`), `--ci-esmeralda` (`#3F8459`), `--ci-brote` (`#82C96E`), `--ci-crema` (`#F4EFE7`), `--ci-arena` (`#ECE6DB`), `--ci-tinta` (`#55605A`), `--ci-texto-acento` (`#1E4E38`), `--ci-suave` (`#D9E2DC`).
- **Admin conventions**: Admin UI copy is Spanish (es-CO, "tú"). Same constraints as the landing (plain CSS, no UI or state libraries, no router, single breakpoint at `640px`, touch targets >= 44px, labeled inputs, no raw emojis). Validation rules live in `server/validate.js` and are reused by the client; the server is the source of truth.
- **Admin security rules**: Never log or echo `ADMIN_PASSWORD`, `SESSION_SECRET`, the session cookie, or request bodies from the login endpoint. The API must fail closed (`500 server_misconfigured`) when `ADMIN_PASSWORD` or `SESSION_SECRET` is missing, or when `SESSION_SECRET` is shorter than 32 characters. Blob reads and writes use `access: 'private'` with the pathname `content.json`. Real secrets only go in Vercel env vars or the gitignored `.env.local`; `.env.example` holds placeholders only.
- **Gotchas**:
  - Do not use raw emojis; use inline SVG or the brand icon sprite (`/brand/icons/sprite.svg`).
  - No external routers or state management; the landing stays a static single page with no runtime data fetching. The admin and the survey are separate Vite entries, not routes of the landing.
  - Survey: while `ENDPOINT` in `src/survey/questions.js` is empty it runs in review mode (banner shown, nothing is saved). Its copy is fixed in code and not editable from the admin.
  - All CTAs must use the prefilled `WA` link derived from `waPhone` and `waMessage` in the content.
  - Legal compliance: By explicit owner decision, the footer disclaimer (`footer.legal`) and the FAQ answers are editable from the admin, and the admin only warns, it does not block. Agents must still never add claims of guaranteed returns or specific percentage figures, and must not change the default disclaimer or the default FAQ wording in `data.js` unless the user asks for it.
  - Not editable from the admin: the presenter photo, the SVG curve labels and `aria-label`, the Cimiento Invest logo, the `index.html` title and description, the "Librería" dropdown (`library` in `data.js`, no field in `schema.js` on purpose) and the whole survey.
