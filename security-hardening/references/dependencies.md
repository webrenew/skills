# Dependencies and CI

Open this for known vulnerabilities, install safety, Dependabot and CI permissions.

## Next.js and React first

Find the exact installed version, then compare it with the published advisories:

```bash
pnpm why next react-dom
gh api 'repos/vercel/next.js/security-advisories?state=published&per_page=30' \
  --jq '.[] | [.published_at[0:10], .severity, .summary, ([.vulnerabilities[].patched_versions] | join(" or "))] | @tsv'
```

- On 30 December 2026, the oldest releases with all published fixes were **16.5.2** and **15.5.31**.
  Check again: this number gets old fast.
- A critical advisory for code execution without login goes to the top of the report, above
  everything else. CVE-2025-66478 (React Server Components, fixed in 16.0.7, 15.5.7 and patches for
  older 15.x lines) is the known example. No setting works around it. If the site was online without
  the fix on 4 December 2025 or later, change all its secrets after the update.
- Stay in the same major version for a security update. Do the major upgrade as separate work.

## Audit

| Task | pnpm | npm |
|---|---|---|
| Production packages, high and above | `pnpm audit --prod --audit-level high` | `npm audit --omit=dev --audit-level=high` |
| Fix | `pnpm audit --fix`, then `pnpm install` | `npm audit fix` |
| Check registry signatures | `pnpm audit signatures` | `npm audit signatures` |

- `pnpm audit --fix` writes overrides to `pnpm-workspace.yaml` (pnpm 9: to `package.json`). Look at
  them, and remove each one when the parent package has its own fix. `pnpm audit fix` is not the
  command.
- pnpm 9 and older have no `audit signatures`. Run `pnpm audit --help` to see what your version can
  do.
- `npm audit fix --force` can install breaking versions. Do not run it without a review.
- Judge each finding: does the vulnerable code run in production, with input from a stranger? A
  build tool finding is rarely urgent. A finding in the framework, auth, upload or image code is.
- If you accept a finding, write down the reason and a date to look again.

Run the project's typecheck, tests and build after each update. For many Dependabot pull requests,
use `dependabot-batch`.

## Safe installs

- Commit the lockfile. In CI, use `pnpm install --frozen-lockfile` or `npm ci`.
- Current pnpm versions (not 9 or older) do not run install scripts of dependencies unless
  `allowBuilds` in `pnpm-workspace.yaml` names the package. Add only packages that you know, and
  never `dangerouslyAllowAllBuilds`.
- `minimumReleaseAge` holds back new releases. Most bad releases are found soon after they come out.
  The current default is 1440 minutes (1 day). For a security fix, make an exception for that one
  package.
- Before you add a package, check the exact name, the repository, the last release and the number of
  dependencies.

## Dependabot

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly
    groups:
      minor-and-patch:
        update-types: [minor, patch]
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: monthly
```

- `npm` also covers pnpm and yarn.
- Turn on Dependabot **security updates** in the repository settings. They do not wait for the
  schedule.
- GitHub removed the `reviewers` option in May 2025. Use a `CODEOWNERS` file.

## CI

```yaml
permissions:
  contents: read
```

- Start each workflow with read-only permissions. Add more to a single job when it needs them.
- Pin third-party actions to a full commit SHA. Never use `@main` or `@master`: the owner can change
  what runs with your secrets.
- A check with `continue-on-error: true` cannot fail. Use it for a report, not for a gate.
- Do not run code from a fork's pull request in a job that has secrets (`pull_request_target`).
- CodeQL default setup is one switch in the repository settings. It works for public repositories,
  and for private ones with GitHub Code Security.

## Secrets in git history

[TruffleHog](https://github.com/trufflesecurity/trufflehog) is a separate program (Homebrew, Docker
or a binary), not an npm package. Run it from the folder above the repository:

```bash
trufflehog git file://my-repo --results=verified,unknown
```

`verified` means that the tool tested the key with the vendor and it works. The output can contain
the secret, so do not paste it into a report, an issue or a chat. What to do next:
[secrets-and-data.md](secrets-and-data.md).
