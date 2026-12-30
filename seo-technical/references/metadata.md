# Metadata

Open this to fix titles, descriptions or the base URL, or when tags are missing from `<head>`.

## Root layout

```tsx
// app/layout.tsx. SITE_URL is one constant in lib/site.ts: "https://acme.com", no final slash.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { template: "%s | Acme", default: "Acme: waterproof bags made in Ohio" },
  description: "Waterproof bags for work and travel, repaired for life.",
  openGraph: { siteName: "Acme", type: "website", locale: "en_US" },
  // No alternates.canonical here: every page would inherit it.
}
```

- `title.template` needs `title.default`. It applies to child segments, not to `page.tsx` in the same
  folder. `title: { absolute: "..." }` ignores it.
- Without `metadataBase`, a relative URL can fail the build or get the wrong host.

## Page with dynamic data

```tsx
// app/products/[slug]/page.tsx
const getProduct = cache(findProduct) // React cache: metadata and page share one query

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProduct(slug)
  if (!product) return {} // the page calls notFound()

  return {
    title: product.name,
    description: product.summary,
    alternates: { canonical: `/products/${product.slug}` },
  }
}
```

Metadata exports work only in Server Components. If `page.tsx` has `"use client"`, move the client part
to its own file.

## The page replaces the layout's object

| The page sets | It loses |
|---|---|
| `openGraph: { title }` | The layout's image, site name and locale |
| `alternates: { canonical }` | The layout's `languages` |
| `robots: { index: false }` | The layout's `googleBot` rules |

Leave `openGraph` out of the page, or put the shared fields in a `baseOpenGraph` constant and spread it:
`openGraph: { ...baseOpenGraph, title }`. If the layout's `openGraph` has no title or description,
Next.js fills them from the page.

## Tags are missing from `<head>`

When a page renders at request time, Next.js can stream the metadata into `<body>`. Google reads it there.
Bots that read only HTML (Bingbot, Twitterbot, Slackbot, LinkedInBot) get it in `<head>`, because Next.js
knows their user agents. Test with `curl -A "Twitterbot/1.0"`.

To add a bot, set `htmlLimitedBots` in `next.config.ts`. Your value **replaces** the default list, so
include the default bots.

With `cacheComponents: true`, a static page fails when its metadata reads uncached data. Add `"use cache"`
to `generateMetadata`, and return URLs as strings.
