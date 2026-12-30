# Testing

Open this file to set up the automated scan, run the keyboard pass from a script, or do the screen
reader check.

## Search the code

These need ripgrep and assume React and Tailwind. Each result is a candidate.

```bash
rg -nU -g '*.{tsx,jsx}' '<(div|span|li|tr|td|p)\b[^>]*\bonClick'      # mouse-only controls
rg -n  -g '*.{tsx,jsx}' 'role="(button|link|checkbox|menu|dialog|combobox|listbox)"'
rg -n  -g '*.{tsx,jsx}' 'tabIndex=\{[1-9]'                            # breaks the focus order
rg -n  -g '*.{tsx,jsx,css}' 'outline-none|outline:\s*(none|0)'        # is there a replacement?
rg -n  -g '*.{tsx,jsx}' 'maximumScale|userScalable|user-scalable'     # blocks zoom
rg -n  -g '*.{tsx,jsx}' 'onPaste|onDragStart|draggable|dnd-kit'       # paste blocked, drag only
rg -n  -g '*.{tsx,jsx}' '<(video|audio|iframe)\b'                     # captions, titles
```

## Lint

`eslint-config-next` turns on six `jsx-a11y` rules, as warnings. Add the full recommended set. Next.js
16 removed `next lint`, and `next build` no longer lints, so run ESLint itself in CI.

```js
// eslint.config.mjs
import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import jsxA11y from 'eslint-plugin-jsx-a11y'

export default defineConfig([
  ...nextVitals,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
  {
    files: ['**/*.{jsx,tsx}'],
    rules: jsxA11y.flatConfigs.recommended.rules,
    settings: {
      'jsx-a11y': {
        // Tell the rules what your own components render.
        components: { Button: 'button', Image: 'img', Input: 'input', Label: 'label', Link: 'a' },
      },
    },
  },
])
```

Add only `.rules`. If you add the whole `flatConfigs.recommended`, ESLint stops with
`Cannot redefine plugin "jsx-a11y"`, because the Next.js config already registers it. Install
`eslint-plugin-jsx-a11y` as a direct dev dependency so the import works with pnpm.

## axe in Playwright

```bash
pnpm add -D @playwright/test @axe-core/playwright
```

```ts
// tests/accessibility.spec.ts
import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

const wcagTags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const routes = ['/', '/contact', '/pricing']

for (const route of routes) {
  test(`should have no axe violations when ${route} loads`, async ({ page }) => {
    await page.goto(route)
    const { violations, incomplete } = await new AxeBuilder({ page }).withTags(wcagTags).analyze()
    console.log(route, 'needs review:', incomplete.map((result) => result.id))
    expect(violations).toEqual([])
  })
}

test('should have no axe violations when the contact form shows errors', async ({ page }) => {
  await page.goto('/contact')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('group', { name: 'Fix these fields' })).toBeFocused()
  await expect(page.getByLabel('Name')).toHaveAttribute('aria-invalid', 'true')
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze()
  expect(violations).toEqual([])
})

test('should return focus to the button when Escape closes the dialog', async ({ page }) => {
  await page.goto('/account')
  const trigger = page.getByRole('button', { name: 'Edit name' })
  await trigger.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Edit name' })
  await expect(dialog.getByLabel('Name')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(trigger).toBeFocused()
})
```

- **Keep the `wcag22aa` tag.** The `target-size` rule is off by default in axe. Without the tag, axe
  tests nothing that is new in WCAG 2.2. With it, `target-size` is the only 2.2 rule.
- These tags leave out the axe best-practice rules, such as heading order and content outside
  landmarks. Run once with no `withTags` to see them. Report them as advice, not as WCAG failures.
- axe scans the page as it is now. Open the menu or dialog and wait for it before you call `analyze()`.
- `.exclude('.chat-widget')` hides an element from **every** rule. A third-party widget still
  counts against the page, so list it in the report.
- Set `colorScheme: 'dark'` and a phone viewport in a second Playwright project.

