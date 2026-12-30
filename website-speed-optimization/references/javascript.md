# JavaScript, third-party scripts and CSS

Open this file when TBT or INP is poor, when the bundle is large, or when tags slow the page.

## See what is in the bundle

```bash
pnpm next analyze                                  # Turbopack treemap in the browser
pnpm next analyze --output                         # writes .next/diagnostics/analyze
cp -r .next/diagnostics/analyze ./analyze-before   # compare after the fix
pnpm why date-fns                                  # duplicate versions
pnpm dlx knip --dependencies                       # unused packages: check each before you remove it
```

Filter to one route and the client. Click a large module to see what imports it.
`@next/bundle-analyzer` with `ANALYZE=true` is for webpack builds only.

## Cut it, in this order

1. **Delete** what no page needs.
2. **Move work to the server.** Markdown and syntax highlighting can render in a Server Component.
3. **Shrink the client boundary.** Move `'use client'` to the button or form that needs it. Pass
   server content as `children`, and only the fields the component uses.
4. **Avoid large index files.** Next.js already optimizes many packages, such as `lucide-react`,
   `date-fns` and `lodash-es`. Add others to `experimental.optimizePackageImports`. It is not a
   top-level option.
5. **Load it on demand:**

```tsx
'use client'
import dynamic from 'next/dynamic'
import { useState } from 'react'

const SettingsDialog = dynamic(() => import('./settings-dialog'))

export function SettingsButton() {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>Settings</button>
      {isOpen ? <SettingsDialog onClose={() => setIsOpen(false)} /> : null}
    </>
  )
}
```

- `dynamic()` does not wait for scroll. For that, render the component when an
  `IntersectionObserver` fires.
- Call it from a Client Component. From a Server Component, the client code is not split.
- `ssr: false` works only in Client Components and removes the content from the HTML. Never use it
  for the LCP element or for text that search engines need.

## Third-party scripts

List each script with its purpose and main-thread time (Lighthouse, third parties). Include the
tags inside the tag manager. Block a domain in DevTools and measure again to see its cost.

| `next/script` strategy | Loads | Use it for |
|---|---|---|
| `beforeInteractive` | Before Next.js code. Root layout only | Consent defaults, bot detection |
| `afterInteractive` (default) | After some hydration | Analytics, tag managers |
| `lazyOnload` | When the browser is idle | Chat, social widgets |

- The `worker` strategy (Partytown) does not work with the App Router.
- For chat and video, show a button or poster and load the widget on click. `YouTubeEmbed` from
  `@next/third-parties/google` loads a light player.

## CSS

- [ ] No `@import url(...)` chains. Each file waits for the one before it.
- [ ] No large runtime CSS-in-JS library. It adds client JavaScript.
- [ ] Unused CSS is removed. The DevTools Coverage panel shows one page only, so check the others.
