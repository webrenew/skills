---
name: website-speed-optimization
description: >
  Measure a slow website, find the largest cost, fix it, and report the numbers before and after.
  Use this skill when the user says the site is slow, "improve PageSpeed", "fix Lighthouse score",
  "Core Web Vitals failed", LCP, INP, CLS, TTFB, layout shift, slow clicks or slow typing, large
  bundle, "too much JavaScript", heavy images, font flash, slow third-party scripts or tag
  manager, or asks about caching, `use cache`, `revalidateTag`, `next/image`, `next/font`,
  `next/script`, `next/dynamic` or bundle analysis in Next.js. Also use it for a speed check
  before launch or after a speed regression.
---

# Website speed: fix the largest cost first, and prove it

**RULE: Measure before you change anything. Fix one cause at a time. Measure again the same way. A
fix without a before and after number is a guess.**

This skill gives you a way to find what makes a page slow, the fixes that matter, and a report
with numbers. The developer or agency that builds the site runs it. The code examples use Next.js
16 App Router. The targets, the steps and the rules on images, fonts, scripts and layout shift
apply to any stack.

## How to run it

1. **Pick the pages.** Take the home page, the main landing page and one page of each busy
   template. Use the production URL. Never measure `next dev`: it is not optimized.
2. **Read field data first**, then take a lab baseline: 5 mobile runs per page, and keep the
   median. Commands are in [references/measure-and-monitor.md](references/measure-and-monitor.md).
   Save the raw files.
3. **Name the failing metric and its largest part.** For LCP, that is one of four parts (section
   2). For INP, it is one interaction. For CLS, it is one element that moves.
4. **Find the cause in the code.** Run the searches below, then open the reference file for that
   topic.
5. **Fix the largest cost only.** Keep each fix in its own commit, so you can measure and undo it.
6. **Measure again** with the same tool, device setting, URL and number of runs. If the median did
   not improve by more than the spread between runs, say so. Undo a fix that adds complexity for
   no gain.
7. **Repeat** until the targets pass or the next fix needs a decision from the owner. Then report.

These searches find candidates, not faults:

```bash
git grep -nE '<img( |$)|priority|unoptimized' -- '*.tsx'
git grep -lE "^.use client" -- '*.tsx'
git grep -nE '<script|<Script|fonts\.googleapis|@import url' -- '*.tsx' '*.css'
git grep -nE 'force-dynamic|revalidate|no-store|unstable_cache|use cache|runtime =' -- '*.ts' '*.tsx'
git grep -nE 'cacheComponents|experimental|images' -- '*next.config.*'
```

## 1. Know what a number proves

| Metric | Good | Poor | What it measures |
|---|---|---|---|
| LCP | 2.5 s or less | over 4 s | When the largest image or text block shows |
| INP | 200 ms or less | over 500 ms | How long the page takes to respond to a click, tap or key |
| CLS | 0.1 or less | over 0.25 | How much the content moves unexpectedly |

- A page passes when the **75th percentile** of real visits is good for all three, on mobile and
  desktop separately. Only field data can show a pass.
- **Lab scores and field data differ.** A lab run is one simulated load on one device and network.
  Field data comes from real visitors over 28 days, so a fix takes weeks to show there in full.
- **A score from one run on a fast connection proves little.** Use throttled mobile runs and the
  median.
- A page-load lab run cannot measure INP. Total Blocking Time (TBT) is only a stand-in for it.
- Report the metrics, not only the 0 to 100 score. Customers never see the score.

## 2. LCP: find which part is slow

LCP is the sum of four parts. The fix depends on the part, so read the breakdown before you edit.

| Largest part | Usual cause | First fix |
|---|---|---|
| Time to first byte | Uncached page, slow query, redirects | Cache or stream (section 6) |
| Resource load delay | LCP image is lazy, or appears only after JavaScript runs | Put it in the server HTML and load it early (section 4) |
| Resource load duration | Image file too large | Correct `sizes`, smaller file |
| Element render delay | Blocking CSS or scripts, or content hidden until hydration | Render it on the server, remove the blocker |

**Never lazy-load the LCP image. Never fade in or delay the main heading with JavaScript.**
Details: [references/core-web-vitals.md](references/core-web-vitals.md).

