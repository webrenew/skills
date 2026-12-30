# Measure and monitor

Open this file to take a baseline, to measure again after a fix, or to set up monitoring.

## Field data

Open PageSpeed Insights. The top block is field data for the URL, or for the whole origin if the
URL has too little traffic. Write down which one you read. To get it from a script, use the Chrome
UX Report API (`launch-site-health-report` has the code).

## Lab data: 5 runs, then the median

The Lighthouse default is a simulated phone on slow 4G. Keep it.

```bash
URL=https://example.com/; OUT=perf/before   # then perf/after
mkdir -p "$OUT"
for i in 1 2 3 4 5; do
  npx lighthouse "$URL" --only-categories=performance --output=json \
    --output-path="$OUT/$i.json" --chrome-flags="--headless" --quiet
done
jq -s 'def stats: sort | {median: .[length/2|floor], min: .[0], max: .[-1]};
  . as $runs
  | ["largest-contentful-paint", "cumulative-layout-shift", "total-blocking-time"]
  | map({(.): (. as $id | $runs | map(.audits[$id].numericValue) | stats)}) | add' "$OUT"/*.json
```

- Run one at a time on a quiet machine. A change smaller than the gap from `min` to `max` is noise.
- For a local check, use `next build` and `next start`. Compare local only with local.
- To find the cause, record a load or a slow interaction in the DevTools Performance panel, in an
  incognito window with 4x CPU slowdown.
- To see whether the HTML comes from a cache, run this twice. The first request can be a miss.

```bash
curl -sI "$URL" | grep -iE '^(cache-control|age|x-vercel-cache|cf-cache-status)'
```

## Report real visits

Use the host's speed product, or send the metrics to your own endpoint:

```tsx
'use client'
import { useReportWebVitals } from 'next/web-vitals'

// Keep this outside the component. A new function on each render sends duplicates.
const reportMetric: Parameters<typeof useReportWebVitals>[0] = (metric) => {
  const { id, name, value, rating, navigationType } = metric
  const path = new URL(metric.navigationURL ?? window.location.href).pathname
  navigator.sendBeacon('/api/vitals', JSON.stringify({ id, name, value, rating, navigationType, path }))
}

export function WebVitals() {
  useReportWebVitals(reportMetric)
  return null
}
```

- Render it once in the root layout. Read the 75th percentile by page and device, not the average.
- Keep `soft-navigation` results apart from full page loads.
- The endpoint is public. Check the values, and limit the size and rate.

## Lab budget in CI

Save as `lighthouserc.json`. Run `pnpm build`, then `pnpm dlx @lhci/cli autorun`.

```json
{
  "ci": {
    "collect": { "startServerCommand": "pnpm start", "url": ["http://localhost:3000/"], "numberOfRuns": 5 },
    "assert": {
      "assertions": {
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500, "aggregationMethod": "median" }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1, "aggregationMethod": "median" }]
      }
    },
    "upload": { "target": "filesystem", "outputDir": "./lhci-reports" }
  }
}
```

Keep `aggregationMethod`: the default uses the best run. If the page fails today, set the limit
just above the current median and lower it after each fix.
