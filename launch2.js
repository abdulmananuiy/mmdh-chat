/* ===== MMDH Chat v2.9.0 — WhatsApp home/You tab + launch features (additive, no data loss) ===== */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function toast2(m){const t=$("toast");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3400)}
const M=()=>window.MMDH||null;
const me=()=>(M()&&M().me)||null;
const db=()=>(M()&&M().db)||null;

/* ---------- i18n (Roman Urdu / English / Urdu) ---------- */
const I18N={
 roman:{chats:"Chats",updates:"Updates",communities:"Communities",calls:"Calls",you:"You",search:"Search karein ya MMDH AI se poochhein",all:"All",unread:"Unread",favorites:"Favorites",groups:"Groups",channels:"Channels",newGroup:"New group",newCommunity:"New community",broadcast:"Broadcast lists",linked:"Linked devices",starred:"Starred",readAll:"Read all",statusPrivacy:"Status privacy",events:"Events",settings:"Settings",logout:"Logout karein"},
 en:{chats:"Chats",updates:"Updates",communities:"Communities",calls:"Calls",you:"You",search:"Search or ask MMDH AI",all:"All",unread:"Unread",favorites:"Favorites",groups:"Groups",channels:"Channels",newGroup:"New group",newCommunity:"New community",broadcast:"Broadcast lists",linked:"Linked devices",starred:"Starred messages",readAll:"Mark all as read",statusPrivacy:"Status privacy",events:"Events",settings:"Settings",logout:"Log out"},
 urdu:{chats:"چیٹس",updates:"اپڈیٹس",communities:"کمیونٹیز",calls:"کالز",you:"آپ",search:"تلاش کریں یا MMDH AI سے پوچھیں",all:"سب",unread:"غیر پڑھے",favorites:"پسندیدہ",groups:"گروپس",channels:"چینلز",newGroup:"نیا گروپ",newCommunity:"نئی کمیونٹی",broadcast:"براڈکاسٹ لسٹ",linked:"منسلک ڈیوائسز",starred:"ستارہ والے پیغامات",readAll:"سب پڑھا ہوا نشان لگائیں",statusPrivacy:"اسٹیٹس پرائیویسی",events:"ایونٹس",settings:"ترتیبات",logout:"لاگ آؤٹ کریں"}};
const lang=()=>LS.get("mmdh-lang","roman");
const T=k=>(I18N[lang()]||I18N.roman)[k]||I18N.roman[k]||k;
function applyLang(){
 document.documentElement.lang=lang()==="urdu"?"ur":lang()==="en"?"en":"ur-Latn";
 document.documentElement.dir=lang()==="urdu"?"rtl":"ltr";
 const si=$("searchInput"); if(si)si.placeholder=T("search");
 document.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=T(el.dataset.i18n)});
 document.querySelectorAll("#folderChips [data-folder]").forEach(b=>{
   const map={all:"all",unread:"unread",favorites:"favorites",groups:"groups",channels:"channels"};
   if(map[b.dataset.folder])b.childNodes[0].textContent=T(map[b.dataset.folder])+" ";
 });
}

/* ---------- CSS ---------- */
const css=document.createElement("style");css.textContent=`
#waTop{display:flex;align-items:center;gap:6px;padding:14px 14px 4px}
#waTop h1{flex:1;margin:0;font-size:26px;font-weight:800;color:var(--accent);letter-spacing:.2px}
#waTop .icon-btn{font-size:20px}
.side-head{display:none!important}
#sidebar{padding-bottom:86px}
.search-wrap input{border-radius:26px!important;padding-left:42px!important}
.search-wrap{position:relative}
#waSearchIc{position:absolute;left:26px;top:50%;transform:translateY(-50%);color:var(--muted);pointer-events:none;z-index:2}
#waAiBtn{position:absolute;right:22px;top:50%;transform:translateY(-50%);background:var(--accent);color:#06281c;border:none;border-radius:16px;padding:5px 11px;font-weight:800;font-size:12px;z-index:2}
#folderChips button{border-radius:18px!important}
#newChatFab{bottom:96px!important;background:var(--accent)!important;color:#06281c!important;font-size:30px!important;font-weight:400}
#waNav{position:fixed;left:0;right:0;bottom:0;z-index:60;display:none;background:var(--panel);border-top:1px solid rgba(128,128,128,.18);padding:6px 4px calc(6px + env(safe-area-inset-bottom))}
#waNav.show{display:flex}
#waNav button{flex:1;background:none;border:none;color:var(--muted);font-size:11.5px;font-weight:600;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px 0;position:relative;cursor:pointer}
#waNav button .ic{font-size:21px;line-height:1;padding:3px 16px;border-radius:16px}
#waNav button.sel{color:var(--text)}
#waNav button.sel .ic{background:rgba(37,211,102,.28)}
#waNav .nbadge{position:absolute;top:0;right:calc(50% - 26px);background:var(--accent);color:#06281c;font-size:10.5px;font-weight:800;border-radius:10px;padding:1px 6px}
body.chat-open-nav #waNav{display:none!important}
.wa-panel{position:fixed;inset:0;bottom:64px;z-index:55;background:var(--bg);overflow-y:auto;display:none}
.wa-panel.open{display:block}
.wa-panel .ph{display:flex;align-items:center;gap:10px;padding:16px 16px 8px}
.wa-panel .ph h2{margin:0;font-size:24px;flex:1}
.wa-row{display:flex;align-items:center;gap:15px;padding:13px 18px;cursor:pointer;border-bottom:1px solid rgba(128,128,128,.08)}
.wa-row:hover{background:var(--panel2)}
.wa-row .ric{font-size:21px;width:26px;text-align:center;flex-shrink:0}
.wa-row .grow{flex:1;min-width:0}
.wa-row b{display:block;font-size:16px;font-weight:600}
.wa-row small{color:var(--muted);font-size:13px}
.wa-sec{padding:18px 18px 6px;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.4px;text-transform:uppercase}
#youCover{height:150px;background:radial-gradient(600px 220px at 20% 0%,#1d7a5f 0%,#0e4d3a 55%,#0a3527 100%);position:relative;overflow:hidden}
#youCover:before{content:"💬 📞 ✨ 🎥 ⭐ 💚 📷 🎧";position:absolute;inset:14px;font-size:26px;opacity:.35;letter-spacing:26px;line-height:2.1;transform:rotate(-4deg)}
#youCover .cov-btns{position:absolute;top:12px;right:12px;display:flex;gap:8px;z-index:2}
#youCover .cov-btns button{width:38px;height:38px;border-radius:50%;border:none;background:rgba(0,0,0,.35);color:#fff;font-size:17px;cursor:pointer}
#youHead{text-align:center;margin-top:-52px;position:relative;z-index:2;padding:0 18px}
#youAvatar{width:104px;height:104px;border-radius:50%;margin:0 auto;background:#128c7e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:42px;font-weight:800;border:4px solid var(--bg);overflow:hidden;cursor:pointer}
#youAvatar img{width:100%;height:100%;object-fit:cover}
#moodBubble{display:inline-block;background:var(--panel2);border:1px solid rgba(128,128,128,.25);border-radius:16px;padding:7px 14px;font-size:13.5px;margin-bottom:8px;cursor:pointer;max-width:85%}
#youName{font-size:23px;font-weight:800;margin-top:10px}
#youUser{color:var(--muted);margin-top:2px}
#waMenu{position:fixed;top:56px;right:12px;z-index:90;background:var(--panel2);border:1px solid rgba(128,128,128,.22);border-radius:14px;min-width:238px;box-shadow:0 14px 40px rgba(0,0,0,.45);display:none;overflow:hidden}
#waMenu.open{display:block}
#waMenu button{display:flex;gap:12px;align-items:center;width:100%;background:none;border:none;color:var(--text);padding:13px 16px;font-size:15px;text-align:left;cursor:pointer}
#waMenu button:hover{background:rgba(128,128,128,.14)}
html.wa-contrast{--muted:#c9d6dd}
html.wa-contrast .chat-item,html.wa-contrast .wa-row{border-bottom-color:rgba(255,255,255,.28)}
html.wa-bigfont{font-size:18px}
html.wa-noanim *{animation:none!important;transition:none!important}
@media(min-width:900px){.wa-panel{left:380px}#waNav{left:0;right:auto;width:380px}}
`;
document.head.appendChild(css);

