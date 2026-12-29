# Searches

Run these from the root of the app. They need [ripgrep](https://github.com/BurntSushi/ripgrep), which skips files that Git ignores. The patterns assume React and Tailwind. Change them for other stacks.

Each result is a candidate. Read the code around it before you change it.

The numbers match the rules in `ui-rules`. Rules 4 (plain copy) and 5 (critique it, then delete more) have no search: open the screens and read them.

## 1. Colored left borders

```bash
rg -n -g '*.{tsx,jsx,css,scss,mdx}' 'border-(l|s)-(2|4|8|\[)|border-?[lL]eft(-width|-color|Width|Color)?\s*:|border-inline-start|inset [1-9]px 0'
rg -n -g '*.{tsx,jsx}' 'absolute[^"]*(left-0|inset-y-0)[^"]*\bw-(0\.5|1|\[[1-4]px\])'
```

Leave: neutral pane dividers, indent guides, text cursors, and quotes in email clients.

For a sidebar or menu item, compare its active and hover classes before you remove the stripe. If both use the same background, give the active item its own. Set `aria-current="page"` on it if it is missing.

## 2. Extra text

```bash
rg -n -g '*.{tsx,jsx}' '<(CardDescription|DialogDescription|SheetDescription|FormDescription)'
rg -n -g '*.{tsx,jsx}' 'tracking-(wide|wider|widest)[^"]*uppercase|uppercase[^"]*tracking-(wide|wider|widest)'
```

Ask of each one: what would a person get wrong without it? If the answer is nothing, delete it.

## 3. Nested modals

```bash
rg -l -g '*.{tsx,jsx}' '<(Dialog|AlertDialog|Sheet|Drawer)\b'
```

No search shows nesting across files. For each file, check whether its trigger or its parent is itself inside a dialog or sheet. Check phone layouts too: a sidebar that becomes a sheet on a phone makes each of its dialogs a nested one.

## 3b. Deletes with no question

```bash
rg -n -i -g '*.{tsx,jsx}' 'on(Click|Select)=\{[^}]*(delete|remove|revoke|archive|destroy)'
rg -n -g '*.{tsx,jsx}' '<(IconTrash|Trash2?|TrashIcon)\b'
rg -n -g '*.{ts,tsx,js,jsx}' '(window\.)?\bconfirm\('
```

Follow each handler to the request. If nothing asks on the way, it is a finding.

## 6. Badges

```bash
rg -n -g '*.{tsx,jsx}' '<(Badge|StatusBadge|Chip|Tag|Pill)\b'
```

Look for badges inside a `.map(`. If most rows show the same one, it is not an exception.

## 7. Layout shift

```bash
rg -n -g '*.{tsx,jsx}' '\?\s*.(Saving|Loading|Deleting|Sending|Creating|Updating|Publishing)'
rg -n -g '*.{tsx,jsx}' 'hover:(border-(2|4)|font-(medium|semibold|bold)|p[xytblr]?-|text-(sm|base|lg))'
rg -n -g '*.{tsx,jsx}' 'hidden[^"]*group-hover:(block|flex|inline)'
rg -n -g '*.{tsx,jsx}' '<img\b'
```

## 8. Rows

```bash
rg -n -g '*.{tsx,jsx}' '<(tr|TableRow|li)\b[^>]*onClick'
rg -n -g '*.{tsx,jsx}' '>\s*(View|Open|Details|Edit)\s*</(Link|a|Button|button)>'
```

The first finds rows that a keyboard cannot open. The second finds rows with a small link where the whole row can be one.

## 9. Scrolling

```bash
rg -n 'overscroll|touchmove|passive:\s*false' -g '*.{tsx,jsx,ts,css,scss}'
rg -n -g '*.{tsx,jsx}' 'overflow-y-(auto|scroll)'
```

An `overscroll-behavior: none` on `html` or `body` outside `@media (pointer: fine)` is a finding. So is a dialog, drawer or sidebar that scrolls without `overscroll-contain`.
