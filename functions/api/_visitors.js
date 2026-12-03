const headers={ "Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store" };
export const visitorJson=(status,body)=>new Response(JSON.stringify(body),{status,headers});
export async function ensureVisitorSchema(env){
 if(!env.DB)throw new Error("D1 binding DB is unavailable");
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_visitor_events(
  id INTEGER PRIMARY KEY AUTOINCREMENT,event_at TEXT NOT NULL DEFAULT(datetime('now')),
  ip TEXT NOT NULL,country TEXT,region TEXT,city TEXT,asn INTEGER,as_organization TEXT,
  user_agent TEXT,device TEXT,browser TEXT,path TEXT NOT NULL,referrer_host TEXT
 )`).run();
 await env.DB.prepare(`CREATE TABLE IF NOT EXISTS site_visitor_controls(
  ip TEXT PRIMARY KEY,status TEXT NOT NULL CHECK(status IN ('allow','block')),
  note TEXT,updated_at TEXT NOT NULL DEFAULT(datetime('now'))
 )`).run();
 await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_visitor_ip_time ON site_visitor_events(ip,event_at)").run();
 await env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_visitor_time ON site_visitor_events(event_at)").run();
}
function parseAgent(ua=""){
 const browser=/Edg\//.test(ua)?"Edge":/Chrome\//.test(ua)?"Chrome":/Firefox\//.test(ua)?"Firefox":/Safari\//.test(ua)?"Safari":"Other";
 const device=/iPad|Tablet/i.test(ua)?"Tablet":/Mobile|Android|iPhone/i.test(ua)?"Mobile":"Desktop";
 return {browser,device};
}
export async function recordVisitor(request,env){
 if(!env.DB)return;
 const path=new URL(request.url).pathname,ua=request.headers.get("User-Agent")||"",ip=request.headers.get("CF-Connecting-IP");
 if(!ip||request.method!=="GET"||path==="/admin"||path.startsWith("/admin/")||path.startsWith("/api/admin/"))return;
 if(/\.(?:css|js|mjs|png|jpe?g|webp|gif|svg|ico|woff2?|ttf|map|pdf|xml|txt|mp4|webm)$/i.test(path))return;
 if(!(request.headers.get("Accept")||"").includes("text/html"))return;
 const {browser,device}=parseAgent(ua),cf=request.cf||{};
 try{
  await ensureVisitorSchema(env);
  await env.DB.prepare(`INSERT INTO site_visitor_events(ip,country,region,city,asn,as_organization,user_agent,device,browser,path,referrer_host)
   VALUES(?,?,?,?,?,?,?,?,?,?,?)`).bind(ip,cf.country||null,cf.region||null,cf.city||null,Number(cf.asn)||null,cf.asOrganization||null,ua.slice(0,500),device,browser,path.slice(0,1000),(()=>{try{return new URL(request.headers.get("Referer")).hostname}catch{return null}})()).run();
  await env.DB.prepare("DELETE FROM site_visitor_events WHERE event_at < datetime('now','-90 days')").run();
 }catch(e){console.error("Visitor event could not be stored");}
}
export async function visitorBlockResponse(request,env){
 const path=new URL(request.url).pathname,ip=request.headers.get("CF-Connecting-IP");
 if(!ip||path==="/admin"||path.startsWith("/admin/")||path.startsWith("/api/admin/")||!(request.headers.get("Accept")||"").includes("text/html"))return null;
 try{
  await ensureVisitorSchema(env);
  const control=await env.DB.prepare("SELECT status FROM site_visitor_controls WHERE ip=?").bind(ip).first();
  if(control?.status==="block")return new Response("Access denied",{status:403,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
 }catch(e){console.error("Visitor blocklist check failed");}
 return null;
}
