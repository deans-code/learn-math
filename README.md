# learn-math

Maths games for children, played in the browser on a landscape tablet or computer.

The first game is **Sam's Market**: follow a shopping list, work out the total and pay with coins.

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
