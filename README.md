# Resets.Page — AI Quota Reset Tracker

**English** | [简体中文](./README.zh-CN.md)

All your AI resets, on one page.

[Resets.Page](https://resets.page/) brings AI usage limit reset announcements,
history, and alerts into one dashboard, with views for OpenAI Codex, Anthropic
Claude, Google Gemini, and xAI Grok. This repository contains the website's
React + TypeScript frontend.

**[Visit the website](https://resets.page/)** ·
[Reset history](https://resets.page/#history) ·
[Reset heatmap](https://resets.page/#heatmap) ·
[FAQ](https://resets.page/#faq)

## Features

- **Platform overview:** switch between Codex, Claude, Gemini, and Grok to explore
  the latest event, reset counts, average intervals, and longest waits.
- **26-week heatmap:** immediate resets appear in orange, Banked Resets in purple,
  and mixed days in both colors. Select a day to inspect records and their type labels.
- **Searchable history:** filter records by platform and reset type and search event details.
- The footer links to a monthly archive, platform guides, data sources and `llms.txt`.
- **Time zones:** display event timestamps in your local time or the source's
  time zone.
- **Browser alerts:** subscribe to new real reset records through Web Push when
  a compatible backend is configured.
- **Languages and themes:** English by default, Simplified Chinese, Traditional Chinese,
  Japanese, Korean, French, Spanish, Portuguese, and Russian,
  with light and dark themes.
- **Development demo:** explore the UI locally without a backend using sample data
  and browser-local preferences.

## How to use the website

1. Open the [AI reset tracker](https://resets.page/) and select a platform in the
   overview.
2. Check the latest reset, its source, and the data status label.
3. Browse the [reset heatmap](https://resets.page/#heatmap) or search the
   [reset history](https://resets.page/#history) for past events.
4. Choose **Browser** in the alert controls, select your platforms, save, and
   allow notifications. Use **Send test notification** to check delivery.
5. Switch the language and theme in the header, or change the timestamp time zone
   in the platform controls.

No account is required. An anonymous visitor ID is stored in your browser for
backend preferences; clearing site data creates a new identity. Preferences do
not sync across devices.

### Data and notification status

| Platform / channel | Current behavior |
| --- | --- |
| OpenAI Codex | Announcements of resets underway or completed, plus retained historical records |
| Claude, Gemini, Grok | Announcements of resets underway or completed, with a waiting state when none are confirmed |
| Browser notifications | Web Push for new real records; requires backend VAPID configuration and notification permission |
| Telegram, Feishu, DingTalk, Slack | Subscription preferences are saved; notification delivery is not implemented |

Codex records describe Codex events, rather than all ChatGPT usage limits. The
site is an independent project and is not affiliated with OpenAI, Anthropic,
Google, or xAI. Historical events do not determine your personal account's next
reset time.

Browser push requires HTTPS in production (`localhost` works for development),
a supported browser, and operating system notification access. Delivery while
the page is closed depends on the browser and operating system.

## Run locally

Requires **Node.js 22.12+** and npm.

```sh
git clone https://github.com/01stu/resets.page.git
cd resets.page
npm ci
npm run dev
```

Open **http://localhost:3000**. A backend is optional for the demo.

By default, Vite proxies `/api` to `http://127.0.0.1:8787`. If no backend is
running, or a snapshot request fails, returns invalid data, or exceeds three
seconds, the UI falls back to local demo data. Demo likes and subscription
preferences stay in your browser and are not uploaded when the backend returns.
Use **Sync** or reload the page to retry the backend.

### Connect a backend

This repository contains the frontend only. To connect a compatible API, copy
[`.env.example`](./.env.example) to `.env.local`:

```sh
cp .env.example .env.local
```

Set the backend origin, without a trailing `/api`:

```dotenv
VITE_API_BASE_URL=https://your-api.example.com
```

Restart the development server after changing environment variables. The backend
must allow your frontend origin through CORS and accept the `X-Client-Id` header.
See [`src/services/monitorApi.ts`](./src/services/monitorApi.ts) for request paths
and [`src/types/monitor.ts`](./src/types/monitor.ts) for payload types.

## Build and check

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server on port 3000 |
| `npm run lint` | Run TypeScript checks |
| `npm test` | Test reset analytics, the API client, browser push, search metadata and the Worker |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview the built site and Worker on port 3000 with Wrangler |
| `npm run deploy` | Build and deploy to Cloudflare Workers |

To check a production build:

```sh
npm run lint
npm test
npm run build
npm run preview
```

Production builds use the public API origin in [`.env.production`](./.env.production):
`https://api.resets.page`. For your own deployment, override `VITE_API_BASE_URL`
with your backend origin before building. This value is embedded at build time,
so changing it requires a rebuild. An empty value uses same-origin `/api` paths;
production builds never substitute demo data or simulate successful writes.
On a failed refresh the dashboard keeps its last successful result. On a fresh
visit it uses public posts from the HTML or a browser copy synced within the last
24 hours (up to five announcements per platform). No personal settings are saved
in that copy. With no verified data the page shows a retry option.

Only versioned files belong in `/assets/`. They are cached for one year.
The build bundles Latin variable fonts and their licenses. Other scripts use
system fonts. Baidu analytics loads during idle time after the page load event.

## Public pages and indexing

`npm run build` pre-renders the homepage, four product pages (`/codex-reset`,
`/claude-reset`, `/gemini-reset`, `/grok-reset`), `/history`, `/guides` and
`/sources` in nine languages. English uses the bare path. Other languages
use a query parameter such as `/history?lang=zh`. Use `npm run preview` to
inspect the HTML with JavaScript disabled.

With a public HTTPS API configured, the Worker adds recent announcements and
renders `/history/YYYY-MM` on demand for each UTC month with records. It adds
those pages to `sitemap.xml`, `llms.txt` and `llms-full.txt` without a rebuild.
The archive labels community observations and counts manual credits when issued.
An empty month returns 404. If the public feed fails, the archive returns 503
with `Retry-After` and the guides remain available.

The Worker caches public event dates, provider IDs, reset types, localized titles,
observation labels, source links and account check times for 60 seconds.
It excludes demo data and visitor preferences. The browser requests personal
subscription settings separately.

## Deploy to Cloudflare Workers

Deploy [`src/worker.ts`](./src/worker.ts) together with `dist/` using
[`wrangler.jsonc`](./wrangler.jsonc). Unknown paths return 404. When adding a
product, include its path in `assets.run_worker_first`.

1. Set your API origin as described above.
2. Change `name` in `wrangler.jsonc` for your Worker. Replace the existing
   `resets.page` and `www.resets.page` entries in `routes` with your own custom
   domains, or remove `routes` to use a `workers.dev` address. For a different
   public domain, update `SITE_ORIGIN` in `src/seo/routes.ts`, `public/robots.txt`
   and the social image URLs in `index.html`.
3. Sign in and deploy:

```sh
npx wrangler login
npm run deploy
```

For Cloudflare Workers Builds connected to your GitHub fork:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Environment variable `NODE_VERSION` | `22` |
| Environment variable `VITE_API_BASE_URL` | Your backend origin |

Allow your deployed frontend origin in the backend's CORS configuration.

## Project structure

```text
src/
  components/    Dashboard, heatmap, history, SEO metadata, and alert controls
  data/          Built-in demo providers and events
  i18n/          Translations for all nine supported languages
  seo/           Routes, localized guides, metadata and search tests
  services/      API client, local demo adapter, and browser push
  types/         Shared TypeScript data types
  utils/         Reset statistics, filtering, and date helpers
  worker.ts      Language routing and public announcements
scripts/         Pre-rendered HTML, sitemap and LLM references
public/          Service worker, icons and robots.txt
```

## Configuration and credentials

- All `VITE_*` variables are public in the browser bundle. Use them only for
  public configuration such as the API origin.
- Keep API tokens and VAPID private keys in backend secrets.
- Local environment files, `.dev.vars`, `.wrangler`, databases, and key files
  are ignored by Git. The committed `.env.production` contains public
  configuration only.
- Browser visitor IDs and local preferences are runtime data; do not export
  them into fixtures or public assets.

## Contributing

Issues and pull requests are welcome for UI improvements, translations,
accessibility, and bug fixes. Include reproduction steps for bugs and screenshots
for visual changes. Run `npm run lint`, `npm test`, and `npm run build` before
submitting a pull request.

Explore [Resets.Page in English](https://resets.page/?lang=en),
[简体中文](https://resets.page/?lang=zh), or
[日本語](https://resets.page/?lang=ja).