/* ---------- generic modal (reuse proModal pattern, own id) ---------- */
function modal(title,html){
 let m=$("waModal");
 if(!m){m=document.createElement("div");m.id="waModal";m.className="modal";
  m.innerHTML='<div class="box"><h3 id="waModalTitle"></h3><div id="waModalBody" style="text-align:left"></div><div class="row-btns"><button class="btn2 primary" id="waModalClose" type="button">Band karo</button></div></div>';
  document.body.appendChild(m);
  m.querySelector("#waModalClose").onclick=()=>m.classList.remove("open");
  m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")});}
 $("waModalTitle").textContent=title;$("waModalBody").innerHTML=html;m.classList.add("open");
 return $("waModalBody");
}
const closeModal=()=>{const m=$("waModal");if(m)m.classList.remove("open")};
const inpStyle="width:100%;padding:12px 14px;border-radius:12px;border:1px solid #2a3942;background:var(--panel2);color:var(--text);font-size:16px;outline:none;margin:6px 0";
const btnStyle="background:var(--accent);color:#06281c;border:none;border-radius:12px;padding:11px 18px;font-weight:800;cursor:pointer;margin:6px 6px 0 0";
const btn2Style="background:var(--panel2);color:var(--text);border:1px solid #2a3942;border-radius:12px;padding:11px 16px;font-weight:700;cursor:pointer;margin:6px 6px 0 0";
function openSettingsSection(text){
 if(M()&&M().openSettings)M().openSettings();
 setTimeout(()=>{const box=document.querySelector("#settingsModal .box");if(!box)return;
  const el=[...box.querySelectorAll(".set-section,.set-row")].find(s=>s.textContent.toLowerCase().includes(text.toLowerCase()));
  if(el){el.scrollIntoView({behavior:"smooth",block:"center"});el.style.outline="2px solid var(--accent)";setTimeout(()=>el.style.outline="",1800)}},350);
}

/* ---------- favorites ---------- */
const favs=()=>new Set(LS.get("mmdh-favorites",[]));
function toggleFav(chatId){const f=favs();f.has(chatId)?f.delete(chatId):f.add(chatId);LS.set("mmdh-favorites",[...f]);return f.has(chatId)}
window.__mmdhFavs=favs;
setInterval(()=>{const box=$("chatMenuModal");if(box&&box.classList.contains("show")&&!$("cmFav")){
 const b=document.createElement("button");b.className="btn2";b.id="cmFav";b.type="button";b.textContent="⭐ Favorites mein daalo / hatao";
 b.onclick=()=>{const t=document.querySelector(".chat-item.active")||document.querySelector("#chatList .chat-item");
   const title=($("chatMenuTitle")||{}).textContent||"";
   const c=(M()&&M().myChats||[]).find(x=>(x.peerName||x.peerUsername)===title);
   if(c){toast2(toggleFav(c.chatId)?"⭐ Favorites mein add ho gaya":"Favorites se hat gaya");box.classList.remove("show");if(M())M().renderChatListFromCache()}};
 const cancel=box.querySelector("[data-close]");if(cancel)cancel.parentNode.insertBefore(b,cancel);else box.querySelector(".box").appendChild(b);
}},900);

/* ---------- sessions / linked devices ---------- */
function deviceInfo(){const ua=navigator.userAgent;
 const kind=/Android/i.test(ua)?"Android phone":/iPhone|iPad/i.test(ua)?"iPhone/iPad":/Windows/i.test(ua)?"Windows computer":/Mac/i.test(ua)?"Mac computer":"Web browser";
 const inApp=!!(window.flutter_inappwebview||/MMDHChatApp/i.test(ua));
 return{kind,inApp,ua:ua.slice(0,140),at:Date.now()};}
async function registerSession(){
 if(!me()||!db())return;
 let sid=LS.get("mmdh-session-id","");if(!sid){sid="s"+Date.now().toString(36)+Math.random().toString(36).slice(2,8);LS.set("mmdh-session-id",sid)}
 const seenKey=me().uid+":"+sid;
 try{
  const ref=db().ref(`users/${me().uid}/sessions/${sid}`);
  const cur=await ref.get();
  if(!cur.exists()&&LS.get("mmdh-session-seen","")===seenKey){
   /* ye device doosri jagah se logout (revoke) ho gaya — session dobara na banao */
   LS.del("mmdh-session-id");LS.del("mmdh-session-seen");LS.del("mmdh-linked-device");
   toast2("🔗 Ye device logout kar diya gaya hai");
   setTimeout(()=>{const b=$("setLogoutBtn");if(b)b.click()},900);
   return;
  }
  const prev=cur.val()||{};
  await ref.set({...deviceInfo(),lastSeen:Date.now(),
    linked:!!(prev.linked||LS.get("mmdh-linked-device",0)),
    linkedAt:prev.linkedAt||LS.get("mmdh-linked-at",0)||undefined,
    firstSeen:prev.firstSeen||Date.now()});
  LS.set("mmdh-session-seen",seenKey);
 }catch(e){}
}
setInterval(registerSession,20000);setTimeout(registerSession,3000);
async function linkedDevices(){
 if(!me())return toast2("Pehle login karein");
 let sessions={};try{const s=await db().ref(`users/${me().uid}/sessions`).get();sessions=s.val()||{}}catch(e){}
 const mySid=LS.get("mmdh-session-id","");
 const rows=Object.entries(sessions).sort((a,b)=>(b[1].lastSeen||0)-(a[1].lastSeen||0)).map(([id,s])=>`
  <div class="wa-row" style="padding:12px 4px"><span class="ric">${s.inApp?"📱":"💻"}</span><span class="grow"><b>${esc(s.kind||"Device")} ${id===mySid?'<small style="color:var(--accent)">· ye device</small>':""}</b>
  <small>${s.inApp?"MMDH Chat app":"Website/browser"}${s.linked?" · 🔗 linked":""} · aakhri dafa ${s.lastSeen?new Date(s.lastSeen).toLocaleString():""}</small></span>
  ${id!==mySid?`<button data-revoke="${esc(id)}" style="${btn2Style}">Logout</button>`:""}</div>`).join("");
 const body=modal("🔗 Linked devices",`<p style="color:var(--muted);line-height:1.65;font-size:14px">Jin devices par aap ka account khula hai, wo yahan dikhte hain. Kisi device ko logout karne se wahan dobara login karna parega.</p>${rows||'<p style="color:var(--muted)">Abhi sirf ye device hai.</p>'}
 <button id="waRevokeAll" style="${btn2Style}">Sab doosre devices logout karo</button>`);
 body.querySelectorAll("[data-revoke]").forEach(b=>b.onclick=async()=>{await db().ref(`users/${me().uid}/sessions/${b.dataset.revoke}`).remove();toast2("✅ Device logout ho gaya");linkedDevices()});
 const all=body.querySelector("#waRevokeAll");if(all)all.onclick=async()=>{for(const id of Object.keys(sessions))if(id!==mySid)await db().ref(`users/${me().uid}/sessions/${id}`).remove();toast2("✅ Sab doosre devices logout ho gaye");linkedDevices()};
}
/* session revoked check: apni session delete ho jaye to logout */
setInterval(registerSession,30000); /* revoke check registerSession ke andar hai */

/* ---------- broadcast lists ---------- */
function userPickerHtml(selected){
 const list=[];if(M())M().usersCache.forEach((u,uid)=>{if(me()&&uid!==me().uid&&u.username&&!/^(test|v13test|statustest|offtest|dptest|link\d{8}$)/i.test(u.username))list.push({uid,u})});
 list.sort((a,b)=>(a.u.displayName||"").localeCompare(b.u.displayName||""));
 return list.map(({uid,u})=>`<label style="display:flex;gap:11px;align-items:center;padding:9px 4px;border-bottom:1px solid rgba(128,128,128,.08);cursor:pointer">
  <input type="checkbox" value="${esc(uid)}" data-un="${esc(u.username)}" data-name="${esc(u.displayName||u.username)}" ${selected&&selected.includes(uid)?"checked":""} style="width:19px;height:19px">
  <span><b>${esc(u.displayName||u.username)}</b><br><small style="color:var(--muted)">@${esc(u.username)}</small></span></label>`).join("")||'<p style="color:var(--muted)">Abhi koi user load nahi hua.</p>';
}
async function broadcastScreen(){
 if(!me())return toast2("Pehle login karein");
 let lists=LS.get("mmdh-broadcasts",[]);
 try{const s=await db().ref(`users/${me().uid}/broadcastLists`).get();if(s.exists()){lists=Object.values(s.val()||{});LS.set("mmdh-broadcasts",lists)}}catch(e){}
 const body=modal("📢 Broadcast lists",`
  <p style="color:var(--muted);font-size:14px;line-height:1.65">Ek message chune hue logon ko alag alag chat mein jayega — group nahi banta, jawab sirf aap ko aayega.</p>
  <div id="bcLists">${lists.map((l,i)=>`<div class="wa-row" style="padding:12px 4px"><span class="ric">📢</span><span class="grow"><b>${esc(l.name)}</b><small>${(l.members||[]).length} log</small></span>
   <button data-bc-send="${i}" style="${btnStyle}">Message bhejo</button><button data-bc-del="${i}" style="${btn2Style}">🗑️</button></div>`).join("")||'<p style="color:var(--muted)">Abhi koi broadcast list nahi hai.</p>'}</div>
  <div class="wa-sec" style="padding-left:0">Nayi list banao</div>
  <input id="bcName" placeholder="List ka naam, e.g. Dost" style="${inpStyle}">
  <div style="max-height:38dvh;overflow-y:auto">${userPickerHtml()}</div>
  <button id="bcCreate" style="${btnStyle}">List banao</button>`);
 const save=async()=>{LS.set("mmdh-broadcasts",lists);try{const obj={};lists.forEach((l,i)=>obj["l"+i]=l);await db().ref(`users/${me().uid}/broadcastLists`).set(obj)}catch(e){}};
 body.querySelector("#bcCreate").onclick=async()=>{
  const name=body.querySelector("#bcName").value.trim();if(!name)return toast2("List ka naam likho");
  const picked=[...body.querySelectorAll("input:checked")].map(i=>({uid:i.value,username:i.dataset.un,name:i.dataset.name}));
  if(!picked.length)return toast2("Kam az kam 1 banda chuno");
  lists.push({name,members:picked,createdAt:Date.now()});await save();toast2("✅ Broadcast list ban gayi");broadcastScreen()};
 body.querySelectorAll("[data-bc-del]").forEach(b=>b.onclick=async()=>{lists.splice(+b.dataset.bcDel,1);await save();broadcastScreen()});
 body.querySelectorAll("[data-bc-send]").forEach(b=>b.onclick=()=>{
  const l=lists[+b.dataset.bcSend];
  const b2=modal("📢 "+l.name,`<p style="color:var(--muted);font-size:14px">${l.members.length} logon ko jayega</p>
   <textarea id="bcText" rows="4" placeholder="Message likho..." style="${inpStyle}"></textarea>
   <button id="bcGo" style="${btnStyle}">Sab ko bhejo</button>`);
  b2.querySelector("#bcGo").onclick=async()=>{
   const text=b2.querySelector("#bcText").value.trim();if(!text)return toast2("Message likho");
   closeModal();let ok=0;
   for(const m of l.members){try{await M().sendPayload({type:"text",text},text,{chatId:M().chatIdFor(me().uid,m.uid),peerUid:m.uid,peerUsername:m.username,peerName:m.name,isGroup:false});ok++}catch(e){}}
   toast2(`✅ Broadcast ${ok}/${l.members.length} logon ko chala gaya`);};
 });
}

/* ---------- events ---------- */
async function eventsScreen(){
 if(!me())return toast2("Pehle login karein");
 let evs=LS.get("mmdh-events",[]);
 try{const s=await db().ref(`users/${me().uid}/events`).get();if(s.exists()){evs=Object.values(s.val()||{});LS.set("mmdh-events",evs)}}catch(e){}
 evs.sort((a,b)=>a.when-b.when);
 const groups=(M()&&M().myChats||[]).filter(c=>c.isGroup);
 const body=modal("📅 Events",`
  ${evs.map((e,i)=>`<div class="wa-row" style="padding:12px 4px"><span class="ric">📅</span><span class="grow"><b>${esc(e.title)}</b>
   <small>${new Date(e.when).toLocaleString()}${e.groupName?" · "+esc(e.groupName):""}${e.when<Date.now()?" · ho gaya":""}</small></span>
   <button data-ev-del="${i}" style="${btn2Style}">🗑️</button></div>`).join("")||'<p style="color:var(--muted)">Abhi koi event nahi hai.</p>'}
  <div class="wa-sec" style="padding-left:0">Naya event</div>
  <input id="evTitle" placeholder="Event ka naam, e.g. Dost ki dawat" style="${inpStyle}">
  <input id="evWhen" type="datetime-local" style="${inpStyle}">
  <select id="evGroup" style="${inpStyle}"><option value="">Group ko khabar na bhejo</option>${groups.map(g=>`<option value="${esc(g.chatId)}" data-name="${esc(g.peerName||"Group")}">${esc(g.peerName||"Group")}</option>`).join("")}</select>
  <button id="evCreate" style="${btnStyle}">Event banao</button>
  <p style="color:var(--muted);font-size:13px">Event se 1 ghanta pehle app khuli ho to yaad dilaya jayega.</p>`);
 const save=async()=>{LS.set("mmdh-events",evs);try{const o={};evs.forEach((e,i)=>o["e"+i]=e);await db().ref(`users/${me().uid}/events`).set(o)}catch(e){}};
 body.querySelector("#evCreate").onclick=async()=>{
  const title=body.querySelector("#evTitle").value.trim(),when=body.querySelector("#evWhen").value;
  if(!title||!when)return toast2("Naam aur time dono likho");
  const sel=body.querySelector("#evGroup"),gid=sel.value,gname=gid?sel.selectedOptions[0].dataset.name:"";
  evs.push({title,when:new Date(when).getTime(),groupId:gid,groupName:gname,reminded:false});await save();
  if(gid){const g=groups.find(x=>x.chatId===gid);if(g)try{await M().sendPayload({type:"text",text:`📅 Event: ${title}\n🕐 ${new Date(when).toLocaleString()}`},"📅 Event: "+title,g)}catch(e){}}
  toast2("✅ Event ban gaya");eventsScreen()};
 body.querySelectorAll("[data-ev-del]").forEach(b=>b.onclick=async()=>{evs.splice(+b.dataset.evDel,1);await save();eventsScreen()});
}
setInterval(()=>{const evs=LS.get("mmdh-events",[]);let changed=false;
 evs.forEach(e=>{if(!e.reminded&&e.when-Date.now()<3600000&&e.when>Date.now()){e.reminded=true;changed=true;toast2("📅 Yaad dehani: "+e.title+" — "+new Date(e.when).toLocaleString());
  if("Notification"in window&&Notification.permission==="granted")try{new Notification("MMDH Chat 📅 Event",{body:e.title})}catch(err){}}});
 if(changed)LS.set("mmdh-events",evs)},60000);

/* ---------- group admin controls ---------- */
async function groupMeta(chatId){try{const s=await db().ref(`chats/${chatId}/meta`).get();return s.val()||{}}catch(e){return{}}}
const isGroupAdmin=(meta)=>!!(me()&&(meta.createdBy===me().uid||(meta.admins&&meta.admins[me().uid])));
async function migrateGroup(oldChat,newMemberUids,meta,note){
 const memberUids=[...new Set(newMemberUids)].sort();
 const groupId="g_"+memberUids.join("_");
 const members={};memberUids.forEach(uid=>{const u=(M().usersCache.get(uid))||(meta.members&&meta.members[uid])||(uid===me().uid?me():{});
  members[uid]={username:u.username||"",displayName:u.displayName||u.username||""}});
 const admins={};Object.keys(meta.admins||{}).forEach(uid=>{if(memberUids.includes(uid))admins[uid]=true});
 if(meta.createdBy&&memberUids.includes(meta.createdBy))admins[meta.createdBy]=true;
 const now=Date.now();
 await db().ref(`chats/${groupId}/meta`).set({name:meta.name||oldChat.peerName,members,admins,createdBy:meta.createdBy||me().uid,createdAt:meta.createdAt||now,onlyAdminsSend:!!meta.onlyAdminsSend,desc:meta.desc||""});
 try{const s=await db().ref(`chats/${oldChat.chatId}/messages`).limitToLast(100).get();const msgs=s.val();
  if(msgs)await db().ref(`chats/${groupId}/messages`).set(msgs)}catch(e){}
 await Promise.all(memberUids.map(uid=>db().ref(`userChats/${uid}/${groupId}`).update(
  {peerUid:"group",peerUsername:"",peerName:meta.name||oldChat.peerName,isGroup:true,members,lastMessage:note,lastTime:now,unread:uid===me().uid?0:1})));
 try{await M().sendPayload({type:"text",text:note},note,{chatId:groupId,peerUid:"group",peerUsername:"",peerName:meta.name||oldChat.peerName,isGroup:true,members})}catch(e){}
 return{chatId:groupId,peerName:meta.name||oldChat.peerName,members,isGroup:true};
}
async function groupAdminScreen(){
 const ac=M()&&M().activeChat;
 if(!ac||!ac.isGroup)return toast2("Pehle group chat kholo");
 const meta=await groupMeta(ac.chatId);
 const members=meta.members||ac.members||{};
 const admin=isGroupAdmin(meta);
 const rows=Object.entries(members).map(([uid,m])=>{
  const isAdm=meta.createdBy===uid||(meta.admins&&meta.admins[uid]);
  return`<div class="wa-row" style="padding:11px 4px"><span class="ric">${isAdm?"👑":"👤"}</span>
   <span class="grow"><b>${esc(m.displayName||m.username)}${uid===me().uid?" (aap)":""}</b><small>@${esc(m.username||"")}${isAdm?" · Admin":""}</small></span>
   ${admin&&uid!==me().uid?`<button data-gadm="${esc(uid)}" style="${btn2Style}">${isAdm?"Admin hatao":"Admin banao"}</button>
   <button data-grem="${esc(uid)}" style="${btn2Style}">Nikalo</button>`:""}</div>`}).join("");
 const body=modal("👥 Group settings — "+(meta.name||ac.peerName),`
  ${admin?`<input id="gName" value="${esc(meta.name||ac.peerName)}" style="${inpStyle}" placeholder="Group ka naam">
  <input id="gDesc" value="${esc(meta.desc||"")}" style="${inpStyle}" placeholder="Group description">
  <label style="display:flex;gap:10px;align-items:center;padding:8px 0"><input type="checkbox" id="gOnlyAdmin" ${meta.onlyAdminsSend?"checked":""} style="width:19px;height:19px"> Sirf admin message bhej sakte hain</label>
  <button id="gSave" style="${btnStyle}">Save karo</button>`:`<p style="color:var(--muted)">${esc(meta.desc||"")} ${meta.onlyAdminsSend?"· Sirf admin message bhej sakte hain":""}</p>`}
  <div class="wa-sec" style="padding-left:0">Members (${Object.keys(members).length})</div>${rows}
  ${admin?`<div class="wa-sec" style="padding-left:0">Member add karo</div>
  <div style="max-height:30dvh;overflow-y:auto">${userPickerHtml(Object.keys(members))}</div>
  <button id="gAdd" style="${btnStyle}">Chune hue add karo</button>`:""}
  <div style="margin-top:14px"><button id="gLeave" style="${btn2Style}">🚪 Group chhor do</button></div>`);
 if(admin){
  body.querySelector("#gSave").onclick=async()=>{
   const name=body.querySelector("#gName").value.trim()||meta.name;
   const patch={name,desc:body.querySelector("#gDesc").value.trim(),onlyAdminsSend:body.querySelector("#gOnlyAdmin").checked};
   await db().ref(`chats/${ac.chatId}/meta`).update(patch);
   await Promise.all(Object.keys(members).map(uid=>db().ref(`userChats/${uid}/${ac.chatId}`).update({peerName:name}).catch(()=>{})));
   toast2("✅ Group settings save ho gayin");closeModal()};
  body.querySelectorAll("[data-gadm]").forEach(b=>b.onclick=async()=>{
   const uid=b.dataset.gadm,on=meta.admins&&meta.admins[uid];
   await db().ref(`chats/${ac.chatId}/meta/admins/${uid}`).set(on?null:true);
   toast2(on?"Admin hat gaya":"👑 Admin ban gaya");groupAdminScreen()});
  body.querySelectorAll("[data-grem]").forEach(b=>b.onclick=async()=>{
   if(!confirm("Is member ko group se nikalna hai?"))return;
   const rest=Object.keys(members).filter(u=>u!==b.dataset.grem);
   const nc=await migrateGroup(ac,rest,meta,"👥 Ek member group se nikala gaya");
   toast2("✅ Member nikal gaya");closeModal();M().openGroup(nc)});
  body.querySelector("#gAdd").onclick=async()=>{
   const picked=[...body.querySelectorAll("input[type=checkbox]:checked")].map(i=>i.value).filter(u=>!members[u]);
   if(!picked.length)return toast2("Naya member chuno");
   const nc=await migrateGroup(ac,[...Object.keys(members),...picked],meta,"👥 Naye members group mein aaye hain — khush amdeed! 🎉");
   toast2("✅ Members add ho gaye");closeModal();M().openGroup(nc)};
 }
 body.querySelector("#gLeave").onclick=async()=>{
  if(!confirm("Group chhorna hai?"))return;
  const rest=Object.keys(members).filter(u=>u!==me().uid);
  if(rest.length>1)await migrateGroup(ac,rest,meta,"👋 "+(me().displayName||me().username)+" ne group chhor diya");
  await db().ref(`userChats/${me().uid}/${ac.chatId}`).remove();
  toast2("Group chhor diya");closeModal();location.reload()};
}
/* only-admins-send guard + group settings button in info modal */
let cachedGroupMeta=null,cachedGroupId=null;
setInterval(async()=>{const ac=M()&&M().activeChat;
 if(ac&&ac.isGroup&&cachedGroupId!==ac.chatId){cachedGroupId=ac.chatId;cachedGroupMeta=await groupMeta(ac.chatId)}
 if(!ac||!ac.isGroup){cachedGroupId=null;cachedGroupMeta=null}},2500);
document.addEventListener("submit",e=>{
 if(e.target&&e.target.id==="composer"){const ac=M()&&M().activeChat;
  if(ac&&ac.isGroup&&cachedGroupMeta&&cachedGroupMeta.onlyAdminsSend&&!isGroupAdmin(cachedGroupMeta)){
   e.preventDefault();e.stopImmediatePropagation();toast2("🔒 Is group mein sirf admin message bhej sakte hain")}}
},true);
setInterval(()=>{const info=$("infoModal");if(info&&info.classList.contains("show")&&M()&&M().activeChat&&M().activeChat.isGroup&&!$("groupAdminBtn")){
 const b=document.createElement("button");b.className="btn2 primary";b.id="groupAdminBtn";b.type="button";b.textContent="👥 Group settings / members";
 b.onclick=()=>{info.classList.remove("show");groupAdminScreen()};
 const box=info.querySelector(".row-btns");if(box)box.prepend(b);
}else if(info&&!info.classList.contains("show")){const b=$("groupAdminBtn");if(b)b.remove()}},800);

/* ---------- status reply ---------- */
setInterval(()=>{const v=$("statusViewer");if(!v||!v.classList.contains("show"))return;
 const uid=M()&&M().statusViewingUid;
 let bar=$("statusReplyBar");
 if(!uid||(me()&&uid===me().uid)){if(bar)bar.style.display="none";return}
 if(!bar){bar=document.createElement("div");bar.id="statusReplyBar";
  bar.style.cssText="display:flex;gap:8px;margin-top:10px";
  bar.innerHTML='<input id="statusReplyInput" placeholder="Status ka jawab likho..." style="flex:1;padding:12px 14px;border-radius:24px;border:1px solid #2a3942;background:var(--panel2);color:var(--text);font-size:15px;outline:none"><button id="statusReplySend" style="background:var(--accent);color:#06281c;border:none;border-radius:50%;width:46px;height:46px;font-size:18px;cursor:pointer">➤</button>';
  const box=v.querySelector(".box");const btns=box.querySelector(".row-btns:last-child");box.insertBefore(bar,btns);
  bar.querySelector("#statusReplySend").onclick=async()=>{
   const inp=bar.querySelector("#statusReplyInput"),text=inp.value.trim();if(!text)return;
   const u=M().usersCache.get(M().statusViewingUid)||{};
   const sp=u.statusPost||{};
   const quote=sp.text?("“"+String(sp.text).slice(0,80)+"”"):sp.image?"📷 Photo status":sp.video?"🎥 Video status":"Status";
   try{await M().sendPayload({type:"text",text:"↩️ Status ka jawab ("+quote+"): "+text},text,
    {chatId:M().chatIdFor(me().uid,M().statusViewingUid),peerUid:M().statusViewingUid,peerUsername:u.username||"",peerName:u.displayName||u.username||"Dost",isGroup:false});
    inp.value="";toast2("✅ Status ka jawab chala gaya");v.classList.remove("show");
    M().openChat(M().statusViewingUid,u.username)}catch(e){toast2("⚠️ Jawab nahi gaya, dobara try karo")}};
 }
 bar.style.display="flex";
},700);

/* ---------- image caption/edit ---------- */
let imgEditState=null;
function openImageEditor(file){
 const url=URL.createObjectURL(file);const img=new Image();
 img.onload=()=>{
  imgEditState={img,rot:0,filter:"none",crop:"orig"};
  const body=modal("🖼️ Photo edit karo",`
   <div style="text-align:center"><canvas id="imgEdCanvas" style="max-width:100%;max-height:46dvh;border-radius:14px"></canvas></div>
   <div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:10px">
    <button data-ed="rot" style="${btn2Style}">🔄 Ghumao</button>
    <button data-ed="crop" style="${btn2Style}">✂️ Crop: Original</button>
    ${[["none","Normal"],["brightness(1.25) saturate(1.3)","Bright"],["sepia(.55) saturate(1.2)","Warm"],["hue-rotate(18deg) saturate(1.15)","Cool"],["grayscale(1)","B&W"]].map(f=>`<button data-filter="${f[0]}" style="${btn2Style}">${f[1]}</button>`).join("")}
   </div>
   <input id="imgEdCaption" placeholder="Caption likho (chaho to)..." style="${inpStyle}">
   <button id="imgEdSend" style="${btnStyle}">Photo bhejo ➤</button>`);
  const draw=()=>{
   const c=body.querySelector("#imgEdCanvas"),ctx=c.getContext("2d");
   const st=imgEditState;let w=img.naturalWidth,h=img.naturalHeight;
   let sx=0,sy=0,sw=w,sh=h;
   if(st.crop==="square"){const s=Math.min(w,h);sx=(w-s)/2;sy=(h-s)/2;sw=sh=s}
   if(st.crop==="43"){const s=Math.min(w,h*4/3);sw=s;sh=s*3/4;sx=(w-sw)/2;sy=(h-sh)/2}
   const scale=Math.min(1,800/Math.max(sw,sh));
   const dw=Math.round(sw*scale),dh=Math.round(sh*scale);
   const swap=st.rot%180!==0;c.width=swap?dh:dw;c.height=swap?dw:dh;
   ctx.filter=st.filter;ctx.save();ctx.translate(c.width/2,c.height/2);ctx.rotate(st.rot*Math.PI/180);
   ctx.drawImage(img,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore();};
  draw();
  body.querySelector('[data-ed="rot"]').onclick=()=>{imgEditState.rot=(imgEditState.rot+90)%360;draw()};
  const cropBtn=body.querySelector('[data-ed="crop"]');
  cropBtn.onclick=()=>{const order=["orig","square","43"];const labels={orig:"Original",square:"Square",43:"4:3"};
   imgEditState.crop=order[(order.indexOf(imgEditState.crop)+1)%3];cropBtn.textContent="✂️ Crop: "+labels[imgEditState.crop];draw()};
  body.querySelectorAll("[data-filter]").forEach(b=>b.onclick=()=>{imgEditState.filter=b.dataset.filter;draw()});
  body.querySelector("#imgEdSend").onclick=async()=>{
   const c=body.querySelector("#imgEdCanvas");
   let data=c.toDataURL("image/jpeg",0.78);
   if(data.length>650000)data=c.toDataURL("image/jpeg",0.6);
   const caption=body.querySelector("#imgEdCaption").value.trim()||($("msgInput")||{}).value?.trim()||"";
   closeModal();
   try{await M().sendPayload({type:"image",image:data,...(caption?{caption}:{})},"📷 Photo");toast2("✅ Photo chali gayi")}
   catch(e){toast2("⚠️ Photo nahi gayi")}};
 };
 img.onerror=()=>toast2("⚠️ Ye photo nahi khuli");
 img.src=url;
}
document.addEventListener("change",e=>{
 if(e.target&&(e.target.id==="photoInput"||e.target.id==="cameraInput")){
  const f=e.target.files&&e.target.files[0];
  if(f&&M()&&M().activeChat&&!LS.get("mmdh-img-edit-off",false)){
   e.stopImmediatePropagation();e.stopPropagation();e.target.value="";
   openImageEditor(f);
  }
 }
},true);

/* ---------- biometric (WebAuthn) + PIN fallback ---------- */
async function biometricSetup(){
 if(!window.PublicKeyCredential||!navigator.credentials){toast2("Is device/browser mein fingerprint unlock nahi hai — PIN lock use karein 🔐");return}
 try{
  const avail=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  if(!avail){toast2("Is device par fingerprint/face unlock available nahi — PIN lock use karein 🔐");return}
  const chal=crypto.getRandomValues(new Uint8Array(32));
  const cred=await navigator.credentials.create({publicKey:{
   challenge:chal,rp:{name:"MMDH Chat",id:location.hostname},
   user:{id:new TextEncoder().encode((me()&&me().username)||"mmdh-user"),name:(me()&&me().username)||"user",displayName:(me()&&me().displayName)||"MMDH User"},
   pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
   authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required"},
   timeout:60000}});
  if(cred){LS.set("mmdh-biometric",1);toast2("👆 Fingerprint/face unlock lag gaya — PIN lock ke saath kaam karega")}
 }catch(e){toast2("⚠️ Fingerprint setup nahi hua — PIN lock use karein")}
}
async function biometricUnlock(){
 try{const chal=crypto.getRandomValues(new Uint8Array(32));
  await navigator.credentials.get({publicKey:{challenge:chal,rpId:location.hostname,userVerification:"required",timeout:60000}});
  return true}catch(e){return false}
}
setInterval(()=>{const lock=$("proPinLock");
 if(lock&&LS.get("mmdh-biometric",0)&&!$("waBioBtn")){
  const b=document.createElement("button");b.id="waBioBtn";b.type="button";b.textContent="👆 Fingerprint / Face se unlock karo";
  b.style.cssText="width:100%;padding:14px;border-radius:14px;background:var(--panel2);color:var(--text);border:1px solid #2a3942;font-size:15px;font-weight:700;margin-top:10px;cursor:pointer";
  b.onclick=async()=>{if(await biometricUnlock())lock.remove();else toast2("⚠️ Fingerprint match nahi hua, PIN likho")};
  const go=lock.querySelector("#proPinGo");if(go)go.insertAdjacentElement("afterend",b);
 }},800);

/* ---------- cloud backup (Firebase opt-in) ---------- */
async function cloudBackupScreen(){
 if(!me())return toast2("Pehle login karein");
 let info=null;try{const s=await db().ref(`users/${me().uid}/cloudBackup`).get();info=s.val()}catch(e){}
 const body=modal("☁️ Cloud backup",`
  <p style="color:var(--muted);line-height:1.65;font-size:14px">Chats ki copy aap ke account mein Firebase par save ho jayegi. Naye phone par login karke restore kar sakenge. Sirf aap ka account isay parh sakta hai.</p>
  <p>${info?("✅ Aakhri backup: "+new Date(info.at).toLocaleString()+" · "+(info.chats||0)+" chats"):"Abhi cloud backup nahi hai."}</p>
  <button id="cbUp" style="${btnStyle}">☁️ Abhi backup karo</button>
  <button id="cbDown" style="${btn2Style}">📥 Cloud se restore karo</button>
  <button id="cbDel" style="${btn2Style}">🗑️ Cloud backup delete karo</button>`);
 body.querySelector("#cbUp").onclick=async()=>{
  try{const cache=JSON.parse(localStorage.getItem("mmdh-offline-cache-v1")||"null");
   const payload={at:Date.now(),version:"2.9.0",chats:(cache&&cache.chats||[]).length,
    data:JSON.stringify({cache,quickReplies:LS.get("mmdh-quick-replies",null),favorites:LS.get("mmdh-favorites",[]),broadcasts:LS.get("mmdh-broadcasts",[]),events:LS.get("mmdh-events",[])})};
   if(payload.data.length>4500000){toast2("⚠️ Backup bohat bara hai — pehle purani media chats saaf karein");return}
   await db().ref(`users/${me().uid}/cloudBackup`).set(payload);
   toast2("✅ Cloud backup ho gaya");cloudBackupScreen();
  }catch(e){toast2("⚠️ Backup nahi hua — internet check karein")}};
 body.querySelector("#cbDown").onclick=async()=>{
  try{const s=await db().ref(`users/${me().uid}/cloudBackup`).get();const v=s.val();
   if(!v||!v.data)return toast2("Cloud par backup nahi mila");
   if(!confirm("Cloud backup restore karna hai? Is phone ki local copy badal jayegi, server chats safe rahenge."))return;
   const d=JSON.parse(v.data);
   if(d.cache)localStorage.setItem("mmdh-offline-cache-v1",JSON.stringify(d.cache));
   if(d.quickReplies)LS.set("mmdh-quick-replies",d.quickReplies);
   if(d.favorites)LS.set("mmdh-favorites",d.favorites);
   if(d.broadcasts)LS.set("mmdh-broadcasts",d.broadcasts);
   if(d.events)LS.set("mmdh-events",d.events);
   toast2("✅ Restore ho gaya — refresh ho raha hai");setTimeout(()=>location.reload(),1100);
  }catch(e){toast2("⚠️ Restore nahi hua")}};
 body.querySelector("#cbDel").onclick=async()=>{if(confirm("Cloud backup delete karna hai?")){await db().ref(`users/${me().uid}/cloudBackup`).remove();toast2("Cloud backup delete ho gaya");cloudBackupScreen()}};
}

/* ---------- payment instructions (no invented number) ---------- */
function paymentScreen(){
 modal("💳 Payment — JazzCash / Easypaisa",`
 <div style="line-height:1.75;font-size:15px">
 <p><b>Subscription:</b> Monthly Rs 299 · Yearly Rs 2,999 <small style="color:var(--muted)">(admin se confirm karein)</small></p>
 <p>1️⃣ Neeche button se admin <b>@mmdhadmin</b> ko message karein ke konsa plan chahiye.</p>
 <p>2️⃣ Admin aap ko <b>JazzCash / Easypaisa number</b> bhejega — <b>usi number par</b> payment karein. Kisi aur number par paisay na bhejein.</p>
 <p>3️⃣ Payment ka screenshot admin ko bhejein.</p>
 <p>4️⃣ Admin premium activate kar dega — ⭐ badge lag jayega aur MMDH AI tez chalega.</p>
 <p style="color:var(--muted);font-size:13.5px">⚠️ Payment number yahan is liye nahi likha ke ghalat number par paisay na chale jayein — number hamesha admin se chat mein confirm karein.</p>
 <button id="payAdminBtn" style="${btnStyle}">💬 Admin ko message karein</button></div>`)
 .querySelector("#payAdminBtn").onclick=()=>{closeModal();location.href="?u=mmdhadmin"};
}

/* ---------- admin panel (mmdhadmin only) ---------- */
async function adminPanel(){
 if(!me()||me().username!=="mmdhadmin")return toast2("Ye sirf admin ke liye hai");
 const body=modal("🛠️ Admin Panel","<p style='color:var(--muted)'>Load ho raha hai...</p>");
 try{
  const [us,rs,ss]=await Promise.all([db().ref("users").get(),db().ref("reports").get(),db().ref("subscriptions").get()]);
  const users=us.val()||{},reports=rs.val()||{},subs=ss.val()||{};
  const list=Object.entries(users).filter(([,u])=>u.username).sort((a,b)=>(b[1].online?1:0)-(a[1].online?1:0));
  const real=list.filter(([,u])=>!/^(test|v13test|statustest|offtest|dptest|link\d{8}$)/i.test(u.username));
  const premium=Object.values(subs).filter(s=>s.until>Date.now()).length;
  body.innerHTML=`
   <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:8px">
    <span style="background:var(--panel2);border-radius:12px;padding:10px 14px"><b>${real.length}</b><br><small style="color:var(--muted)">Asal users</small></span>
    <span style="background:var(--panel2);border-radius:12px;padding:10px 14px"><b>${list.length}</b><br><small style="color:var(--muted)">Kul accounts</small></span>
    <span style="background:var(--panel2);border-radius:12px;padding:10px 14px"><b>${premium}</b><br><small style="color:var(--muted)">Premium active</small></span>
    <span style="background:var(--panel2);border-radius:12px;padding:10px 14px"><b>${Object.keys(reports).length}</b><br><small style="color:var(--muted)">Report hue users</small></span>
   </div>
   <input id="admSearch" placeholder="User search karo..." style="${inpStyle}">
   <div id="admList" style="max-height:46dvh;overflow-y:auto"></div>`;
  const draw=q=>{
   const rows=list.filter(([,u])=>!q||u.username.includes(q)||(u.displayName||"").toLowerCase().includes(q)).slice(0,80).map(([uid,u])=>{
    const rc=Object.keys(reports[uid]||{}).length;
    const sub=subs[uid],prem=sub&&sub.until>Date.now();
    const ban=rc>=50?"1 month band":rc>=30?"10 din band":"";
    return`<div class="wa-row" style="padding:11px 4px"><span class="ric">${u.online?"🟢":"⚪"}</span>
     <span class="grow"><b>${esc(u.displayName||u.username)} ${prem?"⭐":""}</b>
     <small>@${esc(u.username)}${rc?" · ⚠️ "+rc+" reports":""}${ban?" · 🚫 "+ban:""}${prem?" · Premium "+new Date(sub.until).toLocaleDateString()+" tak":""}</small></span>
     <button data-adm-chat="${esc(uid)}" data-un="${esc(u.username)}" style="${btn2Style}">Chat</button>
     <button data-adm-prem="${esc(uid)}" style="${btn2Style}">${prem?"Premium hatao":"⭐ 30 din"}</button></div>`}).join("");
   body.querySelector("#admList").innerHTML=rows||'<p style="color:var(--muted)">Koi user nahi mila.</p>';
   body.querySelectorAll("[data-adm-chat]").forEach(b=>b.onclick=()=>{closeModal();M().openChat(b.dataset.admChat,b.dataset.un)});
   body.querySelectorAll("[data-adm-prem]").forEach(b=>b.onclick=async()=>{
    const uid=b.dataset.admPrem,sub=subs[uid];
    if(sub&&sub.until>Date.now()){await db().ref("subscriptions/"+uid).remove();toast2("Premium hat gaya")}
    else{await db().ref("subscriptions/"+uid).set({plan:"Monthly",until:Date.now()+30*864e5,grantedBy:me().uid,grantedAt:Date.now()});toast2("⭐ Premium de diya (30 din)")}
    adminPanel()});
  };
  draw("");
  body.querySelector("#admSearch").oninput=e=>draw(e.target.value.trim().toLowerCase());
 }catch(e){body.innerHTML='<p style="color:var(--muted)">Admin data load nahi hua — internet check karein.</p>'}
}

/* ---------- lists / parental / accessibility / tones / agents / storage / help / updates / accounts ---------- */
function listsScreen(){
 const favCount=favs().size,bc=LS.get("mmdh-broadcasts",[]);
 const body=modal("📋 Lists",`
  <div class="wa-row" style="padding:12px 4px" id="listFav"><span class="ric">⭐</span><span class="grow"><b>Favorites</b><small>${favCount} chats — chat ko press karke ⭐ se add karo</small></span></div>
  <div class="wa-row" style="padding:12px 4px" id="listBc"><span class="ric">📢</span><span class="grow"><b>Broadcast lists</b><small>${bc.length} lists</small></span></div>
  <div class="wa-row" style="padding:12px 4px" id="listArch"><span class="ric">🗄️</span><span class="grow"><b>Archived chats</b><small>Chat list ke upar Archived se khulti hain</small></span></div>`);
 body.querySelector("#listFav").onclick=()=>{closeModal();const b=document.querySelector('#folderChips [data-folder="favorites"]');if(b)b.click();showTab("chats")};
 body.querySelector("#listBc").onclick=()=>broadcastScreen();
 body.querySelector("#listArch").onclick=()=>{closeModal();showTab("chats");const a=$("archToggle");if(a)a.click();else toast2("Koi archived chat nahi hai")};
}
function parentalScreen(){
 const body=modal("👨‍👩‍👧 Parental controls",`
 <p style="color:var(--muted);line-height:1.65;font-size:14px">Family ke liye safety settings. PIN lock lagane se app khulne par PIN manga jayega.</p>
 ${[["waParPin","App lock PIN lazmi","Har dafa app khulne par PIN"],["waParStatus","Status chhupao","Doosron ke status na dikhein"],["waParSearch","Naye log search band","Username search se naye log na milein"],["waParCall","Call sirf doston se","Sirf chat wale log call kar sakein (guide)"]].map(([id,t,s])=>`
 <div class="wa-row" style="padding:12px 4px"><span class="grow"><b>${t}</b><small>${s}</small></span>
 <input type="checkbox" id="${id}" ${LS.get("mmdh-"+id,false)?"checked":""} style="width:21px;height:21px"></div>`).join("")}
 <button id="parPinBtn" style="${btnStyle}">🔐 PIN lagao / badlo</button>`);
 ["waParPin","waParStatus","waParSearch","waParCall"].forEach(id=>{
  body.querySelector("#"+id).onchange=e=>{LS.set("mmdh-"+id,e.target.checked);applyParental();toast2("✅ Setting save ho gayi")}});
 body.querySelector("#parPinBtn").onclick=()=>{closeModal();openSettingsSection("App lock PIN")};
}
function applyParental(){
 const sr=$("statusRow");if(sr)sr.style.display=LS.get("mmdh-waParStatus",false)?"none":"";
 const si=$("searchInput");if(si&&LS.get("mmdh-waParSearch",false)){si.placeholder="Search band hai (parental controls)";si.disabled=true}
 else if(si){si.disabled=false;si.placeholder=T("search")}
}
function accessibilityScreen(){
 const body=modal("♿ Accessibility",`
 ${[["wa-contrast","Zyada contrast","Text aur lines zyada saaf"],["wa-bigfont","Bara font","Har jagah bara text"],["wa-noanim","Animation kam karo","Harkat wale effects band"]].map(([id,t,s])=>`
 <div class="wa-row" style="padding:12px 4px"><span class="grow"><b>${t}</b><small>${s}</small></span>
 <input type="checkbox" data-acc="${id}" ${LS.get("mmdh-"+id,false)?"checked":""} style="width:21px;height:21px"></div>`).join("")}
 <button id="accFontBtn" style="${btn2Style}">Font size settings kholo</button>`);
 body.querySelectorAll("[data-acc]").forEach(c=>c.onchange=()=>{LS.set("mmdh-"+c.dataset.acc,c.checked);applyAccessibility();toast2("✅ Setting lag gayi")});
 body.querySelector("#accFontBtn").onclick=()=>{closeModal();openSettingsSection("Appearance")};
}
function applyAccessibility(){
 document.documentElement.classList.toggle("wa-contrast",LS.get("mmdh-wa-contrast",false));
 document.documentElement.classList.toggle("wa-bigfont",LS.get("mmdh-wa-bigfont",false));
 document.documentElement.classList.toggle("wa-noanim",LS.get("mmdh-wa-noanim",false));
}
function tonesScreen(){
 const tones=[["default","Default 🔔"],["soft","Soft 🎵"],["pop","Pop 💬"],["bell","Bell 🛎️"],["none","Band 🔇"]];
 const cur=LS.get("mmdh-tones",{msg:"default",group:"default",call:"default"});
 const body=modal("🔔 Notifications",`
 ${[["msg","Message tone"],["group","Group tone"],["call","Call tone"]].map(([k,label])=>`
  <div class="wa-sec" style="padding-left:0">${label}</div>
  <div style="display:flex;gap:7px;flex-wrap:wrap">${tones.map(([v,t])=>`<button data-tone="${k}:${v}" style="${cur[k]===v?btnStyle:btn2Style}">${t}</button>`).join("")}</div>`).join("")}
 <button id="toneTest" style="${btnStyle}">▶️ Tone suno</button>
 <button id="tonePerm" style="${btn2Style}">Notification permission / test</button>`);
 body.querySelectorAll("[data-tone]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.tone.split(":");cur[k]=v;LS.set("mmdh-tones",cur);playTone(v);tonesScreen()});
 body.querySelector("#toneTest").onclick=()=>playTone(cur.msg);
 body.querySelector("#tonePerm").onclick=()=>{closeModal();openSettingsSection("Notification")};
}
function playTone(kind){
 if(kind==="none")return;
 try{const ctx=new(window.AudioContext||window.webkitAudioContext)();
  const notes={default:[880,1174],soft:[523,659],pop:[1046],bell:[1568,2093]}[kind]||[880];
  notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.type="sine";
   g.gain.setValueAtTime(.14,ctx.currentTime+i*.16);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.16+.32);
   o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+i*.16);o.stop(ctx.currentTime+i*.16+.34)});
 }catch(e){}
}
function agentsScreen(){
 const body=modal("🤖 Agents — MMDH AI",`
 <p style="color:var(--muted);line-height:1.65;font-size:14px">MMDH AI chat list ke upar hai. Jawab ka style yahan se chunein.</p>
 <div class="wa-sec" style="padding-left:0">Jawab ka style</div>
 <div style="display:flex;gap:7px;flex-wrap:wrap">${[["friendly","😊 Dostana"],["short","⚡ Chhota jawab"],["detail","📚 Tafseel se"]].map(([v,t])=>`<button data-agent="${v}" style="${LS.get("mmdh-ai-style","friendly")===v?btnStyle:btn2Style}">${t}</button>`).join("")}</div>
 <div class="wa-row" style="padding:12px 4px"><span class="grow"><b>Emoji zyada</b><small>Jawab mein zyada emoji</small></span>
 <input type="checkbox" id="aiEmoji" ${LS.get("mmdh-ai-emoji",true)?"checked":""} style="width:21px;height:21px"></div>
 <button id="aiOpen" style="${btnStyle}">💬 MMDH AI se chat karo</button>
 <button id="aiClear" style="${btn2Style}">🗑️ AI chat history saaf karo</button>`);
 body.querySelectorAll("[data-agent]").forEach(b=>b.onclick=()=>{LS.set("mmdh-ai-style",b.dataset.agent);toast2("✅ AI style save ho gaya");agentsScreen()});
 body.querySelector("#aiEmoji").onchange=e=>LS.set("mmdh-ai-emoji",e.target.checked);
 body.querySelector("#aiOpen").onclick=()=>{closeModal();showTab("chats");const r=$("aiRow");if(r)r.click();else toast2("Chat list ke upar MMDH AI hai")};
 body.querySelector("#aiClear").onclick=()=>{Object.keys(localStorage).filter(k=>k.toLowerCase().includes("ai")&&k.includes("histor")).forEach(k=>localStorage.removeItem(k));toast2("✅ AI history saaf ho gayi")};
}
async function storageDataScreen(){
 let est="";try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();est=((e.usage||0)/1048576).toFixed(1)+" MB istemal ho raha hai"}}catch(e){}
 const cache=LS.get("mmdh-offline-cache-v1",null);const chats=(cache&&cache.chats)||[];
 const msgs=chats.reduce((a,c)=>a+((c.messages||[]).length),0);
 const body=modal("💾 Storage and data",`
 <p style="line-height:1.7">${esc(est)}<br>${chats.length} chats, ${msgs} messages is phone par save hain.</p>
 <div class="wa-row" style="padding:12px 4px"><span class="grow"><b>Media auto-download</b><small>Band karo to photo tap par saaf dikhegi</small></span>
 <input type="checkbox" id="sdMedia" ${LS.get("mmdh-media-auto",true)?"checked":""} style="width:21px;height:21px"></div>
 <div class="wa-row" style="padding:12px 4px"><span class="grow"><b>Photo bhejne se pehle edit</b><small>Caption, crop, filter wala screen</small></span>
 <input type="checkbox" id="sdEdit" ${!LS.get("mmdh-img-edit-off",false)?"checked":""} style="width:21px;height:21px"></div>
 <button id="sdCloud" style="${btnStyle}">☁️ Cloud backup</button>
 <button id="sdSettings" style="${btn2Style}">Storage settings kholo</button>`);
 body.querySelector("#sdMedia").onchange=e=>{LS.set("mmdh-media-auto",e.target.checked);toast2("✅ Setting save ho gayi")};
 body.querySelector("#sdEdit").onchange=e=>{LS.set("mmdh-img-edit-off",!e.target.checked);toast2("✅ Setting save ho gayi")};
 body.querySelector("#sdCloud").onclick=()=>cloudBackupScreen();
 body.querySelector("#sdSettings").onclick=()=>{closeModal();openSettingsSection("Storage")};
}
function helpScreen(){
 const body=modal("❓ Help and feedback",`
 ${[["📖","Help center — app guide","MMDH AI se poochho, step-by-step batayega","helpAi"],
    ["💬","Admin se rabta","@mmdhadmin ko message karo","helpAdmin"],
    ["🛡️","Privacy Policy","Aap ka data kaise safe hai","helpPrivacy"],
    ["📜","Terms of Use","App ke qawaneen","helpTerms"],
    ["🐞","Masla report karo","Admin ko masla batao","helpBug"]].map(([ic,t,s,id])=>`
 <div class="wa-row" style="padding:12px 4px" id="${id}"><span class="ric">${ic}</span><span class="grow"><b>${t}</b><small>${s}</small></span></div>`).join("")}`);
 body.querySelector("#helpAi").onclick=()=>{closeModal();showTab("chats");const r=$("aiRow");if(r)r.click()};
 body.querySelector("#helpAdmin").onclick=()=>{closeModal();location.href="?u=mmdhadmin"};
 body.querySelector("#helpBug").onclick=()=>{closeModal();location.href="?u=mmdhadmin"};
 body.querySelector("#helpPrivacy").onclick=()=>{closeModal();openSettingsSection("Privacy Policy")};
 body.querySelector("#helpTerms").onclick=()=>{closeModal();openSettingsSection("Terms")};
}
async function updatesScreen(){
 const body=modal("🔄 App updates","<p style='color:var(--muted)'>Check ho raha hai...</p>");
 let latest="2.9.0";try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});const j=await r.json();latest=j.version||latest}catch(e){}
 body.innerHTML=`<p style="line-height:1.75">Is waqt version: <b>2.9.0</b><br>Latest version: <b>${esc(latest)}</b></p>
 ${latest!=="2.9.0"?'<p>✨ Naya update aa gaya hai!</p><button id="updGo" style="'+btnStyle+'">Abhi update karo</button>':'<p style="color:var(--accent)">✅ Aap latest version par hain</p>'}
 <p style="color:var(--muted);font-size:13.5px;line-height:1.65">Har upgrade app mein khud automatic aa jata hai — naya APK dobara lagane ki zaroorat nahi.</p>
 <button id="updDl" style="${btn2Style}">📱 Android app download</button>`;
 const go=body.querySelector("#updGo");if(go)go.onclick=()=>location.reload();
 body.querySelector("#updDl").onclick=()=>window.open("https://github.com/abdulmananuiy/mmdh-chat/releases/download/v2.3.0/mmdh-chat.apk","_blank");
}
function languageScreen(){
 const body=modal("🌐 App language",`
 ${[["roman","Roman Urdu","Urdu English harfon mein"],["en","English","English language"],["urdu","اردو","اردو رسم الخط"]].map(([v,t,s])=>`
 <div class="wa-row" style="padding:12px 4px" data-lang="${v}"><span class="ric">${lang()===v?"✅":"🌐"}</span><span class="grow"><b>${t}</b><small>${s}</small></span></div>`).join("")}
 <p style="color:var(--muted);font-size:13px">Home, tabs aur menu ki language badal jayegi.</p>`);
 body.querySelectorAll("[data-lang]").forEach(r=>r.onclick=()=>{LS.set("mmdh-lang",r.dataset.lang);applyLang();buildHome();toast2("✅ Language lag gayi");languageScreen()});
}
function inviteFriend(){
 const link=location.origin+location.pathname+(me()?"?u="+me().username:"");
 const text="MMDH Chat par mujh se chat karo 😊 Username se signup hota hai, phone number nahi chahiye: "+link;
 if(navigator.share)navigator.share({title:"MMDH Chat",text,url:link}).catch(()=>{});
 else if(navigator.clipboard)navigator.clipboard.writeText(text).then(()=>toast2("📋 Invite link copy ho gaya — dost ko bhej do"));
 else prompt("Invite link copy karo:",text);
}
function moodScreen(){
 const cur=LS.get("mmdh-mood","Current mood 😊");
 const body=modal("😊 Current mood",`
 <div style="display:flex;gap:7px;flex-wrap:wrap">${["😊 Khush","😎 Cool","💼 Kaam mein","🎧 Music","😴 Neend aa rahi","🙏 Alhamdulillah","🔥 Busy","💚 Family time"].map(m=>`<button data-mood="${m}" style="${btn2Style}">${m}</button>`).join("")}</div>
 <input id="moodText" value="${esc(cur)}" maxlength="60" style="${inpStyle}" placeholder="Apna mood likho...">
 <button id="moodSave" style="${btnStyle}">Save karo</button>`);
 body.querySelectorAll("[data-mood]").forEach(b=>b.onclick=()=>{body.querySelector("#moodText").value=b.dataset.mood});
 body.querySelector("#moodSave").onclick=async()=>{
  const v=body.querySelector("#moodText").value.trim()||"Current mood 😊";
  LS.set("mmdh-mood",v);
  if(me()&&db())try{await db().ref(`users/${me().uid}/mood`).set(v)}catch(e){}
  const mb=$("moodBubble");if(mb)mb.textContent=v;
  toast2("✅ Mood lag gaya");closeModal()};
}

