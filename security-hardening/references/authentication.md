# Authentication, sessions and cookies

Open this when you choose or review a login library, session settings, passwords or cookies.

## Pick a maintained library

Do not write your own login. For an existing app, keep the library it has unless it is unmaintained.

- **Better Auth**: the Better Auth team now also maintains Auth.js, and recommends Better Auth for
  new projects.
- **Auth.js (NextAuth)**: still gets security patches. On npm, `latest` is v4 and v5 is under the
  `beta` tag (checked December 2026). The APIs differ: v5 exports `auth()`, v4 uses
  `getServerSession()`.
- **Hosted services** such as Clerk, Auth0, WorkOS or Supabase Auth: check the session on the server
  with the vendor's server SDK.

Traps:

- Better Auth `getSessionCookie()` only checks that a cookie exists. Anyone can create that cookie.
  Use `auth.api.getSession({ headers: await headers() })` for every real check.
- Better Auth `session.cookieCache` keeps a revoked session alive until the cache expires. Pass
  `disableCookieCache: true` for sensitive operations, or leave the cache off.
- Auth.js needs `session.strategy: 'jwt'` for the Credentials provider. An adapter changes the
  default to `database`.
- Auth.js `trustHost` is not a CSRF setting. It trusts the `X-Forwarded-Host` header. Turn it on
  only behind a proxy that sets that header itself.
- Auth.js already sets `httpOnly`, `SameSite=Lax` and the `__Secure-` and `__Host-` prefixes. Do not
  copy those defaults into your config, where they go stale.

## Sessions

| | Database session | JWT session |
|---|---|---|
| Revoke at once | Yes | No, it works until it expires |
| Lookup for each request | Yes | No |
| Role changes | Seen at once | Old until the token refreshes |

Use database sessions when the app holds money, health or customer data.

- End all other sessions after a password change or reset. In Better Auth, set
  `revokeSessionsOnPasswordReset: true`. The default is off.
- Create a new session ID at login.
- Ask for the password or a second factor again before the user deletes the account, changes the
  email, or changes payout details.

```ts
// lib/auth.ts (excerpt)
import { betterAuth } from 'better-auth'
import { nextCookies } from 'better-auth/next-js'

export const auth = betterAuth({
  // database: your adapter
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 15,
    revokeSessionsOnPasswordReset: true,
    // sendResetPassword: your email function
  },
  // emailVerification: { sendVerificationEmail: your email function }
  rateLimit: { storage: 'database' },
  plugins: [nextCookies()], // keep this last: it lets Server Actions set cookies
})
```

`rateLimit.storage` matters on serverless hosts. The default store is memory, which each instance
keeps for itself. Better Auth does not limit direct `auth.api` calls, so a login form that posts to
your own Server Action needs its own limit ([proxy-and-firewall.md](proxy-and-firewall.md)).

## Passwords

- Length: at least 15 characters when the password is the only factor, at least 8 with a second
  factor. Allow 64 or more (NIST SP 800-63B-4).
- No "one capital, one number" rules, and no forced periodic change. NIST forbids both. Check new
  passwords against a list of leaked and common ones.
- Hash with Argon2id (19 MiB, 2 iterations, 1 thread) or scrypt. Use bcrypt only in an older system,
  with a cost of 10 or more. bcrypt has an input limit of 72 bytes.
- Give the same answer for "no such user" and "wrong password", and for a reset request to an
  unknown email. In Better Auth, sign-up hides known emails only with `requireEmailVerification:
  true` or `autoSignIn: false`.
- Reset tokens: random, stored as a hash, used once, short life.
- Limit login attempts by account and by IP address. Slow down or challenge. A hard lock lets a
  stranger lock out a customer.

## Cookies

Your library sets the session cookie. Use this for cookies that you set yourself.

```ts
import 'server-only'
import { cookies } from 'next/headers'

const isProduction = process.env.NODE_ENV === 'production'
const name = isProduction ? '__Host-cart' : 'cart'
const options = { httpOnly: true, secure: isProduction, sameSite: 'lax', path: '/' } as const

export async function setCart(id: string) {
  const store = await cookies()
  store.set(name, id, { ...options, maxAge: 60 * 60 * 24 * 7 })
}

export async function clearCart() {
  const store = await cookies()
  store.delete({ name, ...options })
}
```

- `cookies()` and `headers()` are async. A missing `await` gives you a promise, not a value.
- You can set and delete cookies only in a Server Action, a route handler or the proxy. Not while a
  page renders.
- The browser accepts a `__Host-` cookie only with `Secure`, `Path=/` and no `Domain`. This also
  holds for the delete. `store.delete('__Host-cart')` sends no `Secure`, so the browser ignores it.
- `SameSite`: `Lax` for sessions. `Strict` for cookies that a link from another site never needs.
  `None` only for real cross-site use, and it needs `Secure`.
- Set `SameSite` yourself. Not every browser defaults to `Lax`, and the default form is weaker: it
  sends new cookies with cross-site POST requests for two minutes.
- Store an ID in the cookie and the data in the database. If the data must be in the cookie, use a
  maintained library such as `iron-session`. Do not write your own encryption.
