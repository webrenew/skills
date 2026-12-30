# Audit loop

Open this to start an audit, and again to verify the fixes. Sections 1 to 8 of `SKILL.md` are the
checklist.

## Every URL in the sitemap

Run it in an empty folder. It sends one request at a time. Try 20 URLs before you run a large site.

```bash
SITE=https://example.com
BOT="Twitterbot/1.0"   # Next.js puts all metadata in <head> for this bot

curl -s "$SITE/sitemap.xml" | grep -oE '<loc>[^<]+' | sed 's/<loc>//' > urls.txt
wc -l < urls.txt       # 0 means no sitemap. URLs that end in .xml mean an index: run it on each file

attr() { grep -oiE "$1" page.html | head -1 | grep -oiE "$2=\"[^\"]*\"" | cut -d'"' -f2; }

while read -r url; do
  code=$(curl -s -A "$BOT" -D headers.txt -o page.html -w '%{http_code}' "$url")
  title=$(tr '\n' ' ' < page.html | grep -oiE '<title[^>]*>[^<]*' | head -1 | sed 's/<[^>]*>//')
  canonical=$(attr '<link[^>]*rel="canonical"[^>]*>' href)
  robots=$(attr '<meta[^>]*name="robots"[^>]*>' content)
  header=$(grep -i '^x-robots-tag' headers.txt | tr -d '\r')
  printf '%s\t%s\t%s\t%s\t%s\n' "$code" "$url" "$canonical" "$robots $header" "$title"
done < urls.txt > seo.tsv

awk -F'\t' '$1 != 200' seo.tsv                  # must be empty
awk -F'\t' 'tolower($4) ~ /noindex/' seo.tsv    # must be empty
awk -F'\t' '{a=$2; b=$3; sub(/\/$/,"",a); sub(/\/$/,"",b)} a != b' seo.tsv   # wrong or no canonical
cut -f5 seo.tsv | sort | uniq -d                # titles used more than once
```

## Single URLs

```bash
curl -s "$SITE/robots.txt"
curl -s -o /dev/null -w '%{http_code}\n' "$SITE/products/does-not-exist"    # 404, for each template
curl -sL -o /dev/null -w '%{num_redirects} %{http_code}\n' "$SITE/old-path"  # 1 200
curl -s "$SITE/products/widget" | grep -c "A sentence from the main text"    # 1 or more
```

## Tools

- **URL Inspection** (Search Console): the chosen canonical, the rendered HTML and the last crawl.
- **Rich Results Test** (search.google.com/test/rich-results): the rich results a page can get.
- **Schema Markup Validator** (validator.schema.org): the syntax of any schema.org type.
