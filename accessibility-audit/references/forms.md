# Forms

Open this file when you check or build a form: labels, groups, errors, validation, sign-in and
multi-step flows.

## A field

```tsx
// components/text-field.tsx
import type { ComponentProps } from 'react'

interface TextFieldProps extends ComponentProps<'input'> {
  id: string
  label: string
  hint?: string
  error?: string
}

export function TextField({ id, label, hint, error, ...inputProps }: TextFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div>
      <label htmlFor={id}>
        {label}
        {inputProps.required ? null : ' (optional)'}
      </label>
      {hint ? <p id={hintId}>{hint}</p> : null}
      <input
        {...inputProps}
        id={id}
        aria-describedby={describedBy}
        aria-invalid={error ? true : undefined}
      />
      {error ? <p id={errorId}>Error: {error}</p> : null}
    </div>
  )
}
```

- `required` is enough. Do not add `aria-required` to a native input.
- If you mark required fields with `*`, explain the `*` before the first field.
- A placeholder goes away when you type, and it is often too pale. Put format help in the hint.
- The visible label is the name. Do not add an `aria-label` with other words.

## A form that shows errors

```tsx
// app/contact/actions.ts
'use server'

// Types are fine here. All other exports must be async functions.
export interface ContactState {
  values: { name: string; email: string }
  errors: { name?: string; email?: string }
  isSent: boolean
}

export async function sendMessage(_previous: ContactState, formData: FormData): Promise<ContactState> {
  const values = {
    name: String(formData.get('name') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
  }
  const errors: ContactState['errors'] = {}
  if (!values.name) errors.name = 'Enter your name'
  if (!values.email.includes('@')) errors.email = 'Enter an email address, like name@example.com'
  if (errors.name || errors.email) return { values, errors, isSent: false }

  // Store and deliver the message here. See the launch-lead-capture skill.
  return { values: { name: '', email: '' }, errors: {}, isSent: true }
}
```

```tsx
// app/contact/contact-form.tsx
'use client'

import { useActionState, useEffect, useId, useRef } from 'react'
import { TextField } from '@/components/text-field'
import { sendMessage, type ContactState } from './actions'

const initialState: ContactState = { values: { name: '', email: '' }, errors: {}, isSent: false }

export function ContactForm() {
  const [state, formAction, isPending] = useActionState(sendMessage, initialState)
  const summaryRef = useRef<HTMLDivElement>(null)
  const formId = useId()
  const fieldIds = { name: `${formId}-name`, email: `${formId}-email` }
  const errors = (['name', 'email'] as const).flatMap((field) => {
    const message = state.errors[field]
    return message ? [{ id: fieldIds[field], message }] : []
  })

  // Every submit returns a new state object, so a second failed submit moves focus again.
  useEffect(() => {
    summaryRef.current?.focus()
  }, [state])

  return (
    <form
      action={formAction}
      noValidate
      onSubmit={(event) => {
        if (isPending) event.preventDefault()
      }}
    >
      {errors.length > 0 ? (
        <div ref={summaryRef} role="group" aria-labelledby={`${formId}-summary`} tabIndex={-1}>
          <h2 id={`${formId}-summary`}>Fix these fields</h2>
          <ul>
            {errors.map((error) => (
              <li key={error.id}>
                <a href={`#${error.id}`}>{error.message}</a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <TextField
        id={fieldIds.name}
        name="name"
        label="Name"
        autoComplete="name"
        defaultValue={state.values.name}
        error={state.errors.name}
        required
      />
      <TextField
        id={fieldIds.email}
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        defaultValue={state.values.email}
        error={state.errors.email}
        required
      />
      <button type="submit" aria-disabled={isPending}>
        {isPending ? 'Sending' : 'Send message'}
      </button>
      <p role="status">{state.isSent ? 'Message sent. We reply within one business day.' : ''}</p>
    </form>
  )
}
```

Why it is built this way:

- **Send the values back.** React resets the uncontrolled fields after a form action, also when the
  action returns errors. Without `defaultValue` the person has to type it all again.
- **`noValidate`** turns off the browser's own bubbles, which vanish and show one error at a time.
  `required` still tells a screen reader that the field is required.
- **Focus goes to the summary**, so the errors are read once. Do not also put `role="alert"` on each
  field: the person then hears every error at the same time.
- **`aria-disabled`, not `disabled`**, on the submit button. A button that becomes `disabled` while it
  has focus stops responding to the keyboard. The `onSubmit` check blocks the second press.
- **The status line is on the page from the start**, so its new text is announced.
- **`useId`** keeps ids unique. With Next.js Cache Components, the previous page stays in the DOM,
  hidden, and a fixed `id="email"` can exist twice.

## Errors

- Say what is wrong and how to fix it (3.3.1, 3.3.3): "Enter a date after today", not "Invalid date".
- Check a field when the person leaves it or submits, not at each key. Clear the error when it is
  fixed.
- Do not turn off the submit button until the form is valid. People cannot find out what is missing.
- For payments, legal agreements and deleting data, let people review, correct, or undo (3.3.4).

## Groups

```tsx
<fieldset aria-describedby={error ? errorId : undefined}>
  <legend>How should we contact you?</legend>
  {error ? <p id={errorId}>Error: {error}</p> : null}
  <label>
    <input type="radio" name="contact" value="phone" /> Phone
  </label>
  <label>
    <input type="radio" name="contact" value="email" /> Email
  </label>
</fieldset>
```

- Radio buttons and related checkboxes need a `<fieldset>` and `<legend>`. Without them, people hear
  "Phone, radio button" with no question.
- Do not put `aria-invalid` on a `<fieldset>`. The role does not support it.
- A custom select (Radix, shadcn/ui) takes its name from `<label htmlFor>` that matches the `id` on
  the trigger, or from `aria-labelledby`. A placeholder is not its name.

## Autocomplete (1.3.5, AA)

Fields about the person need the right token: `name`, `given-name`, `family-name`, `email`, `tel`,
`organization`, `street-address`, `address-line1`, `postal-code`, `country`, `bday`, `cc-number`. Use
`username`, `current-password`, `new-password` and `one-time-code` on sign-in forms.

## Sign-in (3.3.8, AA)

No step may depend on memory, copying by hand or solving a puzzle, unless there is another way or
help for it.

- Let people paste into every field, and use `autocomplete`, so that password managers work.
- One input for a code, not six. If the design needs six boxes, a paste must fill all of them.
- Passkeys, email links and sign-in with another account pass.
- A puzzle or "type these letters" CAPTCHA fails if it is the only way. "Pick the pictures with a
  bus" passes at AA, but blocks people with low vision. Use a check that needs no action.

## Multi-step forms

- Do not ask for the same thing twice in one process (3.3.7, A). Fill it in, or offer it to select:
  "Billing address is the same as shipping". Browser autofill does not count.
- Each step has its own heading. Move focus to it when the step changes.
- Show progress in text: "Step 2 of 4".
- Going back keeps the answers.
- Changing a field does not submit the form or open a page (3.2.2).
