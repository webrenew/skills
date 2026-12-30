---
name: accessibility-audit
description: >
  Audit a website or web app against WCAG 2.2 AA and fix what fails, with a report by success
  criterion that says who each problem blocks. Use this skill when the user says accessibility,
  a11y, WCAG, ADA, Section 508, European Accessibility Act, EN 301 549, VPAT, screen reader,
  VoiceOver, NVDA, keyboard navigation, focus trap, skip link, alt text, ARIA, color contrast,
  target size or axe errors, or asks "is our site accessible", "we got an accessibility
  complaint" or "a client wants an accessibility report". Covers semantic HTML, ARIA components,
  keyboard and focus, contrast, forms, images and media, route changes and live regions,
  automated tests, and conformance reports.
---

# Accessibility audit: find who it blocks, then unblock them

**RULE: A clean automated scan is the start of the audit, not the result. Never report a page as
accessible until someone uses it with the keyboard only and hears it in a screen reader.**

You get a repeatable audit: an automated scan, a keyboard pass, a screen reader spot check, and a
report by WCAG success criterion. The developer or agency that builds the site runs it.

The code examples use Next.js App Router, React and TypeScript. The rules, the manual checks and
the report apply to any stack.

## How to run it

1. **Agree on the scope.** The target is WCAG 2.2 Level A and AA unless the owner names another.
   Pick the home page, one page of each template, and every step of each key task (contact, sign
   in, checkout, booking). A task conforms only if every step does.
2. **Scan the code.** Turn on the lint rules and run the searches in
   [references/testing.md](references/testing.md). The searches find candidates. Read the code
   before you call one a fault.
3. **Scan the pages with axe**, in each state: menu open, dialog open, form with errors, both
   color themes, phone width. The Playwright setup is in
   [references/testing.md](references/testing.md).
4. **Do the keyboard pass** (section 1). Use every page in scope with no mouse.
5. **Do the zoom and motion checks**: 200% text size, 320 CSS pixels wide, reduced motion.
6. **Do the screen reader spot check** on the key tasks. The commands and the script are in
   [references/testing.md](references/testing.md). If you cannot run a screen reader, say so in
   the report. An accessibility tree dump is useful evidence, but it is not a replacement.
7. **Judge and record** each problem against the criterion in
   [references/wcag-checklist.md](references/wcag-checklist.md), with a severity from the table
   below. One cause is one finding, even if it appears on 40 pages.
8. **Fix the shared component first**, then the pages. Repeat the check that found the problem,
   and add a test where a tool can catch it.
9. **Report** in the format at the end of this file.

| Severity | Meaning | Example |
|---|---|---|
| Critical | Someone cannot finish a key task | The checkout button is a `<div>` with `onClick` |
| Serious | Someone can finish, but only with great effort or help | Errors show only as red borders |
| Moderate | It slows or confuses people, and a way round exists | Two `<nav>` landmarks with no names |
| Minor | Small friction | A screen reader reads an icon and its label twice |

### What automated tools cannot find

Deque, which makes axe, says that axe finds 57% of WCAG issues on average. That counts issues, not
criteria: many criteria have no automated rule. A tool cannot tell you:

- if alt text, link text, labels, headings and error messages are **true and useful**;
- if the focus order makes sense, or where focus goes after a dialog closes or a page changes;
- if a custom component works with the keyboard;
- if a screen reader announces a result, an error or a toast;
- if captions and transcripts match the media;
- if color is the only sign of something, or a task depends on a drag or on memory.

axe also returns **incomplete** results, such as text over a photo. Check each one by hand.

## 1. Everything works with the keyboard

Press Tab from the address bar to the end of the page. Then use each control. Fail the page if:

- [ ] you cannot reach or operate something that a mouse can (2.1.1);
- [ ] you cannot see where focus is (2.4.7), or a sticky header or cookie banner hides it (2.4.11);
- [ ] focus gets stuck (2.1.2), or jumps in an order that makes no sense (2.4.3);
- [ ] the first Tab does not offer a way past a repeated header (2.4.1);
- [ ] a dialog lets focus reach the page behind it, ignores Escape, or loses focus when it closes;
- [ ] dragging is the only way to do something (2.5.7);
- [ ] a target is smaller than 24 by 24 CSS pixels and has no spacing or other exception (2.5.8).

Never remove an outline without a visible replacement. See
[references/keyboard-and-focus.md](references/keyboard-and-focus.md).

## 2. Use the native element first

