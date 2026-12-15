# Stackstash Playwright

End-to-end tests for the public [Stackstash](https://stackstash.dev) site.

Browser tests run in Chromium against the deployed site. API tests call the same public origin with Playwright's request API. Nothing here starts the app or uses a signed-in session.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test
```

API tests only:

```bash
npm run test:api
```

Headed browser tests:

```bash
npm run test:headed
```

To use a different public base URL:

```bash
PLAYWRIGHT_BASE_URL=https://stackstash.dev npm test
```

## What the tests cover

- The homepage, and opening the React tool from the showcase
- Searching for a tool and opening its page
- Browsing the tools catalog from the header and opening a tool
- Browsing stacks from the header and opening a stack
- Opening the compare index and a price comparison

API tests, with no account:

- `GET /api/catalog`
- `GET /api/tools/check-name`
- `POST /api/stacks/estimate`
- `GET /api/auth/me` while signed out
