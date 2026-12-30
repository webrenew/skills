# Components and ARIA

Open this file when you build or check a dialog, disclosure, accordion, tabs, menu, select, combobox
or toolbar, or when you see ARIA attributes in the code.

## Pick the native element

| You need | Use first | Use a library or ARIA when |
|---|---|---|
| Modal dialog | `<dialog>` with `showModal()` | The app already has Radix or shadcn/ui Dialog |
| Show and hide, FAQ | `<details>` and `<summary>` | You need control from React: button with `aria-expanded` |
| Site navigation menu | `<nav>`, a list, and a disclosure button | Never `role="menu"` |
| Choose one of a list | `<select>` or radio buttons | Options need rich content |
| Choose from a long list with search | `<select>` if it is short enough | Combobox from a library |
| On and off | `<input type="checkbox">`, with `role="switch"` for a switch | |
| Checkbox or radio with its own look | The real input, styled with `accent-color` or `appearance: none` | |
| Tabs | None. Use Radix Tabs | Views that need their own URL are links in a `<nav>` |
| Actions menu | None. Use Radix DropdownMenu | |

Libraries do the roles and keys, but not the names. Check each use of a shadcn/ui or Radix component
for a name, a visible focus style and enough contrast.

## Rules for ARIA

1. If a native element does it, use that.
2. Do not change what a native element means: no `<h2 role="tab">`.
3. Every ARIA control works with the keyboard. You write that part.
4. No `aria-hidden="true"` or `role="presentation"` on anything that takes focus.
5. Every control has a name.

| Attribute | Use it for | Common mistake |
|---|---|---|
| `aria-label` | Name of a control with no visible text | On a plain `<div>` or `<span>`, where ARIA forbids it, or with words that differ from the visible text |
| `aria-labelledby` | Name from text on the page | Points to an `id` that does not exist |
| `aria-describedby` | Hint or error after the name | Used in place of a name |
| `aria-expanded` | Open or closed, on the **button** | On the panel |
| `aria-controls` | The `id` of the panel | Trusted to do something. Few screen readers use it |
| `aria-current="page"` | The current link in a menu | Shown only by color |
| `aria-pressed` | A toggle button | The label changes too, so it says "Unmute, pressed" |
| `aria-hidden="true"` | Icons next to text | On a parent of a button |
| `aria-invalid` | A field with an error | Set before the person has typed, or on a `<fieldset>` |
| `aria-disabled` | A button that must keep focus | It does not stop clicks. Your code must |

An icon button is `<button type="button" aria-label="Close"><X aria-hidden="true" /></button>`. Use
`aria-label` or hidden text, not both.

## Dialog

```tsx
'use client'

import { useId, useRef } from 'react'

export function EditNameDialog() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const nameId = useId()

  return (
    <>
      <button type="button" onClick={() => dialogRef.current?.showModal()}>
        Edit name
      </button>
      <dialog ref={dialogRef} aria-labelledby={titleId}>
        <h2 id={titleId}>Edit name</h2>
        <form method="dialog">
          <label htmlFor={nameId}>Name</label>
          <input id={nameId} name="name" autoComplete="name" />
          <button type="submit">Save</button>
          <button type="button" onClick={() => dialogRef.current?.close()}>
            Cancel
          </button>
        </form>
      </dialog>
    </>
  )
}
```

- Use `showModal()`, not the `open` attribute. Only `showModal()` makes the page behind inert,
  closes on Escape and returns focus.
- Focus goes to the first control in the dialog. React's `autoFocus` does **not** change that: React
  focuses the element when it mounts, not when the dialog opens. Put the right control first, or
  call `.focus()` after `showModal()`.
- There is always a visible close or cancel button. Touch screen reader users may have no Escape key.
- **Radix and shadcn/ui:** `DialogTitle` is required. If the design has no visible title, wrap it in
  `VisuallyHidden`. The description is optional: with none, pass `aria-describedby={undefined}` to
  `DialogContent`.
- An urgent question that needs an answer is an `alertdialog` (Radix AlertDialog). It needs a
  description. Focus starts on the safe choice.

## Disclosure and accordion

```tsx
<details name="faq">
  <summary>What is your return policy?</summary>
  <p>You can return unused items within 30 days.</p>
</details>
```

Items with the same `name` close each other. Leave `name` out if people compare answers.

For a navigation menu or anything that React controls:

```tsx
<button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={toggle}>
  Services
</button>
<ul id={panelId} hidden={!isOpen}>
  <li><Link href="/drains">Drains</Link></li>
</ul>
```

Do not animate only `max-height` or `opacity`: closed links then still take focus. If the
accordion has headings, the button goes inside the heading: `<h3><button>...</button></h3>`.

## Tabs

With Radix or shadcn/ui, you add the name of the list:

```tsx
<Tabs defaultValue="details">
  <TabsList aria-label="Product information">
    <TabsTrigger value="details">Details</TabsTrigger>
    <TabsTrigger value="reviews">Reviews</TabsTrigger>
  </TabsList>
  <TabsContent value="details">...</TabsContent>
  <TabsContent value="reviews">...</TabsContent>
</Tabs>
```

