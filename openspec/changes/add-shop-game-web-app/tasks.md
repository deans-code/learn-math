# Tasks

## 1. Project setup

- [ ] 1.1 Add `package.json`, lockfile, `.nvmrc` for Node 26, React, Vite, TypeScript, Vitest, ESLint and `.gitignore` entries for `node_modules/` and `dist/`, at the versions in `design.md`; verify `npm ci`, lint, type check, test and build scripts succeed
- [ ] 1.2 Add `public/_headers`, favicon, viewport meta, Vite asset settings and self-hosted fonts; verify `dist/` contains the headers and font files and no reference to another origin
- [ ] 1.3 Add Playwright and a test server that applies `dist/_headers`; verify a smoke test loads the built page with those headers and no policy violations

## 2. Shell and welcome screen

- [ ] 2.1 Build the scaled stage and portrait notice; verify with browser tests at 1280x800, 1024x768 and a portrait size that state survives rotating
- [ ] 2.2 Build the welcome screen and game switching per `specs/game-selection`; verify browser tests for choosing the shop, inert coming-soon games and returning home

## 3. Shop game rules

- [ ] 3.1 Implement money formatting, difficulty levels and challenge generation; verify unit tests over many seeds for price ranges, list sizes and the repeated item
- [ ] 3.2 Implement basket, till check, guessing, help steps and hints; verify unit tests cover each scenario in `specs/shop-game`
- [ ] 3.3 Implement purse and payment; verify unit tests show every possible total at each level can be paid exactly

## 4. Shop game screens

- [ ] 4.1 Build difficulty, shopping list and shop screens with drag, tap and keyboard input, copying the art into `src/`; verify browser tests for adding, refusing, removing and the till
- [ ] 4.2 Build the basket popup with guessing, help and notes, with focus moved into the dialog and messages announced; verify browser tests for wrong and right guesses, help, and notes persistence
- [ ] 4.3 Build paying and finished views; verify browser tests for under, over and exact payment and for the next challenge
- [ ] 4.4 Compare each screen's screenshot with `designs/shop-game` and fix visible differences; verify by reviewing the screenshots side by side

## 5. Privacy and end-to-end checks

- [ ] 5.1 Add browser tests that play a full challenge by drag and by keyboard in Chromium and WebKit, asserting no off-origin requests, no cookies or storage, no policy violations and inert markup in notes; verify they pass
- [ ] 5.2 Update `README.md` with how to run, test and deploy, the Cloudflare setup steps and what the app does not collect; verify the documented commands run as written

## 6. Delivery

- [ ] 6.1 Add the GitHub Actions workflow and Dependabot configuration as in `design.md`; verify the YAML parses, actions are pinned to SHAs and the deploy job is limited to pushes to `main`
- [ ] 6.2 With the owner: create the Cloudflare Pages project and add the two secrets; verify both secret names appear in the repository settings
- [ ] 6.3 With the owner: push, and confirm a pull request run checks without deploying and a `main` run deploys
- [ ] 6.4 On the live site, check the response headers, confirm no off-origin requests, and play a challenge on a real tablet including typing with the on-screen keyboard
