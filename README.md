# Resets.Page frontend

React + Vite frontend for tracking AI reset announcements, with English, Chinese,
and Japanese interfaces.

Codex records come from our backend archive with attribution to Codex Resets.
Other providers currently use labeled demo data. If the backend is unavailable,
the page remains usable with built-in demo data and local preferences.

## Development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Vite proxies `/api` requests to a separately running
backend at `http://127.0.0.1:8787`. No backend is required to preview the demo.

To use a deployed backend, copy `.env.example` to `.env.local` and set
`VITE_API_BASE_URL` to the backend origin, without an `/api` suffix.

## Checks

```sh
npm run lint
npm test
npm run build
```

## Cloudflare Pages

Build with `npm run build` and publish `dist`. Configure `VITE_API_BASE_URL`
before building; changes require a new build. The backend must allow the
frontend origin in its CORS configuration.

Browser notifications require HTTPS, browser support, user permission, and a
backend with Web Push configured. Other notification channels currently save
preferences only.

## Public repository and credentials

- Every `VITE_*` variable is public in the generated JavaScript. Only put public
  configuration such as the API origin in these variables.
- API tokens and VAPID private keys belong in backend secrets, never in this repo.
- Keep local environment files, `.dev.vars`, `.wrangler`, databases, and key files
  out of Git. The ignore rules cover common forms of these files.
- Demo preferences and the anonymous visitor ID are stored in each visitor's
  browser at runtime. They are not source files and must not be exported into
  fixtures or public assets.
