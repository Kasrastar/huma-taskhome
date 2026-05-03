# Huma

Automated tests for the Tic-Tac-Toe app shipped as static files in `server/` (main entry: `server/index.html`). The suite does **not** require a running HTTP server: Playwright and Cucumber open the app with a local `file://` URL.

## Prerequisites

- **Node.js** 18 or newer
- **pnpm** (this repo pins `pnpm@10.33.2` in `package.json`; [install pnpm](https://pnpm.io/installation) or use `corepack enable` then `corepack prepare pnpm@10.33.2 --activate`)
- **Google Chrome** installed — both Playwright config and Cucumber hooks use the Chrome channel by default

## Setup

Run these from the **project root** (`huma/`):

```bash
pnpm install
pnpm exec playwright install chrome
```

That installs JavaScript dependencies and the Playwright Chrome-channel integration tests rely on.

### Using npm instead

If you do not use pnpm:

```bash
npm install
npx playwright install chrome
```

### Optional environment file

Copy `.env.example` to `.env` when you want to set variables such as `CI` locally (see below). This file is optional for everyday runs.

## Commands to run the project

There is no separate “dev server” script: **running the project means running the test suites** (or opening `server/index.html` manually).

| Command | What it does |
|--------|----------------|
| `pnpm test:e2e` | Playwright tests in `tests/` |
| `pnpm test:e2e:ui` | Playwright with the interactive UI |
| `pnpm test:bdd` | Cucumber scenarios in `features/` |
| `pnpm test:bdd:parallel` | Same as above with 4 parallel workers |

With npm, use `npm run test:e2e`, `npm run test:e2e:ui`, and so on.

### Try the app in a browser

Open `server/index.html` in Chrome (file path or drag-and-drop) for a manual check without Playwright.

## Reports and artifacts

- **Playwright**: HTML report under `playwright-report/`; failed runs may capture traces and screenshots per `playwright.config.ts`.
- **Cucumber**: `cucumber-report.html` is written at the project root after a BDD run.

## Environment variables

| Variable | Where | Purpose |
|----------|--------|---------|
| `CI` | Playwright (`playwright.config.ts`) | Truthy values enable CI-oriented settings (forbid `.only`, retries, worker count). Documented in `.env.example`. |
| `PW_CHANNEL` | Cucumber (`features/support/hooks.ts`) | Browser channel for Playwright (default `chrome`). For example set to `msedge` to use Edge if installed. |

## Repository layout (short)

- `server/` — static Tic-Tac-Toe UI opened by tests
- `tests/` — Playwright specs
- `features/` — Gherkin features and step definitions
- `pom/` — page objects shared by Playwright and Cucumber
