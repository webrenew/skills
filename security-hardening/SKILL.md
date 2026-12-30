---
name: security-hardening
description: >
  Find the security gaps in your own Next.js app, fix the dangerous ones first, prove each fix
  and get a report with severities. Use this skill when the user says "security review", "is my
  app secure", "secure this before launch", "check my Server Actions", "can users see each
  other's data", "add security headers", "set up CSP", "I leaked a key", "add rate limiting" or
  "OWASP". Covers access checks in Server Actions and route handlers, login and sessions,
  cookies, input validation, secrets and NEXT_PUBLIC variables, headers and Content Security
  Policy, proxy.ts (the old middleware.ts), errors and logs, dependencies, and Vercel firewall
  and preview protection.
---

# Security Hardening: Find the Gaps, Close the Worst First

**RULE: Every Server Action and every route handler checks who the caller is and what they may do,
inside the function or in the data function that it calls. A check in a layout, a page or `proxy.ts`
does not protect it.**

Each action and handler is a public endpoint. Anyone can call it without opening your page.

The developer or agency that builds the app runs this skill, on code that they own or may review.
The examples use Next.js 16 App Router and TypeScript. The rules in sections 1 to 4, 6 and 7 apply
to any stack. Only the file names and settings change.

## How to run it

1. **Learn the app.** Find the Next.js version, the login library, the database client and the host.
   Ask or work out what would hurt most: customer records, payments, admin pages.
2. **Search** with the commands below. Each hit is a place to read, not a proven gap.
3. **Read every endpoint.** List each exported action and each HTTP method. Write its access rule in
   one line ("members of the project"). If you cannot, that is a finding.
4. **Rank** the gaps with the severity table. Fix Critical and High first, in small changes.
5. **Verify** each fix as section 8 says. A fix without a check is NOT TESTED.
6. **Report** in the format at the end.

For a complete audit, use [references/audit-checklist.md](references/audit-checklist.md). It also
maps the work to the OWASP Top 10:2025.

Test only on local, preview or staging, with your own test accounts. Do not change a secret, a
firewall rule or production data without the owner's word. Never write a secret's value anywhere.

### Searches

Run these in the repository root. Put the names of the app's own check functions in `GUARD`.

```bash
GUARD='requireUser|requireRole|getSession|verifySession|getUser|auth\('
CODE=('*.ts' '*.tsx' '*.js' '*.jsx')

# Every Server Action file, then the ones that never mention a check
git grep --untracked -nE "^[[:space:]]*['\"]use server['\"]" -- "${CODE[@]}"
git grep --untracked -lzE "^[[:space:]]*['\"]use server['\"]" -- "${CODE[@]}" | xargs -0 grep -LE "$GUARD"

# Route handlers that never mention a check
git ls-files -zco --exclude-standard -- '*route.ts' '*route.tsx' '*route.js' '*pages/api/*' \
  | xargs -0 grep -LE "$GUARD"

# Input that goes in without a schema: read each hit
git grep --untracked -nE 'formData\.get|\.json\(\)|searchParams' -- "${CODE[@]}"

# Secrets with a public name, and .env files in git
git grep --untracked -nIoE 'NEXT_PUBLIC_[A-Z0-9_]*(SECRET|PRIVATE|PASSWORD|TOKEN|SERVICE|DATABASE|KEY)[A-Z0-9_]*'
find . -name '.env*' -not -path '*/node_modules/*' -exec grep -HoE '^NEXT_PUBLIC_[A-Z0-9_]+' {} +
git log --all --diff-filter=A --name-only --format= -- '*.env' '*.env.*' | sort -u

# Raw HTML and raw SQL
git grep --untracked -nE 'dangerouslySetInnerHTML|innerHTML ?=|(query|execute)RawUnsafe|(sql|Prisma)\.raw' -- "${CODE[@]}"

# Headers in the code, and headers that the site sends
git grep --untracked -nE 'Content-Security-Policy|Strict-Transport-Security|Access-Control-Allow' -- "${CODE[@]}" '*.json' '*.mjs'
curl -sI "https://$SITE/" | grep -iE '^(content-security|strict-transport|x-content-type|x-frame|referrer|permissions)'
```

The check searches work on whole files. A file with one guarded action and four open ones does not
show up, so step 3 is not optional. An action that calls a guarded function can show up and be fine.

### Severity

| Severity | Meaning | Examples |
|---|---|---|
| Critical | A stranger can read or change private data, or run code | Open action that deletes or exports, live secret in the browser, unpatched code execution bug |
| High | A signed-in user can reach another customer's data or a higher role | Missing ownership check, role taken from the form, raw SQL, stored script |
| Medium | Needs another bug or a lucky condition | No rate limit on login, no CSP, open redirect, internal errors in responses |
| Low | Small gain for an attacker | Missing `Referrer-Policy`, `x-powered-by` |

Do not lead with headers because a scanner did. An open action is worse than ten missing headers.

