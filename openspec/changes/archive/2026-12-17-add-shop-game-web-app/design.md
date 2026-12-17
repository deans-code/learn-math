# Design

## Context

`designs/shop-game/Main.dc.html` holds the whole prototype: markup with inline styles, one component class with the rules, and SVG art in `art/`. It runs through `support.js`, which evaluates the script with `new Function` (incompatible with a strict content security policy) and it loads Google Fonts. It has no unit tests. The repository has no application code, package manifest or workflows yet. Node 22 is installed locally, so implementation starts by installing Node 26 LTS.

The prototype is the reference for layout, wording and behaviour, except where the specs add to it (portrait notice, keyboard play).

## Goals / Non-Goals

**Goals:**
- A static site with no server code.
- Game rules that can be tested without a browser.
- A second game can be added without reworking the first.

**Non-Goals:**
- Games 2 and 3, sound, saved progress, offline or installable app, other languages or currencies.
- A portrait or phone-specific layout.
- Changing `designs/` or the Claude Design canvas.

## Decisions

### Technology stack
Each choice must be modern, actively maintained and widely used, with support from its vendor or community.

| Need | Choice | Backing |
| --- | --- | --- |
| UI | React 19 | React Foundation, Meta; the largest UI ecosystem |
| Build and dev server | Vite 8 with `@vitejs/plugin-react` | Vite team and VoidZero |
| Language | TypeScript 6 | Microsoft |
| Lint | ESLint 10 with `typescript-eslint` and the React Hooks rules | OpenJS Foundation |
| Unit and component tests | Vitest 5 | Vite ecosystem |
| Browser tests | Playwright | Microsoft |
| Deploy | Wrangler 4 through `cloudflare/wrangler-action` | Cloudflare |
| Fonts | Fontsource packages | Community; OFL fonts |
| Runtime | Node 26 LTS | OpenJS Foundation |

Versions are the current majors at the time of planning. Each is locked in the lockfile, and Dependabot proposes updates.

- TypeScript 7 is released, but `typescript-eslint` only supports versions below 6.1. Move to 7 once it does.
- Preact is smaller but has a smaller community and no comparable vendor backing.
- Next.js and similar frameworks add server features and routing that a static game does not use.
- Shipping the `.dc.html` files with `support.js` needs `unsafe-eval`, and `support.js` is a prototype shim.

Runtime dependencies are limited to `react`, `react-dom` and the two font packages. Everything else is a development dependency, installed with `npm ci`.

### Layout of the code
```
src/app/         welcome screen, game switching, stage scaling
src/games/shop/  rules (pure TypeScript), screens, art
public/_headers  Cloudflare response headers
tests/           browser tests
```
Rules (challenge generation, money, basket, guessing, help steps, purse) are pure functions that take a random source as a parameter, so tests are repeatable. No router: the current screen is in memory, which matches "reload returns to the welcome screen" and needs no history or redirects.

The prototype's `?start=` shortcuts, sample challenge and tweak options are not carried over.

### Fixed stage, scaled
Keep the prototype's 1280 by 800 coordinate system and scale it with a CSS transform, converting pointer positions back to stage coordinates. A fluid responsive layout would mean redesigning every screen.

The viewport meta tag sets `interactive-widget=resizes-visual` so an on-screen keyboard overlays the page instead of shrinking the stage. Pinch zoom stays enabled. Portrait orientation covers the stage with the notice without unmounting it.

### Styling under a strict policy
Static styles move to CSS files. Positions that change at run time use React style objects, which set properties through the CSSOM and are allowed without `unsafe-inline`.

### Self-hosted assets
Fonts come from `@fontsource/baloo-2` and `@fontsource/nunito` (weights 600 and 800), bundled by Vite. SVG art is copied into `src/`. `assetsInlineLimit: 0` avoids `data:` URLs and the module preload polyfill is turned off so nothing uses `fetch`.

### Headers in `public/_headers`
```
/*
  Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  Strict-Transport-Security: max-age=31536000
```
The browser tests serve the built files with these headers parsed from the same file, so a policy that breaks the app fails the build. A `favicon` file is shipped so no request is refused.

### One workflow, two jobs, Wrangler direct upload
- `check`: `npm ci`, `npm audit --omit=dev`, lint, type check, unit tests, build, Playwright tests; uploads `dist/`. Runs on pull requests and pushes to `main`.
- `deploy`: needs `check`, runs only for pushes to `main`, in a `production` environment; downloads that same `dist/` and runs `wrangler pages deploy` through Cloudflare's `wrangler-action`.

Workflow permissions are `contents: read`, third-party actions are pinned to commit SHAs, and `pull_request_target` is not used. Secrets: `CLOUDFLARE_API_TOKEN` (scoped to Cloudflare Pages edit) and `CLOUDFLARE_ACCOUNT_ID`.

Cloudflare now recommends Workers static assets for new projects. Pages is not marked deprecated and is what was asked for, so it is the target. The app is plain static files and Workers also reads `_headers`, so moving later only changes the deploy step and Cloudflare configuration.

Cloudflare's own Git integration was rejected because the request is for GitHub Actions. Preview deployments for pull requests are left out so that credentials are never needed there.

Dependabot covers npm and Actions updates.

### Testing
Vitest for the rules. Playwright (Chromium, plus WebKit for tablet Safari) for full play-throughs by drag and by keyboard, and for the privacy checks: no off-origin requests, empty cookies and storage, no policy violations.

## Risks / Trade-offs

- [Cloudflare puts new work into Workers rather than Pages] → Keep nothing Pages-specific in the app, so a move stays small.
- [Cloudflare processes visitor IP addresses to serve the site] → Unavoidable for any host; the app itself collects nothing. The README says so.
- [Cloudflare Web Analytics or other dashboard features can inject scripts] → Leave them off; the policy blocks injected scripts, and a post-deploy check confirms no off-origin requests.
- [Scaled stage gives small targets on small screens] → Landscape tablet and desktop are the target; check 1024 by 768.
- [On-screen keyboard can still cover the guess inputs on some tablets] → Check on a real device before calling it done; this cannot be verified in the automated tests.
- [Playwright pointer events are not real touch] → Same real-device check.
- [Prototype and app can drift apart] → The specs become the source of truth for behaviour.

## Migration Plan

1. Owner creates the Pages project (Direct Upload, production branch `main`) and adds the two secrets.
2. Merge to `main`; the workflow deploys.
3. Check the live headers and play one challenge.

Rollback: use Cloudflare Pages "Rollback to this deployment", or revert the commit and let the workflow redeploy.
