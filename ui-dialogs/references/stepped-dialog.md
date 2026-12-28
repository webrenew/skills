# A dialog with steps

This works with Radix, Base UI and shadcn/ui dialogs. Change the imports to match the repo.

```tsx
"use client"

import { useLayoutEffect, useRef, type ReactNode } from "react"

import { Dialog, DialogContent } from "@/components/ui/dialog"

export interface DialogStep {
  /** Its title in words. A screen reader reads it as focus moves in. */
  label: string
  /** Its header, with the dialog's title component, and its body. */
  content: ReactNode
}

interface SteppedDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The dialog's title and text. A step replaces it, so keep inputs and other state in `children`. */
  header: ReactNode
  children: ReactNode
  /** Shown in place of the header and children. Null for the first view. */
  step: DialogStep | null
  onLeaveStep: () => void
  /** The step's action is on its way: nothing closes until it settles. */
  held?: boolean
}

export function SteppedDialog({ open, onOpenChange, header, children, step, onLeaveStep, held = false }: SteppedDialogProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const stepRef = useRef<HTMLDivElement>(null)
  const shownLabel = useRef<string | null>(null)
  const cameFrom = useRef<Element | null>(null)
  const label = step?.label ?? null

  useLayoutEffect(() => {
    const before = shownLabel.current
    shownLabel.current = label
    if (before === label) return

    if (label !== null) {
      if (before === null) cameFrom.current = document.activeElement
      stepRef.current?.focus()
      return
    }

    const popup = popupRef.current
    if (!popup) return
    const back = cameFrom.current
    if (back instanceof HTMLElement && popup.contains(back)) back.focus()
    if (!popup.contains(document.activeElement)) popup.focus()
  }, [label])

  function change(next: boolean) {
    if (next) return onOpenChange(true)
    // On purpose: Escape and a press outside do nothing until the action settles.
    if (held) return
    if (step) return onLeaveStep()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={change}>
      <DialogContent ref={popupRef}>
        {step ? (
          <div ref={stepRef} role="group" aria-label={step.label} tabIndex={-1} className="outline-none">
            {step.content}
          </div>
        ) : (
          header
        )}
        <div hidden={step !== null}>{children}</div>
      </DialogContent>
    </Dialog>
  )
}
```

## Notes

- **Show that a held dialog is busy.** Escape and a press outside do nothing while the step's action runs, so its button must show that it is working. Give the request a time limit, or the person can be stuck.
- **Focus the opener before you show the step.** A click does not focus a button in every browser, so Safari can have nothing to go back to. Call `buttonRef.current?.focus()` first.
- **`hidden` loses to a display class.** If the wrapper has `grid` or `flex`, check that `hidden` still hides it. In Tailwind, add `[&[hidden]]:hidden` if it does not.
- **Clear the step when the dialog opens again.** A save that finishes late can close the dialog with a step still set.
- **Drop late answers.** If opening the step needs a request, check that the person is still on the same item before you show it.
- **Put a refusal next to the button,** in an `aria-live` line, as well as in any toast. The dialog is modal, so a screen reader may not reach a toast outside it.
