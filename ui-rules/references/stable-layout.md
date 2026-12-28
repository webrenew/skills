# Stable layout: code for each case

## A loading button that keeps its width

Swapping "Save" for "Saving…" changes the width and moves everything beside it. Stack both states in one grid cell. The wider one sets the size.

```tsx
<button type="submit" disabled={pending} aria-busy={pending} className="inline-grid place-items-center">
  <span className={cn("col-start-1 row-start-1", pending && "opacity-0")}>Save</span>
  {pending ? <Spinner aria-hidden className="col-start-1 row-start-1 size-4" /> : null}
</button>
```

Use `opacity-0`, not `invisible` or `hidden`. The label stays in the button's accessible name, so a screen reader still says "Save".

## A selected or hovered item that does not grow

```tsx
// Moves the text by 2px and makes the word wider
<a className={active ? "border-l-2 font-semibold" : ""} />

// Changes color only
<a className={active ? "bg-muted text-foreground" : "text-muted-foreground"} />
```

If the design needs a border on the selected item, give every item a transparent border of the same width.

## A control that appears on hover

Render it always and change its opacity. Show it on keyboard focus too, and always on touch screens, where there is no hover.

```tsx
<div className="group flex items-center">
  <span className="min-w-0 flex-1 truncate">{name}</span>
  <button
    aria-label={`Delete ${name}`}
    className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100"
  />
</div>
```

`pointer-coarse` needs Tailwind 4.1 or later. In version 3, write `[@media(pointer:coarse)]:opacity-100`.

## A skeleton that matches

Build the skeleton from the real component's wrapper, padding and line heights. Show the number of rows you expect. If you do not know the number, reserve a minimum height on the container.

## Numbers that change

Put `tabular-nums` on counters, prices, timers and table columns, so a 1 takes as much room as an 8.

## An error under a field

Reserve one line under each field where an error is likely:

```tsx
<p id={errorId} aria-live="polite" className="min-h-5 text-sm text-destructive">{error}</p>
```

In a long form, a reserved line under every field leaves too much empty space. There, let the error add a line when the person submits, and move focus to the first field that failed.

## Images and embeds

Set `width` and `height`, or an `aspect-ratio` on the wrapper. In `next/image` with `fill`, the parent needs a size of its own.
