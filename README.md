# learn-math

Maths games for children, played in the browser on a landscape tablet or computer.

The first game is **Sam's Market**: follow a shopping list, work out the total and pay with coins.

## How it is built

Work happens in two stages, with Claude Code doing the legwork and a person reviewing at each step:
**design and prototype** with Claude Design, then **plan and implement** with
[OpenSpec](https://github.com/Fission-AI/OpenSpec).

### 1. Design and prototype with Claude Design

The aim is to settle how a game looks and plays while changes are still cheap.

1. In Claude Code, ask for a design with Claude Design, describing the screens, the player and the rules.
2. Claude draws it on a canvas as a clickable prototype.
3. Play it, then ask for changes. For Sam's Market this added shopping-list challenges, difficulty levels and a notes panel.
4. Save the screens and artwork in `designs/`, so they are versioned with the code. Open
   `designs/index.html` in a browser to play them; see `designs/README.md`.

The prototypes are throwaway-quality code. They show what to build, and are not shipped.

### 2. Plan and implement with OpenSpec

The aim is to agree what will be built, in writing, before building it.

| Step | Ask Claude Code | Result |
| --- | --- | --- |
| Propose | `/openspec-propose` and a description | A folder in `openspec/changes/` with a proposal, specs, design and tasks |
| Review | Read it and ask for changes | An agreed plan, committed before any code |
| Apply | `/openspec-apply-change` | The tasks are implemented, tested and ticked off |
| Archive | `/openspec-archive-change` | Once finished, the specs move to `openspec/specs/` as the record of what the app does |

- **Specs** say what the app must do, as testable scenarios.
- **Design** records technical choices and why they were made.
- **Tasks** each say how to check they are done.

State standing expectations when proposing. For this app: private by design, deployable to
Cloudflare Pages from GitHub Actions, and built on modern, well-supported tools.

Specs are the source of truth for behaviour. If implementation shows the plan is wrong, update
the plan first. A new game follows the same two stages.

## Run it

Needs Node 26 (see `.nvmrc`).

```sh
npm ci
npm run dev        # development server with live reload
npm run build      # production site in dist/
npm run preview    # serve dist/ with the production security headers
```

## Check it

```sh
npm run lint
npm run typecheck
npm test                                   # game rules
npx playwright install chromium webkit     # once
npm run test:browser                       # builds, then plays the game in both browsers
```

## Privacy

The app has no accounts, asks for no personal details and keeps nothing on the device:
no cookies, local storage or analytics. It loads everything from its own address, and
notes typed during a game stay in the page until the game moves on.

The host, Cloudflare, necessarily sees visitors' IP addresses in order to serve the site.
Leave Cloudflare Web Analytics and any script-injecting features switched off.

The security headers are in `public/_headers`.

## Deploy

`.github/workflows/ci.yml` checks every pull request, and deploys `main` to Cloudflare Pages
once all checks pass.

One-off setup:

1. Create the Pages project:
   ```sh
   npx wrangler login
   npx wrangler pages project create learn-math --production-branch main
   ```
2. In Cloudflare, create an API token with only the **Account → Cloudflare Pages → Edit** permission.
3. Add the two secrets to the GitHub repository (each command asks for the value):
   ```sh
   gh secret set CLOUDFLARE_API_TOKEN
   gh secret set CLOUDFLARE_ACCOUNT_ID
   ```

To roll back, use **Rollback to this deployment** in the Pages dashboard, or revert the commit.

## Layout

| Folder | What it holds |
| --- | --- |
| `src/app/` | Welcome screen and screen scaling |
| `src/games/shop/` | Sam's Market: rules, state, screens and art |
| `tests/` | Browser tests and the preview server |
| `designs/` | The original clickable prototypes |
| `openspec/` | What the app must do, and how changes are planned |