For a one-time look at a live page with nothing installed in the repo, run Lighthouse. Its score
covers only automated checks, so 100 does not mean the page conforms:

```bash
npx lighthouse https://example.com --only-categories=accessibility --view
```

## axe in a component test

```tsx
// contact-form.test.tsx
// @vitest-environment jsdom
import { render } from '@testing-library/react'
import axe from 'axe-core'
import { expect, it } from 'vitest'
import { ContactForm } from './contact-form'

it('should have no axe violations when the form renders', async () => {
  const { container } = render(<ContactForm />)
  const { violations } = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  })
  expect(violations).toEqual([])
})
```

jsdom has no layout, so contrast, target size and visibility are only tested in a real browser.

## Keyboard pass from a script

This prints each Tab stop, then the accessibility tree. It finds missing outlines, hidden focus and
controls that Tab never reaches. It does not replace using the page.

```js
// keyboard-walk.mjs, run: node keyboard-walk.mjs http://localhost:3000/contact
import { chromium } from '@playwright/test'

const [url, maxStops = '60'] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.goto(url)

for (let stop = 1; stop <= Number(maxStops); stop += 1) {
  await page.keyboard.press('Tab')
  const focused = await page.evaluate(() => {
    const element = document.activeElement
    if (!element || element === document.body) return null
    const box = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
    return {
      element: element.outerHTML.slice(0, 90),
      size: `${Math.round(box.width)}x${Math.round(box.height)}`,
      outline: style.outlineStyle === 'none' ? 'NONE' : style.outlineWidth,
      shadow: style.boxShadow === 'none' ? 'none' : 'yes',
      centerCovered: !(top && (element.contains(top) || top.contains(element))),
    }
  })
  if (!focused) break
  console.log(stop, focused)
}

console.log(await page.locator('body').ariaSnapshot())
await browser.close()
```

In the tree, look for buttons and links with no name, headings out of order, and controls that are
missing because they are `<div>` elements. Then test the parts that Tab does not show: arrow keys
in tabs and menus, Escape, and focus after something closes.

## Zoom, spacing and motion

- **200% text size (1.4.4):** no text is cut off or overlaps.
- **Reflow (1.4.10):** a window 1280 CSS pixels wide at 400% zoom equals 320 CSS pixels. No sideways
  scroll, except for data tables, maps and similar.
- **Text spacing (1.4.12):** set line height to 1.5, paragraph spacing to 2, letter spacing to 0.12
  and word spacing to 0.16 times the font size. Nothing is lost.
- **Reduced motion:** turn it on in the system settings, or use
  `page.emulateMedia({ reducedMotion: 'reduce' })`.

## Screen reader spot check

Use Safari with VoiceOver on a Mac, and Firefox or Chrome with NVDA on Windows. Test the key tasks,
not every page.

| Action | VoiceOver (VO is Control-Option) | NVDA |
|---|---|---|
| Start | Command-F5 | Control-Alt-N |
| Lists of headings, links, landmarks | VO-U, then arrow keys | NVDA-F7 |
| Next heading | VO-Command-H | H |
| Next link | VO-Command-L | K |
| Next form control | VO-Command-J | F |
| Next landmark | Use the VO-U lists | D |
| Read on from here | VO-A | NVDA-Down Arrow |
| Stop speech | Control | Control |
| Switch between browse and focus mode | Not needed | NVDA-Space |

1. Load the page. You hear a title that says where you are.
2. Open the headings list. It reads like a table of contents.
3. Open the links list. Each link makes sense, or its sentence explains it.
4. Tab through the form. You hear label, type, required and hint for each field.
5. Submit it empty. You hear what is wrong, and you can get to the field.
6. Open and close the menu and a dialog. You hear the name and the state, and you land back where
   you were.
7. Go to another page with a link. You hear the new title.
8. Finish the key task without looking at the screen.

Write down what you **heard**, next to what you expected. That is the evidence for the report.
