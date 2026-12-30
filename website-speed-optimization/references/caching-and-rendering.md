# Caching and rendering

Open this file when time to first byte is slow, or before you change caching in Next.js 16.

## Find the slow part first

- [ ] Independent requests run together with `Promise.all`. No query runs once per list item.
- [ ] No Server Component calls the site's own Route Handler. Call the function directly.
- [ ] `proxy.ts` (`middleware.ts` before 16) has a `matcher`. Without one, it runs on every
  request, static files included.
- [ ] Repeated reads use React `cache()`. It removes repeats within one request only.

## Stream slow parts

If the page awaits all data first, `<Suspense>` does nothing. Await inside the boundary:

```tsx
import { Suspense } from 'react'

type Props = { params: Promise<{ id: string }> }

export default function ProductPage({ params }: Props) {
  return (
    <>
      <Suspense fallback={<ProductSkeleton />}><Product params={params} /></Suspense>
      <Suspense fallback={<ReviewsSkeleton />}><Reviews params={params} /></Suspense>
    </>
  )
}

async function Reviews({ params }: Props) {
  const { id } = await params
  return <ReviewList reviews={await getReviews(id)} />
}
```

If the LCP element is inside a boundary, its data still delays LCP. Cache that data, and list
known pages in `generateStaticParams`.

## Two caching models

Look for `cacheComponents: true` in `next.config.ts`. Do not turn it on as a quick fix: it changes
how every route renders.

| Need | With `cacheComponents` | Without it |
|---|---|---|
| Cache a query | `'use cache'` and `cacheLife` | `unstable_cache(fn, keys, { revalidate, tags })` |
| Cache a `fetch` | Put it in a `'use cache'` function | `fetch(url, { next: { revalidate: 3600, tags } })` |
| Refresh a page on a timer | `cacheLife` | `export const revalidate = 3600` |
| Render on each request | The default, inside `<Suspense>` | `export const dynamic = 'force-dynamic'` |

```tsx
import { cacheLife, cacheTag } from 'next/cache'

export async function getProduct(id: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('products')
  return db.product.findUnique({ where: { id } })
}
```

- `cacheComponents` replaces `experimental.ppr`, which is removed. `'use cache'` replaces
  `unstable_cache`, which still works.
- Remove `dynamic`, `revalidate`, `fetchCache` and `runtime` exports when `cacheComponents` is on.
- Arguments are part of the cache key. Read `cookies()` outside and pass in only what you need.
- At request time, `'use cache'` keeps entries in one server's memory. On serverless hosts, use
  `'use cache: remote'` if they must last. It adds a network lookup.

## Refresh after a change

| Call | Where | Next visitor gets |
|---|---|---|
| `updateTag('products')` | Server Actions only | Fresh data, after a wait |
| `revalidateTag('products', 'max')` | Server Actions, Route Handlers | The old copy, while a new one is made |
| `revalidateTag('products', { expire: 0 })` | Webhooks | Fresh data, after a wait |

`revalidateTag` with one argument is deprecated.

## HTTP and CDN headers

- A public API response can use `public, s-maxage=3600, stale-while-revalidate=86400` as its
  `Cache-Control` value. Never do this if the response depends on a cookie or session.
- Next.js already sets one-year `immutable` headers on `/_next/static/`. Do not add a rule.
- Files in `public/` get `max-age=0`. Set a long lifetime only if the file name changes with the
  content.
- `revalidateTag` does not clear a separate CDN in front of Next.js. Purge that too.
