# Server Actions and route handlers

Open this when you write or review a `'use server'` function or a `route.ts` file.

Both are public HTTP endpoints. Do the same five steps in the same order in each one:

1. **Limit** the rate, if the call is public or costs money.
2. **Authenticate** from the session cookie or an API key.
3. **Validate** the input with a schema.
4. **Authorize** the caller for this record.
5. **Return** only the fields that the screen needs.

The DAL does steps 2 to 4 in these examples ([access-control.md](access-control.md)).

## What Next.js does for Server Actions, and what it does not

| Built in | The limit of it |
|---|---|
| Compares `Origin` with `Host` (or `X-Forwarded-Host`) and rejects a mismatch | There is no CSRF token. A request with no `Origin` header is allowed, with a warning |
| Accepts POST only | Anyone can send a POST |
| Encrypted action IDs, unused actions removed | An ID is not a secret. It is in the browser of every visitor who gets the page |
| Encrypts variables that an inline action captures | Arguments passed with `.bind()` are not encrypted. Check both as untrusted input |
| Body limit of 1 MB | It does not limit how often someone calls |

## A Server Action

```ts
// app/projects/actions.ts
'use server'

import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { renameProject } from '@/lib/dal/projects'
import { AccessError } from '@/lib/dal/session'

export interface ActionState {
  ok: boolean
  message?: string
}

export async function renameProjectAction(
  _previous: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    await renameProject({
      projectId: formData.get('projectId'),
      name: formData.get('name'),
    })
  } catch (error) {
    if (error instanceof z.ZodError) return { ok: false, message: 'Check the project name.' }
    if (error instanceof AccessError) return { ok: false, message: 'Project not found.' }
    throw error
  }
  revalidatePath('/projects')
  return { ok: true }
}
```

- `'use server'` at the top of a file makes **every** exported function an endpoint. Keep helpers in
  a `server-only` file. Never put `'use server'` at the top of a DAL file.
- TypeScript types do not exist at run time. A parameter typed `string` can arrive as an object.
- The return value goes to the browser. Never return the database row.
- Do not put `redirect()` inside the `try`. It works by throwing, so the `catch` can swallow it.

## Server Action settings

```ts
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['app.example.com'],
      bodySizeLimit: '1mb',
    },
  },
}

export default nextConfig
```

- Leave `allowedOrigins` out unless a reverse proxy hides the public host. First make the proxy send
  `X-Forwarded-Host`. Then you need no entry.
- An entry is a host, with the port if there is one. `*` matches one label, `**` one or more. Never
  add a wildcard for a domain where other people can create subdomains, such as `*.vercel.app`.
- Do not raise `bodySizeLimit` for uploads. Send files from the browser to storage with a signed
  URL.
- With several self-hosted instances, set the same `NEXT_SERVER_ACTIONS_ENCRYPTION_KEY` on all of
  them. Make it with `openssl rand -base64 32` and store it as a secret.

## A route handler

```ts
// app/api/projects/[id]/route.ts
import { z } from 'zod'
import { renameProject } from '@/lib/dal/projects'
import { AccessError } from '@/lib/dal/session'
import { assertSameOrigin } from '@/lib/same-origin'

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request)
    const { id } = await params
    const body = z.object({ name: z.unknown() }).parse(await request.json().catch(() => null))
    await renameProject({ projectId: id, name: body.name })
    return new Response(null, { status: 204 })
  } catch (error) {
    if (error instanceof AccessError) {
      return Response.json({ error: 'Not available' }, { status: error.status })
    }
    if (error instanceof z.ZodError) {
      return Response.json({ error: 'Invalid input' }, { status: 400 })
    }
    console.error('PATCH /api/projects failed', error)
    return Response.json({ error: 'Something went wrong' }, { status: 500 })
  }
}
```

Check every exported method. A guarded `GET` next to an open `DELETE` is a common gap. A `GET` must
never change data.

## CSRF on route handlers

The `Origin` check covers Server Actions only. A handler that uses the session cookie and changes
data needs its own check. `SameSite=Lax` stops most cross-site POST requests, but not those from a
sibling subdomain.

```ts
// lib/same-origin.ts
import 'server-only'
import { AccessError } from '@/lib/dal/session'

export function assertSameOrigin(request: Request) {
  if (request.headers.get('origin') !== process.env.APP_ORIGIN) throw new AccessError(403)
}
```

Set `APP_ORIGIN` for each environment, for example `https://app.example.com`. Skip this check for
webhooks and API keys, which do not use cookies.

## CORS

CORS lets other sites **read** your responses in a browser. It is not access control, and `curl`
ignores it.

- Same site only: send no CORS headers.
- Another front end needs the API: compare `Origin` with an exact list, return that one origin, and
  add `Vary: Origin`. Handle `OPTIONS` in the same `route.ts`.
- Never return whatever `Origin` the request sent together with `Access-Control-Allow-Credentials:
  true`. Every site could then read the user's data.
- `*` is fine only for public data without cookies.

## API keys and webhooks

- API keys: create 32 random bytes, show the key once, and store only its SHA-256 hash. Look it up
  by hash. Give each key an owner, a scope and an expiry date.
- Shared secrets (cron jobs, internal calls): reject when the environment variable is missing.
  Otherwise `Bearer undefined` can pass. Compare with `timingSafeEqual` from `node:crypto`, after
  you compare byte lengths.
- Webhooks: verify the signature on the **raw** body before you parse it. `launch-booking-payments`
  has the code.
