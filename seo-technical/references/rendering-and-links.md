# Rendering, fresh content and internal links

Open this when content is missing from the HTML, pages are out of date, or crawlers cannot reach a page.

## Content must not wait for the browser

Static pages are the best default. Pages rendered on each request are fine too. Content that streams in
`<Suspense>` is still server HTML. `"use client"` alone is not the fault, because Client Components also
render on the server. The fault is content that exists only after `useEffect`:

```tsx
// Wrong: the server sends an empty list.
const [products, setProducts] = useState<Product[]>([])
useEffect(() => {
  fetch("/api/products").then((res) => res.json()).then(setProducts)
}, [])

// Right: load in the Server Component, and pass the data to a client part for filters.
export default async function ProductsPage() {
  return <ProductFilters products={await getProducts()} />
}
```

Look also for `next/dynamic` with `ssr: false`, components that return `null` until they mount, and tabs or
accordions that add their text only after a click. Render that text and hide it with CSS or `<details>`.

## Static pages that go out of date

An old title or price stays in search until the page refreshes.

- Set `export const revalidate = 3600`, or call `revalidateTag(tag, { expire: 0 })` from a route that the
  CMS calls. Check a secret in that route. `revalidateTag(tag, "max")` serves the old page once more. The
  form with one argument is deprecated.
- Tag the sitemap query too.
- `dynamicParams = false` returns 404 for a new slug until the next build.
- With `cacheComponents: true`, `revalidate` and `dynamicParams` are not available. Use `"use cache"` with
  `cacheLife` and `cacheTag`.

## Links and alt text

```tsx
<Link href="/products/leather-bag">Leather messenger bag</Link>              // right
<button onClick={() => router.push("/products/leather-bag")}>View</button>   // wrong: no href
<Link href="/products/leather-bag">Click here</Link>                         // weak: says nothing
```

- Link to the final URL, not to one that redirects.
- "Load more" and infinite scroll also need real links, such as `<a href="?page=2">`.
- To find pages with no links, compare the sitemap with the `href` values on the site.
- Alt text says what the image shows: "Blue leather messenger bag with brass buckles". In a linked image, it
  is the link text.
- Show breadcrumbs in `<nav aria-label="Breadcrumb">`, with `aria-current="page"` on the last item.
