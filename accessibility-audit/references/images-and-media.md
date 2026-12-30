# Images and media

Open this file when you write or check alt text, icons, charts, video, audio or embeds.

## Alt text

Ask what the page would lose without the image.

| The image is | Alt text |
|---|---|
| Decoration, or next to text that says the same | `alt=""` |
| Information | What it tells the reader here, in one sentence |
| The only content of a link or button | Where it goes or what it does: "Acme Plumbing home page" |
| Text in an image | The same text. Better: real text (1.4.5) |
| A chart or diagram | The main point, with the data in text or a table nearby |
| User content with no description | Ask for one at upload. Do not use the file name |

- A missing `alt` is different from an empty one. With no `alt`, a screen reader may read the file
  name.
- Do not start with "Image of". Do not pack in search keywords.
- The same photo can need different alt text on different pages.
- `alt=""` is enough to hide an image. `aria-hidden` adds nothing.
- `next/image` has `alt` as a required prop, so TypeScript finds a missing one. It cannot find a bad
  one: search for `alt="image"`, `alt="photo"` and alt text that ends in `.jpg`.

```tsx
<figure>
  <Image
    src="/sales-2026.png"
    alt="Bar chart: sales grew each quarter in 2026, from $1.2M to $2.1M"
    width={600}
    height={400}
  />
  <figcaption>Sales by quarter: Q1 $1.2M, Q2 $1.5M, Q3 $1.8M, Q4 $2.1M.</figcaption>
</figure>
```

## Icons, SVG and backgrounds

- An icon next to text: `aria-hidden="true"`.
- An icon alone in a button: hide the icon and name the button.
- An inline SVG that is an image by itself: `role="img"` and `aria-label`.
- A CSS background that carries information: use a real image. If you cannot, put the information in
  text.

## Video and audio

| Media | Level A | Level AA adds |
|---|---|---|
| Recorded video with sound | Captions (1.2.2), and audio description or a full text version (1.2.3) | Audio description (1.2.5) |
| Live video with sound | | Captions (1.2.4) |
| Recorded audio only | Transcript (1.2.1) | |
| Recorded video with no sound | Text or audio version (1.2.1) | |

- A transcript does not replace captions.
- Audio description is not needed if the sound already says everything important. When you plan a
  video, have the speaker say what is on the screen.
- Automatic captions are a draft. Fix names, numbers and punctuation, and add who speaks and sounds
  that matter.

```tsx
<video controls preload="metadata" poster="/tour-poster.jpg" width={1280} height={720}>
  <source src="/tour.mp4" type="video/mp4" />
  <track kind="captions" src="/tour.en.vtt" srcLang="en" label="English" default />
</video>
<details>
  <summary>Read the transcript</summary>
  <p>...</p>
</details>
```

- An embed needs a title that says what it is: `<iframe title="Video: tour of the workshop">`. Turn
  on captions in the player, and check it with the keyboard.
- **Autoplay:** never with sound. Sound that plays for more than 3 seconds needs a stop control
  (1.4.2).
- **Background video:** `muted`, `playsInline`, and a visible pause button if it runs for more than 5
  seconds (2.2.2). Do not start it when the person asks for reduced motion.
