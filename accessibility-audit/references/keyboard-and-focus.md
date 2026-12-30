# Keyboard and focus

Open this file when focus is invisible, hidden, stuck or lost, or when you check target size and
dragging.

## Focus styles

```css
/* app/globals.css */
:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

/* Keeps a focused element clear of a sticky header. */
html {
  scroll-padding-top: 5rem;
}

.skip-link {
  position: absolute;
  left: 1rem;
  top: 1rem;
  z-index: 100;
  padding: 0.5rem 1rem;
  background: var(--background);
  color: var(--foreground);
}

.skip-link:not(:focus) {
  width: 1px;
  height: 1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
}
```

- Do not write `*:focus { outline: none }`. If the `:focus-visible` rule is missing or loses on
  specificity, focus is gone.
- Prefer `outline` to a `box-shadow` ring (Tailwind `ring-*`). Windows high contrast mode removes
  box shadows. If the design needs a ring, keep a transparent outline: Tailwind 4 calls that
  `outline-hidden`. In Tailwind 4, `outline-none` really removes it.
- The indicator needs 3:1 against the colors next to it (1.4.11). Check it on colored buttons and
  in both themes.
- `:focus-visible` matches text fields on a mouse click too. That is correct.

## Focus is not hidden (2.4.11)

A focused element must not be **entirely** covered by content that the site puts there: a sticky
header, a cookie banner, a chat bubble. Tab forward and then backward through a long page. Shift and
Tab is where a sticky header covers things.

Fix it with `scroll-padding-top` and `scroll-padding-bottom` on the element that scrolls, or make
the banner part of the page.

## Focus order and focus loss

- The DOM order is the focus order. Do not reorder with CSS `order`, `row-reverse` or absolute
  positions when the meaning changes. Never use a `tabIndex` above 0.
- `tabIndex={-1}` lets a script move focus there. `tabIndex={0}` adds a Tab stop, and only controls
  and scroll areas need one.
- Content that is closed or off screen must not take focus. Use `hidden`, `inert` or
  `display: none`. A menu that is only moved off screen or has `opacity-0` still gets Tab.
- When you remove the element that has focus, the browser drops focus to `<body>`. Move it first: to
  the next item, the list heading, or the button that opened the thing.
- Do not move focus when content updates by itself. Announce it instead, see
  [dynamic-content.md](dynamic-content.md).

| Event | Where focus goes |
|---|---|
| Dialog opens | Into the dialog: the first field, or the title if there is a lot to read |
| Dialog closes | Back to the control that opened it |
| Item deleted | Next item, then previous, then a control that is always there (`ui-dialogs`) |
| Form submit fails | Error summary, or the first wrong field if there is only one |
| "Load more" adds items | Stays, or goes to the first new item |
| Filter or sort changes | Stays on the filter. Announce the count |

Do not write your own focus trap. `<dialog>` with `showModal()` and Radix Dialog both do it. A
hand-written trap usually misses elements that are disabled, hidden or added later.

## One Tab stop for a group

Toolbars, tab lists and menus take one Tab stop. Arrow keys move inside. The code is in
[components.md](components.md). Do not use it for a normal row of links or buttons.

## Shortcuts, hover and pointer

- A shortcut that is a single letter, number or symbol can be turned off or changed, or works only
  when its component has focus (2.1.4). Speech input triggers these by accident.
- Content that shows on hover also shows on focus. Escape hides it, the pointer can move onto it,
  and it stays until the person leaves (1.4.13). A tooltip never holds the only copy of something
  important, because touch screens have no hover.
- Do not act on `mousedown` or `pointerdown`. Act on `click`, so people can slide off to cancel
  (2.5.2).

## Target size (2.5.8, AA)

A pointer target is at least **24 by 24 CSS pixels**. Smaller targets pass only when one of these is
true:

- **Spacing:** a circle 24 pixels wide, centered on the target, touches no other target and no other
  small target's circle.
- **Equivalent:** another control on the page does the same and is big enough.
- **Inline:** it is a link in a sentence.
- **Browser default:** the author did not change the control's size.
- **Essential:** the size is legally required, or needed to give the information.

The usual failures are icon buttons in table rows, chip close buttons, carousel dots and rating
stars. Add padding, not a bigger icon. The 44 by 44 size is Level AAA (2.5.5). It is a good goal for
phones, but not an AA failure.

## Dragging (2.5.7, AA)

Everything done by dragging also works with single clicks or taps. Keyboard support alone does not
pass: this rule is for people who use a pointer but cannot hold and move it.

| Drag | Add |
|---|---|
| Reorder a list | "Move up" and "Move down" buttons, or a "Move to" menu |
| Kanban card | A "Move to column" menu on the card |
| Custom slider | A click on the track sets the value, or a number field |
| Carousel swipe | Previous and next buttons |
| File drop zone | A normal file button |
