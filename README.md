# Webrenew Skills

A curated collection of AI agent skills built by [Webrenew](https://webrenew.com), an enterprise design and development agency based in Greater Charleston, SC.

We partner with [Vercel](https://vercel.com), [Blackbox.ai](https://blackbox.ai), and others to deliver high-performance digital products at scale. These skills encode our team's expertise into reusable, agent-ready knowledge: faster audits, better code, and consistent quality across projects.

<!-- catalog:start (made by scripts/catalog.mjs from catalog.json; do not edit by hand) -->

27 skills in 5 areas. Each area is one job. The "For" column says who asks for the skill: a business owner, or the developer who builds the site.

## Get found & measure

Show up in search and ads, and see which visits become leads.

| Skill | What it gives you | For |
|-------|-------------------|-----|
| [launch-local-seo](./launch-local-seo) | Found in local search and the map pack: one business identity, LocalBusiness schema, service pages, Google Business Profile, reviews | Business |
| [seo-technical](./seo-technical) | Pages that search engines can crawl, index and show well: metadata, structured data, share images, sitemaps, robots rules and canonical URLs | Developers |
| [google-analytics](./google-analytics) | GA4 that counts leads, calls, bookings and sales once, with consent mode v2, clean UTMs and a one-minute weekly report | Business |
| [google-ads](./google-ads) | Search campaigns for local services that pay only for searches that can become customers: structure, keywords, negatives, assets, bidding, a weekly check | Business |
| [meta-ads](./meta-ads) | Facebook and Instagram ads from real jobs, with Pixel and Conversions API behind consent, honest creative and the right special ad category | Business |

Start with `launch-local-seo`. It holds the one business identity that the other skills reuse. Before you run ads, set up `google-analytics`: the three tracking skills share one event map, so GA4, Google Ads and Meta count the same leads.

```bash
npx skills add https://github.com/webrenew/skills --skill launch-local-seo seo-technical google-analytics google-ads meta-ads
```

## Leads & bookings

Turn visits into enquiries, bookings and payments, and reply in minutes.

| Skill | What it gives you | For |
|-------|-------------------|-----|
| [launch-lead-capture](./launch-lead-capture) | Short forms that convert, spam protection without friction, and storage-first delivery so no lead is lost | Business |
| [launch-landing-page](./launch-landing-page) | One page, one offer, one action: structure, copy and design that turn visitors into calls and leads | Business |
| [launch-speed-to-lead](./launch-speed-to-lead) | A reply within minutes and a follow-up sequence that stops when the lead replies, books or opts out | Business |
| [launch-booking-payments](./launch-booking-payments) | Online booking (Cal.com) and payments (Stripe) with verified webhooks that keep leads in sync | Business |

Start with `launch-lead-capture`. It defines the lead record. The follow-up and booking skills write to that record, so no lead is lost between a form, a reply and a payment.

```bash
npx skills add https://github.com/webrenew/skills --skill launch-lead-capture launch-landing-page launch-speed-to-lead launch-booking-payments
```

## Content

Content that sounds like the owner, proves what it says and brings leads.

| Skill | What it gives you | For |
|-------|-------------------|-----|
| [content-voice-and-proof](./content-voice-and-proof) | Content that sounds like the owner: voice, readers, places served, a proof bank of real jobs, numbers, photos and approved quotes, and a real byline | Business |
| [content-topic-plan](./content-topic-plan) | Know what to write next: real customer questions ranked by lead value, tied to service pages, in a calendar the owner can keep | Business |
| [content-blog-post](./content-blog-post) | A post that answers one customer question better than anyone nearby, with an answer AI search can quote, ready for Launch or Markdown | Business |
| [content-publish-check](./content-publish-check) | Nothing goes live that the owner cannot stand behind: a source for every claim, search checks, consent, and an approval card | Business |
| [content-repurpose](./content-repurpose) | One post becomes two to three weeks of channel posts: Google Business Profile, social, video, FAQ and email, with UTM tags | Business |
| [content-case-study](./content-case-study) | Finished jobs become proof that wins the next one: consent, a five-question interview, and the FTC testimonial rules | Business |
| [content-refresh](./content-refresh) | Know which posts bring leads and fix the ones that slip, with a one-minute monthly report for the owner | Business |
| [asd-ste100-writing](./asd-ste100-writing) | Plain-English copy that every reader understands the first time: ASD-STE100 rules, benefit-first framing and a copy checker | Business |

Start with `content-voice-and-proof`. The other content skills load the content kit that it builds. A person approves everything before it goes live. The skills reuse the business identity from `launch-local-seo`, so the command below installs that skill as well.

```bash
npx skills add https://github.com/webrenew/skills --skill content-voice-and-proof content-topic-plan content-blog-post content-publish-check content-repurpose content-case-study content-refresh asd-ste100-writing launch-local-seo
```

## Product UI

Calm, clear screens that everyone can use: less clutter, nothing jumps, and every dialog, row and scroll does what people expect.

| Skill | What it gives you | For |
|-------|-------------------|-----|
| [ui-rules](./ui-rules) | Nine rules for calm, clear product UI: less text, fewer badges, no layout shift, full-row links, and scrolling that stays put (no desktop bounce, pull-to-refresh kept) | Developers |
| [ui-dialogs](./ui-dialogs) | Dialogs that never stack, and delete confirmations that name what goes, survive a failure and respect "Don't ask again" | Developers |
| [ui-sweep](./ui-sweep) | Apply the UI rules to a whole app: searches that find each problem, what to fix, ask about or leave, and an honest report | Developers |
| [accessibility-audit](./accessibility-audit) | A WCAG 2.2 AA audit and the fixes: semantic HTML, keyboard and focus, contrast, forms, screen readers and tests | Developers |

Start with `ui-rules`. `ui-dialogs` and `ui-sweep` build on it. Its rule 9 holds the scrolling guidance that was the `overscroll-behavior` skill. If you installed `overscroll-behavior`, install `ui-rules` in its place.

```bash
npx skills add https://github.com/webrenew/skills --skill ui-rules ui-dialogs ui-sweep accessibility-audit
```

## Launch & upkeep

Go live without silent bugs, then keep the site fast, secure and watched.

| Skill | What it gives you | For |
|-------|-------------------|-----|
| [launch-site-checklist](./launch-site-checklist) | A go-live check that catches the silent launch bugs: redirects, `noindex`, forms that deliver, analytics, ownership | Developers |
| [launch-site-health-report](./launch-site-health-report) | A weekly plain-English report and instant alerts when the site, form or certificate breaks | Business |
| [website-speed-optimization](./website-speed-optimization) | Faster pages, measured before and after: Core Web Vitals, bundle size, images, fonts, scripts and caching | Developers |
| [security-hardening](./security-hardening) | Find and close security gaps: headers and CSP, sign-in and permissions, Server Actions and routes, input checks, secrets | Developers |
| [launch-agent-guardrails](./launch-agent-guardrails) | Rules for any customer-facing agent: approval, grounding, injection safety, limits, kill switch, evals | Business |
| [dependabot-batch](./dependabot-batch) | Many open Dependabot PRs become one branch and one PR: manifest edits, one lockfile regeneration, gates, held-back bumps | Developers |

Start with `launch-site-checklist`. It is the go-live check. It hands the owner a short list of actions and points to the other skills for each fix.

```bash
npx skills add https://github.com/webrenew/skills --skill launch-site-checklist launch-site-health-report website-speed-optimization security-hardening launch-agent-guardrails dependabot-batch
```

<!-- catalog:end -->

## Skill structure

Each skill is a folder that starts with a `SKILL.md` file: the working guide the agent follows.
Some skills also contain:

- **`references/`**: patterns, examples and checklists the agent opens when it needs them
- **`scripts/`**: tools that support the skill
- **`AGENTS.md`**: a longer guide, where a skill has one

## Add or move a skill

`catalog.json` is the one place that says which area a skill is in, the order, the skill to
start with, and who the skill is for. The tables above and
[webrenew.com/skills](https://webrenew.com/skills) are both made from it.

1. Add the skill folder, with `name:` in `SKILL.md` equal to the folder name.
2. Add the skill to one area in `catalog.json`. The first skill in an area is its `start`.
3. Run `node scripts/catalog.mjs` to rebuild this file. A check on every pull request runs
   `node scripts/catalog.mjs --check`.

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
