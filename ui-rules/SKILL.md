---
name: ui-rules
description: >
  Nine rules for product UI that is calm, clear and easy to use. Use when you write, change,
  restyle or review a component, page, layout, dialog, table, list, card, form, badge or any text
  a user reads on screen. Also use for root layouts and global CSS, scrollable panels, and when
  the user mentions clutter, layout shift, clickable rows, too many badges, overscroll,
  rubber-band bounce, scroll chaining or pull-to-refresh.
---

# UI rules

These apply to every screen you add or touch. If the repo's own design docs disagree, the repo wins. Say so in your report.

## 1. No colored left borders

Never mark a card, callout, alert, quote or row with a colored stripe on its left edge. Show the state with an icon, the wording, or a quiet full background or border.

The same goes for the current page in a sidebar or menu: give the whole item a background, and set `aria-current="page"`. Check that this background looks different from hover, in light and dark. When a stripe was the only difference, removing it hides where the user is.

Fine: a neutral hairline that divides two panes, an indent guide in a tree, a text cursor.

Find them: `border-l-2`, `border-l-4`, `border-l-[`, `border-s-`, `borderLeft`, `border-left`, `inset 2px 0`, and thin absolute `left-0 w-1` bars.

## 2. Delete extra text

Remove text that repeats the heading, describes the control next to it, or explains what the screen already shows. The usual suspects are card and dialog descriptions, helper text under obvious fields, eyebrows, and intro lines above tables.

Keep text a person needs to decide or recover: errors, prices and terms, legal and consent wording, what a destructive action removes, format rules they would otherwise get wrong, and accessible names. If a dialog loses its visible description, keep its accessible name and handle the library's description warning properly.

## 3. Never nest modals

A dialog, sheet or drawer never opens another one. Use a step inside the same dialog, an inline confirmation, or a page. Closing the first and then opening the second is acceptable when they are separate tasks.

Menus, selects, date pickers and tooltips inside a dialog are fine.

The `ui-dialogs` skill has the code for steps and delete confirmations.

## 4. Write plain copy

Use short, common words. Name the thing and the action: "Delete site", not "Proceed with removal". Buttons start with a verb. Errors say what happened and what to do next. No hype, internal names, or jargon the user did not bring.

## 5. Critique it, then delete more

When the screen works, look at it again as someone who has never seen it. For each element, ask what breaks if it goes. If nothing breaks, delete it. Do this pass once, after the other rules, every time.

## 6. Badges are for exceptions

A badge means "look at this one". Normal states (Active, Enabled, Live, Connected, Paid) get plain text or nothing. If most rows in a list carry the same badge, remove it. Failed, Overdue, Expiring and Needs review can keep one.

Do not badge counts, categories, or headings for decoration.

## 7. No layout shift

Nothing moves when data loads, a state changes, or the pointer hovers.

- Skeletons match the size of the final content.
- Images and embeds have dimensions or an aspect ratio.
- Loading buttons keep their width.
- Changing numbers use `tabular-nums`.
- Hover and selected states change color, not border width, font weight or size.
- Controls that appear on hover have their space reserved.
- Late banners and error lines get reserved space or an overlay.

Code for each case: [references/stable-layout.md](references/stable-layout.md).

## 8. Make the full row clickable

If a row opens something, the whole row opens it, with a hover state and a visible focus ring. The same goes for cards, list items, and a checkbox or radio with its label.

- Use one real link, stretched over the row, so the keyboard, middle click and "open in new tab" work. Do not rely on `onClick` on a `<tr>` alone.
- Buttons, menus and checkboxes in the row sit above the link and do their own job.
- Never put a link or button inside another link or button.
- A row that opens nothing gets no pointer and no hover.

Read [references/clickable-rows.md](references/clickable-rows.md) before you change a table: a stretched link in a `<tr>` can open the wrong row in older Safari.

## 9. Keep scrolling where it belongs

The page does not bounce at its edges on a trackpad, and a panel does not scroll the page behind it.

- On the root, set `overscroll-behavior: none` only inside `@media (pointer: fine)`. Without that gate, phones lose pull-to-refresh.
- On dialogs, drawers, sidebars and other nested scroll areas, set `overscroll-behavior: contain` on every device.
- Never block the bounce with `wheel` or `touchmove` listeners.

Tailwind classes, placement and checks: [references/scroll-behavior.md](references/scroll-behavior.md).

## Before you finish

Go through rules 1 to 9 against the screens you changed. Report what you removed or changed as `file:line`, and list anything you left alone with the reason.

## Related skills

- `ui-dialogs`: steps inside a dialog, and delete confirmations that are safe to use.
- `ui-sweep`: apply these rules to a whole app that already exists.
- `accessibility-audit`: a full WCAG 2.2 AA check.
