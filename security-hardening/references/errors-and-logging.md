# Errors and logging

Open this when an error can show internal detail, or when you review what the app logs.

## Fail closed

An error must end in "no", never in "yes". Look for these:

- A `catch` around a session or permission check that continues.
- `if (error) return next()` in a wrapper.
- A missing secret that turns a check off: `if (process.env.CRON_SECRET && ...)`.
- Two writes that must both happen, without a transaction.

## What the visitor sees

In production, Next.js replaces the message of a **Server Component** error with a generic text and
a `digest`. Errors from Client Components keep their message. JSON that you build yourself also gets
no protection.

- Never send `error.message`, a stack trace, SQL or a vendor's response to the browser.
- Never choose the status from the message text (`message.includes('Unauthorized')`). Use an error
  class such as `AccessError` in [access-control.md](access-control.md).
- Show `digest` as a reference number, so support can find the log line.

```tsx
// app/error.tsx
'use client'

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && 'digest' in error ? String(error.digest) : null
  return (
    <main>
      <h1>Something went wrong</h1>
      {digest ? <p>Reference: {digest}</p> : null}
      <button onClick={() => retry()}>Try again</button>
    </main>
  )
}
```

`retry` is stable from Next.js 16.3. Older versions pass `reset`. `app/error.tsx` does not catch
errors in the root layout: add `app/global-error.tsx` with its own `<html>` and `<body>`.

To send server errors to a monitoring tool, export `onRequestError` from `instrumentation.ts`.

## What to log

Log these with the time, the user ID, the record ID and the result:

- Login, failed login, password reset, new device.
- Denied access (401, 403 and ownership failures) and rate limit hits.
- Role changes, exports, deletions, refunds, new API keys.

Send an alert for a sudden rise in failed logins or denied access. A log that nobody reads finds
nothing.

## What not to log

Passwords, tokens, cookies, `Authorization` headers, full request bodies, card numbers, health data.
Log a user ID, not an email address.

```ts
// lib/logger.ts
import 'server-only'
import pino from 'pino'

const secretKeys = ['password', 'token', 'secret', 'apiKey', 'authorization', 'cookie']

export const logger = pino({
  redact: {
    paths: secretKeys.flatMap((key) => [key, `*.${key}`]),
    censor: '[redacted]',
  },
})
```

- `*.password` covers one level. `user.credentials.password` is not covered.
- Paths are case sensitive. `Authorization` is not `authorization`.
- Pass an error as `err`: `logger.error({ err }, 'Import failed')`. Under another name, such as
  `error`, the message and stack are lost.
- Redaction is a second net. The rule is: do not pass secrets to the logger.
