# Security headers and Content Security Policy

Open this when headers are missing, or when you add or fix a Content Security Policy (CSP).

Headers limit the damage of a bug. They do not replace access checks or validation. Fix those first.

## Base headers

```ts
// next.config.ts
import type { NextConfig } from 'next'

const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

export default nextConfig
```

- Set each header in **one** place. Two places (`next.config`, `proxy.ts`, `vercel.json`) drift
  apart.
- **HSTS:** add `includeSubDomains` only when every subdomain works on HTTPS, also the old mail or
  booking host. Add `preload` only when the owner agrees: removal from the browser list takes
  months. Vercel already sends `max-age=63072000` on custom domains.
- **Permissions-Policy:** open what the site uses. A store finder needs `geolocation=(self)`.
- **X-Frame-Options:** CSP `frame-ancestors` replaces it. Keep both for old browsers. If a partner
  embeds the page, use `frame-ancestors` with that partner's origin and leave out `X-Frame-Options`.
- **X-XSS-Protection:** remove it. It is deprecated, and it can create XSS gaps in old browsers.

## Choose a CSP

| | Static policy | Nonce policy |
|---|---|---|
| Where | `next.config` | `proxy.ts` |
| Inline scripts | Allowed (`'unsafe-inline'`) | Only with the nonce |
| Stops injected scripts | Mostly no | Yes |
| Rendering | Static pages and CDN cache still work | **Every page renders on each request.** No static pages, no ISR, no Partial Prerendering |
| Fits | Marketing sites | Apps with logins and customer data |

A nonce policy on a static page breaks it: the HTML was built before the nonce existed, so the
browser blocks the scripts. Do not add nonces to a marketing site to win a scanner grade.

A third option, `experimental.sri`, adds hashes at build time and keeps static pages. It is
experimental.

## Static policy

Add this header to the list above:

```ts
const isDev = process.env.NODE_ENV === 'development'

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')
```

It still blocks framing, plugins, changed base URLs, and forms or scripts that go to unknown hosts.

## Nonce policy

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server'

export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const isDev = process.env.NODE_ENV === 'development'
  const csp = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ''}`,
    `style-src 'self' ${isDev ? "'unsafe-inline'" : `'nonce-${nonce}'`}`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    'upgrade-insecure-requests',
  ].join('; ')

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', csp)

  const response = NextResponse.next({ request: { headers: requestHeaders } })
  response.headers.set('Content-Security-Policy', csp)
  return response
}

export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
```

- Set the CSP on the **request** headers too. Next.js reads the nonce from there and adds it to its
  own scripts. With only `x-nonce`, the page has no working scripts.
- Pages must render on each request. Reading `headers()` does that. Otherwise call `await
  connection()` from `next/server`.
- Pass the nonce to your own scripts: `<Script nonce={(await headers()).get('x-nonce') ?? undefined}
  />`. Do not put the nonce in a global variable or a data attribute, where an injected script can
  read it.
- With `'strict-dynamic'`, the browser ignores `'self'` and host names in `script-src`. A
  third-party script needs the nonce, not its domain. Its `connect-src`, `img-src` and `frame-src`
  hosts still need entries.
- With a nonce in `style-src`, the browser ignores `'unsafe-inline'` there. A nonce cannot cover
  `style="..."` attributes, which React's `style` prop writes into the HTML. That is why
  `style-src-attr` is separate.
- Tailwind builds a CSS file. It needs no safelist and no `'unsafe-inline'`.
- If this matcher skips a path, that path gets no CSP. Do not use the same matcher for login
  redirects without a check.

## Roll out without breaking the site

1. Send the policy as `Content-Security-Policy-Report-Only` first. For the nonce policy, change only
   the response header.
2. Open every page type: checkout, maps, video, chat, booking widget, analytics after consent. Read
   the browser console.
3. Add only the hosts that you see and know.
4. Change to `Content-Security-Policy`. Test the payment and lead forms again.

To collect reports, name an endpoint in `Reporting-Endpoints` and in the policy:

```
Reporting-Endpoints: csp="https://example.com/api/csp-report"
Content-Security-Policy: ...; report-uri /api/csp-report; report-to csp
```

`report-to` sends an array with the type `application/reports+json`. `report-uri` is for older
browsers and sends one object with the type `application/csp-report`. The endpoint is public: limit
its rate and size, and do not trust the content.

## Verify

```bash
curl -sI "https://$SITE/" | grep -iE \
  '^(content-security-policy|strict-transport|x-content-type|x-frame|referrer-policy|permissions-policy|x-powered-by)'
```

Run it on a page, an API route and a 404 page. For a nonce policy, run it twice: the nonce must
change. Then load the page in a browser. A correct header with a broken page is a FAIL.
