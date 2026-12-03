// IndexNow key is intentionally public; the matching verification file is served from the site root.
const SITE_ORIGIN = "https://electricfoodwaste.com";
const INDEXNOW_KEY = "b7e4c91a62f083d5a9c71e4b6f20d83a";
const LANGUAGES = ["en", "ja", "ko", "es", "pt", "de", "ru", "ar", "zh-cn", "zh-tw"];
const RESOURCE_LANGUAGE_KEYS = {
  ja: "japanese",
  ko: "korean",
  es: "spanish",
  pt: "portuguese",
  de: "german",
  ru: "russian",
  ar: "arabic",
  "zh-cn": "chinese",
  "zh-tw": "traditional_chinese"
};

export function productIndexNowUrls(slug) {
  return LANGUAGES.map(lang => `${SITE_ORIGIN}/${lang}/products/${encodeURIComponent(slug)}/`);
}

export function resourceIndexNowUrls(slug, translationsJson) {
  let translations = {};
  try {
    translations = typeof translationsJson === "string" ? JSON.parse(translationsJson || "{}") : (translationsJson || {});
  } catch {}
  return LANGUAGES
    .filter(lang => lang === "en" || (
      translations[RESOURCE_LANGUAGE_KEYS[lang]]?.title &&
      translations[RESOURCE_LANGUAGE_KEYS[lang]]?.content
    ))
    .map(lang => `${SITE_ORIGIN}/${lang}/resources/${encodeURIComponent(slug)}/`);
}

export async function notifyIndexNow(urls) {
  const urlList = [...new Set((urls || []).filter(url =>
    typeof url === "string" && url.startsWith(SITE_ORIGIN + "/")
  ))];
  if (!urlList.length) return false;

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: "electricfoodwaste.com",
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
        urlList
      })
    });
    if (!response.ok) console.warn("IndexNow notification was not accepted:", response.status);
    return response.ok;
  } catch (error) {
    console.warn("IndexNow notification failed; publishing remains successful.");
    return false;
  }
}
