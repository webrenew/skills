# Images and fonts

Open this file when an image is the LCP element, when files are large, or when text shifts.

## The LCP image

```tsx
import Image from 'next/image'
import hero from './hero.jpg' // a static import supplies width and height

export function Hero() {
  return (
    <Image
      src={hero}
      alt="Technician repairing a water heater"
      loading="eager"
      fetchPriority="high"
      sizes="(min-width: 1024px) 50vw, 100vw"
    />
  )
}
```

- Set both props. `preload` is the other option, for an image that the browser finds late. Do not
  combine it with `loading` or `fetchPriority`.
- Other stacks: `<img fetchpriority="high" width height srcset sizes>`, with no `loading="lazy"`.

## Other images

- [ ] Images and iframes below the fold are lazy and have a fixed size.
- [ ] `sizes` matches the rendered width. A card in a 3-column grid is about `33vw`, not `100vw`.
- [ ] A `fill` image has a positioned parent with a height or `aspect-ratio`.
- [ ] No `unoptimized` on photos. It is fine for SVG, very small files and animated GIFs.

Next.js 16 defaults. Change them only for a reason:

| Option | Default | Note |
|---|---|---|
| `formats` | `['image/webp']` | AVIF is about 20% smaller, but encodes about 50% slower on the first request |
| `qualities` | `[75]` | Other `quality` values move to the closest one in the list |
| `minimumCacheTTL` | `14400` (4 hours) | Longer is cheaper, but keeps an old image if you replace the file at the same URL |

## Fonts

```tsx
// app/layout.tsx. In Tailwind CSS 4, map it: @theme inline { --font-sans: var(--font-inter); }
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={inter.variable}><body>{children}</body></html>
}
```

- `next/font` hosts and preloads the files and matches the fallback font size. The default
  `display` is `swap`. Do not add your own preload.
- Use a variable font, or list only the weights in use. Local fonts use `next/font/local` with
  WOFF2.
- `display: 'optional'` stops swap shifts, but a slow visitor can see only the fallback font. Ask
  before you use it for a brand font.
- Set `preload: false` on a font that few pages use.
