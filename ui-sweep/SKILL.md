---
name: ui-sweep
description: >
  Clean up the UI of an app that already exists: find every place that breaks the ui-rules, judge
  each one, fix the clear cases in small pull requests, and report what is left. Use when the user
  asks to sweep, audit, declutter, tidy or simplify the UI of a whole app or of several projects,
  or to apply the UI rules everywhere. Not for one new component: use ui-rules for that.
---

# UI sweep

Apply `ui-rules` to an app that already exists, without breaking it. Read `ui-rules` first. If it is not installed, run:

```bash
npx skills add webrenew/skills --skill ui-rules ui-dialogs
```

## 1. Agree on the scope

List the apps and screens you will cover, and the ones you will leave out, such as repos that belong to a client. Read each repo's agent instructions and design docs. If they disagree with a rule, the repo wins.

Check for open pull requests and other people at work in the same files. Tell them what you will touch.

## 2. Find the candidates

Run the searches in [references/searches.md](references/searches.md). They find candidates, not faults. Then open the main screens, because no search finds extra text or an unclear button.

## 3. Judge each one

Sort every candidate into one of three groups:

| Group | What goes in it | What you do |
|---|---|---|
| Fix | A clear break of a rule, and the fix changes only how it looks or reads | Fix it |
| Ask | The fix changes behavior or a part people use every day: navigation, a new confirmation, a new step in a flow | Show the owner what will change, then wait |
| Leave | It looks like a break but does a job: a pane divider, a price, legal text, an error, a status that needs action | Write down why |

Do not delete these to make a screen look clean: prices and terms, consent and legal wording, what a delete removes, format hints, accessible names, and empty states that say what to do next.

## 4. Fix in small pull requests

- One pull request per app. If several agents work at once, each repo has one owner.
- Keep changes in behavior out of the visual cleanup, in their own pull request.
- Fix the shared component first. One change to the table or the badge can clear many screens.
- When you change text, search the tests, docs and emails for the old words.
- When you remove a dialog's visible description, keep its accessible name. In Radix, pass `aria-describedby={undefined}` so it does not warn.
- Do not restyle, rename or refactor things the rules do not cover.

## 5. Check it

1. Run the repo's typecheck, lint and tests.
2. Use each changed screen with a mouse, with the keyboard only, and at phone width.
3. Check clickable table rows in Safari or WebKit. See `clickable-rows.md` in `ui-rules`.
4. Have someone who did not write the change review it.
5. After the deploy, confirm that the live site runs the new build before you trust a check. A 200 can come from the old one.

## 6. Report

Keep it short, and put it in this order:

1. **What people will see now**, per app, with the pull request.
2. **What waits for the owner**, one plain question each.
3. **What you left alone**, as `file:line` with the reason.
4. **What nobody tested**, such as signed-in screens or a browser you did not open. Say it plainly.

## Related skills

- `ui-rules`: the nine rules.
- `ui-dialogs`: steps instead of stacked dialogs, and safe delete confirmations.
- `accessibility-audit` and `website-speed-optimization`: deeper checks of their own subjects.
