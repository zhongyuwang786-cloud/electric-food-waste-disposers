import {requireAdmin} from "../_admin-auth.js";
import {ensureVisitorSchema,visitorJson} from "../_visitors.js";
const escLike=s=>s.replace(/[\\%_]/g,"\\$&");
function sessions(times){
 let count=0,last=0;
 for(const value of times){const t=Date.parse(value+"Z");if(!last||t-last>30*60*1000)count++;last=t;}
 return count;
}
export async function onRequestGet({request,env}){
 const denied=await requireAdmin(request,env);if(denied)return denied;
 try{
  await ensureVisitorSchema(env);
  const u=new URL(request.url),q=(u.searchParams.get("q")||"").trim(),country=u.searchParams.get("country")||"",device=u.searchParams.get("device")||"",status=u.searchParams.get("status")||"";
  const since=u.searchParams.get("since")||"";
  const clauses=["e.event_at >= datetime('now','-90 days')"],args=[];
  if(q){clauses.push("(e.ip LIKE ? ESCAPE '\\' OR e.city LIKE ? ESCAPE '\\' OR e.region LIKE ? ESCAPE '\\' OR e.as_organization LIKE ? ESCAPE '\\' OR CAST(e.asn AS TEXT) LIKE ?)");const v="%"+escLike(q)+"%";args.push(v,v,v,v,v);}
  if(country){clauses.push("e.country=?");args.push(country);}
  if(device){clauses.push("e.device=?");args.push(device);}
  if(since){clauses.push("e.event_at>=?");args.push(since);}
  if(status==="allow"||status==="block"){clauses.push("c.status=?");args.push(status);}
  else if(status==="none")clauses.push("c.status IS NULL");
  const result=await env.DB.prepare(`SELECT e.*,c.status AS list_status,c.note AS list_note FROM site_visitor_events e LEFT JOIN site_visitor_controls c ON c.ip=e.ip WHERE ${clauses.join(" AND ")} ORDER BY e.event_at DESC LIMIT 5000`).bind(...args).all();
  const map=new Map();
  for(const e of result.results||[]){
   let x=map.get(e.ip);
   if(!x){x={ip:e.ip,country:e.country,region:e.region,city:e.city,asn:e.asn,as_organization:e.as_organization,device:e.device,browser:e.browser,list_status:e.list_status||"none",list_note:e.list_note,first_visit:e.event_at,last_visit:e.event_at,page_count:0,paths:new Set(),times:[],events:[]};map.set(e.ip,x);}
   x.first_visit=e.event_at<x.first_visit?e.event_at:x.first_visit;
   x.last_visit=e.event_at>x.last_visit?e.event_at:x.last_visit;
   x.page_count++;x.paths.add(e.path);x.times.push(e.event_at);
   if(x.events.length<100)x.events.push({event_at:e.event_at,path:e.path,device:e.device,browser:e.browser,referrer_host:e.referrer_host});
  }
  let visitors=[...map.values()].map(x=>({ip:x.ip,country:x.country,region:x.region,city:x.city,asn:x.asn,as_organization:x.as_organization,device:x.device,browser:x.browser,list_status:x.list_status,list_note:x.list_note,first_visit:x.first_visit,last_visit:x.last_visit,page_count:x.page_count,session_count:sessions(x.times.sort()),active_span_seconds:Math.max(0,(Date.parse(x.last_visit+"Z")-Date.parse(x.first_visit+"Z"))/1000),unique_pages:x.paths.size}));
  visitors.sort((a,b)=>b.last_visit.localeCompare(a.last_visit));
  const countries=await env.DB.prepare("SELECT DISTINCT country FROM site_visitor_events WHERE country IS NOT NULL ORDER BY country").all();
  return visitorJson(200,{ok:true,visitors:visitors.slice(0,200),total:visitors.length,countries:(countries.results||[]).map(x=>x.country),retention_days:90,trust_source:"not_connected"});
 }catch(e){console.error("Visitor list query failed");return visitorJson(503,{ok:false,error:"访客数据暂不可用，请确认 D1 数据库和部署状态。"});}
}
export async function onRequestPatch({request,env}){
 const denied=await requireAdmin(request,env);if(denied)return denied;
 let data;try{data=await request.json()}catch{return visitorJson(400,{ok:false,error:"Invalid JSON"});}
 const ip=String(data.ip||"").trim(),status=String(data.status||"");
 if(!ip||ip.length>64||!["allow","block","none"].includes(status))return visitorJson(400,{ok:false,error:"无效的 IP 或名单状态。"});
 try{
  await ensureVisitorSchema(env);
  if(status==="none")await env.DB.prepare("DELETE FROM site_visitor_controls WHERE ip=?").bind(ip).run();
  else await env.DB.prepare("INSERT INTO site_visitor_controls(ip,status,note,updated_at) VALUES(?,?,?,datetime('now')) ON CONFLICT(ip) DO UPDATE SET status=excluded.status,note=excluded.note,updated_at=datetime('now')").bind(ip,status,String(data.note||"").slice(0,300)).run();
  return visitorJson(200,{ok:true,ip,status});
 }catch(e){return visitorJson(500,{ok:false,error:"名单状态更新失败。"});}
}
export async function onRequestPost({request,env}){
 const denied=await requireAdmin(request,env);if(denied)return denied;
 let data;try{data=await request.json()}catch{return visitorJson(400,{ok:false,error:"Invalid JSON"});}
 const ip=String(data.ip||"").trim();if(!ip)return visitorJson(400,{ok:false,error:"缺少 IP"});
 try{
  await ensureVisitorSchema(env);
  const rows=await env.DB.prepare("SELECT event_at,path,device,browser,referrer_host FROM site_visitor_events WHERE ip=? ORDER BY event_at DESC LIMIT 200").bind(ip).all();
  return visitorJson(200,{ok:true,history:rows.results||[]});
 }catch{return visitorJson(500,{ok:false,error:"无法读取访客历史。"});}
}
