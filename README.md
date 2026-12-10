# Resets.Page frontend

React + Vite frontend for tracking AI reset announcements, with English, Chinese,
and Japanese interfaces.

Codex records come from our backend archive.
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

## Cloudflare Workers

Run `npm run deploy` to build and publish the frontend with Workers Static Assets.
Wrangler serves `dist`, supports single-page application routing, and binds
`resets.page` and `www.resets.page` as custom domains. There is no Pages project.

The committed `.env.production` contains only the public API origin
`https://api.resets.page`. Set `VITE_API_BASE_URL` in the build environment to
override it; changes require a new build. The backend must allow the frontend
origin in its CORS configuration.

For Workers Builds connected to GitHub:

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Node.js version | `22` |

Workers reads the output directory from `assets.directory` in `wrangler.jsonc`.

Browser notifications require HTTPS, browser support, user permission, and a
backend with Web Push configured. Other notification channels currently save
preferences only.

## Public repository and credentials

- Every `VITE_*` variable is public in the generated JavaScript. Only put public
  configuration such as the API origin in these variables.
- API tokens and VAPID private keys belong in backend secrets, never in this repo.
- Keep local environment files, `.dev.vars`, `.wrangler`, databases, and key files
  out of Git. The ignore rules cover common forms of these files. The committed
  `.env.production` is the exception and must contain public configuration only.
- Demo preferences and the anonymous visitor ID are stored in each visitor's
  browser at runtime. They are not source files and must not be exported into
  fixtures or public assets.
