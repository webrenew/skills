# Color, contrast and motion

Open this file when you check contrast, color used as a signal, dark mode, high contrast mode or
animation.

## Contrast ratios

| What | AA | AAA |
|---|---|---|
| Text | 4.5:1 | 7:1 |
| Large text: 24px (18pt) and up, or bold from 18.66px (14pt) | 3:1 | 4.5:1 |
| Control borders, icons, chart parts and focus rings that carry meaning (1.4.11) | 3:1 | |

- Do not round. 4.49:1 fails.
- No minimum: disabled controls, logos, pure decoration.
- Placeholder text, helper text and text on hover, error and selected backgrounds do count.
- Text over a photo or gradient: measure the worst spot. axe reports it as incomplete.
- Tailwind opacity (`text-foreground/60`) lowers contrast. Measure the final color.

## Pairs that people get wrong

Ratios from the WCAG formula, cut to two decimals. The names are the Tailwind 3 colors. Tailwind 4
uses slightly different values, so measure your own tokens.

| Text | Background | Ratio | Text at AA |
|---|---|---|---|
| White | `#2563eb` blue-600 | 5.16 | Pass |
| White | `#16a34a` green-600 | 3.29 | **Fail**. Large text only |
| White | `#15803d` green-700 | 5.01 | Pass |
| White | `#dc2626` red-600 | 4.82 | Pass |
| White | `#ca8a04` yellow-600 | 2.93 | **Fail** |
| Black | `#ca8a04` yellow-600 | 7.14 | Pass |
| `#6b7280` gray-500 | White | 4.83 | Pass |
| `#6b7280` gray-500 | `#f3f4f6` gray-100 | 4.39 | **Fail** |
| `#6b7280` gray-500 | `#111827` gray-900 | 3.66 | **Fail** |
| `#9ca3af` gray-400 | White | 2.53 | **Fail** |
| `#9ca3af` gray-400 | `#111827` gray-900 | 6.98 | Pass |

A `#d1d5db` (gray-300) input border on white has 1.47:1. If the border is the only sign that a field
is there, it fails 1.4.11. Make the border darker, or give the field a background with 3:1.

Fix the token, not the page. Take the smallest step that passes in both themes.

## Color is not the only signal (1.4.1)

| Where | Add |
|---|---|
| Field error | Text that says what is wrong, plus an icon |
| Status | The word: "Failed", not a red dot |
| Link inside a paragraph | An underline |
| Chart series | Direct labels, patterns or markers |
| Required field | The word "required" or "optional" |
| Selected tab or page | Weight, underline or background shape, plus `aria-selected` or `aria-current` |

Look at the page in grayscale (Chrome DevTools, Rendering, "Emulate vision deficiencies"). If you
cannot tell two states apart, neither can some of your visitors.

## Dark mode and high contrast

- Test each theme as its own page. Muted text and focus rings usually fail in one of them.
- Windows high contrast mode replaces your colors and removes box shadows. Test with
  `page.emulateMedia({ forcedColors: 'active' })`. Look for controls whose only edge was a shadow or
  a background: give them `border: 1px solid transparent`.
- Icons use `currentColor`, so that they follow the text.
- A theme button says what it does: "Switch to dark mode".

## Motion

- Movement that starts by itself, lasts more than 5 seconds and sits next to other content has a
  pause, stop or hide control (2.2.2, A). This includes carousels, tickers, background video and
  animated illustrations. Reduced motion support does not replace the control.
- Nothing flashes more than 3 times in a second (2.3.1, A).
- Respect `prefers-reduced-motion`. WCAG has it at AAA (2.3.3), but motion makes some people ill, so
  treat it as required.

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

This rule does not stop JavaScript animation, canvas, video or GIFs. Check
`window.matchMedia('(prefers-reduced-motion: reduce)').matches` before you start those, or use your
animation library's setting. Keep fades and color changes if they show a state. Remove parallax,
zoom and large slides.
