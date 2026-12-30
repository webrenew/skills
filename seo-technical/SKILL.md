---
name: seo-technical
description: >
  Find and fix the code problems that keep pages out of search results, or make them show up
  wrong: noindex tags, bad canonical URLs, soft 404s, redirect chains, missing titles, invalid
  structured data and stale sitemaps. Use this skill when the user says "SEO audit", "technical
  SEO", "Google is not indexing my page", "wrong title in Google" or "share preview is broken",
  or works on generateMetadata, metadataBase, JSON-LD, schema markup, rich results,
  opengraph-image, sitemap.ts, robots.txt, canonical, hreflang, trailing slashes, 301 or 308
  redirects, notFound, or blocking AI crawlers such as GPTBot.
---

# Technical SEO: help search engines find every page

**RULE: Judge the response the server sends, not the source code. A fix is done when `curl` on the
production URL shows the right status, title, canonical, robots rule and content.**

This skill gives you an audit to run, the rules that catch most problems, and code for each fix. The
developer or agency that builds the site runs it. The code uses Next.js 16 App Router. The rules on
status codes, canonicals, robots, sitemaps, structured data and hreflang apply to any stack.

## How to run it

1. **Set the scope.** Use the production domain. Pick one URL for each template, and one URL that
   does not exist.
2. **Run the audit loop** in [references/audit.md](references/audit.md). It prints the status,
   canonical, robots rule and title of each page in the sitemap.
3. **Search the code** for candidates, not faults, from the app root:

   ```bash
   grep -rnE "canonical|noindex|index: false|metadataBase|ld\+json|FAQPage|HowTo|SearchAction" \
     --include="*.ts*" --exclude-dir=node_modules --exclude-dir=.next .
   grep -rnE "router\.(push|replace)|[rR]edirect\(|notFound\(" \
     --include="*.ts*" --exclude-dir=node_modules --exclude-dir=.next .
   find . \( -name node_modules -o -name .next \) -prune -o \( -name "robots.*" \
     -o -name "sitemap.*" -o -name "opengraph-image*" -o -name "loading.tsx" \) -print
   ```

4. **Read Search Console**, if you have access: the Page indexing report, and URL Inspection for one
   URL per template. Only this shows the canonical that Google chose.
5. **Judge in the order of the sections below.** A perfect title on a `noindex` page is worth nothing.
6. **Fix** the shared layout, helper or config first. One wrong line there breaks every page.
7. **Verify** with the audit loop on the deployed URL. Then report.

Ask the owner before you change live URLs, remove pages from the index, or block a crawler.

## 1. Search engines can open and index the page

- **No `noindex` on a page that must rank**, in the meta tag or the `X-Robots-Tag` header. A
  staging setting that ships is the usual cause.
- **Do not put `Disallow` and `noindex` on the same URL.** A blocked crawler never sees the
  `noindex`, so the URL can still appear.
- **Never disallow `/_next/`.** It holds the scripts, styles and optimized images that Google needs.
- **An unknown URL returns 404**, not a 200 with "not found" text. In Next.js, a `loading.tsx` or
  `<Suspense>` above the check sends a 200 before `notFound()` runs.

Code: [references/sitemaps-and-robots.md](references/sitemaps-and-robots.md) and
[references/canonicals-and-redirects.md](references/canonicals-and-redirects.md).

## 2. One URL for each page

- **Each page has an absolute canonical to itself.**
- **Never set `alternates.canonical` in the root layout.** Every page without its own inherits it, and
  tells Google that it is a copy of the home page.
- **Pick one form** of host, protocol, final slash and case. Redirect the others. Use that form in
  links, canonicals, the sitemap and structured data.
- **A moved page uses one permanent redirect (301 or 308).** `redirect()` in Next.js sends a 307, which
  is temporary. Use `permanentRedirect()` or `redirects` in `next.config.ts`.
- **No match for an old URL? Let it return 404.** Google can treat a redirect to the home page as a
  soft 404.

Code: [references/canonicals-and-redirects.md](references/canonicals-and-redirects.md).

## 3. Content and links are in the first HTML

- **The server response has the main text, the heading and the links.** Google runs JavaScript later.
  Many other crawlers never do.
- **Every link is an `<a href>`.** Crawlers do not click buttons.
- **Every important page has a link from another page**, with text that names the target.
- **Images that carry meaning have alt text.** Decorative images have `alt=""`.

Code: [references/rendering-and-links.md](references/rendering-and-links.md).

## 4. Titles and descriptions

- **Each page has its own title and description.** Google sets no length limit, but cuts text to fit the
  screen. Put the important words first. About 60 characters is a good target for a title.
- **Set `metadataBase` once**, in the root layout.
- **Next.js replaces nested metadata. It does not merge it.** A page that sets `openGraph: { title }`
  loses the image from the layout.
- Skip `keywords`. Google does not use it.

Code: [references/metadata.md](references/metadata.md).

## 5. Structured data: only what is true and still used

- **Mark up only what a visitor can see.** Google can remove rich results for fake or hidden content.
- **Do not add `FAQPage`, `HowTo` or the `SearchAction` search box to get a rich result in Google.**
  Google stopped showing all three. Correct markup that is already there does no harm.
- **Escape `<` in JSON-LD.** If you do not, a product name can close the script tag and run code.

Types and code: [references/structured-data.md](references/structured-data.md).

## 6. The sitemap tells the truth

- List only canonical, indexable URLs that return 200.
- `lastModified` is the date the content changed. Do not send `new Date()`.
- Skip `priority` and `changeFrequency`. Google ignores both.
- Set a refresh time. Next.js can freeze a database-backed `sitemap.ts` at build time.

Code: [references/sitemaps-and-robots.md](references/sitemaps-and-robots.md).

## 7. Share previews work

Each page has an Open Graph title, description and a 1200 x 630 image at an absolute URL. Test a detail
page, not only the home page. Code: [references/social-images.md](references/social-images.md).

## 8. More than one language

Each version lists every version and itself, and has a canonical to itself. Do not redirect visitors
between languages by IP address. Code: [references/international.md](references/international.md).

## 9. Speed is one signal of many

Google's ranking systems use Core Web Vitals: LCP of 2.5 s or less, INP of 200 ms or less (INP replaced
FID) and CLS of 0.1 or less. Relevant content matters more. For fixes, use `website-speed-optimization`.

## Output

Lead with what fails and what the owner must do. Do not promise a position or a date.

```
## Technical SEO report for example.com: 21 PASS, 3 FAIL, 1 OWNER

### Fix first
| Check | Pages | Evidence | Fix | Status |
|---|---|---|---|---|
| Canonical | 48 of 52 | All point to the home page | Set it per page, not in app/layout.tsx | Fixed, checked live |

### Owner actions
1. In Search Console, open Sitemaps and submit https://example.com/sitemap.xml.

### Passed
Short list grouped by section.

### Not tested
What you could not check, and why. For example: no Search Console access.
```

## Related skills

- `launch-local-seo`: Google Business Profile, reviews, service pages and `LocalBusiness` markup.
- `content-blog-post`: writes the post that this markup describes.
- `content-refresh`: decides which old posts to update, merge or redirect.
- `website-speed-optimization`: Core Web Vitals fixes.
- `launch-site-checklist`: the go-live check, with redirects from an old site.
- `google-analytics`: links Search Console and counts the leads from search.
- `accessibility-audit`: alt text, headings and link text in full.
