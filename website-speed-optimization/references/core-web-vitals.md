# LCP, INP and CLS: causes and fixes

Open this file when you know which metric fails and need its cause.

## LCP

As a guide, time to first byte and image download take about 40% each. The two delays take under
10% each.

- [ ] The server HTML contains the LCP image or heading. No `useEffect` fetch loads it.
- [ ] It is not a CSS `background-image`, which the browser finds late.
- [ ] It is not lazy, and does not wait at `opacity: 0` for an animation script.
- [ ] No redirect runs before the page.
- [ ] You checked phone and desktop. The LCP element can differ.

## INP

| Longest part | Cause | Fix |
|---|---|---|
| Input delay | Other scripts hold the main thread | Send less JavaScript, remove tags |
| Processing | The handler does too much | Do less, split it, use a Web Worker |
| Presentation delay | Large render or DOM | Virtualize long lists, use `content-visibility` |

A slow `filter()` inside `startTransition` still blocks. Keep the input urgent and defer the slow
component:

```tsx
'use client'
import { memo, useDeferredValue, useState } from 'react'

const Results = memo(function Results({ query }: { query: string }) {
  return <ul>{filterProducts(query).map((item) => <li key={item.id}>{item.name}</li>)}</ul>
})

export function Search() {
  const [query, setQuery] = useState('')
  const deferredQuery = useDeferredValue(query)
  return (
    <>
      <input aria-label="Search" value={query} onChange={(event) => setQuery(event.target.value)} />
      <Results query={deferredQuery} />
    </>
  )
}
```

- `memo` is required, or the list renders on each key press. React cannot interrupt one slow
  function: if `filterProducts` alone takes over 50 ms, use an index, the server or a worker.
- Keep state close to its use. Add `useMemo` and `useCallback` only where the React Profiler shows
  a costly render.
- Fix hydration mismatch warnings. React can discard the server HTML and render again.

## CLS

- [ ] Images and videos have `width` and `height`, or a parent with an `aspect-ratio`.
- [ ] Ads and embeds sit in a box with a `min-height`. The box stays when the ad does not load.
- [ ] Banners lie over the page or have reserved space.
- [ ] Skeletons have the final height, at phone width too.

Shifts within 500 ms of a click, tap or key press do not count. Shifts from scroll or hover do.
Scroll to the end of the page when you test: a page-load lab run misses late shifts.
