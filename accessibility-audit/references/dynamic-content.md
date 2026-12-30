# Dynamic content

Open this file when content changes without a full page load: route changes, search results, loading,
toasts, live data and time limits.

## Route changes in the Next.js App Router

Next.js has a route announcer built in, for `next/link` and `router.push`. Do not write your own:
people then hear each page twice.

How it works in the App Router (checked in 16.4.5):

- It reads `document.title`. If that is empty, it reads the first `<h1>`.
- It announces **only when that text changed**. Two pages with the same title are silent. So is a
  filter that changes only the query string.
- It does not move focus. The code leaves focus where it was.

So:

1. Give each page a unique `title` through `metadata` or `generateMetadata`.
2. Test where focus is after a click on a link. In a header that stays on the page, focus stays on the
   link. If the link was in the old page or in a menu that closed, focus drops to `<body>`.
3. If focus is lost, move it to `<main>`. Render this once in the root layout, inside
   `<Suspense fallback={null}>` if you use Cache Components, because `usePathname` can suspend there.

```tsx
// components/route-focus.tsx
'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'

export function RouteFocus() {
  const pathname = usePathname()
  const previousPathname = useRef(pathname)

  useEffect(() => {
    if (previousPathname.current === pathname) return
    previousPathname.current = pathname
    if (window.location.hash) return
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [pathname])

  return null
}
```

It needs `<main id="main-content" tabIndex={-1}>` in the layout. See
[semantic-html.md](semantic-html.md). Do not use it with tabs or dialogs that change the path: they
have their own focus rules.

## Live regions (4.1.3)

| Use | For |
|---|---|
| `role="status"` | "12 results", "Saved", "Added to cart". It waits for a pause |
| `role="alert"` | A problem that needs action now: "Connection lost". It interrupts |

```tsx
<p role="status" className="sr-only">
  {isLoading ? 'Loading results' : `${count} results for ${query}`}
</p>
```

- **The region is on the page before the text changes.** A region that appears together with its text
  is often not announced. Render it empty.
- Do not combine `role="status"` with `aria-live="assertive"`. Pick one row from the table.
- Keep it short. Never put a list, a form or a whole results area inside a live region: every change
  is read out.
- The same text twice is announced once. Change the text: "Saved at 14:02".
- For results while typing, wait until the person stops before you change the text.
- Do not announce what the person sees and did not ask for, such as each new row in a live feed.

## Loading

- Hide skeletons from screen readers (`aria-hidden="true"`), and put "Loading" once in text.
- A spinner that only turns says nothing. Give it text.
- `aria-busy="true"` on a region asks assistive technology to wait. Support is uneven, so use it with
  a status message, not in its place.
- A button that is working keeps its name and focus: "Save", then "Saving". See the form in
  [forms.md](forms.md).

## Toasts

- A toast is a live region. Check that your library makes one before you trust it. In Radix Toast,
  use `type="foreground"` for the result of an action, and `type="background"` for the rest.
- A toast that goes away by itself must not be the only place for an error, an undo or a link. Put
  the error on the page too.
- If it has a button, it stays until the person closes it, or the action is also somewhere else.
- It does not take focus. Radix puts it one key away (F8 by default).
- It does not cover the focused element (2.4.11).

## Time limits (2.2.1, A)

For a session limit, a cart hold or a one-time form:

- Warn before time runs out, and give at least **20 seconds** to extend with one simple action. People
  can extend at least **10 times**. Or let them turn the limit off, or make it 10 times longer.
- Exceptions: a real-time event such as an auction, a limit that is essential, and a limit over 20
  hours.
- The warning is an `alertdialog` with focus on "Stay signed in". Say the time once. Do not announce
  each second.
- Save the work, so that people can continue after they sign in again.

## Auto-updating content (2.2.2, A)

Feeds, tickers and rotating banners that start by themselves have a pause control, or a way to set how
often they change.
