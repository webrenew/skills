# Several languages or regions

Open this only when the same page exists in more than one language or region.

- Give each language its own URL, such as `/de/about`. Do not use a cookie or `?lang=de`.
- Every version lists the same full set, itself included, with `https://` URLs. If two pages do not list
  each other, Google ignores the tags.
- The code is a language, then an optional region: `en`, `en-GB`. A region alone is not valid. The United
  Kingdom is `GB`, not `UK`. `x-default` is the page for everyone else.
- List a language only where that page is translated, title and description included.
- Use HTML tags **or** the sitemap. Google treats them the same, and two copies drift apart.

```ts
// lib/i18n.ts. `path` is "" for the home page, or starts with a slash.
export const LOCALES = ["en", "es", "de"] as const

export function languageUrls(path: string): Record<string, string> {
  const urls = Object.fromEntries(LOCALES.map((locale) => [locale, `${SITE_URL}/${locale}${path}`]))
  return { ...urls, "x-default": `${SITE_URL}/en${path}` }
}
```

**In the page** (`app/[lang]/about/page.tsx`), set both keys, because `alternates` is replaced as a whole:

```tsx
alternates: { canonical: `${SITE_URL}/${lang}/about`, languages: languageUrls("/about") },
```

**Or in the sitemap**, with one entry for each language URL:

```ts
return ["", "/about"].flatMap((path) =>
  LOCALES.map((locale) => ({
    url: `${SITE_URL}/${locale}${path}`,
    alternates: { languages: languageUrls(path) },
  })),
)
```

- Set `<html lang={lang}>`. Call `notFound()` for an unknown `lang`.
- Open Graph locales use an underscore (`de_DE`). hreflang uses a hyphen (`de-DE`).

## Choosing a language for the visitor

Googlebot sends no `Accept-Language` header and mostly crawls from the USA. A forced redirect can hide the
other versions. In `proxy.ts`, redirect only a path with no language in it, such as `/`. On `/de/about`,
show a link to the other language instead, and put a language switcher with real links on every page.
