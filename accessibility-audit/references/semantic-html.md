# Semantic HTML

Open this file when you check or build page structure: language, titles, landmarks, headings, lists,
tables, links and buttons.

## The page shell

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import './globals.css'

export const metadata: Metadata = {
  title: { template: '%s | Acme Plumbing', default: 'Acme Plumbing' },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <SiteHeader />
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  )
}
```

- `lang` matches the language of the page (3.1.1). Text in another language has its own `lang`
  (3.1.2).
- Each page exports its own `title` (2.4.2). The route announcer reads it too, see
  [dynamic-content.md](dynamic-content.md).
- The skip link is the first thing Tab reaches. `tabIndex={-1}` lets `<main>` take focus. The CSS is
  in [keyboard-and-focus.md](keyboard-and-focus.md).
- `<main>` is in the layout, so pages do not add a second one.

## Landmarks

| Element | Landmark | Note |
|---|---|---|
| `<header>`, `<footer>` | banner, contentinfo | Only when they are not inside `<main>`, `<article>`, `<section>`, `<aside>` or `<nav>` |
| `<nav>` | navigation | Give each one a name if there are two or more: `aria-label="Footer"` |
| `<main>` | main | One visible per page |
| `<aside>` | complementary | Content that makes sense on its own |
| `<section>` | region | Only with a name (`aria-labelledby`). Without one it is no landmark |
| `<search>` or `<form role="search">` | search | |

- Do not add `role="banner"`, `role="main"` or `role="navigation"` to these elements. They have it.
- Do not put "navigation" in the label. A screen reader says "Main navigation navigation".
- Do not name every section. Too many landmarks are as slow as none.

## Headings

- One `<h1>` that names the page. WCAG does not limit the count, but one is easier to follow.
- Go down one level at a time. A skipped level is not a WCAG failure by itself. A heading that is
  only big text is (1.3.1), and so is a heading element used for styling.
- Pick the level from the outline and the size with a class.
- A card component takes its heading level as a prop, because its place in the outline changes.

## Links and buttons

| It does this | Use |
|---|---|
| Goes to a URL, a file or a place on the page | `<a href>` or `<Link href>` |
| Changes something, opens something, submits | `<button type="button">` or `type="submit"` |

- `<Link>` renders one `<a>`. Do not put an `<a>` or a `<button>` inside it.
- Link text says where it goes (2.4.4). "Read more" passes only if its sentence, list item or cell
  explains it. Better: "Read more about drain cleaning".
- If a link opens a new tab, say so in its text: `<span className="sr-only"> (opens in new tab)</span>`.
  WCAG does not require it at AA, but people lose the Back button.
- When an image is the only content of a link, its `alt` is the link text. Do not add an
  `aria-label` too.
- For a card or row that is one big link, see `clickable-rows.md` in the `ui-rules` skill.

## Lists and tables

- Use `<ul>`, `<ol>` and `<dl>`. A screen reader says how many items there are.
- Safari drops the list role when CSS sets `list-style: none`, except inside a `<nav>`. Tailwind's
  reset does this to every list. If the count matters, add `role="list"`.

```tsx
<table>
  <caption>Service prices</caption>
  <thead>
    <tr>
      <th scope="col">Service</th>
      <th scope="col">Price</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">Drain cleaning</th>
      <td>$180</td>
    </tr>
  </tbody>
</table>
```

- Do not set `display: grid`, `flex` or `block` on table parts. A browser can then drop the table
  roles. Put the table in a scroll container for phones.
- A container that scrolls and holds nothing focusable needs `tabIndex={0}`, a role such as
  `region`, and a name, so that the keyboard can scroll it.
- A sortable column has a `<button>` in its header and `aria-sort` on the `<th>`.

## Visually hidden text

Use the Tailwind `sr-only` class, or this rule. `display: none` and `hidden` hide text from
everyone.

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
```
