import { ensureAnalyticsSchema } from "./api/_analytics.js";
import { recordVisitor, visitorBlockResponse } from "./api/_visitors.js";

const aiBots = [
  ["GPTBot", /GPTBot/i], ["OAI-SearchBot", /OAI-SearchBot/i], ["ChatGPT-User", /ChatGPT-User/i],
  ["ClaudeBot", /ClaudeBot/i], ["Claude-SearchBot", /Claude-SearchBot/i], ["Claude-User", /Claude-User/i],
  ["PerplexityBot", /PerplexityBot/i], ["Perplexity-User", /Perplexity-User/i],
  ["Google-Extended", /Google-Extended/i], ["Applebot", /Applebot/i], ["Meta-ExternalAgent", /Meta-ExternalAgent/i],
  ["Amazonbot", /Amazonbot/i], ["CCBot", /CCBot/i], ["Bytespider", /Bytespider/i],
  ["DeepSeek", /DeepSeekBot|DeepSeek/i], ["Kimi", /KimiBot|Moonshot/i], ["Doubao", /Bytespider|DoubaoBot/i],
  ["Tencent Yuanbao", /YuanbaoBot|TencentBot/i], ["ERNIE", /ERNIE|WenxinBot/i]
];
const searchBots = [
  ["Googlebot", /Googlebot/i], ["Bingbot", /bingbot/i], ["Baiduspider", /Baiduspider/i],
  ["YandexBot", /YandexBot/i], ["NaverBot", /Yeti|NaverBot/i], ["Daum", /Daumoa/i],
  ["Sogou", /Sogou/i], ["360Spider", /360Spider/i], ["Shenma", /YisouSpider/i],
  ["SeznamBot", /SeznamBot/i], ["DuckDuckBot", /DuckDuckBot/i], ["Qwantify", /Qwantify/i],
  ["Ecosia", /Ecosia/i], ["Brave", /Bravebot/i], ["Yahoo", /Slurp/i]
];
const social = ["facebook","instagram","youtube","youtu.be","tiktok","linkedin","pinterest","t.co","x.com","twitter"];
const search = ["google","bing","baidu","yandex","naver","daum","sogou","so.com","sm.cn","seznam","duckduckgo","qwant","ecosia","brave","yahoo"];
const aiReferrers = ["chatgpt","openai","perplexity","claude.ai","gemini.google","copilot.microsoft","you.com","phind.com","komo.ai"];
const locales = new Set(["en","zh-cn","zh-tw","ja","ko","es","pt","de","ru","ar"]);
function host(value) { try { return value ? new URL(value).hostname.toLowerCase().replace(/^www\./,"") : ""; } catch { return ""; } }
function sourceFor(url, refHost) {
  const utm = (url.searchParams.get("utm_source") || "").toLowerCase();
  const evidence = utm || refHost;
  if (!evidence) return "direct";
  if (social.some(x => evidence.includes(x))) return "social_media";
  if (aiReferrers.some(x => evidence.includes(x))) return "ai_recommendation";
  if (search.some(x => evidence.includes(x))) return "search_engine";
  return "other";
}
async function visitorHash(request, env) {
  const secret = String(env.ANALYTICS_HASH_SECRET || "");
  const ip = request.headers.get("CF-Connecting-IP");
  if (!secret || !ip) return null;
  const bytes = new TextEncoder().encode(secret + "|" + ip);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,"0")).join("");
}
async function record(request, response, env) {
  if (!env.DB || request.method === "OPTIONS") return;
  const url = new URL(request.url), path = url.pathname;
  if (path === "/admin" || path.startsWith("/admin/") || path.startsWith("/api/admin/")) return;
  const ua = request.headers.get("User-Agent") || "";
  const ai = aiBots.find(([, pattern]) => pattern.test(ua));
  const searchBot = searchBots.find(([, pattern]) => pattern.test(ua));
  const verified = request.cf?.botManagement?.verifiedBot === true;
  const claimed = ai || searchBot;
  const accept = request.headers.get("Accept") || "";
  const isAsset = /\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|map|pdf|xml|txt|mp4|webm)$/i.test(path);
  const isCrawlerResource = /\/(?:robots\.txt|sitemap(?:-[^/]+)?\.xml|llms\.txt)$/i.test(path);
  let eventType = isAsset ? "asset_request" : "other_request";
  let actorCategory = "human", actorLabel = null, identityVerified = 0, source = "other";
  const referrerHost = host(request.headers.get("Referer"));
  if (claimed) {
    actorCategory = verified ? (ai ? "ai_crawler" : "search_crawler") : (ai ? "ai_claim_unverified" : "search_claim_unverified");
    actorLabel = claimed[0];
    identityVerified = verified ? 1 : 0;
    eventType = isCrawlerResource ? "crawler_resource_request" : "crawler_request";
  } else if (accept.includes("text/html") && !isAsset) {
    eventType = "human_pageview";
    source = sourceFor(url, referrerHost);
  }
  const parts = path.split("/").filter(Boolean);
  const language = locales.has((parts[0] || "").toLowerCase()) ? parts[0].toLowerCase() : null;
  const hash = eventType === "human_pageview" ? await visitorHash(request, env) : null;
  try {
    await ensureAnalyticsSchema(env);
    await env.DB.prepare(`INSERT INTO site_analytics_events
      (path, method, status, country, language, user_agent, referrer_host, source_category, event_type, actor_category, actor_label, identity_verified, visitor_hash)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(path.slice(0,1000), request.method, response.status, request.cf?.country || null, language, ua.slice(0,500), referrerHost || null, source, eventType, actorCategory, actorLabel, identityVerified, hash).run();
  } catch (error) { console.error("Site analytics event could not be stored"); }
}
const countryLocales={JP:"ja",KR:"ko",ES:"es",PT:"pt",BR:"pt",DE:"de",RU:"ru",CN:"zh-cn",TW:"zh-tw",HK:"zh-tw",MX:"es",AR:"es",CL:"es",CO:"es",PE:"es",VE:"es",EC:"es",GT:"es",CU:"es",DO:"es",HN:"es",PY:"es",UY:"es",BO:"es",CR:"es",PA:"es",SV:"es",NI:"es",PR:"es",SA:"ar",AE:"ar",QA:"ar",KW:"ar",BH:"ar",OM:"ar",EG:"ar",JO:"ar",LB:"ar",MA:"ar",DZ:"ar",TN:"ar"};
export async function onRequest(context) {
  const request=context.request,url=new URL(request.url),ua=request.headers.get("User-Agent")||"";
  const blocked=await visitorBlockResponse(request,context.env);
  if(blocked)return blocked;
  if(request.method==="GET"&&url.pathname==="/"&&url.searchParams.get("choose-language")!=="1"&&!aiBots.some(([,pattern])=>pattern.test(ua))&&!searchBots.some(([,pattern])=>pattern.test(ua))){
    url.pathname="/"+(countryLocales[request.cf?.country||""]||"en")+"/";
    const response=new Response(null,{status:302,headers:{"Location":url.toString(),"Cache-Control":"private, no-store"}});
    context.waitUntil(record(request,response,context.env));
    context.waitUntil(recordVisitor(request,context.env));
    return response;
  }
  const response=await context.next();
  context.waitUntil(record(request,response,context.env));
  context.waitUntil(recordVisitor(request,context.env));
  return response;
}
