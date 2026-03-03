# qm-room-assignments

Little Hotelier automation starter for room-assignment workflows.

## Setup

1. Install dependencies:

```bash
npm install puppeteer
```

2. Run:

```bash
node index.js <email> <password>
```

Optional flags:

- `--headless=true|false` (default: `false`)
- `--baseUrl=<url>` (default: `https://app.littlehotelier.com/`)

## What It Does

- Launches Chromium with Puppeteer
- Logs into Little Hotelier
- Navigates to the Housekeeping tab
- Scrapes visible housekeeping rows into memory
- Runs a placeholder custom workflow (`runCustomWorkflow`) for you to tailor
