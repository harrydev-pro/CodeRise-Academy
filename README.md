# CodeRise Academy (frontend)

The web app for CodeRise Academy: public pages, student learning, the community area, and the admin console. It is a React single-page app built with Vite and hosted on Vercel at <https://www.coderiseacademy.com> (the old address <https://code-rise-academy.vercel.app> still works).

The API lives in a separate repository, `coderise-academy-backend667` (Express + Prisma, hosted on Render). This repo contains no server code.

## Tech stack

- React 19 with the React Compiler (Babel preset in `vite.config.js`)
- Vite 8, React Router 7
- Tailwind CSS v4 (via `@tailwindcss/vite`)
- Zustand for auth state, lucide-react for icons
- Playwright (+ axe-core) for end-to-end and accessibility tests

## Prerequisites

- Node.js 20.19+ or 22.12+ (required by Vite 8)
- For real data: the backend running locally (see the backend repo's README). Without it, the app still opens, but API calls fail (see "Sample data in development" below).

## Run locally

```sh
npm install
cp .env.example .env.local   # optional; the defaults work with a local backend on port 3000
npm run dev                  # http://localhost:5173
```

Restart `npm run dev` after changing `.env.local` or after starting/stopping the local backend.

### Frontend settings

All settings start with `VITE_`, which means they are compiled into browser code. Put only public values here; database, SMTP, signing and Redis credentials belong in the backend. See `.env.example`.

| Setting | What it does |
| --- | --- |
| `VITE_DEV_API_URL` | Local backend that `npm run dev` proxies `/api` to. Default `http://localhost:3000`. |
| `VITE_PRODUCTION_API_URL` | Live Render backend. Used by `npm run preview`, and by `npm run dev` only when the fallback below is allowed. |
| `VITE_ALLOW_PROD_PROXY` | Set to `true` in `.env.local` to let `npm run dev` use the **live** backend when the local one is not ready. A red banner is shown while this is active. Ignored in CI. |
| `VITE_AUTH_BYPASS` | Set to `true` to open the app as a fake signed-in user, for UI work. Only works under the Vite dev server on `localhost`, `127.0.0.1` or `[::1]`; production builds ignore it. The backend is not bypassed, so calls that need a real session still fail. |
| `VITE_AUTH_BYPASS_ROLE` | `student` or `admin`: which area the bypass opens as. |

No API URL setting is needed for production; see the next section.

## How the app reaches the backend

The browser always calls the API on the website's own origin under `/api` (see `src/services/api/client.js`).

- **Production (Vercel):** `vercel.json` rewrites `/api/*` to the Render backend and removes the `/api` prefix. Because the browser only ever talks to the site's own domain (`www.coderiseacademy.com`, or the Vercel domain), the HttpOnly session cookie and CSRF cookie are first-party. Safari on iPhone blocks third-party cookies, so do not point the frontend directly at the `onrender.com` URL. If the backend URL changes, update the destination in `vercel.json`.
- **Local development:** at startup, `npm run dev` probes `VITE_DEV_API_URL` + `/health/ready`. If it answers, Vite proxies `/api/*` there. It falls back to `VITE_PRODUCTION_API_URL` only when the local backend is not ready **and** `VITE_ALLOW_PROD_PROXY=true`. Otherwise it prints a warning and API calls fail until you start the backend and restart Vite. While `/api` goes to the live backend, a red "LIVE DATA" banner is pinned to the bottom of every page. Playwright and CI never use the live backend: `playwright.config.js` forces `VITE_ALLOW_PROD_PROXY=false` and CI always starts its own dev server.
- **Backend setting to match:** the production backend's `FRONTEND_URL` (its CORS / cookie allow-list) should list only the real site origins (`https://www.coderiseacademy.com` first, then `https://coderiseacademy.com` and the Vercel domain), never `http://localhost:5173`. Local development reaches the live backend through the Vite proxy, so it does not need to be allowed there.
- **Local production preview:** `npm run build && npm run preview` proxies `/api/*` to `VITE_PRODUCTION_API_URL`. Deployed Vercel sites use the rewrite above; Vite itself does not run in the deployment.

The browser keeps no access token in local storage, and every mutating request carries a CSRF token. Safe `GET` requests are retried a couple of times on 502/503/504 while Render wakes up.

If any request other than `/auth/*` returns 401 while someone is signed in (session expired or revoked), the auth store signs the browser out and the app sends them to `/login` with a "Your session ended, please sign in again." message; after signing in they return to the page they were on. The boot check (`/auth/me`), signed-out visitors and the dev auth bypass never trigger this.

Upload limits (`POST /uploads`, purpose `attachment`) are in `src/services/api/api.js`: students 10 MB per file (team files and chat, community project submissions), admins 25 MB (project and competition resources). Keep them in step with the backend's `src/uploads/uploadService.js`.

A guest who fills in `/apply/:programId` is sent to `/login`; the form is kept in this tab's `sessionStorage` and filled back in when they return, and removed once the application is sent.

`vercel.json` also sends every non-file path to `index.html`, so refreshing a page such as `/dashboard` works.

### Sample data in development

Some newer areas (community, premium, reviews) fall back to built-in sample data when the API returns 404 or the call fails, **in development only** (`import.meta.env.DEV`). This lets those screens be built before their endpoints exist; many of them show a notice while sample data is in use. Production builds never do this; they show the real error. As a safety net, `vite.config.js` refuses to run a production build when `NODE_ENV` is not `production` (for example a stray `NODE_ENV=development` in the shell or CI), because that build would include the sample data and the dev login bypass.

## Routes

Defined in `src/app/routes.jsx`. Admin pages are loaded on demand.

- **Public:** `/`, `/about`, `/contact`, `/privacy`, `/tour`, `/verify-certificate(/:number)`
- **Shared (public site for visitors, inside the dashboard for signed-in students):** `/programs`, `/programs/:programId`, `/apply/:programId`, `/application-confirmation(/:applicationId)`, `/video-courses`, `/video-courses/:courseId`, `/video-courses/:courseId/checkout`, `/payments/return` (Paystack returns here). `src/layouts/SharedLayout.jsx` picks the frame, so students never drop out of their dashboard to browse programs or courses, apply or pay; the URLs are the same for everyone. The student sidebar links to Programs and Video Courses.
- **Authentication:** `/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`
- **Student (signed in):** `/dashboard`, `/profile`, `/notifications`, `/my-learning`, `/my-applications`, `/my-submissions` (My Projects), `/my-results` (Quiz History), `/my-video-courses`, `/my-review`, `/video-courses/:courseId/lessons/:lessonId`
- **Free Learning:** `/free-learning`, `/free-learning/:trackId`, `/free-learning/:trackId/lessons/:lessonId`, `/free-learning/:trackId/quizzes/:quizId` (+ `/results`), `/free-learning/:trackId/projects` (+ `/:projectId`, `/:projectId/submit`), `/free-learning/:trackId/certificate`
- **Premium:** `/premium`, `/premium/checkout`, `/account/subscription`
- **Community (`/community/*`):** home, `projects` (+ `/:slug`, `/:slug/submit`), `my-projects`, `collaborate` (+ `/:id`, `/:id/team/new`; older `collaborations/:id` links redirect here), `teams/:teamId` (tasks, chat, files, submission), `hackathons` (+ `/:id`, `/:id/workspace`, `/:id/submit`), `competitions` (+ `/:id`, `/:id/register`, `/:id/checkout`, `/:id/entry`, `/:id/results`), `showcase`, `u/:username`, `leaderboard`, `people`, `announcements`, `activities`. Unbuilt paths show a "coming soon" placeholder.
- **Admin (admins only):** `/admin` (overview), `users` (+ `/:userId`), `applications`, `payments`, `reviews`, `programs`, `learning` (tracks, topics, quizzes), `projects`, `submissions`, `video-courses`, `reports`, `activity`, `notifications`. Community judges only get the hackathons, competitions and submissions they judge, plus `/admin/notifications`.
- **Admin community (`/admin/community/*`):** overview, analytics, projects, collaborations, teams, hackathons, competitions (editors, participants, results), submissions, announcements, post maker, members, judges, premium plans, subscriptions, badges, points, leaderboard, moderation, settings. `/admin/community/payments` redirects to the Community tab of `/admin/payments`.

`/student` redirects to `/dashboard`; unknown paths show the 404 page.

Rules the screens follow because the backend enforces them:
- **Competition results:** only a full admin can reorder entries, set placements, save the ranking or publish. Judges (`viewerRole: "reviewer"`) see the results page read-only, with a note saying so.
- **Video lessons:** uploaded video files (`.mp4`, `.webm`, `.mov`) complete automatically once the server has seen about 90% of the video watched, so they have no "Mark as complete" button. If a video ends before that, the lesson says it is not completed yet. YouTube and Vimeo lessons keep the button. The player saves the position and duration every 15 seconds, on pause, when the video ends and when leaving the lesson.
- **Team invites:** an invite is for one role. When `teams[].viewerInvite` is set, the team card says "You're invited as …", and the join dialog has that role chosen and locked. Joining then happens straight away (`joined: true`).

## Integrations

- **Paystack:** the backend creates the checkout and returns an `authorizationUrl`; the browser goes there and Paystack sends the user back to `/payments/return`, which asks the backend to verify. Used for program fees, video courses, competition entries and Premium. Card details never touch this app. Before any redirect the browser checks the address with `src/utils/paystackUrl.js`: checkouts must be `https://checkout.paystack.com` (the same rule the backend applies), and the Premium "update card" page must be https on `paystack.com`. Anything else shows an error instead of leaving the site. The expected payment endpoints are in [`docs/program-payments-api.md`](docs/program-payments-api.md) (the API contract the frontend expects from the backend).
- **Cloudinary:** admin lesson-video uploads go from the browser straight to Cloudinary in 20 MB chunks, using an upload signature from the backend; files are served from `res.cloudinary.com`.

## PWA

`public/manifest.webmanifest` makes the site installable. `public/sw.js` caches an offline page (`public/offline.html`) and never caches `/api` calls. The service worker is registered only in production builds (`main.jsx`), so it does not interfere with `npm run dev`.

## Security headers

`vercel.json` sets a Content-Security-Policy plus `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and HSTS on every page. The CSP allows only this site, Google Fonts, Cloudinary (`connect-src`), and YouTube-nocookie / Vimeo embeds (`frame-src`). It also sends `Cross-Origin-Opener-Policy: same-origin` (the app opens no sign-in or payment pop-ups that need to talk back to it). **Adding a new third-party host (script, API, iframe, font) means editing the CSP in `vercel.json`**, or the browser will block it in production.

`img-src` and `media-src` allow any `https:` host on purpose: lesson videos, note images and project links point at hosts that admins and students choose. HSTS is not marked `preload`: preloading is a long-term commitment for the whole domain and all its subdomains, so add it only once the custom domain is live and every subdomain serves HTTPS.

## SEO and link previews

- **Per-page titles and descriptions:** `src/config/seo.js` lists the title and description for each public page and the main address (`SITE_URL`, `https://www.coderiseacademy.com`). `src/components/layout/RouteMeta.jsx` applies them whenever the route changes. It also sets the canonical link (always on www, so Google treats the plain domain and the vercel.app address as the same site) and the robots rule. **When you add a public page, add it to `PUBLIC_PAGES` in `seo.js` and to `public/sitemap.xml`.**
- **Pages kept out of Google:** sign-in screens, checkouts, and everything behind a login (dashboard, free learning, community, premium, admin) get `noindex` from `PRIVATE_PREFIXES` in `seo.js`, and `public/robots.txt` stops crawlers from opening the account areas. A new private area needs adding to `PRIVATE_PREFIXES`.
- **Program and video course pages:** `ProgramDetails.jsx` and `VideoCourseDetails.jsx` call `usePageMeta` (`src/hooks/usePageMeta.js`) with the course name, description, picture and price once it has loaded, including Course structured data for Google.
- **Link previews:** WhatsApp, Facebook, LinkedIn and X don't run JavaScript, so `index.html` carries the home page's Open Graph and Twitter tags, the share image `public/og-image.jpg` (1200×630, kept small so WhatsApp shows it) and the academy's structured data (EducationalOrganization). Shared links to any page therefore show the home page preview for now.
- **Sitemap:** `public/sitemap.xml` lists the main public pages; single programs and video courses are found through the links on `/programs` and `/video-courses`.
- **Later:** pre-rendering the public pages as ready-made HTML would give each page its own link preview and let search engines read the content without running JavaScript.

## Landing page motion

The home page (`src/pages/public/Home.jsx`) has its own animations in `src/styles/landing-animations.css`: the hero arrives line by line, the illustration and its two cards float gently, sections and cards fade up the first time they scroll into view, cards lift on hover, and the closing call-to-action band slowly shifts colour. The rest of the app keeps the quieter motion rules in `src/styles/global.css`.

- Mark a block with `data-reveal` (fades up as one) or a grid with `data-reveal-stagger` (its children fade up one after another). `src/hooks/useRevealOnScroll.js` reveals them once, and also shows anything a fast scroll jumped past.
- Content is only hidden while that hook is running, so if JavaScript is slow or fails the page still shows everything.
- Visitors who turn on "reduce motion" in their phone or computer settings get no animation at all. Touch screens get no hover lift.

## Project structure

```text
App.jsx, main.jsx    App root and entry point (repo root, not src/)
index.html           HTML shell
src/app/routes.jsx   All routes
src/pages/           One component per screen (public, auth, student, admin, community, ...)
src/features/        Feature logic, API service modules and components, grouped by area
src/components/      Shared UI, layout and feedback components
src/layouts/         Public, auth, student, shared (public or dashboard), community and admin layouts
src/services/api/    API client (same-origin /api, CSRF, retries)
src/store/           Zustand auth store and providers
src/config/          App config, navigation, dev auth bypass
src/utils/           Formatting and payment helpers
src/hooks/           Shared hooks (API resources, auth, landing page scroll reveal)
src/styles/          Global, component, theme and per-area stylesheets
public/              Static files, PWA manifest, service worker
tests/               Playwright specs and helpers
docs/                API contracts the frontend expects
scripts/audit.mjs    Runs Playwright and writes a JSON/text report to audit-output/
```

## Checks and tests

```sh
npm run lint    # ESLint
npm run build   # production build into dist/
```

End-to-end tests use Playwright:

```sh
npx playwright install   # once, to download the browsers
npm run test:e2e         # run all tests (starts npm run dev if it is not running)
npm run test:e2e:ui      # interactive mode
npm run test:e2e:report  # open the last HTML report
```

The tests mock every `/api` call, so no backend is needed. Each test runs in five viewport projects: `mobile-375`, `mobile-414`, `tablet-768`, `desktop-1280` and `desktop-1440`. GitHub Actions (`.github/workflows/playwright.yml`) runs the suite on every push and pull request to `main` and uploads the report. The workflow has read-only permissions (`contents: read`) and its actions are pinned to commit SHAs; when updating an action, replace the SHA and keep the version comment.

`tests/security-helpers.spec.js` checks the small security helpers in the browser: CSV cells that would run as spreadsheet formulas, the Paystack redirect check, and `safeHref` / `isInternalPath`.

Admin API paths always wrap ids in `encodeURIComponent()` (or the `enc()` alias in the service files), including ids that came from the API, so a strange id can never change which endpoint is called. CSV exports build every cell with `csvCell()` from `src/utils/csv.js`.

## Deployment

The frontend is deployed on Vercel from this repo:

- Framework preset: Vite. Build command `npm run build`, output directory `dist`.
- `vercel.json` provides the `/api` rewrite to Render, the SPA fallback to `index.html`, caching for `/assets` and `/videos`, and the security headers.
- No environment variables are needed for the API: the rewrite handles it. If the Render URL changes, update `vercel.json` (and `VITE_PRODUCTION_API_URL` in `.env.example`).

### Custom domain

The site runs at `www.coderiseacademy.com`; the plain `coderiseacademy.com` redirects to it. The domain is registered with HostAfrica, and DNS is managed there.

1. In Vercel, open the project, then **Settings → Domains**, and add `coderiseacademy.com` and `www.coderiseacademy.com`. Vercel makes `www` the main address and redirects the plain domain to it (308).
2. In HostAfrica's DNS management (Domains DNS), set the `@` A record to the IP Vercel shows and replace the `www` A record with the CNAME Vercel shows. Leave the `ftp`, `mail`, `pop`, `smtp` and NS records alone.
3. On the backend (Render), set `FRONTEND_URL` to `https://www.coderiseacademy.com,https://coderiseacademy.com,https://code-rise-academy.vercel.app` (the first origin is used in emails and Paystack links) and `PUBLIC_API_URL` to `https://www.coderiseacademy.com/api`, then deploy.

The browser still reaches the API through `/api` on the same domain, so no frontend code change is needed.

For the backend side (Render, database, and the order of steps), see `DEPLOYMENT.md` in the backend repository.
