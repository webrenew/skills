# Secrets and data exposure

Open this when data goes from server to browser, or when you add an environment variable or a key.

## What reaches the browser

- Every prop of a Client Component, also the fields that the component never shows.
- Every return value of a Server Action, and every field of a JSON response.
- Every `NEXT_PUBLIC_` variable that client code uses, as plain text in the JavaScript.

## Return small objects

Select the fields in the query. Do not load a row and remove fields later: a new column then leaks
by default.

```ts
// lib/dal/users.ts
import 'server-only'
import { db } from '@/lib/db'
import { requireUser } from './session'

export async function getTeamMembers(teamId: string) {
  const user = await requireUser()
  return db.user.findMany({
    where: { teams: { some: { id: teamId, members: { some: { id: user.id } } } } },
    select: { id: true, name: true, avatarUrl: true },
  })
}
```

In Client Components, type the props with the fields they use (`{ name: string }`), not with the
database type (`{ user: User }`).

## `server-only`

Add `import 'server-only'` to every file that reads a secret, uses the database or holds private
logic. The build fails if a Client Component imports it. Next.js handles the import itself. Install
the package only if a lint rule or a test runner needs it.

It protects the **code**. It does not stop you from passing the **data** to a Client Component.

## Taint is a second net

`experimental_taintObjectReference` and `experimental_taintUniqueValue` from React make a render
fail when a marked value reaches a Client Component. They are still experimental, and need
`experimental: { taint: true }`. That flag also moves the `app` directory to React's experimental
channel.

A copy (`{ ...user }`) or a derived string is not tainted. Fix the query first. Do not count taint
as the fix.

## Environment variables

- Anything with `NEXT_PUBLIC_` is public. Next.js writes the value into the JavaScript at build
  time.
- Some public keys are meant to be public: Stripe publishable keys, analytics IDs, Supabase anon or
  publishable keys (only with row level security on). Check each one with the vendor's
  documentation.
- A Supabase service role key, a Stripe secret key or a database URL must never have the prefix.
- `env` in `next.config` also puts values in the JavaScript bundle, without any prefix. Do not put
  secrets there.
- Ignore `.env*` in git, and keep a `.env.example` with names and empty values.

Check the variables once, at startup, in a server file:

```ts
// lib/env.ts
import 'server-only'
import { z } from 'zod'

const schema = z.object({
  DATABASE_URL: z.string().min(1),
  APP_ORIGIN: z.url({ protocol: /^https?$/ }),
  STRIPE_SECRET_KEY: z.string().min(1),
})

const result = schema.safeParse(process.env)
if (!result.success) {
  const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ')
  throw new Error(`Missing or invalid environment variables: ${names}`)
}

export const env = result.data
```

- Print names only, never values.
- Do not validate `NEXT_PUBLIC_` variables by passing `process.env` to a schema in client code.
  Next.js replaces only the exact text `process.env.NEXT_PUBLIC_NAME`. Write each one out.

## A secret got out

If a secret was in git, in a `NEXT_PUBLIC_` variable or in a log, treat it as stolen.

1. Create a new secret at the vendor, deploy it, then revoke the old one.
2. Check the vendor's log for use that is not yours.
3. Then remove it from the code. Deleting the line or rewriting git history does not make the old
   secret safe.

Rotation needs the owner's account. Put it first in the **OWNER** list. In the report, write the
variable name and the file, never the value.

## On Vercel

- Save passwords, keys and tokens as type **Secret**. The value cannot be read again after you save
  it. **Config** values stay readable to members with access. Older "Sensitive" variables count as
  Secrets.
- Use different values for Production and Preview. The team policy **Separate Production Secret
  Values** enforces it.
- A changed variable needs a new deployment. An old deployment keeps the old value.

## Source maps

Production browser source maps are off by default. If `productionBrowserSourceMaps` is on, anyone
can read the client source. If an error tool needs the maps, upload them there and do not serve
them.
