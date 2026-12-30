# WCAG 2.2 checklist: Level A and AA

Open this file when you record results. It has all 55 criteria: 31 at Level A and 24 at Level AA. Mark
each one PASS, FAIL, not applicable or not tested.

**Tool** says how much axe can find: "part" means that some failures are found and you check the rest.
"No" means only a person can check it. **2.2** marks the six criteria that WCAG 2.2 added at A and AA.
4.1.1 Parsing is gone from WCAG 2.2. If a report for WCAG 2.0 or 2.1 needs it, W3C says to treat it as
met for HTML.

## Perceivable

| Criterion | Level | Tool | Check |
|---|---|---|---|
| 1.1.1 Non-text Content | A | Part | Alt text does the job of each image, icon and chart |
| 1.2.1 Audio-only and Video-only (Prerecorded) | A | No | Transcript, or text or audio version |
| 1.2.2 Captions (Prerecorded) | A | Part | Captions exist and are correct |
| 1.2.3 Audio Description or Media Alternative (Prerecorded) | A | No | Described, or full text version |
| 1.2.4 Captions (Live) | AA | No | Live video has captions |
| 1.2.5 Audio Description (Prerecorded) | AA | No | Described, unless the sound says it all |
| 1.3.1 Info and Relationships | A | Part | Headings, lists, tables, labels and groups are in the code |
| 1.3.2 Meaningful Sequence | A | No | The DOM order makes sense |
| 1.3.3 Sensory Characteristics | A | No | No "press the round button on the right" |
| 1.3.4 Orientation | AA | No | Works in portrait and landscape |
| 1.3.5 Identify Input Purpose | AA | Part | `autocomplete` on fields about the person |
| 1.4.1 Use of Color | A | Part | Color is never the only signal |
| 1.4.2 Audio Control | A | Part | No sound over 3 seconds without a stop control |
| 1.4.3 Contrast (Minimum) | AA | Part | 4.5:1, large text 3:1, every state and theme |
| 1.4.4 Resize Text | AA | Part | Works at 200%. Zoom is not blocked |
| 1.4.5 Images of Text | AA | No | Real text, except logos |
| 1.4.10 Reflow | AA | No | No sideways scroll at 320 CSS pixels |
| 1.4.11 Non-text Contrast | AA | No | 3:1 for control edges, icons, focus rings |
| 1.4.12 Text Spacing | AA | Part | Nothing is cut off with wider spacing |
| 1.4.13 Content on Hover or Focus | AA | No | Tooltips: Escape hides, pointer can enter, stays |

## Operable

| Criterion | Level | Tool | Check |
|---|---|---|---|
| 2.1.1 Keyboard | A | Part | Everything works without a mouse |
| 2.1.2 No Keyboard Trap | A | No | Focus can always leave |
| 2.1.4 Character Key Shortcuts | A | No | Single-key shortcuts can be turned off or changed |
| 2.2.1 Timing Adjustable | A | Part | Warning and a way to extend |
| 2.2.2 Pause, Stop, Hide | A | Part | Movement over 5 seconds can stop |
| 2.3.1 Three Flashes or Below Threshold | A | No | No flashing over 3 times a second |
| 2.4.1 Bypass Blocks | A | Part | Skip link that works, or landmarks and headings |
| 2.4.2 Page Titled | A | Part | Each title says what the page is |
| 2.4.3 Focus Order | A | No | Order makes sense, also after dialogs and deletes |
| 2.4.4 Link Purpose (In Context) | A | Part | Link text and its sentence say where it goes |
| 2.4.5 Multiple Ways | AA | No | Two ways to find a page: menu, search, sitemap |
| 2.4.6 Headings and Labels | AA | No | They describe the content or the field |
| 2.4.7 Focus Visible | AA | No | You always see where focus is |
| 2.4.11 Focus Not Obscured (Minimum) | AA, 2.2 | No | Sticky parts do not fully hide focus |
| 2.5.1 Pointer Gestures | A | No | Pinch and swipe have a simple alternative |
| 2.5.2 Pointer Cancellation | A | No | Acts on release, not on press |
| 2.5.3 Label in Name | A | Part | The name contains the visible text |
| 2.5.4 Motion Actuation | A | No | Shake or tilt has a button too, and can be turned off |
| 2.5.7 Dragging Movements | AA, 2.2 | No | Each drag has a click or tap alternative |
| 2.5.8 Target Size (Minimum) | AA, 2.2 | Part | 24 by 24 CSS pixels, or enough space |

## Understandable

| Criterion | Level | Tool | Check |
|---|---|---|---|
| 3.1.1 Language of Page | A | Part | `lang` is there and correct |
| 3.1.2 Language of Parts | AA | Part | Text in another language has `lang` |
| 3.2.1 On Focus | A | No | Focus alone does not change the page |
| 3.2.2 On Input | A | No | A choice does not submit or navigate without warning |
| 3.2.3 Consistent Navigation | AA | No | Menus keep their order on each page |
| 3.2.4 Consistent Identification | AA | No | The same action has the same name and icon |
| 3.2.6 Consistent Help | A, 2.2 | No | If help is on several pages, it keeps its place |
| 3.3.1 Error Identification | A | No | Text says which field and what is wrong |
| 3.3.2 Labels or Instructions | A | Part | Each field has a label. Formats are explained |
| 3.3.3 Error Suggestion | AA | No | The error says how to fix it |
| 3.3.4 Error Prevention (Legal, Financial, Data) | AA | No | Undo, check or confirm |
| 3.3.7 Redundant Entry | A, 2.2 | No | Nothing is asked twice in one process |
| 3.3.8 Accessible Authentication (Minimum) | AA, 2.2 | No | No memory or puzzle test. Paste works |

3.2.6 does not say that you must offer help. It says that help, if you have it, stays in the same
order.

## Robust

| Criterion | Level | Tool | Check |
|---|---|---|---|
| 4.1.2 Name, Role, Value | A | Part | Custom controls say name, role and state |
| 4.1.3 Status Messages | AA | No | Results, success and errors are announced without focus |

## Often reported by mistake

These are good advice, but not A or AA failures by themselves: a skipped heading level, two `<h1>`
elements, a target between 24 and 44 pixels, a link that opens a new tab with no warning, content
outside landmarks, no support for reduced motion. List them apart from the failures.
