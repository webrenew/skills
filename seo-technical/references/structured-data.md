# Structured data (JSON-LD)

Open this to add, fix or remove schema markup.

| Page | Type | What Google can show |
|---|---|---|
| Home or About, once | `Organization` | Logo (112 x 112 px or more) and business details |
| Home only | `WebSite` with `name` and `url` | Site name |
| Product | `Product` with `offers` | Price, stock, ratings |
| Post | `Article` or `BlogPosting` | Title, image, date |
| Below the top level | `BreadcrumbList`, two items or more | Breadcrumbs, on desktop |
| Local business | A `LocalBusiness` subtype | See `launch-local-seo` |

Markup makes a page eligible. It does not guarantee a rich result. Types come and go, so check the list
first: developers.google.com/search/docs/appearance/structured-data/search-gallery.

**Google no longer shows:** `HowTo` (since September 2023), the sitelinks search box, a `WebSite` with
`SearchAction` (since 21 November 2024), and `FAQPage` (since 7 May 2026). A visible FAQ still helps
readers.

## Component

```tsx
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escape "<" so that a value can never close the script tag.
  const json = JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c")
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
}
```

Render it in a Server Component. Use a plain `<script>`, not `next/script`.

## Product

```tsx
<JsonLd
  data={{
    "@type": "Product",
    name: product.name,
    image: product.images, // absolute URLs
    description: product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand },
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/products/${product.slug}`,
      price: product.price, // 49.5, not "$49.50"
      priceCurrency: product.currency, // "USD"
      availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  }}
/>
```

- A page that sells the product needs `name`, `image`, and an `Offer` with a price above zero and a
  currency. `AggregateOffer` is not valid there.
- Use one source for the markup and the visible price.
- Add `aggregateRating` only when the page shows those real reviews.

## Article

Add `headline`, `image`, `datePublished`, `dateModified` and `author`. Google requires none of them.

- Send dates with a time zone (`toISOString()`), and show the same date on the page.
- Each author is a separate `Person` with a `url`. `name` holds only the name: no job title, no "by".

## BreadcrumbList

Build it from the same array as the visible breadcrumb:

```tsx
itemListElement: crumbs.map((crumb, index) => ({
  "@type": "ListItem",
  position: index + 1,
  name: crumb.label,
  item: `${SITE_URL}${crumb.href}`,
}))
```

## What loses rich results

- Markup for content that is not on the page, or invented reviews and prices.
- Stars for your own business on your own site, also from a review widget.
- Image URLs that `robots.txt` blocks.
