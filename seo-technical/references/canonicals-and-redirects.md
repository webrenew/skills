# Canonical URLs, redirects and 404s

Open this for duplicate pages, a wrong canonical, moved URLs, redirect chains or soft 404s.

## Canonical

Set `alternates: { canonical: "/products/widget" }` in each page. `metadataBase` makes it absolute. Build
it from the record, not from the requested URL.

| Case | Canonical |
|---|---|
| Tracking parameters | The clean URL |
| `?page=2` | Itself, not page 1 |
| Another sort order | The unsorted list |
| Product color or size | The main product |
| Filter pages nobody searches for | None: use `noindex`, or block the pattern in `robots.txt` |

- A canonical is a strong signal, not an order. Google can choose another URL when links, redirects and
  the sitemap disagree.
- Do not change it with JavaScript. Do not use `noindex` to choose between duplicates.

## Redirects

```ts
// next.config.ts
async redirects() {
  return [
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.acme.com" }],
      destination: "https://acme.com/:path*",
      permanent: true, // 308
    },
    { source: "/old-blog/:slug", destination: "/blog/:slug", permanent: true },
  ]
}
```

Do the `www` redirect in the hosting settings if you can. Next.js already redirects `/about/` to
`/about`; `trailingSlash: true` reverses that.

| Method | Status | Use it for |
|---|---|---|
| `redirects`, `permanent: true` | 308 | Known moved URLs |
| `permanentRedirect()` | 308 | A move that you find in the database |
| `redirect()` | 307 | Temporary moves only |
| `proxy.ts` (`middleware.ts` before Next.js 16) | You choose | Rules that need the request |
| `router.push()` in `useEffect` | 200 | Never for a moved URL |

- Google treats 301 and 308 the same.
- Point every old URL straight at the final one. A new redirect often makes a chain from an older one.
- Update internal links and the sitemap too. Keep redirects for at least one year.
- Do not rename good URLs only to add keywords. Google says words in the URL have hardly any effect. For
  new URLs, use lowercase words with hyphens.

When an editor renames a page, save the old slug and look up both:

```tsx
const product = await getProduct(slug) // matches the current slug or an old one
if (!product) notFound()
if (product.slug !== slug) permanentRedirect(`/products/${product.slug}`)
```

## Real 404s

Once the response streams, its status is fixed at 200. `notFound()` then only adds a `noindex` tag, and a
redirect runs in the browser. Check first, outside any `<Suspense>`, and replace `loading.tsx` with a
boundary below the check:

```tsx
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  if (!(await postExists(slug))) notFound()

  return (
    <Suspense fallback={<p>Loading post</p>}>
      <PostContent slug={slug} />
    </Suspense>
  )
}
```

Do not turn a database error into a 404: Google removes 404 pages from its index. Throw instead.
