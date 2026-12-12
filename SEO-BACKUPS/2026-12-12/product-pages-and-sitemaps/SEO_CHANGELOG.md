# Product page, hreflang and sitemap update — 2026-12-12

Pre-change repository commit: 46d0382927c057dfa8ca0cb375741d4d0d004acd

Product-page updates (each applies to all ten locales):
- SHL-24B: 2845ba0
- SHL-23A: 2e94495
- SHL-23C white: fe7b09a
- SHL-23C black: 6611c3f
- SHL-24E: 2144e87
- SHL-24C: 0a3ab03
- SHL-23D: 1de1811
- SHL-25F: 7a01bc6
- SHL-25A: 16e38e8
- JH-24C: ecb02bd

Resource-page updates (each applies to all ten locales):
- How Does a Food Waste Dryer Work?: e03a950
- Food Waste Dryer vs. Grinder: 46de404
- OEM/ODM buyer guide: 69ae97f

Sitemap and redirect update: 31d6ca9

Summary:
- Updated 100 product detail pages with distinct overview copy, all-nine related-model links, FAQ OEM/ODM link, direct Organization manufacturer data, and confirmed additionalProperty values.
- Product images are used only for SHL-23C white, SHL-23C black and SHL-23D, using the supplied WebP filenames and descriptive alt text. Models without a supplied approved image have no product image, og:image or JSON-LD image.
- Product and resource page inline styles were moved into public/styles.css.
- English pages remain indexable. All non-English locales are noindex,follow and excluded from hreflang and the two child sitemaps until native-language review is documented.
- sitemap.xml is now a sitemap index; sitemap-products.xml lists ten English model pages; sitemap-resources.xml includes /en/resources/ and three English articles. robots.txt references only sitemap.xml.
- /en/resources/ lastmod is 2026-12-11 based on its last source commit. The updated product and article pages use 2026-12-12.
- Four legacy product slugs redirect with 301 to the closest current model pages across all ten locales.

No prices, ratings, reviews, unconfirmed certifications or unprovided technical claims were added.
