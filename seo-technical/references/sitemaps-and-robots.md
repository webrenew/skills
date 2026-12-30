# Sitemaps, robots.txt and noindex

Open this to fix `sitemap.ts` or `robots.ts`, keep a page out of search, or block a crawler.

## Sitemap

```ts
// app/sitemap.ts
export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPublishedPosts()
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/about` }, // no lastModified when you do not know the date
    ...posts.map((post) => ({ url: `${SITE_URL}/blog/${post.slug}`, lastModified: post.updatedAt })),
  ]
}
```

- Next.js caches this route. Without `revalidate`, new posts can be missing until the next deploy.
- With `cacheComponents: true`, `revalidate` is not available. Move the query to a function with
  `"use cache"` and `cacheLife("hours")`.
- Leave out drafts, `noindex` pages, redirected URLs, and filter or search URLs.

## More than 50,000 URLs

One file holds at most 50,000 URLs or 50 MB uncompressed.

```ts
// app/products/sitemap.ts, served at /products/sitemap/0.xml, /products/sitemap/1.xml, ...
const URLS_PER_FILE = 50_000

export async function generateSitemaps() {
  const files = Math.ceil((await countProducts()) / URLS_PER_FILE)
  return Array.from({ length: files }, (_, id) => ({ id }))
}

export default async function sitemap({ id }: { id: Promise<string> }): Promise<MetadataRoute.Sitemap> {
  const offset = Number(await id) * URLS_PER_FILE // id is a promise of a string in Next.js 16
  const products = await listProducts({ offset, limit: URLS_PER_FILE }) // in a fixed order
  return products.map((product) => ({ url: `${SITE_URL}/products/${product.slug}` }))
}
```

**Next.js makes no index file.** List each file in `robots.ts`, or write an index in a route handler.

## robots.ts

```ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/search"] },
    sitemap: [`${SITE_URL}/sitemap.xml`], // and each generateSitemaps file
  }
}
```

- **Groups do not add up.** A crawler with its own group ignores the `*` group, so repeat shared rules.
- The longest matching path wins. The file covers one host only, not subdomains.
- Google ignores `host`, `crawl-delay` and `noindex` lines here.
- The file is public, and it is not access control. Put a login on private pages.

## Keep a page out of search

Set `robots: { index: false }` in the page's metadata. For a PDF, send the header
`X-Robots-Tag: noindex` from `headers` in `next.config.ts`. Do not disallow the URL as well.

Other useful rules: `nosnippet` (no snippet, and no direct use in AI Overviews or AI Mode),
`max-snippet`, `max-image-preview:large` and `noimageindex`. Google ignores `noarchive` and `nocache`.

## AI crawlers

This is the owner's decision. Search and training use different names, so say what each block does.

| Name in robots.txt | If you disallow it |
|---|---|
| `GPTBot` | OpenAI should not use the content for training |
| `OAI-SearchBot` | ChatGPT search answers do not show the site |
| `Google-Extended` | No Gemini training or grounding outside Search. Google Search does not change |
| `CCBot` | Common Crawl, an open web archive, stops collecting the site |

- AI Overviews and AI Mode have their own setting in Search Console.
- robots.txt is a request. A crawler that ignores it needs a firewall rule.
- Names change. Check each company's crawler page first (this table: December 2026).
