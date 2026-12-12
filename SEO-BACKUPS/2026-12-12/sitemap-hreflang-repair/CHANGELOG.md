# SEO / GEO Change Log — 2026-12-12

## Scope
- Replaced the duplicate sitemap declarations with one sitemap index.
- Added separate product and content sitemaps.
- Kept the existing product URLs, including the 10 current product slugs and their language variants.
- Added reciprocal hreflang references for the `how-food-waste-dryer-works` article in all 10 language versions.
- Corrected the SHL-23A image alt text and removed the duplicate introductory paragraph.
- Updated the English homepage carousel alt text and removed an unverified quality-check bullet.
- Updated the English article title, meta description, and Open Graph title/description.

## Pre-change file snapshots (main)
- `public/robots.txt`: `ff6b43f7aa6c4c73d5fe49d6c0f29d2c1faca9e8`
- `public/sitemap.xml`: `f853946772ffc57be6a8584561e7cbb7ee7cb310`
- `public/en/products/shl-23a/index.html`: `4cd780cb62762dfc5fd852717a8941a8308d51e8`
- `public/en/index.html`: `777ac0d3f6aaf604035598264d77bd78592a9927`
- `public/en/resources/how-food-waste-dryer-works/index.html`: `32372a2bbf3f80b3c5c0cbaefc04666f5286aa3b`

## Validation notes
- Product sitemap contains 100 product URLs (10 model slugs across 10 language paths).
- Content sitemap contains core pages and resource pages; article hreflang alternates are reciprocal across 10 locales.
- lastmod is populated only for pages whose content was changed and verified in this update. Unchanged URLs are intentionally not assigned a fabricated modification date.
- No live deployment or external crawler snapshot is claimed by this change log.
- The official company legal name/address have not been added because they have not yet been confirmed.
