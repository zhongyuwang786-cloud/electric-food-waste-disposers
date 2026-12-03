(()=>{
 const $=id=>document.getElementById(id),esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 const fmt=v=>v?new Date(v.replace(" ","T")+"Z").toLocaleString():"—";
 const span=s=>{s=Number(s)||0;if(s<60)return s+" 秒";if(s<3600)return Math.floor(s/60)+" 分钟";return Math.floor(s/3600)+" 小时 "+Math.floor(s%3600/60)+" 分钟";};
 async function request(url,options){const r=await fetch(url,{credentials:"same-origin",cache:"no-store",headers:{Accept:"application/json",...(options?.body?{"Content-Type":"application/json"}:{})},...options});const d=await r.json();if(!r.ok||!d.ok)throw new Error(d.error||"请求失败");return d;}
 function notice(msg,error=false){$("visitorNotice").textContent=msg;$("visitorNotice").className=error?"error":"muted";}
 async function load(){
  notice("正在查询访客记录…");$("visitorRefresh").disabled=true;
  const p=new URLSearchParams();if($("visitorQuery").value.trim())p.set("q",$("visitorQuery").value.trim());if($("visitorCountry").value)p.set("country",$("visitorCountry").value);if($("visitorDevice").value)p.set("device",$("visitorDevice").value);if($("visitorStatus").value)p.set("status",$("visitorStatus").value);if($("visitorTrust").value)p.set("trust",$("visitorTrust").value);
  try{
   const d=await request("/api/admin/visitors?"+p);
   const country=$("visitorCountry"),selected=country.value;
   const opts=['<option value="">全部国家 / 地区</option>',...(d.countries||[]).map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>')].join("");
   country.innerHTML=opts;country.value=selected;
   const rows=$("visitorRows");
   if(!d.visitors.length){rows.innerHTML='<tr><td colspan="12" class="empty">当前筛选条件下没有访客记录</td></tr>';notice("没有匹配记录。");return;}
   rows.innerHTML=d.visitors.map((v,i)=>{
    const place=[v.country,v.region,v.city].filter(Boolean).join(" · ")||"位置未知";
    const net=[v.as_organization,v.asn?"AS"+v.asn:""].filter(Boolean).join(" · ")||"网络信息不可用";
    const status=v.list_status==="allow"?"允许名单":v.list_status==="block"?"封禁名单":"未加入名单";
    const actions='<button type="button" data-history="'+esc(v.ip)+'" style="padding:5px 8px">历史</button> <button type="button" data-allow="'+esc(v.ip)+'" style="padding:5px 8px">允许</button> <button type="button" data-block="'+esc(v.ip)+'" style="padding:5px 8px;background:#a12626;border-color:#a12626">封禁</button> '+(v.list_status!=="none"?'<button type="button" data-remove="'+esc(v.ip)+'" style="padding:5px 8px">移出名单</button>':"");
    return '<tr><td>'+(i+1)+'</td><td><code>'+esc(v.ip)+'</code></td><td>'+esc(place)+'<br><span class="small">'+esc(net)+'</span></td><td>'+esc(v.browser)+' · '+esc(v.device)+'</td><td><span class="small">未接入风险情报</span></td><td>'+v.session_count+'</td><td>'+v.page_count+' 次 / '+v.unique_pages+' 个页面</td><td>'+span(v.active_span_seconds)+'</td><td>'+esc(fmt(v.first_visit))+'</td><td>'+esc(fmt(v.last_visit))+'</td><td>'+esc(status)+(v.list_note?'<br><span class="small">'+esc(v.list_note)+'</span>':"")+'</td><td><div class="actions">'+actions+'</div></td></tr>';
   }).join("");
   rows.querySelectorAll("[data-history]").forEach(b=>b.addEventListener("click",()=>history(b.dataset.history)));
   rows.querySelectorAll("[data-allow],[data-block],[data-remove]").forEach(b=>b.addEventListener("click",()=>setStatus(b.dataset.allow||b.dataset.block||b.dataset.remove,b.dataset.allow?"allow":b.dataset.block?"block":"none")));
   notice("已加载 "+d.total+" 个访客 IP；记录保留 "+d.retention_days+" 天，最多显示 200 个。");
  }catch(e){$("visitorRows").innerHTML='<tr><td colspan="12" class="empty">'+esc(e.message)+'</td></tr>';notice(e.message,true);}
  finally{$("visitorRefresh").disabled=false;}
 }
 async function setStatus(ip,status){
  const label=status==="allow"?"加入允许名单":status==="block"?"加入封禁名单":"移出名单";
  if(!confirm("确定将 "+ip+" "+label+"？"+(status==="block"?"封禁后该 IP 将无法访问网站公开页面。":"")))return;
  try{await request("/api/admin/visitors",{method:"PATCH",body:JSON.stringify({ip,status})});notice(ip+" 已"+label+"。");await load();}
  catch(e){notice(e.message,true);}
 }
 async function history(ip){
  const box=$("visitorHistory");box.hidden=false;box.textContent="正在读取 "+ip+" 的访问历史…";
  try{const d=await request("/api/admin/visitors",{method:"POST",body:JSON.stringify({ip})});box.innerHTML='<strong>'+esc(ip)+' — 最近访问历史</strong><button type="button" id="visitorHistoryClose" style="float:right;padding:4px 8px">关闭</button><div style="overflow:auto;margin-top:10px"><table style="min-width:600px"><thead><tr><th>访问时间</th><th>页面路径</th><th>设备</th><th>来源网站</th></tr></thead><tbody>'+(d.history||[]).map(x=>'<tr><td>'+esc(fmt(x.event_at))+'</td><td>'+esc(x.path)+'</td><td>'+esc(x.browser)+' · '+esc(x.device)+'</td><td>'+esc(x.referrer_host||"直接访问")+'</td></tr>').join("")+'</tbody></table></div>';$("visitorHistoryClose").addEventListener("click",()=>box.hidden=true);}
  catch(e){box.textContent=e.message;}
 }
 $("visitorRefresh").addEventListener("click",load);$("visitorSearch").addEventListener("click",load);$("visitorQuery").addEventListener("keydown",e=>{if(e.key==="Enter")load();});$("visitorCountry").addEventListener("change",load);$("visitorDevice").addEventListener("change",load);$("visitorStatus").addEventListener("change",load);
 $("visitorColumnsToggle").addEventListener("click",()=>{$("visitorColumnPanel").hidden=!$("visitorColumnPanel").hidden;});
 const columnIndex={ip:2,place:3,device:4,trust:5,sessions:6,pages:7,active:8,first:9,last:10,status:11,actions:12};
 const style=document.createElement("style");style.textContent=Object.entries(columnIndex).map(([key,n])=>'body.visitor-hide-'+key+' #visitorTable th:nth-child('+n+'),body.visitor-hide-'+key+' #visitorTable td:nth-child('+n+'){display:none}').join("");document.head.appendChild(style);
 document.querySelectorAll("[data-vcol]").forEach(box=>box.addEventListener("change",()=>{document.body.classList.toggle("visitor-hide-"+box.dataset.vcol,!box.checked);}));
 $("visitorTrust").addEventListener("change",load);
 $("visitorClear").addEventListener("click",()=>{$("visitorQuery").value="";$("visitorCountry").value="";$("visitorDevice").value="";$("visitorStatus").value="";$("visitorTrust").value="";load();});
 load();
})();