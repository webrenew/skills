# Share previews and Open Graph images

Open this when a shared link shows no image or the wrong text, or to draw images from code.

- **One image for the site:** `app/opengraph-image.png` (1200 x 630), with its alt text in
  `opengraph-image.alt.txt`.
- **One image per post:** `opengraph-image.tsx` in the route, as below, or `openGraph.images`.
- A page that sets `openGraph` without `images` loses the parent's image. See
  [metadata.md](metadata.md).
- Next.js fills the X (Twitter) tags from `openGraph`. Add a `twitter` block only for differences.

```tsx
// app/blog/[slug]/opengraph-image.tsx
export const alt = "Acme blog post"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPost(slug)
  const title = post?.title ?? "Acme blog"
  const font = await readFile(join(process.cwd(), "assets/Inter-Bold.ttf"))

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          background: "#101828",
          color: "#ffffff",
        }}
      >
        <div style={{ fontSize: title.length > 60 ? 52 : 68 }}>{title}</div>
        <div style={{ marginTop: 28, fontSize: 30 }}>{`By ${post?.author.name ?? "Acme"}`}</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Inter", data: font, weight: 700, style: "normal" }] },
  )
}
```

- **A `div` with more than one child needs `display: "flex"`**, or the render throws. `By {name}` counts as
  two children. Use one template string.
- Only flexbox and part of CSS work, not `grid`. Fonts must be `ttf`, `otf` or `woff`, not `woff2`.
- Do not set `runtime = "edge"`. It is deprecated, and `readFile` needs Node.js.
- Test a very long title.

## Check it

```bash
curl -s -A "Twitterbot/1.0" "$SITE/blog/a-post" | grep -oiE '<meta[^>]+(og:|twitter:)[^>]*>'
```

The image URL must be absolute, use the production host and return 200 without a login. Social apps keep
old previews: use the Facebook Sharing Debugger or LinkedIn Post Inspector to fetch again.
