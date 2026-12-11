# Stackstash Playwright

End-to-end tests for the public [Stackstash](https://stackstash.dev) site.

The tests run in Chromium against the deployed site. They do not start the app or call anything other than pages on that site.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test
```

Headed:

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
