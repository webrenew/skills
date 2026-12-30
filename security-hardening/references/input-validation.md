# Input validation

Open this when code reads a form, JSON body, URL, header, file or stored user text.

Untrusted input includes `params`, `searchParams`, `FormData`, JSON, headers, cookies that your
server did not sign, webhook bodies, and text that users saved earlier.

## Schemas (Zod 4)

```ts
import { z } from 'zod'

export const email = z.string().trim().toLowerCase().pipe(z.email().max(254))

export const profileInput = z.strictObject({
  name: z.string().trim().min(1).max(100),
  bio: z.string().trim().max(500).optional(),
  website: z.url({ protocol: /^https$/ }).max(2048).optional(),
})
```

- Clean, then check. `z.email().trim()` tests the format first, so an address with a space fails.
- `z.url()` alone accepts `javascript:` links. Always set `protocol`.
- Give every string and array a maximum. A missing limit is a denial of service gap.
- Name the fields that a user may set. Never pass the body to the database with `data: await
  request.json()`, or a user can set their own `role`.
- `z.object()` drops unknown keys. `z.strictObject()` rejects them.
- The schema also stops a JSON object where you expect a string. Some ORMs read such an object as a
  filter.
- A valid shape is not permission. A correct UUID can belong to another customer
  ([access-control.md](access-control.md)).
- Send field messages with `z.flattenError(error).fieldErrors`. `error.flatten()` is the older form.

## HTML and scripts (XSS)

React escapes text in JSX. The gaps are the places that turn that off.

- `dangerouslySetInnerHTML` with user or CMS content: sanitize on the server at the moment you
  render.

```ts
import 'server-only'
import DOMPurify from 'isomorphic-dompurify'

export function sanitizeHtml(html: string) {
  return DOMPurify.sanitize(html, {
    ALLOWED_TAGS: ['p', 'br', 'b', 'i', 'em', 'strong', 'ul', 'ol', 'li', 'a'],
    ALLOWED_ATTR: ['href'],
  })
}
```

- Markdown: keep raw HTML off in the renderer, or sanitize its output.
- `href={userValue}`: check the protocol first with the schema above.
- JSON-LD: `JSON.stringify` does not escape `<`, so a saved `</script>` can end the block.

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
/>
```

Do not pass the JSON as children. React escapes the quotes and breaks the data.

## SQL

Query builders and ORMs send values as parameters. The gaps are the raw helpers.

```ts
// Safe: a tagged template sends `term` as a parameter.
await db.$queryRaw`SELECT id, name FROM users WHERE name ILIKE ${`%${term}%`} LIMIT 20`
```

- Never build a string for `$queryRawUnsafe`, `Prisma.raw` or `sql.raw` from input.
- Column names and sort direction cannot be parameters. Map the input to a fixed list: `const column
  = { name: 'name', date: 'created_at' }[sort] ?? 'name'`, where `sort` comes from `z.enum(['name',
  'date'])`.

## Redirects

`callbackUrl` and `next` parameters can send a user to a fake login page.

```ts
export function safeRedirect(value: string | null, origin: string) {
  if (!value || !URL.canParse(value, origin)) return `${origin}/`
  const target = new URL(value, origin)
  return target.origin === origin ? target.href : `${origin}/`
}
```

Do not test with `startsWith('/')`: `//other.example` passes. Return the full `href`, because a path
alone can also start with `//`.

## Server requests to a URL from the user (SSRF)

Your server can reach internal addresses that the user cannot.

- Best: do not accept a URL. Accept an ID, and build the URL yourself.
- If the hosts are known, use an exact list:

```ts
import 'server-only'

const allowedHosts = new Set(['api.example.com', 'cdn.example.com'])

export async function fetchAllowed(value: string) {
  const url = new URL(value)
  const isAllowed = url.protocol === 'https:' && url.port === '' && allowedHosts.has(url.hostname)
  if (!isAllowed) throw new Error('URL not allowed')
  return fetch(url, { redirect: 'error', signal: AbortSignal.timeout(5000) })
}
```

- Never compare with `includes` or `endsWith`. `redirect: 'error'` stops an allowed host from
  sending you to another one.
- If any host must work (customer webhooks, link previews), a list of blocked addresses in your code
  is not enough, because DNS can change between the check and the request. Use an outbound proxy
  that blocks private ranges, or connect only to the address that you checked.
- Do not return the raw response or error to the user.

## File uploads

1. Require login, and limit the rate.
2. Limit the size in the storage rule or signed URL, not only in the browser.
3. Allow a short list of types, and check the first bytes. `file.type` and the file name come from
   the user.
4. Create the name and extension yourself.
5. Serve files from a separate storage domain, with `X-Content-Type-Options: nosniff`.

```ts
const signatures = [
  { ext: 'jpg', matches: (b: Uint8Array) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { ext: 'png', matches: (b: Uint8Array) => ascii(b, 1, 4) === 'PNG' && b[0] === 0x89 },
  { ext: 'webp', matches: (b: Uint8Array) => ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP' },
  { ext: 'pdf', matches: (b: Uint8Array) => ascii(b, 0, 5) === '%PDF-' },
] as const

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.subarray(start, end))
}

export async function safeFileName(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const type = signatures.find((signature) => signature.matches(bytes))
  return type ? `${crypto.randomUUID()}.${type.ext}` : null
}
```

For WebP, check bytes 8 to 11 too. `RIFF` alone also matches WAV and AVI. Do not accept SVG from
users: it can carry scripts. The first bytes prove only how a file starts, so step 5 still matters.

## File paths

Do not put user input in a file path. Map an ID to a path. If you must join, resolve the path and
confirm that it starts with the base folder plus the separator.