/* ---------- read all / status privacy ---------- */
async function readAll(){
 if(!me()||!db())return;
 const chats=(M()&&M().myChats)||[];let n=0;
 for(const c of chats)if(c.unread>0){try{await db().ref(`userChats/${me().uid}/${c.chatId}/unread`).set(0);n++}catch(e){}}
 toast2(n?`✅ ${n} chats read mark ho gayin`:"Sab pehle se read hain 😊");
}
function statusPrivacyScreen(){
 const body=modal("👁️ Status privacy",`
 <p style="color:var(--muted);line-height:1.65;font-size:14px">Status lagate waqt chunein ke kon dekhe: sab ko, kuch se chhupao, ya sirf chune hue log.</p>
 <button id="spOpen" style="${btnStyle}">Status lagao / privacy chuno</button>`);
 body.querySelector("#spOpen").onclick=()=>{closeModal();const b=$("myStatusItem");if(b)b.click();else toast2("Chat list ke upar My status par tap karein")};
}

/* ---------- panels: Updates / Communities / Calls / You ---------- */
function panel(id,title,html){
 let p=$(id);
 if(!p){p=document.createElement("div");p.id=id;p.className="wa-panel";document.body.appendChild(p)}
 p.innerHTML=`<div class="ph"><h2>${title}</h2></div><div class="pbody">${html}</div>`;
 return p;
}
function updatesPanel(){
 const users=[];if(M())M().usersCache.forEach((u,uid)=>{if(u.statusPost&&u.statusPost.time>Date.now()-864e5)users.push({uid,u})});
 const channels=[];if(M())M().usersCache.forEach((u,uid)=>{if(u.channel&&u.channel.name)channels.push({uid,u})});
 const p=panel("panelUpdates","Updates",`
  <div class="wa-sec">Status</div>
  <div class="wa-row" id="upMyStatus"><span class="ric">➕</span><span class="grow"><b>My status</b><small>Status lagao ya dekho ke kis kis ne dekha</small></span></div>
  ${users.filter(x=>!me()||x.uid!==me().uid).map(({uid,u})=>`
   <div class="wa-row" data-up-status="${esc(uid)}"><span class="ric">🟢</span><span class="grow"><b>${esc(u.displayName||u.username)}</b>
   <small>@${esc(u.username)} · ${new Date(u.statusPost.time).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</small></span></div>`).join("")||'<p style="color:var(--muted);padding:6px 18px">Abhi kisi ka status nahi hai.</p>'}
  <div class="wa-sec">Channels</div>
  ${channels.map(({uid,u})=>`<div class="wa-row" data-up-chan="${esc(uid)}"><span class="ric">📢</span><span class="grow"><b>${esc(u.channel.name)}</b><small>@${esc(u.username)} ka channel</small></span></div>`).join("")||'<p style="color:var(--muted);padding:6px 18px">Abhi koi channel nahi hai.</p>'}
  <div class="wa-row" id="upNewChan"><span class="ric">➕</span><span class="grow"><b>Channel banao</b><small>Apna channel shuru karo</small></span></div>`);
 p.querySelector("#upMyStatus").onclick=()=>{showTab("chats");const b=$("myStatusItem");if(b)b.click()};
 p.querySelectorAll("[data-up-status]").forEach(r=>r.onclick=()=>{showTab("chats");
   const items=document.querySelectorAll("#statusRow .status-item");let done=false;
   items.forEach(it=>{if(!done&&it.textContent.includes((M().usersCache.get(r.dataset.upStatus)||{}).displayName||"@@")){it.click();done=true}});
   if(!done)toast2("Status chat list ke upar wali row se khulega")});
 p.querySelectorAll("[data-up-chan]").forEach(r=>r.onclick=()=>{const c=(M().myChats||[]).find(x=>x.isChannel&&x.peerUid===r.dataset.upChan);
   showTab("chats");if(c){const el=document.querySelector(`#chatList [data-chat="${c.chatId}"]`);if(el)el.click()}else toast2("Channel chat list mein milega")});
 p.querySelector("#upNewChan").onclick=()=>{showTab("chats");const b=$("newChannelBtn");if(b)b.click()};
}
function communitiesPanel(){
 const comms=(M()&&M().myChats||[]).filter(c=>c.isCommunity);
 const groups=(M()&&M().myChats||[]).filter(c=>c.isGroup);
 const p=panel("panelCommunities","Communities",`
  <div class="wa-row" id="comNew"><span class="ric">🏘️</span><span class="grow"><b>Nayi community banao</b><small>Groups ko ek jagah jodo, announcement bhejo</small></span></div>
  <div class="wa-sec">Meri communities</div>
  ${comms.map(c=>`<div class="wa-row" data-com="${esc(c.chatId)}"><span class="ric">🏘️</span><span class="grow"><b>${esc(c.peerName||"Community")}</b><small>${esc(c.lastMessage||"")}</small></span></div>`).join("")||'<p style="color:var(--muted);padding:6px 18px">Abhi koi community nahi hai.</p>'}
  <div class="wa-sec">Groups</div>
  ${groups.map(c=>`<div class="wa-row" data-grp="${esc(c.chatId)}"><span class="ric">👥</span><span class="grow"><b>${esc(c.peerName||"Group")}</b><small>${esc(c.lastMessage||"")}</small></span>${c.unread?`<span class="badge">${c.unread}</span>`:""}</div>`).join("")||'<p style="color:var(--muted);padding:6px 18px">Abhi koi group nahi hai.</p>'}`);
 p.querySelector("#comNew").onclick=()=>{showTab("chats");const b=$("newCommunityBtn");if(b)b.click()};
 const openById=id=>{showTab("chats");const el=document.querySelector(`#chatList [data-chat="${id}"]`);if(el)el.click();else toast2("Chat list se kholo")};
 p.querySelectorAll("[data-com]").forEach(r=>r.onclick=()=>openById(r.dataset.com));
 p.querySelectorAll("[data-grp]").forEach(r=>r.onclick=()=>openById(r.dataset.grp));
}
function callsPanel(){
 const cache=LS.get("mmdh-offline-cache-v1",null);const chats=(cache&&cache.chats)||[];
 let calls=[];
 chats.forEach(c=>{(c.messages||[]).forEach(m=>{if(m.type==="call")calls.push({chat:c,m})})});
 calls.sort((a,b)=>(b.m.time||0)-(a.m.time||0));
 const fmtD=s=>{s=Math.round(s||0);return s>=60?Math.floor(s/60)+" minute "+(s%60)+" second":s+" second"};
 const p=panel("panelCalls","Calls",`
  <div class="wa-row" id="callNew"><span class="ric">📞</span><span class="grow"><b>Nayi call karo</b><small>Chat kholo, upar phone/video button dabao</small></span></div>
  <div class="wa-sec">Call history</div>
  ${calls.slice(0,60).map(({chat,m})=>{
    const mine=me()&&m.sender===me().uid;
    const label=m.callStatus==="answered"?(mine?"Aap ne call ki":"Call aayi")+" · "+fmtD(m.duration)
      :m.callStatus==="rejected"?"Call reject ki":mine?"No answer":"Missed call";
    return`<div class="wa-row" data-call-chat="${esc(chat.chatId||"")}"><span class="ric">${m.callType==="video"?"🎥":"📞"}</span>
     <span class="grow"><b style="${m.callStatus!=="answered"&&!mine?"color:#f15c6d":""}">${esc(chat.peerName||chat.peerUsername||"Chat")}</b>
     <small>${label} · ${m.time?new Date(m.time).toLocaleString():""}</small></span></div>`}).join("")
   ||'<p style="color:var(--muted);padding:6px 18px">Abhi koi call history is phone par nahi hai. Call karne ke baad yahan dikhegi.</p>'}`);
 p.querySelector("#callNew").onclick=()=>{showTab("chats");toast2("Chat kholo, upar 📞 ya 🎥 dabao")};
 p.querySelectorAll("[data-call-chat]").forEach(r=>r.onclick=()=>{showTab("chats");
   const el=document.querySelector(`#chatList [data-chat="${r.dataset.callChat}"]`);if(el)el.click()});
}
function youPanel(){
 const m=me()||{};
 const photo=m.photo?`<img src="${esc(m.photo)}" alt="">`:esc((m.displayName||m.username||"M")[0].toUpperCase());
 const row=(ic,t,s,act)=>`<div class="wa-row" data-you="${act}"><span class="ric">${ic}</span><span class="grow"><b>${t}</b><small>${s}</small></span></div>`;
 const p=panel("panelYou","",`
  <div id="youCover"><div class="cov-btns">
   <button id="youSearchBtn" title="Search">🔍</button>
   <button id="youShareBtn" title="Share profile">📤</button>
   <button id="youEditBtn" title="Profile edit karo">✏️</button></div></div>
  <div id="youHead">
   <div id="moodBubble">${esc(LS.get("mmdh-mood","Current mood 😊"))}</div>
   <div id="youAvatar">${photo}</div>
   <div id="youName">${esc(m.displayName||m.username||"MMDH Chat")}</div>
   <div id="youUser">@${esc(m.username||"")}${m.about?" · "+esc(m.about):""}</div>
  </div>
  <div style="margin-top:14px">
  ${row("⭐","Subscriptions","Premium benefits, plan aur payment","subs")}
  ${row("🔗","Linked devices","Jin devices par account khula hai","linked")}
  ${row("🔐","Account","Security, password, PIN, fingerprint","account")}
  ${row("🛡️","Privacy","Blocked, disappearing, online/last seen","privacy")}
  ${row("📋","Lists","Favorites aur broadcast lists","lists")}
  ${row("💬","Chats","History, backup, cloud backup","chats")}
  ${row("🎨","Appearance","Theme, wallpaper, accent color","appearance")}
  ${row("📢","Broadcasts","Ek message bohat logon ko","broadcast")}
  ${row("📅","Events","Event banao, yaad dehani pao","events")}
  ${row("🔔","Notifications","Message, group aur call tones","notif")}
  ${row("🤖","Agents","MMDH AI settings","agents")}
  ${row("💾","Storage and data","Network usage, auto-download","storage")}
  ${row("👨‍👩‍👧","Parental controls","Family settings, PIN se chat lock","parental")}
  ${row("♿","Accessibility","Contrast, animation kam, bara font","access")}
  ${row("🌐","App language","Roman Urdu / English / اردو","language")}
  ${row("❓","Help and feedback","Help center, admin se rabta, privacy","help")}
  ${row("👥","Invite a friend","Dost ko MMDH Chat par bulao","invite")}
  ${row("🔄","App updates","Version check karo","updates")}
  ${row("🔀","Accounts Center","Account switch karo","accounts")}
  ${me()&&me().username==="mmdhadmin"?row("🛠️","Admin Panel","Users, premium, reports","admin"):""}
  ${row("ℹ️","About","MMDH Chat v2.9.0 · MMDH","about")}
  <div class="wa-row" data-you="logout"><span class="ric">🚪</span><span class="grow"><b style="color:#f15c6d">${T("logout")}</b><small>Is device se logout karo</small></span></div>
  </div><div style="height:30px"></div>`);
 p.querySelector(".ph").style.display="none";
 p.querySelector("#moodBubble").onclick=moodScreen;
 p.querySelector("#youAvatar").onclick=()=>{showTab("chats");if(M())M().openSettings();setTimeout(()=>{const b=$("setPhotoBtn")||document.querySelector("#settingsModal .btn2");},300)};
 p.querySelector("#youEditBtn").onclick=()=>{showTab("chats");if(M())M().openSettings()};
 p.querySelector("#youShareBtn").onclick=inviteFriend;
 p.querySelector("#youSearchBtn").onclick=()=>{showTab("chats");const si=$("searchInput");if(si)si.focus()};
 const acts={
  subs:()=>{const b=modal("⭐ Subscriptions",`<p style="line-height:1.75">Monthly <b>Rs 299</b> · Yearly <b>Rs 2,999</b> <small style="color:var(--muted)">(admin se confirm karein)</small><br>
   Benefits: ⭐ premium badge, MMDH AI tez aur zyada, pehle naye features.</p>
   <button id="subPay" style="${btnStyle}">💳 Payment ka tareeqa</button>
   <button id="subSet" style="${btn2Style}">Subscription settings</button>`);
   b.querySelector("#subPay").onclick=paymentScreen;
   b.querySelector("#subSet").onclick=()=>{closeModal();openSettingsSection("Subscription")}},
  linked:linkedDevices,
  account:()=>{const b=modal("🔐 Account",`
   ${[["🔑","Password badlo","pw"],["🔐","App lock PIN","pin"],["👆","Fingerprint / Face unlock lagao","bio"],["🗑️","Account delete request","del"]].map(([ic,t,id])=>`
   <div class="wa-row" style="padding:12px 4px" id="acc-${id}"><span class="ric">${ic}</span><span class="grow"><b>${t}</b></span></div>`).join("")}`);
   b.querySelector("#acc-pw").onclick=()=>{closeModal();openSettingsSection("Password")};
   b.querySelector("#acc-pin").onclick=()=>{closeModal();openSettingsSection("App lock PIN")};
   b.querySelector("#acc-bio").onclick=biometricSetup;
   b.querySelector("#acc-del").onclick=()=>{closeModal();openSettingsSection("Account delete")}},
  privacy:()=>{closeModal();openSettingsSection("Privacy")},
  lists:listsScreen,
  chats:()=>{const b=modal("💬 Chats",`
   ${[["💾","Backup export / import","bk"],["☁️","Cloud backup","cb"],["⭐","Starred messages","st"],["🔍","Sab chats mein search","gs"]].map(([ic,t,id])=>`
   <div class="wa-row" style="padding:12px 4px" id="ch-${id}"><span class="ric">${ic}</span><span class="grow"><b>${t}</b></span></div>`).join("")}`);
   b.querySelector("#ch-bk").onclick=()=>{closeModal();openSettingsSection("Backup")};
   b.querySelector("#ch-cb").onclick=cloudBackupScreen;
   b.querySelector("#ch-st").onclick=()=>{closeModal();openSettingsSection("Starred")};
   b.querySelector("#ch-gs").onclick=()=>{closeModal();openSettingsSection("Sab chats")}},
  appearance:()=>{closeModal();openSettingsSection("Appearance")},
  broadcast:broadcastScreen,events:eventsScreen,notif:tonesScreen,agents:agentsScreen,
  storage:storageDataScreen,parental:parentalScreen,access:accessibilityScreen,
  language:languageScreen,help:helpScreen,invite:inviteFriend,updates:updatesScreen,
  accounts:()=>{closeModal();openSettingsSection("Accounts")},
  admin:adminPanel,
  about:()=>modal("ℹ️ About",`<p style="line-height:1.8"><b>MMDH Chat v2.9.0</b><br>MANAN &amp; MEDIA DIGITAL HUB (MMDH)<br>
   Username chat · Calls · Status · Groups · Channels · MMDH AI<br>Support: app mein @mmdhadmin<br>
   <a href="privacy.html" target="_blank" style="color:var(--accent)">Privacy Policy</a> · <a href="terms.html" target="_blank" style="color:var(--accent)">Terms</a></p>`),
  logout:()=>{if(confirm("Logout karna hai?")){const b=$("setLogoutBtn");if(b)b.click();else location.reload()}}
 };
 p.querySelectorAll("[data-you]").forEach(r=>r.onclick=()=>{const f=acts[r.dataset.you];if(f)f()});
}

/* ---------- home top bar + menu + bottom nav ---------- */
let currentTab="chats";
function showTab(tab){
 currentTab=tab;
 document.querySelectorAll("#waNav button").forEach(b=>b.classList.toggle("sel",b.dataset.tab===tab));
 ["panelUpdates","panelCommunities","panelCalls","panelYou"].forEach(id=>{const p=$(id);if(p)p.classList.remove("open")});
 if(tab==="updates"){updatesPanel();$("panelUpdates").classList.add("open")}
 if(tab==="communities"){communitiesPanel();$("panelCommunities").classList.add("open")}
 if(tab==="calls"){callsPanel();$("panelCalls").classList.add("open")}
 if(tab==="you"){youPanel();$("panelYou").classList.add("open")}
 const fab=$("newChatFab");if(fab)fab.style.display=tab==="chats"?"":"none";
}
function buildHome(){
 const sidebar=$("sidebar");if(!sidebar)return;
 if(!$("waTop")){
  const top=document.createElement("div");top.id="waTop";
  top.innerHTML=`<h1>MMDH Chat</h1>
   <button class="icon-btn" id="waCamBtn" title="Camera / status">📷</button>
   <button class="icon-btn" id="waMenuBtn" title="Menu">⋮</button>`;
  sidebar.prepend(top);
  const menu=document.createElement("div");menu.id="waMenu";
  menu.innerHTML=`
   <button data-menu="group">👥 <span data-i18n="newGroup">New group</span></button>
   <button data-menu="community">🏘️ <span data-i18n="newCommunity">New community</span></button>
   <button data-menu="broadcast">📢 <span data-i18n="broadcast">Broadcast lists</span></button>
   <button data-menu="linked">🔗 <span data-i18n="linked">Linked devices</span></button>
   <button data-menu="starred">⭐ <span data-i18n="starred">Starred</span></button>
   <button data-menu="readall">✓✓ <span data-i18n="readAll">Read all</span></button>
   <button data-menu="statusprivacy">👁️ <span data-i18n="statusPrivacy">Status privacy</span></button>
   <button data-menu="events">📅 <span data-i18n="events">Events</span></button>
   <button data-menu="users">👤 Sab Users</button>
   <button data-menu="settings">⚙️ <span data-i18n="settings">Settings</span></button>`;
  document.body.appendChild(menu);
  top.querySelector("#waMenuBtn").onclick=e=>{e.stopPropagation();menu.classList.toggle("open")};
  document.addEventListener("click",e=>{if(!menu.contains(e.target))menu.classList.remove("open")});
  top.querySelector("#waCamBtn").onclick=()=>{const b=$("myStatusItem");if(b)b.click();else toast2("Status lagane ke liye My status par tap karein")};
  menu.querySelectorAll("[data-menu]").forEach(b=>b.onclick=()=>{
   menu.classList.remove("open");const k=b.dataset.menu;
   if(k==="group")$("newGroupBtn")&&$("newGroupBtn").click();
   else if(k==="community")$("newCommunityBtn")&&$("newCommunityBtn").click();
   else if(k==="broadcast")broadcastScreen();
   else if(k==="linked")linkedDevices();
   else if(k==="starred")openSettingsSection("Starred");
   else if(k==="readall")readAll();
   else if(k==="statusprivacy")statusPrivacyScreen();
   else if(k==="events")eventsScreen();
   else if(k==="users"){const u=document.querySelector('#folderChips [data-folder="users"]');if(u)u.click()}
   else if(k==="settings"&&M())M().openSettings();
  });
 }
 /* search icon + AI button */
 const sw=document.querySelector(".search-wrap");
 if(sw&&!$("waSearchIc")){
  const ic=document.createElement("span");ic.id="waSearchIc";ic.textContent="🔍";sw.appendChild(ic);
  const ai=document.createElement("button");ai.id="waAiBtn";ai.type="button";ai.textContent="✨ AI";
  ai.title="MMDH AI se poochhein";
  ai.onclick=()=>{const r=$("aiRow");if(r)r.click();else toast2("Chat list ke upar MMDH AI hai")};
  sw.appendChild(ai);
 }
 /* FAB + */
 const fab=$("newChatFab");if(fab){fab.textContent="+";fab.title="Nayi chat"}
 /* bottom nav */
 if(!$("waNav")){
  const nav=document.createElement("nav");nav.id="waNav";
  nav.innerHTML=[["chats","💬"],["updates","⭕"],["communities","👥"],["calls","📞"],["you","👤"]]
   .map(([t,ic])=>`<button type="button" data-tab="${t}" class="${t==="chats"?"sel":""}"><span class="ic">${ic}</span><span data-i18n="${t}">${T(t)}</span>${t==="chats"?'<span class="nbadge" id="waUnreadBadge" style="display:none"></span>':""}</button>`).join("");
  document.body.appendChild(nav);
  nav.querySelectorAll("button").forEach(b=>b.onclick=()=>showTab(b.dataset.tab));
 }
 applyLang();applyParental();
}
/* nav visibility + unread counts + chat-open state */
setInterval(()=>{
 const app=$("app"),nav=$("waNav");
 const loggedIn=app&&!app.classList.contains("hidden");
 if(nav)nav.classList.toggle("show",!!loggedIn);
 document.body.classList.toggle("chat-open-nav",!!(app&&app.classList.contains("chat-open")&&innerWidth<900));
 const chats=(M()&&M().myChats)||[];
 const unread=chats.reduce((a,c)=>a+(c.unread||0),0);
 const badge=$("waUnreadBadge");
 if(badge){badge.style.display=unread?"":"none";badge.textContent=unread>99?"99+":unread}
 const chip=document.querySelector('#folderChips [data-folder="unread"]');
 if(chip)chip.childNodes[0].textContent=T("unread")+(unread?" ("+unread+")":"")+" ";
 if(loggedIn&&!$("waTop"))buildHome();
},900);
buildHome();applyAccessibility();
window.__mmdhLaunch2={showTab,broadcastScreen,eventsScreen,linkedDevices,adminPanel,groupAdminScreen,paymentScreen,cloudBackupScreen};
})();
