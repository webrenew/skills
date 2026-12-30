# Proxy, rate limits and the Vercel firewall

Open this for `proxy.ts` or `middleware.ts`, rate limits, bot rules, and preview deployment access.

## `middleware.ts` is now `proxy.ts`

In Next.js 16:

- The file is `proxy.ts` and the function is `proxy`. `middleware.ts` still works but is deprecated.
- It runs on Node.js. You cannot set `runtime` in the file: it throws an error. If you must have the
  Edge runtime, keep `middleware.ts` for now.
- Config flags have new names too, for example `skipProxyUrlNormalize`.
- The codemod changes the file: `npx @next/codemod@canary middleware-to-proxy .`

On older versions, use `middleware.ts` with the same rules.

## What it is for

Good: redirects for signed-out visitors, a CSP nonce, request IDs, a coarse filter by path or host.

Not good: the only access check. Next.js has had several security advisories where a request skipped
this layer (CVE-2025-29927 is the best known, and there were more in 2026). When every action and
handler checks for itself, such a bug costs you a redirect and not your data.

- A Server Action is a POST to the page that uses it. A matcher that leaves out the page also leaves
  out the action.
- `matcher` values must be constants. Next.js ignores a variable.
- Without a `matcher`, it runs on static files too, and an auth redirect can block your CSS.
- `startsWith('/admin')` also matches `/administrators`. Compare the exact path or `/admin/`.

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'
import { getSessionCookie } from 'better-auth/cookies'

export function proxy(request: NextRequest) {
  // Only a fast redirect. The data access layer checks the session.
  if (getSessionCookie(request)) return NextResponse.next()
  const login = new URL('/login', request.url)
  login.searchParams.set('next', request.nextUrl.pathname)
  return NextResponse.redirect(login)
}

export const config = { matcher: ['/dashboard/:path*', '/settings/:path*'] }
```

Validate `next` after login ([input-validation.md](input-validation.md), Redirects).

Remove these from old middleware:

- Regular expressions that look for "malicious" text in the URL. They block real customers and stop
  nobody.
- Blocks on user agents such as `curl`. A user agent is free text.
- An IP allowlist as the only lock on `/admin`. Keep it, if at all, on top of login and role.

## Rate limits

Limit what costs money or can be guessed: login, password reset, sign-up, contact forms, email and
SMS, AI calls, search, uploads, exports.

```ts
// lib/rate-limit.ts
import 'server-only'
import { headers } from 'next/headers'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const redis = Redis.fromEnv()

const limits = {
  login: new Ratelimit({ redis, prefix: 'rl:login', limiter: Ratelimit.slidingWindow(5, '60 s') }),
  contact: new Ratelimit({ redis, prefix: 'rl:contact', limiter: Ratelimit.slidingWindow(5, '10 m') }),
}

export async function isRateLimited(kind: keyof typeof limits, key: string) {
  const { success } = await limits[kind].limit(key)
  return !success
}

export async function clientIp() {
  const forwarded = (await headers()).get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || null
}
```

- `Redis.fromEnv()` reads `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
- A counter in a variable or `Map` does not work on serverless hosts. Each instance has its own.
- Signed in: use the user ID as the key. Signed out: use the IP address. Login: use both, one limit
  for each.
- Trust `x-forwarded-for` only when your host sets it. Vercel overwrites the header. On your own
  server, a client can send a false first value, so read the address that your own proxy adds.
- Do not use one shared key such as `anonymous` when there is no address. One visitor can then block
  everyone.
- In a handler, return 429 with `Retry-After`. In an action, return a normal message.

## Vercel Firewall

Rules live in the project's **Firewall** page or the `vercel firewall` CLI. `vercel.json` has no
`firewall` property. Limits below are from December 2026: check the current page before you promise
one.

| Feature | Plans | Note |
|---|---|---|
| Custom rules | All (3 on Hobby, 40 on Pro) | Match path, method, country, IP address |
| Rate limit rule | All (1 on Hobby) | By IP address or JA4 fingerprint, counted in each region |
| Bot Protection ruleset | All | Off by default. `Challenge` also stops scripts that call your API |
| OWASP core ruleset | Enterprise, and Pro for Priority projects | Paid by use |

- Start each rule with **Log**. Look at the traffic, then change to **Challenge** or **Deny**.
- Let webhooks and cron calls through before you turn on a challenge.
- To limit by user ID, use `checkRateLimit` from `@vercel/firewall` with a `rateLimitKey`.
- The firewall runs before your app, so blocked requests do not start a function.

## Preview deployments

Previews often run new code with real data. In **Settings, Deployment Protection**:

- Turn on **Standard Protection** with **Vercel Authentication**. It is on all plans, and covers
  everything except production domains. Password Protection costs extra on Pro.
- Set it in the dashboard. `passwordProtection` and `trustedIps` are not `vercel.json` settings.
- Treat the Protection Bypass for Automation secret as a password. It opens every deployment of the
  project.
- Give previews their own database and test keys.

Check it: `curl -sI https://<preview-url>/` without a login must not return your page.