If a panel loads slowly, set `activationMode="manual"`, so arrow keys do not start a load for each
tab they pass.

## Menu

`role="menu"` is for actions, like a desktop menu. It is not for site navigation. With a menu role,
people expect arrow keys, and Tab leaves the menu.

- The trigger says what the menu is for: "Actions for invoice 1042", not "More".
- A menu holds only menu items. No inputs, and no links styled as cards.

## Combobox

Use a library. This one uses Downshift. If `options` can change later, give the component a `key` that
changes with them.

```tsx
'use client'

import { useState } from 'react'
import { useCombobox } from 'downshift'
import { ChevronDown } from 'lucide-react'

interface Option {
  value: string
  label: string
}

interface ComboboxProps {
  label: string
  options: Option[]
  onChange: (value: string | null) => void
}

export function Combobox({ label, options, onChange }: ComboboxProps) {
  const [items, setItems] = useState(options)
  const combobox = useCombobox({
    items,
    itemToString: (item) => item?.label ?? '',
    onInputValueChange: ({ inputValue, type }) => {
      // Selecting an option also changes the value. Filter only when the person types.
      if (type !== useCombobox.stateChangeTypes.InputChange) return
      const query = inputValue.toLowerCase()
      setItems(options.filter((option) => option.label.toLowerCase().includes(query)))
    },
    onIsOpenChange: ({ isOpen }) => {
      if (!isOpen) setItems(options)
    },
    onSelectedItemChange: ({ selectedItem }) => onChange(selectedItem?.value ?? null),
  })

  return (
    <div>
      <label {...combobox.getLabelProps()}>{label}</label>
      <input {...combobox.getInputProps()} />
      <button type="button" aria-label={`Show ${label} options`} {...combobox.getToggleButtonProps()}>
        <ChevronDown aria-hidden="true" />
      </button>
      <ul {...combobox.getMenuProps()} hidden={!combobox.isOpen}>
        {combobox.isOpen
          ? items.map((item, index) => (
              <li
                key={item.value}
                {...combobox.getItemProps({ item, index })}
                data-highlighted={combobox.highlightedIndex === index}
              >
                {item.label}
              </li>
            ))
          : null}
      </ul>
      <p role="status" className="sr-only">
        {combobox.isOpen ? `${items.length} options` : ''}
      </p>
    </div>
  )
}
```

Keep the `<ul>` on the page when the list is closed: Downshift needs its ref. Put "No results" in the
status text, not in an `<li>` that looks like an option.

## Toolbar

One Tab stop, and arrow keys inside. The same pattern (roving tabindex) fits any group you must build
yourself.

```tsx
'use client'

import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

interface ToolbarItem {
  id: string
  label: string
  icon: ReactNode
  isPressed: boolean
  onToggle: () => void
}

export function Toolbar({ label, items }: { label: string; items: ToolbarItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const buttonsRef = useRef<Array<HTMLButtonElement | null>>([])
  const lastIndex = items.length - 1
  const currentIndex = Math.min(activeIndex, lastIndex)

  function handleKeyDown(event: KeyboardEvent) {
    const targets: Record<string, number | undefined> = {
      ArrowRight: currentIndex === lastIndex ? 0 : currentIndex + 1,
      ArrowLeft: currentIndex === 0 ? lastIndex : currentIndex - 1,
      Home: 0,
      End: lastIndex,
    }
    const nextIndex = targets[event.key]
    if (nextIndex === undefined) return
    event.preventDefault()
    buttonsRef.current[nextIndex]?.focus()
  }

  return (
    <div role="toolbar" aria-label={label} onKeyDown={handleKeyDown}>
      {items.map((item, index) => (
        <button
          key={item.id}
          ref={(node) => {
            buttonsRef.current[index] = node
          }}
          type="button"
          aria-label={item.label}
          aria-pressed={item.isPressed}
          tabIndex={index === currentIndex ? 0 : -1}
          onFocus={() => setActiveIndex(index)}
          onClick={item.onToggle}
        >
          {item.icon}
        </button>
      ))}
    </div>
  )
}
```

## Keys to test

From the W3C ARIA Authoring Practices Guide. "Optional" there means a missing key is not a fault.

| Component | Keys |
|---|---|
| Button, disclosure, accordion header | Enter and Space |
| Link | Enter |
| Checkbox, switch | Space |
| Radio group | Tab to the group, arrow keys to change |
| Dialog | Tab and Shift-Tab stay inside, Escape closes |
| Tabs | Left and Right move, Tab goes to the panel. Home and End are optional |
| Menu button | Enter or Space opens on the first item, arrow keys move, Escape closes to the button |
| Combobox | Down Arrow goes to the options, Enter accepts, Escape closes |
| Toolbar | Tab in and out, Left and Right move. Home and End are optional |
