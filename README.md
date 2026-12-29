# Webrenew Skills

A curated collection of AI agent skills built by [Webrenew](https://webrenew.com), an enterprise design and development agency based in Greater Charleston, SC.

We partner with [Vercel](https://vercel.com), [Blackbox.ai](https://blackbox.ai), and others to deliver high-performance digital products at scale. These skills encode our team's expertise into reusable, agent-ready knowledge — enabling faster audits, better code, and consistent quality across projects.

## Site, leads and agent skills

Skills that help a small business get found, win leads and bookings, and run customer-facing
agents safely.

| Skill | Description |
|-------|-------------|
| [asd-ste100-writing](./asd-ste100-writing) | Clear product copy with ASD-STE100 Simplified Technical English and benefit-first framing |
| [launch-local-seo](./launch-local-seo) | Found in local search and the map pack: one business identity, LocalBusiness schema, service pages, Google Business Profile, reviews |
| [launch-landing-page](./launch-landing-page) | One page, one offer, one action: structure, copy and design that turn visitors into calls and leads |
| [launch-lead-capture](./launch-lead-capture) | Short forms that convert, spam protection without friction, and storage-first delivery so no lead is lost |
| [launch-speed-to-lead](./launch-speed-to-lead) | A reply within minutes and a follow-up sequence that stops when the lead replies, books or opts out |
| [launch-booking-payments](./launch-booking-payments) | Online booking (Cal.com) and payments (Stripe) with verified webhooks that keep leads in sync |
| [launch-site-health-report](./launch-site-health-report) | A weekly plain-English report and instant alerts when the site, form or certificate breaks |
| [launch-agent-guardrails](./launch-agent-guardrails) | Rules for any customer-facing agent: approval, grounding, injection safety, limits, kill switch, evals |

The go-live check, `launch-site-checklist`, is run by whoever launches the site, so it sits
under [For agencies & developers](#for-agencies--developers). It hands the owner a short list of
actions.

Install the site, leads and agent skills:

```bash
npx skills add https://github.com/webrenew/skills --skill asd-ste100-writing launch-local-seo launch-landing-page launch-lead-capture launch-speed-to-lead launch-booking-payments launch-site-health-report launch-agent-guardrails
```

## Content skills

Seven skills that help a small business publish content that sounds like the owner, proves
it with real work, and brings leads. A person approves everything before it goes live.

| Skill | What it gives the business |
|-------|----------------------------|
| [content-voice-and-proof](./content-voice-and-proof) | Content that sounds like the owner: voice, readers, places served, a proof bank of real jobs, numbers, photos and approved quotes, and a real byline |
| [content-topic-plan](./content-topic-plan) | Know what to write next: real customer questions ranked by lead value, tied to service pages, in a calendar the owner can keep |
| [content-blog-post](./content-blog-post) | A post that answers one customer question better than anyone nearby, with an answer AI search can quote, ready for Launch or Markdown |
| [content-publish-check](./content-publish-check) | Nothing goes live that the owner cannot stand behind: a source for every claim, search checks, consent, and an approval card |
| [content-repurpose](./content-repurpose) | One post becomes two to three weeks of channel posts: Google Business Profile, social, video, FAQ and email, with UTM tags |
| [content-case-study](./content-case-study) | Finished jobs become proof that wins the next one: consent, a five-question interview, and the FTC testimonial rules |
| [content-refresh](./content-refresh) | Know which posts bring leads and fix the ones that slip, with a one-minute monthly report for the owner |

Start with `content-voice-and-proof`: the other six load its content kit and business profile.
The skills reuse the business identity from `launch-local-seo` and check copy with
`asd-ste100-writing`, so the command below installs those two as well. The other skills named
in each skill's "Related skills" are optional companions.

Install the content skills:

```bash
npx skills add https://github.com/webrenew/skills --skill content-voice-and-proof content-topic-plan content-blog-post content-publish-check content-repurpose content-case-study content-refresh launch-local-seo asd-ste100-writing
```

## Ads and analytics skills

Three skills that show a small business which ads and visits bring customers, so the owner
spends only on what works and approves every change.

| Skill | What it gives the business |
|-------|----------------------------|
| [google-analytics](./google-analytics) | GA4 that counts leads, calls, bookings and sales once, with consent mode v2, clean UTMs and a one-minute weekly report |
| [google-ads](./google-ads) | Search campaigns for local services that pay only for searches that can become customers: structure, keywords, negatives, assets, bidding, a weekly check |
| [meta-ads](./meta-ads) | Facebook and Instagram ads from real jobs, with Pixel and Conversions API behind consent, honest creative and the right special ad category |

Install the ads and analytics skills:

```bash
npx skills add https://github.com/webrenew/skills --skill google-analytics google-ads meta-ads
```

The three skills share one event map, so GA4, Google Ads and Meta count the same leads. Each
names its companion skills, such as `launch-landing-page` and `launch-lead-capture`, under
"Related skills"; they are optional, and you can install each one on its own.

## UI skills

Three skills for calm, clear product UI. They work on any screen an agent writes or changes:
pages, tables, forms, dialogs and scrolling.

| Skill | What it does |
|-------|--------------|
| [ui-rules](./ui-rules) | Nine rules for calm, clear product UI: less text, fewer badges, no layout shift, full-row links, and scrolling that stays put (no desktop bounce, pull-to-refresh kept) |
| [ui-dialogs](./ui-dialogs) | Dialogs that never stack, and delete confirmations that name what goes, survive a failure and respect "Don't ask again" |
| [ui-sweep](./ui-sweep) | Apply the UI rules to a whole app: searches that find each problem, what to fix, ask about or leave, and an honest report |

Start with `ui-rules`: the other two build on it. Its rule 9 holds the scrolling guidance that
was the `overscroll-behavior` skill, and `ui-sweep` searches for it. If you installed
`overscroll-behavior`, install `ui-rules` in its place.

Install the UI skills:

```bash
npx skills add https://github.com/webrenew/skills --skill ui-rules ui-dialogs ui-sweep
```

## For agencies & developers

Six skills for the developer or agency that builds and maintains the site. They work in the
code and at cut-over: Next.js, security headers, dependencies and the live go-live check.

| Skill | Description |
|-------|-------------|
| [seo-technical](./seo-technical) | Technical SEO implementation and audit — Metadata API, JSON-LD structured data, Open Graph, sitemaps, Core Web Vitals |
| [website-speed-optimization](./website-speed-optimization) | Next.js performance audit and optimization — Core Web Vitals, bundle analysis, caching, and rendering strategies |
| [accessibility-audit](./accessibility-audit) | WCAG 2.2 AA compliance audit and implementation — ARIA patterns, keyboard navigation, screen readers, testing |
| [security-hardening](./security-hardening) | Security hardening and OWASP compliance — CSP, Auth.js, Server Action security, input validation, production checklist |
| [dependabot-batch](./dependabot-batch) | Collapse many open Dependabot PRs into one branch and one PR — manifest edits, single lockfile regeneration, gates, held-back bumps |
| [launch-site-checklist](./launch-site-checklist) | A go-live check that catches the silent launch bugs: redirects, `noindex`, forms that deliver, analytics, ownership |

Install the agency and developer skills:

```bash
npx skills add https://github.com/webrenew/skills --skill seo-technical website-speed-optimization accessibility-audit security-hardening dependabot-batch launch-site-checklist
```

## Skill Structure

Each skill starts with a `SKILL.md` file. Some packages also contain:

- **`AGENTS.md`** — Full guides, patterns, and checklists
- **`references/`** — Supporting rules and examples
- **`scripts/`** — Tools that support the skill

## Usage

Install one skill:

```bash
npx skills add https://github.com/webrenew/skills --skill accessibility-audit
```

Install all Webrenew skills:

```bash
npx skills add https://github.com/webrenew/skills --all
```

## License

Proprietary. Copyright Webrenew LLC. All rights reserved.
