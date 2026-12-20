# Signal · Service overview

[Live dashboard](https://signal-ops-taupe.vercel.app/) · [Django API](https://signal-ops-taupe.vercel.app/api/usage) · [GitHub Pages](https://26abhaykumarsingh.github.io/signal-ops/)

Vercel hosts Next.js and a Django WSGI function at `/api/usage`. The GitHub Pages export also fetches that API on page load. Both dashboards use the supplied October dataset. Filters and comparisons run in the browser.

Start with **search**. Its error rate rose from 0.84% on October 17–23 to 2.70% on October 24–30. Select **Inspect service** and switch the chart between errors and requests to check whether failures rose alongside traffic.

## Run locally

Install Node.js 22 or 24 with npm and Python 3.12 with pip and venv. Run from the repository root with internet access on first start.

```sh
npm start
```

Open [Signal](http://127.0.0.1:3000). The launcher creates a virtual environment, installs dependencies and starts Django on port 8000 and Next.js on port 3000. Stop both with Ctrl+C. On Windows use `npm.cmd start` if PowerShell blocks npm scripts.

## How it works

Django reads the [supplied snapshot](https://hiring.id8devhub.com/datasets/service-usage.json) at startup. Locally, Next.js proxies [GET /api/usage](http://127.0.0.1:3000/api/usage). The response contains cleaned rows and notes. With only 239 rows, filtering in React keeps interactions instant and avoids a database.

Service and inclusive date filters apply across the dashboard. Text search narrows the table only. Error rate divides total failures by total requests. The insight compares the last seven days with the preceding seven, shortening both windows equally for selections under 14 days. Changes use unrounded rates and are shown in percentage points. The table highlights 1% as a visual guide, not a contractual target.

## Data decisions

- Removed one exact duplicate for payments-api on October 12.
- Excluded the conflicting October 19 Payments-API record. A payments-api row already exists and web-gateway has a gap. Reassigning it would require confirmation. Coverage is 239 of 240 service-days.
- Excluded the negative search cost on October 9 pending confirmation of a possible credit. Traffic and errors remain. The monthly cost is partial.
- Preserved two missing latency values as null. Daily percentiles cannot be combined into a true monthly percentile by averaging.

## Checks

After startup run `.venv\Scripts\python -m unittest` on Windows or `.venv/bin/python -m unittest` on macOS/Linux. Run `node --test stats.test.mjs` for metric tests and `npm run build` for the production frontend build.

## What I would change

Replace the snapshot-specific October 19 exception with stable service IDs and a validation report for conflicting records. This would make the next month’s import easier to review without guessing ownership.