## 1. Check the caller in every function

- Put the check in a data access layer: `server-only` files that hold every query, and that check
  the session and the record.
- Login is not enough. Check that **this** user may do **this** to **this** record. Put the owner or
  member rule in the query.
- Take the user ID and role from the session, never from the request.
- `'use server'` at the top of a file makes every export public. Keep helpers out of it.
- Check each method in a `route.ts`. An open `DELETE` hides well next to a guarded `GET`.

Code: [references/access-control.md](references/access-control.md) and
[references/actions-and-handlers.md](references/actions-and-handlers.md) (also CSRF and CORS).

## 2. Use a maintained login library, and end sessions

- `getSessionCookie()` and similar helpers only see that a cookie exists. They are not a check.
- End other sessions after a password change. Rate limit login and reset in a shared store.
- Set your own cookies with `HttpOnly`, `Secure` and `SameSite`.

Settings and code: [references/authentication.md](references/authentication.md).

## 3. Validate all input on the server

- Parse forms, JSON, `params` and `searchParams` with a schema that has maximum lengths. TypeScript
  types do not check anything at run time.
- Name the fields a user may set. Never save the whole body.
- Be careful with HTML, raw SQL, redirects, URLs that your server fetches, and uploads.

Patterns for each: [references/input-validation.md](references/input-validation.md).

## 4. Keep secrets and extra data on the server

- `NEXT_PUBLIC_` means public. So does `env` in `next.config`.
- A leaked secret is stolen. The owner replaces it first. Then you clean the code.
- Every prop of a Client Component and every return value of an action goes to the browser. Select
  fields in the query, and never pass whole rows.

DAL output, `server-only`, taint, environment checks and Vercel variables:
[references/secrets-and-data.md](references/secrets-and-data.md).

## 5. Set headers, then a CSP that fits

- Set the base headers once, in `next.config`.
- A nonce CSP makes every page render on each request. Use it for apps with logins. Use the static
  policy for marketing sites.
- Start with report-only mode, and test payment, booking and analytics before you enforce it.

Both policies and the rollout steps: [references/headers-and-csp.md](references/headers-and-csp.md).

## 6. Use the proxy and firewall as extra layers

- `middleware.ts` is `proxy.ts` in Next.js 16, on Node.js. Use it for redirects and headers.
- Rate limit everything that costs money or that a stranger can guess. Put a login on previews.

Details: [references/proxy-and-firewall.md](references/proxy-and-firewall.md).

## 7. Patch, fail closed, and log

- Compare the installed Next.js version with its advisories. This can be the worst finding.
- An error in a check must end in "no". The visitor sees a generic message. The log has the detail.
- Log denied access and failed logins, without secrets.

Commands: [references/dependencies.md](references/dependencies.md). Error pages and log rules:
[references/errors-and-logging.md](references/errors-and-logging.md).

## 8. Verify each fix

| Fix | Proof |
|---|---|
| Access check | A test with no session, the wrong user and a low role. Each one is refused, and the row did not change |
| Route handler | `curl -s -o /dev/null -w '%{http_code}\n' "$URL"` without a cookie gives 401 or 403, for each method |
| Validation | A test with a missing field, a wrong type, too much text and an extra `role` field |
| Secret removed | Old key refused by the vendor. After a clean build, a search of `.next/static` for the variable's value finds nothing |
| Headers and CSP | `curl -sI` on a page, an API route and a 404, then a real browser with a clean console |
| Rate limit | Calls over the limit get 429, also from a second instance |
| Next.js update | Installed version is at or above the patched one, and tests and build pass |

Then use the app as a normal user. A security fix that stops customers from paying is a FAIL.

## Output

```
## Security review of example-app (commit abc1234): 2 Critical, 1 High, 4 Medium. 38 PASS, 7 FAIL.

### Fix now
| Severity | Where | What can happen | Fix | Status |
| Critical | app/orders/actions.ts:12 deleteOrder | Anyone can delete any order without a login | Check in lib/dal/orders.ts | Fixed, test added |

### Owner actions
1. Replace the payment key (name: STRIPE_SECRET_KEY). Link to the page, and the steps in plain words.

### Medium and low
Same table.

### Endpoints
| Endpoint | Who may call it | Check | Tested |

### Not tested
What you could not check, and why (no production access, no second test account).
```

- Lead with what a stranger could do, in words that the owner understands.
- A finding needs a file, a line and a reason from the code. If you are not sure, say so.
- Never write "secure" or "OWASP compliant". Write what you checked.

## Related skills

- `launch-booking-payments`: signature checks for payment and booking webhooks.
- `launch-lead-capture`: spam control and validation for public forms.
- `launch-agent-guardrails`: prompt injection and limits for agents that talk to customers.
- `launch-site-checklist`: HTTPS, redirects and account ownership at launch.
- `dependabot-batch`: many dependency updates in one tested pull request.