A `<button>`, `<a href>`, `<select>`, `<dialog>` or `<details>` gives you the role, the keyboard
behavior and the focus for free. A `<div>` with a role gives you only the role.

- An action is a `<button type="button">`. A place to go is an `<a href>` or `next/link`.
- Wrong ARIA is worse than none. It tells a screen reader something false.
- Never put `aria-hidden="true"` on something that can take focus, or around it.
- Every control needs a name. If it shows text, the name contains that text (2.5.3).

Which element to use, and what tabs, menus, comboboxes and toolbars must do:
[references/components.md](references/components.md).

## 3. The page has a structure

- `<html lang>` is correct, and each page has its own `<title>`.
- One `<main>`, one `<h1>` for the topic, and headings that follow the outline, not the font size.
- Lists, tables and quotes use their own elements. Data tables have `<th scope>`.

See [references/semantic-html.md](references/semantic-html.md).

## 4. People can finish the forms

- Each field has a visible `<label>`. A placeholder is not a label.
- An error says which field, what is wrong and how to fix it, in text next to the field. The field
  has `aria-invalid` and points to the error with `aria-describedby`.
- After a failed submit, focus goes to the error summary, and the answers are still there.
- Fields for personal data have the right `autocomplete` value (1.3.5).
- People can paste into password and code fields, and password managers work (3.3.8).
- A process does not ask for the same information twice (3.3.7).

See [references/forms.md](references/forms.md).

## 5. People can see it

- Text has a contrast of at least 4.5:1. Large text, control borders, icons and focus rings that
  carry meaning need 3:1. Measure both themes, and hover and error states. Do not round up.
- Color is never the only sign of an error, a status, a link in text or a chart series.
- The page works at 320 CSS pixels wide with no sideways scroll, and nothing blocks zoom.
- Motion stops when the person asks for less of it.

See [references/color-and-motion.md](references/color-and-motion.md).

## 6. Images and media have a text version

- Alt text does the job of the image. Decorative images have `alt=""`, not a missing `alt`.
- Video has accurate captions. Recorded video also needs audio description at AA when the picture
  shows something that the sound does not say. Audio-only content has a transcript.
- Nothing makes sound by itself. People can pause movement that lasts more than 5 seconds.

See [references/images-and-media.md](references/images-and-media.md).

## 7. The page announces changes

- The App Router announces a new page **only when its title changes**. Unique titles are the fix.
  Do not add a second route announcer.
- It does not move focus. Check where focus is after each navigation.
- Results, "Saved" and errors that appear without a page load go into a live region that was
  already on the page.
- A time limit gives a warning and a way to extend it (2.2.1).

See [references/dynamic-content.md](references/dynamic-content.md).

## 8. Law and conformance reports

The laws point to different WCAG versions, and some dates moved in 2026. Read
[references/conformance-and-law.md](references/conformance-and-law.md) before you name a law, a
deadline or a VPAT. This is not legal advice. Never write "ADA
compliant" or "fully accessible" in a report or on a site.

## Output

```
## Accessibility audit: example.com, WCAG 2.2 A and AA
Result: does not conform. 55 criteria: 38 PASS, 9 FAIL, 5 not applicable, 3 not tested.
Worst problem: people who use a keyboard cannot open the booking calendar.

### Fix first
| Severity | Criterion | Where | Who it blocks and how | Fix |
|---|---|---|---|---|
| Critical | 2.1.1 Keyboard (A) | components/date-picker.tsx:41 | Keyboard and screen reader users cannot pick a date | Use a <button> for each day |

### The owner must do
1. Plain-language step: captions for the 3 videos on /about.

### Fixed in this pass
| Criterion | Change | How it was checked again |

### Passed
Criteria numbers, grouped by principle.

### Not tested
What nobody checked and why: NVDA on Windows, the signed-in area, the payment provider's page.

### How it was tested
Pages and states, date, axe version, browser, screen reader and version.
```

Count each criterion once. If one page fails it, it is a FAIL. The four counts add up to 55.

## Related skills

- `ui-dialogs`: steps inside a dialog, delete confirmations, and where focus goes after a delete.
- `ui-rules`: clickable rows with one real link, no layout shift, plain copy.
- `ui-sweep`: fix the same UI problem across a whole app.
- `launch-site-checklist`: the go-live check. Its section 7 is the quick version of this audit.
- `launch-lead-capture`: contact forms that store and deliver each lead.
- `website-speed-optimization`: image loading, fonts and layout shift.
- `seo-technical`: page titles, headings and metadata for search.
