# Access control

Open this when you add or fix a check on who the caller is and what they may do.

## Where a check counts

Next.js has many ways in. Each one runs on its own, so each one needs its own check.

| Place | Protects data? | Why |
|---|---|---|
| Data access layer (DAL) | Yes | Every read and write goes through it |
| Server Action, route handler | Yes, for that function only | It is a public endpoint |
| `page.tsx` | Only what that page reads | Actions defined in the page are separate endpoints |
| `layout.tsx` | No | It does not run again on navigation, and it does not stop child segments from rendering |
| `proxy.ts` | No | It is an early redirect. A matcher change or a moved action can skip it |
| Hidden button, `return null` | No | The endpoint still answers |

Put the check in the DAL. Then pages, actions and handlers all get it.

If the browser talks to the database directly (for example with the Supabase client), the DAL does
not see those requests. Row level security policies must do the same job there.

## The session helper

The example uses Better Auth. With another library, change only the session call.

```ts
// lib/dal/session.ts
import 'server-only'
import { cache } from 'react'
import { headers } from 'next/headers'
import { auth } from '@/lib/auth'

export class AccessError extends Error {
  constructor(public readonly status: 401 | 403 | 404) {
    super(`Access denied (${status})`)
    this.name = 'AccessError'
  }
}

export const getUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user ?? null
})

export async function requireUser() {
  const user = await getUser()
  if (!user) throw new AccessError(401)
  return user
}
```

- `cache` removes duplicate lookups inside one render. It does not cache across requests.
- Throw from the DAL. Let the page turn 401 into `redirect('/login')` and the handler turn it into a
  status code. A DAL that redirects sends an API client an HTML login page.

## Check the resource, not only the login

The most common real gap is a signed-in user who changes an ID and reads or edits another customer's
record. Put the ownership rule in the query itself.

```ts
// lib/dal/projects.ts
import 'server-only'
import { z } from 'zod'
import { db } from '@/lib/db'
import { AccessError, requireUser } from './session'

const renameSchema = z.object({
  projectId: z.uuid(),
  name: z.string().trim().min(1).max(100),
})

export async function getProject(projectId: string) {
  const user = await requireUser()
  const project = await db.project.findFirst({
    where: { id: projectId, members: { some: { userId: user.id } } },
    select: { id: true, name: true, updatedAt: true },
  })
  if (!project) throw new AccessError(404)
  return project
}

export async function renameProject(input: unknown) {
  const user = await requireUser()
  const { projectId, name } = renameSchema.parse(input)
  const { count } = await db.project.updateMany({
    where: {
      id: projectId,
      members: { some: { userId: user.id, role: { in: ['owner', 'editor'] } } },
    },
    data: { name },
  })
  if (count === 0) throw new AccessError(404)
}
```

- Read access is not write access. A helper such as `canAccessProject` that is true for every member
  must not guard a delete. Name the role that each write needs.
- One query that checks and writes leaves no gap between the check and the write.
- Return the same 404 for "does not exist" and "not yours". Two answers tell a stranger which IDs
  are real.
- Take the user ID from the session. Never accept `userId`, `role`, `orgId` or `price` from the
  request as fact. If the user picks an organization, check their membership in it.
- List queries need the same filter. Check search, export, count and admin pages too.

## Roles

Keep one map from role to permission, on the server. Deny when the role is unknown.

```ts
// lib/dal/permissions.ts
import 'server-only'

const permissions = {
  admin: ['project:read', 'project:write', 'project:delete', 'billing:write'],
  member: ['project:read', 'project:write'],
  viewer: ['project:read'],
} as const satisfies Record<string, readonly string[]>

type Role = keyof typeof permissions
export type Permission = (typeof permissions)[Role][number]

export function can(role: string, permission: Permission): boolean {
  if (!Object.hasOwn(permissions, role)) return false
  const granted: readonly string[] = permissions[role as Role]
  return granted.includes(permission)
}
```

A role stored in a JWT or a session cache is old until it refreshes. For money, deletion and role
changes, read the role from the database.

## Pages

```tsx
// app/projects/[id]/page.tsx
import { notFound, redirect } from 'next/navigation'
import { getProject } from '@/lib/dal/projects'
import { AccessError } from '@/lib/dal/session'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const project = await getProject(id).catch((error: unknown) => {
    if (!(error instanceof AccessError)) throw error
    if (error.status === 401) redirect('/login')
    notFound()
  })
  return <h1>{project.name}</h1>
}
```

`forbidden()` and `unauthorized()` from `next/navigation` also exist. They are experimental and need
`experimental.authInterrupts`.

## Prove it

Write one test for each protected function, with three callers. Use your own test accounts.

| Caller | Expected |
|---|---|
| No session | 401, nothing changed in the database |
| Signed in, not a member of the record | 404, nothing changed |
| Signed in, role too low | 404 or 403, nothing changed |

Assert on the database row, not only on the error. In Vitest, mock the session call, and alias or
mock `server-only` because it throws outside a server build.
