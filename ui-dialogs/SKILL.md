---
name: ui-dialogs
description: >
  Build dialogs that never stack and delete confirmations people can trust. Use when you add or
  review a dialog, modal, sheet, drawer, confirmation, delete, remove, archive or revoke action, a
  "Don't ask again" option, or a form that opens from inside another dialog. Also use when a
  delete happens with no question, a modal opens over a modal, Escape closes too much, focus is
  lost after a delete, or a deleted item comes back.
---

# Dialogs and confirmations

If the repo has its own dialog or confirm component, use it and fix what it lacks. Do not add a second one.

## Pick the right place

| The action starts from | Use |
|---|---|
| A page | One confirmation dialog |
| A row inside a dialog, sheet or drawer | An inline confirmation under that row |
| A dialog, and it needs a short form or shows a result | A step inside the same dialog |
| A dialog, and it is a separate, longer task | Close the dialog, then open the other, or go to a page |

A second dialog over the first is never the answer. It hides what the person was doing, and it is unclear what Escape or a press outside will close.

## Steps inside a dialog

The step takes the place of the dialog's content. When it is done, the content is back as the person left it.

- Keep the first content mounted and `hidden`, so drafts, selection and scroll position survive.
- The dialog is named by what it shows. The step brings its own title.
- Escape, the close button and a press outside go back one step. They close the dialog only from its first view.
- While the step's action is on its way, nothing closes the dialog.
- Focus moves into the step when it opens, and back to the button that opened it when it closes.
- A dialog that opens again starts on its first view.
- An answer that arrives after the person has moved on is dropped.

Code: [references/stepped-dialog.md](references/stepped-dialog.md).

## Delete confirmations

Every action that removes something asks first. Look for the ones that do not: trash icons in lists, search results and side panels are often missed.

**The words**

- The title names the thing: "Delete Acme Coffee?"
- The text says what goes with it and what stays: "Its 12 images are deleted too. Sites that use this brand keep their colors." Read the code or the foreign keys first. Do not guess.
- The button repeats the verb: "Delete brand", not "OK" or "Confirm".

**The behavior**

- Focus starts on Cancel.
- Escape cancels the question and nothing else. The panel or search around it stays open.
- After the press, both buttons are off until the server answers. One press sends one request.
- If it fails, the question stays open and says why. The person can try again.
- After a delete, focus goes to the next row, then the previous one, then a control that is always there. Move it only if focus was on the deleted row.
- Only one question is open at a time. If its row is filtered away, the question goes too.
- A deleted item stays gone. Keep its ID, and leave it out of pages or search results that were already on their way.
- When the person switches project or account, the open question resets. Key the panel by that ID.

Code: [references/inline-delete.md](references/inline-delete.md).

## "Don't ask again"

Offer it on every destructive question, so people who do the action often are not slowed down.

- Save the choice per user and per kind of action (`site.delete`), not one switch for everything.
- **Every place that asks must also read the choice.** The usual bug: the shared dialog saves it, but one screen opens the dialog without a check, so the question comes back each time. Search for each use of the dialog.
- With the question gone, the screen must do its work. Turn the control off while the action runs, say when it is done, and say why when it fails.
- Settings has a "Reset confirmations" control.
- The server still checks permission each time. The choice only skips the question.

## Test

Write one focused test per behavior you add:

- Cancel and Escape send no request, and the surface around the question stays open.
- Confirm sends one request, even on a double press.
- A failed request shows its reason and leaves the item in place.
- With "Don't ask again" saved, the action runs with no question.

Then try it once in a browser with the keyboard only. Unit tests do not show a focus ring or a press outside.

## Related skills

- `ui-rules`: the rules for the rest of the screen.
- `ui-sweep`: find every stacked dialog and unconfirmed delete in an app.
- `accessibility-audit`: a full WCAG 2.2 AA check.
