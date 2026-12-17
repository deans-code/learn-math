# Proposal

## Why

The welcome screen and Sam's Market game exist only as design prototypes under `designs/`, which rely on a local stand-in runtime and load fonts from Google. Children cannot use them safely or from a public address, so they need to be built as a real web app.

## What Changes

- Build a production web app from the `designs/shop-game` prototype: the welcome (game selection) screen and Sam's Market.
- Carry over the prototype's play: difficulty levels, shopping-list challenges, basket, till, total guessing with notes and step-by-step help, and paying from a purse.
- Show "Game 2" and "Game 3" as coming soon, not selectable.
- Make the app private by design: no accounts, cookies, browser storage, analytics or third-party requests; fonts and artwork are served by the app itself.
- Ship restrictive security response headers.
- Add GitHub Actions workflows that check every pull request and deploy `main` to Cloudflare Pages.
- Keep `designs/` unchanged as the visual reference.

Assumptions:
- "In the designs folder" means the screens designed there; the app code lives outside `designs/`.
- The target is a landscape tablet or desktop. A portrait screen asks the player to turn the device.
- Nothing is saved between visits, so reloading returns to the welcome screen.
- Money is GBP, and the set total (not the unit price) is shown in the basket popup, as the prototype does by default.

## Capabilities

### New Capabilities

- `game-selection`: the welcome screen and moving between it and a game.
- `shop-game`: Sam's Market rules, from difficulty choice through to paying.
- `privacy-and-security`: what the app may collect, store, request and allow.
- `deployment`: how changes are checked and published.

### Modified Capabilities

None. There are no existing specs.

## Impact

- New app source, tests and build configuration at the repository root.
- New dependencies, installed from npm. Each must be modern, maintained, popular and backed by a vendor or community; see `design.md`.
- New `.github/workflows/`.
- One-off setup by the repository owner: a Cloudflare Pages project and two GitHub secrets.
