# Full audit checklist

Open this for a complete review, or when someone asks for an OWASP Top 10 mapping.

Mark each line PASS, FAIL, OWNER or NOT TESTED. PASS needs evidence: a file and line, a test, or
command output.

## Access

- [ ] Every Server Action checks the session and the record, inside the function or in the DAL that
  it calls.
- [ ] Every exported method of every route handler does the same, or is public on purpose. List the
  public ones.
- [ ] Every page that reads private data checks for itself, not in a layout.
- [ ] The user ID, role, organization and price come from the server.
- [ ] Write access has its own rule, apart from read access.
- [ ] "Not found" and "not yours" give the same answer.
- [ ] Tests cover no session, wrong user and low role.
- [ ] Row level security is on for every table that the browser can reach directly.

## Login and sessions

- [ ] A maintained library handles login, and its version is supported.
- [ ] Session cookies are `HttpOnly`, `Secure` and `SameSite=Lax` or stricter.
- [ ] A password change ends the other sessions.
- [ ] Login, sign-up and reset are rate limited, in a shared store.
- [ ] Login and reset answers do not show whether an email is known.
- [ ] Admin accounts have a second factor.

## Input

- [ ] Every action, handler, `params` and `searchParams` value that reaches a query or a file goes
  through a schema.
- [ ] Every string, array and body has a maximum size.
- [ ] No raw SQL is built from strings.
- [ ] Every `dangerouslySetInnerHTML` has fixed, escaped or sanitized content.
- [ ] Links and redirects from users are checked for protocol and origin.
- [ ] Server requests to user URLs use an exact host list.
- [ ] Uploads have a size limit, a content check and a new name.

## Data and secrets

- [ ] No secret has a `NEXT_PUBLIC_` name or sits in `env` in `next.config`.
- [ ] No `.env` file is in git, now or in the history.
- [ ] Files with secrets or queries import `server-only`.
- [ ] Client Components and responses get selected fields, not whole rows.
- [ ] Production and preview use different secrets and databases.
- [ ] Browser source maps are off, or not public.

## Configuration

- [ ] Base headers are present on pages, API routes and error pages.
- [ ] A CSP is enforced, and the site works with it.
- [ ] CORS is absent, or lists exact origins.
- [ ] Handlers that change data with a cookie check `Origin`.
- [ ] Webhooks verify a signature on the raw body.
- [ ] Preview deployments need a login.

## Dependencies

- [ ] Next.js and React have all published security fixes.
- [ ] The production audit shows no high or critical finding without a written reason.
- [ ] The lockfile is committed, and CI uses it unchanged.
- [ ] Third-party actions are pinned to a commit, with read-only default permissions.

## Errors and logs

- [ ] Responses never include `error.message`, stack traces or SQL.
- [ ] Failed checks end in "no".
- [ ] Logs contain no secrets.
- [ ] Denied access and failed logins are logged, and someone gets the alert.

## OWASP Top 10:2025 map

The 2025 edition replaces 2021. Server-side request forgery is now part of A01. A03 is wider than
the old "Vulnerable and Outdated Components". A10 is new.

| Category | Where in this skill |
|---|---|
| A01 Broken Access Control | [access-control.md](access-control.md), [input-validation.md](input-validation.md) (SSRF) |
| A02 Security Misconfiguration | [headers-and-csp.md](headers-and-csp.md), [proxy-and-firewall.md](proxy-and-firewall.md) |
| A03 Software Supply Chain Failures | [dependencies.md](dependencies.md) |
| A04 Cryptographic Failures | [authentication.md](authentication.md), [secrets-and-data.md](secrets-and-data.md) |
| A05 Injection | [input-validation.md](input-validation.md) |
| A06 Insecure Design | [access-control.md](access-control.md), rate limits in [proxy-and-firewall.md](proxy-and-firewall.md) |
| A07 Authentication Failures | [authentication.md](authentication.md) |
| A08 Software or Data Integrity Failures | Webhook signatures in [actions-and-handlers.md](actions-and-handlers.md), [dependencies.md](dependencies.md) |
| A09 Security Logging and Alerting Failures | [errors-and-logging.md](errors-and-logging.md) |
| A10 Mishandling of Exceptional Conditions | [errors-and-logging.md](errors-and-logging.md) |

A finished checklist does not make the app "OWASP compliant". The Top 10 is an awareness list, not a
standard to certify against. Do not write that claim for a client.
