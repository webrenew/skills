# Delete with an inline confirmation

For rows that already sit inside a dialog, sheet or side panel.

## The hook

```tsx
"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface Target {
  key: string
  pending: boolean
  error: string | null
}

/** `remove` throws on failure. `keys` are the rows on screen, in order. */
export function useInlineDelete(keys: readonly string[], remove: (key: string) => Promise<void>) {
  const [target, setTarget] = useState<Target | null>(null)
  const landingRef = useRef<{ key: string; next?: string } | null>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // No dependency list on purpose: the row can leave in this render or, when
  // the list reloads, in a later one. Focus moves once, after it has left.
  useEffect(() => {
    const landing = landingRef.current
    if (!landing || keys.includes(landing.key)) return
    landingRef.current = null
    const list = listRef.current
    // Focus is on a wrapper of the list only if it went with the row.
    if (!list || !document.activeElement?.contains(list)) return
    const rows = [...list.querySelectorAll<HTMLElement>("[data-row-key]")]
    const next = rows.find((row) => row.dataset.rowKey === landing.next)
    ;(next ?? list.querySelector<HTMLElement>("[data-row-fallback]"))?.focus()
  })

  // The row was filtered away before the person answered.
  if (target && !target.pending && !target.error && !keys.includes(target.key)) setTarget(null)

  const ask = (key: string) =>
    setTarget((current) => (current?.pending ? current : { key, pending: false, error: null }))

  // A delete on its way cannot be called off.
  const cancel = useCallback(() => setTarget((current) => (current?.pending ? current : null)), [])

  const confirm = async () => {
    if (!target || target.pending) return
    const { key } = target
    const index = keys.indexOf(key)
    const next = keys[index + 1] ?? keys[index - 1]
    setTarget({ key, pending: true, error: null })
    try {
      await remove(key)
      landingRef.current = { key, next }
      setTarget(null)
    } catch (error) {
      setTarget({ key, pending: false, error: error instanceof Error ? error.message : "Could not delete it. Try again." })
    }
  }

  return { target, listRef, ask, cancel, confirm }
}
```

Put `listRef` around the rows, `data-row-key` on the control in each row that takes focus, and `data-row-fallback` on a control that is there when the list is empty, such as "Add".

`error.message` reaches the screen. `remove` must throw words a person can read, not a database error.

## The question

Render it directly under its row, inside the list:

```tsx
interface InlineConfirmProps {
  title: string
  text: string
  action: string
  pending: boolean
  error: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function InlineConfirm({ title, text, action, pending, error, onConfirm, onCancel }: InlineConfirmProps) {
  const id = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  // Give focus back to the control that asked, if it is still there.
  useLayoutEffect(() => {
    const opener = document.activeElement
    const root = rootRef.current
    return () => {
      if (root?.contains(document.activeElement) && opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  // Cancel takes focus when the question opens, and again after a failure:
  // disabled buttons drop it. Leave it alone if the person moved elsewhere.
  useEffect(() => {
    if (pending) return
    const root = rootRef.current
    const active = document.activeElement
    if (error && root && active && !active.contains(root) && !root.contains(active)) return
    cancelRef.current?.focus()
  }, [pending, error])

  return (
    <div ref={rootRef} role="alertdialog" aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`} className="rounded-lg bg-muted p-3 text-sm">
      <p id={`${id}-title`} className="font-medium break-words">{title}</p>
      <p id={`${id}-text`}>{text}</p>
      {error ? <p role="alert" className="text-destructive">{error}</p> : null}
      <div className="flex justify-end gap-2">
        <Button ref={cancelRef} type="button" variant="secondary" disabled={pending} onClick={onCancel}>Cancel</Button>
        <Button type="button" variant="destructive" disabled={pending} onClick={onConfirm}>{action}</Button>
      </div>
    </div>
  )
}
```

Use it with the hook:

```tsx
{target?.key === item.id ? (
  <InlineConfirm
    title={`Delete ${item.name}?`}
    text="Projects that use it stop working until you add it again."
    action="Delete"
    pending={target.pending}
    error={target.error}
    onConfirm={() => void confirm()}
    onCancel={cancel}
  />
) : null}
```

- If a menu item asked, it is gone by the time the question closes. Pass the menu's button in and give focus back to that.
- The question opens because the person asked for it, so the rows below it may move. That is not the layout shift that rule 7 of `ui-rules` forbids.

## Escape closes only the question

The dialog around the question also listens for Escape. Handle the key before the dialog does. Which way works depends on the library:

- **Radix:** in `onEscapeKeyDown` on the outer content, call `event.preventDefault()` while a question is open, and cancel the question.
- **Base UI:** in the outer `onOpenChange`, ignore a close caused by Escape while a question is open, and cancel the question.
- **Your own popover:** listen in the capture phase and call `stopPropagation()`.

Test it by hand: open the panel, open the question, press Escape once. The question is gone and the panel is still open.

## A deleted item that comes back

A search or "load more" request sent before the delete can return after it, with the item in it. Keep the deleted IDs and filter on render:

```tsx
const [deletedIds, setDeletedIds] = useState<ReadonlySet<string>>(() => new Set())
const visible = results.filter((item) => !deletedIds.has(item.id))

// after the server confirms
setDeletedIds((current) => new Set(current).add(id))
```