## 3. INP and CLS: reproduce it, then fix the source

- **INP:** record the slow interaction with 4x CPU slowdown. Look for a task over 50 ms.
- `startTransition` does not make a slow function fast. It runs your callback at once and only
  lowers the priority of the render. Do less work, split it, or move it off the main thread.
- **CLS:** give each image, embed, ad and late banner its final space before it loads. A skeleton
  that has the wrong height still causes a shift.
- Animate `transform` and `opacity`, not `top`, `height` or `margin`.

Patterns and code: [references/core-web-vitals.md](references/core-web-vitals.md).

## 4. Images and fonts: usually the largest files

- The LCP image needs `loading="eager"` **and** `fetchPriority="high"`. In `next/image`,
  `fetchPriority="high"` alone still leaves `loading="lazy"`. Next.js 16 deprecates `priority`.
- Prioritize one image per page. If all images are urgent, none is.
- Each responsive or `fill` image needs a `sizes` value that matches its real width. Without it,
  the browser assumes the full viewport width and downloads too much.
- Load fonts with `next/font`, not a Google Fonts `<link>`. Keep to the families and weights in
  use.

Code and config defaults: [references/images-and-fonts.md](references/images-and-fonts.md).

## 5. JavaScript: send less of it

- Analyze the bundle before you cut. In Next.js 16, use `next analyze`. `next build` no longer
  prints sizes.
- Put `'use client'` on the smallest interactive component. Each file it imports also goes to the
  browser.
- `dynamic()` saves JavaScript at load only when the component renders later, for example after a
  click. A component that renders at once still loads at once.
- **Count the cost of each third-party tag.** Ask the owner what each one is for. Removing an
  unused tag beats any loading strategy. Never drop or delay a consent tool or conversion tag
  without the owner's agreement.

Tools, splitting patterns and script strategies:
[references/javascript.md](references/javascript.md).

## 6. Server response: cache what is shared, stream the rest

- Aim for a time to first byte of 0.8 s or less.
- Fetch independent data in parallel. Put slow parts inside `<Suspense>` with the `await`
  **inside** the boundary.
- Check `cacheComponents` in `next.config.ts` before you write any caching code. The two models
  use different APIs, and `dynamic`, `revalidate` and `fetchCache` exports fail when it is on.
- **Never put one visitor's data in a shared cache.** Check every `public` or `s-maxage` header
  for this.
- Do not switch to `runtime = 'edge'` for speed. The Edge Runtime is deprecated in Next.js 16.

Both models, tags and CDN headers:
[references/caching-and-rendering.md](references/caching-and-rendering.md).

## 7. Keep it fast

- Collect field metrics from real visitors, by page and device.
- Add a lab budget in CI, so a large import or image fails the pull request.

Setup: [references/measure-and-monitor.md](references/measure-and-monitor.md).

## Output

```
## Speed report for example.com: 5 PASS, 2 FAIL, 1 NOT TESTED

Main result: home page LCP fell from 4.8 s to 2.3 s (lab, mobile, median of 5 runs).

### Still failing
| Page | Metric | Now | Target | Largest cause | Next fix |

### Owner actions
1. Plain-language decision or step, for example: "Remove the old chat widget?"

### Before and after
| Page | Metric | Before (range) | After (range) | Fix | Commit |

### Field data
75th percentile for LCP, INP and CLS, with the 28-day dates and URL or origin level.
Or: "Not enough traffic for field data."

### Not tested
Pages, devices, browsers and signed-in screens that nobody measured.
```

- Lead with what fails. Count one PASS or FAIL per page and metric.
- Label each number **lab** or **field**, and never compare one with the other.
- State the tool, device setting and number of runs.
- Mark INP as not tested if you have no field data and did not record an interaction.
- Do not promise a higher search ranking.

## Related skills

- `launch-site-checklist`: the go-live check that sends slow pages here.
- `launch-site-health-report`: tracks Core Web Vitals over time and alerts the owner.
- `google-analytics`: installs the Google tag once, with consent. Read it before you move a tag.
- `ui-rules`: the no layout shift rule for product screens.
- `seo-technical`: crawling, metadata and structured data.
- `accessibility-audit`: check that a speed fix did not break focus, labels or reduced motion.
