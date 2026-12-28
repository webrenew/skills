# Clickable rows

## A list item or card

One real link. Its `::after` covers the row. Other controls sit above it.

```tsx
<li className="relative flex items-center gap-3 rounded-lg p-3 hover:bg-muted/50">
  <Link
    href={`/projects/${project.id}`}
    className="min-w-0 flex-1 truncate font-medium outline-none after:absolute after:inset-0 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-ring"
  >
    {project.name}
  </Link>
  <div className="relative z-10">
    <ProjectMenu project={project} />
  </div>
</li>
```

- The link text is the item's name, so a screen reader hears "Acme site", not the whole card.
- The focus ring is on `::after`, so it goes around the row.
- An ancestor between the link and the row must not be `relative`, or the link covers only that ancestor.

## A table row

`position: relative` on a `<tr>` is not enough. Older Safari ignores it, so every stretched link covers the same larger box and **every row opens the last row's link**. It looks right in Chrome, so tests there do not catch it. We reproduced it in WebKit 2104.

Add a transform, which makes the row the containing block:

```tsx
<tr className="relative [transform:rotate(0)] hover:bg-muted/50">
  <td>
    <Link href={href} className="outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">
      {invoice.number}
    </Link>
  </td>
  <td>{invoice.customer}</td>
  <td className="relative z-10"><InvoiceMenu invoice={invoice} /></td>
</tr>
```

A transform also traps `position: fixed` children. Render dialogs and menus opened from the row in a portal.

The other way is to keep the row as it is and pass its clicks to its own link:

```tsx
function openRow(event: React.MouseEvent<HTMLTableRowElement>) {
  if (event.defaultPrevented) return
  const target = event.target as Element
  // React also sends clicks from portals (a menu, a dialog) through this row.
  if (!event.currentTarget.contains(target)) return
  if (target.closest("a, button, input, select, textarea, label, [role=menuitem]")) return
  if (window.getSelection()?.toString()) return
  event.currentTarget.querySelector<HTMLAnchorElement>("a[data-row-link]")?.click()
}
```

This one lets people select text in the row. A middle click works only on the link itself.

## A checkbox or radio

Put the input inside its `<label>` and give the label the padding, so the whole row toggles it.

## Check it

1. Click an empty part of the first, middle and last row. Each opens its own item.
2. Click the menu and the checkbox. Neither opens the row.
3. Tab to the row. The ring goes around all of it, and Enter opens it.
4. Do step 1 in Safari or Playwright's WebKit, not only in Chrome.
