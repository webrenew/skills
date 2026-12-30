# Conformance reports and the law

Open this file when someone asks for a conformance report, a VPAT, a legal deadline, or "are we
compliant?".

This is not legal advice. It lists what the primary sources said on 30 December 2026. Check the link
again before you quote a date. The owner's lawyer decides which law applies.

## Which standard each law uses

| Law | Who | Standard | Dates |
|---|---|---|---|
| [ADA Title II web rule](https://www.ada.gov/resources/2024-03-08-web-rule/) (US) | State and local governments, and vendors who build for them | WCAG 2.1 AA | 26 April 2027 for a population of 50,000 or more. 26 April 2028 for smaller ones and special districts. An [April 2026 rule](https://www.federalregister.gov/documents/2026/04/20/2026-07663/extension-of-compliance-dates-for-nondiscrimination-on-the-basis-of-disability-accessibility-of-web) moved both by a year |
| [ADA Title III](https://www.ada.gov/resources/web-guidance/) (US) | Businesses open to the public | None in a regulation. The Department of Justice says the ADA covers their websites and points to WCAG as guidance | In force now |
| [Section 508](https://www.access-board.gov/ict/) (US) | Federal agencies, and what they buy | WCAG 2.0 A and AA | In force. The current standards apply since 18 January 2018 |
| [European Accessibility Act](https://eur-lex.europa.eu/eli/dir/2019/882/oj/eng), Directive (EU) 2019/882 | Businesses that sell certain products and services to consumers in the EU, including e-commerce, banking and e-books | The directive's own requirements. EN 301 549 is the usual way to show them | Since 28 June 2025. Some transition periods run to 28 June 2030 |
| [AODA, O. Reg. 191/11](https://www.ontario.ca/laws/regulation/110191) (Ontario) | Public bodies, and organizations with 50 or more employees | WCAG 2.0 AA, except 1.2.4 and 1.2.5 | Since 1 January 2021 |

- **EAA exemption:** a business with fewer than 10 people **and** a yearly turnover or balance sheet
  of at most EUR 2 million is exempt for **services**. Each EU country has its own law and penalties.
- **EN 301 549:** version 3.2.1 uses WCAG 2.1 AA. ETSI published
  [version 4.1.1](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/) in
  September 2026, and it uses WCAG 2.2. A version gives a legal presumption of conformity only after
  the EU Official Journal lists it. We found no listing for 4.1.1. Check before you name a version.
- **Audit to WCAG 2.2 AA anyway.** It contains every A and AA criterion of 2.0 and 2.1 except 4.1.1,
  so one audit answers all of these.

## What "conforms" means

WCAG lets you claim conformance only when:

- every A and AA criterion is met, or does not apply. One failure means no conformance;
- it is true for full pages. You cannot leave out the chat widget;
- it is true for every step of a process, for example each checkout page;
- assistive technology supports how you did it.

So say "conforms to WCAG 2.2 AA for these pages, tested on this date", or "does not conform yet, with
these known problems". Do not say "ADA compliant", "certified" or "100% accessible".

## VPAT and ACR

A VPAT is the blank template from [ITI](https://www.itic.org/policy/accessibility/vpat). When you fill
it in, it is an Accessibility Conformance Report (ACR). Government and enterprise buyers ask for it. ITI
says there is no official certification and no pass or fail score.

1. Download the current template. On the date above it is VPAT 2.5Rev (April 2025). Do not build
   your own.
2. Pick the edition the buyer asks for: 508, EN 301 549, WCAG, or INT, which has all three.
3. Fill in the product, version, date, contact, and how you tested: tools, browsers, screen readers.
4. Give each criterion one of these terms, with a remark:

| Term | Use when |
|---|---|
| Supports | At least one way meets the criterion with no known defects |
| Partially Supports | Some of it does not meet the criterion |
| Does Not Support | Most of it does not meet the criterion |
| Not Applicable | The product has nothing that the criterion covers |

"Not Evaluated" is only for Level AAA. Remarks for the middle two terms say what fails and where:

| Criterion | Level | Conformance | Remarks |
|---|---|---|---|
| 1.4.3 Contrast (Minimum) | AA | Partially Supports | Helper text in the billing form has 3.9:1. Fix planned for version 4.2 |

- "Supports" in every row, with no remarks, makes a buyer doubt the report.
- Do not mark something "Supports" that nobody tested. Test it first.
- The company answers for what it says. The owner reads and approves the report before it goes out.
- Test again after each major release, and change the date.
