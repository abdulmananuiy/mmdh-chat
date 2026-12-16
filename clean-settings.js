/* ===== MMDH Chat v3.0.0 — Clean Settings (WhatsApp style, additive) ===== */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const M=()=>window.MMDH||null, me=()=>(M()&&M().me)||null, db=()=>(M()&&M().db)||null;
function toast(m){if(M()&&M().toast)M().toast(m);else{const t=$("toast");if(t){t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3000)}}}
const css=document.createElement("style");css.textContent=`
#cleanSettings{position:fixed;inset:0;z-index:95;background:var(--bg);display:none;overflow-y:auto}
#cleanSettings.open{display:block}
#cleanSettings .cs-wrap{max-width:640px;margin:0 auto;padding-bottom:44px}
.cs-head{position:sticky;top:0;background:var(--bg);z-index:3;padding:14px 18px 8px;display:flex;align-items:center;gap:16px}
.cs-head button{background:none;border:none;color:var(--text);font-size:23px;cursor:pointer;padding:2px}
.cs-head h2{margin:0;font-size:22px;font-weight:700;flex:1}
.cs-search{margin:4px 18px 10px;background:var(--panel2);border-radius:26px;display:flex;align-items:center;gap:9px;padding:11px 16px;color:var(--muted)}
.cs-search input{flex:1;background:none;border:none;outline:none;color:var(--text);font-size:16px}
.cs-profile{display:flex;align-items:center;gap:16px;padding:14px 18px 6px;cursor:pointer}
.cs-avatar{width:64px;height:64px;border-radius:50%;background:#128c7e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:27px;font-weight:800;overflow:hidden;flex-shrink:0}
.cs-avatar img{width:100%;height:100%;object-fit:cover}
.cs-profile .grow{flex:1;min-width:0}.cs-profile b{font-size:20px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cs-profile small{color:var(--muted);font-size:14px}
.cs-iconbtn{width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(128,128,128,.4);background:none;color:var(--accent);font-size:19px;cursor:pointer;flex-shrink:0}
.cs-userpill{display:inline-flex;gap:7px;align-items:center;margin:6px 18px 12px 98px;background:var(--panel2);border:1px solid rgba(128,128,128,.25);color:var(--accent);border-radius:20px;padding:6px 14px;font-size:14px;font-weight:700;cursor:pointer}
.cs-row{display:flex;align-items:center;gap:20px;padding:16px 20px;cursor:pointer}
.cs-row:hover{background:var(--panel2)}
.cs-row .ic{font-size:22px;width:28px;text-align:center;flex-shrink:0;color:var(--muted)}
.cs-row .grow{flex:1;min-width:0}.cs-row b{display:block;font-size:17px;font-weight:600}
.cs-row small{color:var(--muted);font-size:13.5px;line-height:1.45;display:block;margin-top:1px}
.cs-row .val{color:var(--muted);font-size:14px;flex-shrink:0}
.cs-sec{padding:20px 20px 6px;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.5px;text-transform:uppercase}
.cs-div{height:1px;background:rgba(128,128,128,.14);margin:8px 0}
.cs-tgl{position:relative;width:48px;height:28px;flex-shrink:0}
.cs-tgl input{opacity:0;width:100%;height:100%;position:absolute;margin:0;cursor:pointer;z-index:2}
.cs-tgl .tr{position:absolute;inset:0;background:#3a4a52;border-radius:20px;transition:.2s}
.cs-tgl .tr:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#cfd8dc;transition:.2s}
.cs-tgl input:checked+.tr{background:var(--accent)}
.cs-tgl input:checked+.tr:after{left:23px;background:#06281c}
.cs-chips{display:flex;gap:8px;flex-wrap:wrap;padding:8px 20px}
.cs-chips button{background:var(--panel2);color:var(--text);border:1px solid rgba(128,128,128,.3);border-radius:20px;padding:9px 16px;font-size:14.5px;cursor:pointer}
.cs-chips button.sel{background:var(--accent);color:#06281c;border-color:var(--accent);font-weight:800}
.cs-note{padding:10px 20px;color:var(--muted);font-size:13.5px;line-height:1.65}
.cs-btn{margin:10px 20px;background:var(--accent);color:#06281c;border:none;border-radius:24px;padding:13px 22px;font-weight:800;font-size:15.5px;cursor:pointer}
.cs-btn2{margin:10px 20px;background:none;color:var(--accent);border:1.5px solid rgba(128,128,128,.4);border-radius:24px;padding:12px 22px;font-weight:700;font-size:15.5px;cursor:pointer}
.cs-input{width:calc(100% - 40px);margin:8px 20px;padding:13px 16px;border-radius:14px;border:1px solid rgba(128,128,128,.35);background:var(--panel2);color:var(--text);font-size:16px;outline:none;box-sizing:border-box}
@media(min-width:900px){#cleanSettings{left:380px}}
`;
document.head.appendChild(css);
const panel=document.createElement("div");panel.id="cleanSettings";document.body.appendChild(panel);
let stack=[];
const ITEMS=[
 ["🔗","Linked devices","Jin devices par account khula hai","linked"],
 ["🔐","Account","Security notifications, password, username","account"],
 ["🛡️","Privacy","Blocked accounts, disappearing messages","privacy"],
 ["📋","Lists","Apni lists banao aur manage karo","lists"],
 ["💬","Chats","Theme, wallpapers, chat history","chats"],
 ["🎨","Appearance","Chat theme, app theme, rang","appearance"],
 ["📅","Events","Upcoming aur past events","events"],
 ["🔔","Notifications","Message, group aur call tones","notif"],
 ["💾","Storage and data","Network usage, auto-download","storage"],
 ["♿","Accessibility","Contrast, animation, bara font","access"],
 ["🌐","App language","Roman Urdu / English / اردو","language"],
 ["❓","Help and feedback","Help center, admin se rabta, privacy","help"],
 ["👥","Invite a friend","Dost ko MMDH Chat par bulao","invite"],
 ["🔄","App updates","Version check karo","updates"],
 ["⭐","Subscriptions","Premium benefits","subs"],
 ["ℹ️","About","MMDH Chat v3.0.0","about"],
];
function head(title,search){
 return `<div class="cs-head"><button id="csBack" aria-label="Back">←</button><h2>${esc(title)}</h2>${search?'<button id="csSearchBtn" aria-label="Search settings">🔍</button>':""}</div>
 ${search?'<div class="cs-search" id="csSearchBox" style="display:none">🔍<input id="csSearchInput" placeholder="Search settings"></div>':""}`;
}
function row(ic,t,s,act,val){return `<div class="cs-row" data-cs="${act}"><span class="ic">${ic}</span><span class="grow"><b>${t}</b>${s?`<small>${s}</small>`:""}</span>${val?`<span class="val">${val}</span>`:""}</div>`}
function tglRow(t,s,key,on){return `<div class="cs-row" style="cursor:default"><span class="grow"><b>${t}</b>${s?`<small>${s}</small>`:""}</span><span class="cs-tgl"><input type="checkbox" data-tgl="${key}" ${on?"checked":""}><span class="tr"></span></span></div>`}
function render(html){panel.innerHTML=`<div class="cs-wrap">${html}</div>`;panel.scrollTop=0;
 const b=$("csBack");if(b)b.onclick=()=>{stack.pop();const prev=stack[stack.length-1];if(prev)prev();else close()};
 const sb=$("csSearchBtn");if(sb)sb.onclick=()=>{const box=$("csSearchBox");box.style.display=box.style.display==="none"?"flex":"none";if(box.style.display!=="none")$("csSearchInput").focus()};
 const si=$("csSearchInput");if(si)si.oninput=()=>{const q=si.value.toLowerCase();
   panel.querySelectorAll("[data-cs]").forEach(r=>{r.style.display=r.textContent.toLowerCase().includes(q)?"":"none"})};
}
function go(fn){stack.push(fn);fn()}
function close(){panel.classList.remove("open");stack=[]}
function openClean(){stack=[];panel.classList.add("open");go(mainPage)}
function mainPage(){
 const m=me()||{};
 const photo=m.photo?`<img src="${esc(m.photo)}" alt="">`:esc((m.displayName||m.username||"M")[0].toUpperCase());
 render(head("Settings",true)+`
  <div class="cs-profile" id="csProfile"><div class="cs-avatar">${photo}</div>
   <span class="grow"><b>${esc(m.displayName||m.username||"MMDH Chat")}</b><small>${esc(m.about||"Hey there! Main MMDH Chat use kar raha hoon")}</small></span>
   <button class="cs-iconbtn" id="csQr" title="QR code">▦</button>
   <button class="cs-iconbtn" id="csAddAcc" title="Doosra account">⊕</button></div>
  <button class="cs-userpill" id="csUserPill">@ ${esc(m.username||"username")}</button>
  <div class="cs-div"></div>
  ${ITEMS.map(([ic,t,s,a])=>row(ic,t,s,a)).join("")}
  <div class="cs-div"></div>
  <div class="cs-row" data-cs="logout"><span class="ic">🚪</span><span class="grow"><b style="color:#f15c6d">Logout karein</b><small>Is device se logout karo</small></span></div>`);
 $("csProfile").onclick=e=>{if(e.target.closest("button"))return;go(profilePage)};
 $("csQr").onclick=()=>oldSection("Profile share");
 $("csAddAcc").onclick=()=>oldSection("Accounts");
 $("csUserPill").onclick=async()=>{const link="https://abdulmananuiy.github.io/mmdh-chat/?u="+(m.username||"");
   try{await navigator.clipboard.writeText(link);toast("🔗 Username link copy ho gaya")}catch(e){toast(link)}};
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>route(r.dataset.cs));
}
function route(a){
 const L=window.__mmdhLaunch2||{};
 if(a==="privacy")return go(privacyPage);
 if(a==="account")return go(accountPage);
 if(a==="lists")return go(listsPage);
 if(a==="chats")return go(chatsPage);
 if(a==="appearance")return go(appearancePage);
 if(a==="storage")return go(storagePage);
 if(a==="linked"&&L.linkedDevices)return L.linkedDevices();
 if(a==="events")return go(eventsPage);
 if(a==="notif")return oldSection("Notification");
 if(a==="access")return go(accessPage);
 if(a==="language")return go(languagePage);
 if(a==="help")return go(helpPage);
 if(a==="invite"){const link="https://abdulmananuiy.github.io/mmdh-chat/";
   if(navigator.share)navigator.share({title:"MMDH Chat",text:"MMDH Chat par aao, mera username @"+((me()||{}).username||""),url:link}).catch(()=>{});
   else{navigator.clipboard&&navigator.clipboard.writeText(link);toast("🔗 Invite link copy ho gaya")}return}
 if(a==="updates")return go(updatesPage);
 if(a==="subs")return oldSection("Subscription");
 if(a==="about")return go(aboutPage);
 if(a==="logout"){if(confirm("Logout karna hai?")){const b=$("setLogoutBtn");close();if(b)b.click();else location.reload()}return}
}
function oldSection(text){close();if(M()&&M().openSettings)M().openSettings();
 setTimeout(()=>{const box=document.querySelector("#settingsModal .box");if(!box)return;
  const el=[...box.querySelectorAll(".set-section,.set-row")].find(s=>s.textContent.toLowerCase().includes(text.toLowerCase()));
  if(el){el.scrollIntoView({behavior:"smooth",block:"center"});el.style.outline="2px solid var(--accent)";setTimeout(()=>el.style.outline="",1800)}},350)}
/* ---------- profile ---------- */
function profilePage(){
 const m=me()||{};
 render(head("Profile")+`
  <div style="text-align:center;padding:18px"><div class="cs-avatar" style="width:110px;height:110px;font-size:46px;margin:0 auto">${m.photo?`<img src="${esc(m.photo)}">`:esc((m.displayName||m.username||"M")[0].toUpperCase())}</div></div>
  ${row("📷","Profile photo badlo","Gallery se photo chuno","photo")}
  <div class="cs-sec">Naam</div><input class="cs-input" id="csName" maxlength="40" value="${esc(m.displayName||"")}">
  <div class="cs-sec">About</div><input class="cs-input" id="csAbout" maxlength="120" value="${esc(m.about||"")}">
  <button class="cs-btn" id="csSaveProfile">Save karo</button>
  <div class="cs-note">@${esc(m.username||"")} — username badla nahi ja sakta, ye aap ki pehchan hai.</div>`);
 panel.querySelector('[data-cs="photo"]').onclick=()=>oldSection("Photo badlo");
 $("csSaveProfile").onclick=async()=>{const name=$("csName").value.trim(),about=$("csAbout").value.trim();
   if(!name)return toast("Naam likhein");
   try{await db().ref("users/"+m.uid).update({displayName:name,about});m.displayName=name;m.about=about;toast("✅ Profile save ho gaya")}catch(e){toast("Save nahi hua, internet check karein")}};
}
/* ---------- privacy ---------- */
const priv=()=>Object.assign({showOnline:true,showLastSeen:true,photo:"everyone",about:"everyone",readReceipts:true,groups:"everyone",silenceUnknown:false},(me()&&me().privacy)||{});
async function savePriv(patch){const m=me();if(!m)return;m.privacy=Object.assign(priv(),patch);
 try{await db().ref("users/"+m.uid+"/privacy").update(patch)}catch(e){}toast("✅ Privacy save ho gayi")}
function privacyPage(){
 const p=priv();
 const seg=(key,opts,cur)=>`<div class="cs-chips">${opts.map(([v,t])=>`<button data-seg="${key}:${v}" class="${cur===v?"sel":""}">${t}</button>`).join("")}</div>`;
 render(head("Privacy")+`
  <div class="cs-sec">Kaun dekh sakta hai</div>
  ${tglRow("Last seen and online","Band karo to last seen/online nahi dikhega","lastseen",p.showLastSeen&&p.showOnline)}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Profile picture</b></span></div>${seg("photo",[["everyone","Sab ko"],["nobody","Kisi ko nahi"]],p.photo)}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>About</b></span></div>${seg("about",[["everyone","Sab ko"],["nobody","Kisi ko nahi"]],p.about)}
  ${row("👁️","Status","Status kis ko dikhe, privacy chuno","status")}
  <div class="cs-div"></div>
  ${tglRow("Read receipts","Band karo to blue tick nahi jayega — aur aap ko bhi doosron ke blue tick nahi dikhenge jaisi setting un ki hogi","receipts",p.readReceipts!==false)}
  ${row("⏳","Disappearing messages","Default timer: "+(LS.get("mmdh-disappear-default",0)?LS.get("mmdh-disappear-default",0)+" ghante":"Band"),"disappear")}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Groups</b><small>Kaun aap ko group mein add kar sakta hai</small></span></div>${seg("groups",[["everyone","Sab"],["contacts","Sirf chat wale"],["nobody","Koi nahi"]],p.groups)}
  ${row("📍","Live location","Live location share karna band/ijazat","liveloc")}
  ${tglRow("Calls","Anjaan logon ki call par ring band (silence unknown callers)","silence",!!p.silenceUnknown)}
  <div class="cs-div"></div>
  ${row("🚫","Blocked","Blocked users dekho aur unblock karo","blocked")}
  ${row("🔐","App lock","PIN / fingerprint se app lock","applock")}
  ${row("🔒","Chat lock","Chuni hui chats PIN se band karo","chatlock")}`);
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{
   if(c.dataset.tgl==="lastseen")savePriv({showLastSeen:c.checked,showOnline:c.checked});
   if(c.dataset.tgl==="receipts")savePriv({readReceipts:c.checked});
   if(c.dataset.tgl==="silence")savePriv({silenceUnknown:c.checked});});
 panel.querySelectorAll("[data-seg]").forEach(b=>b.onclick=()=>{const[k,v]=b.dataset.seg.split(":");savePriv({[k]:v});privacyPage()});
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   const a=r.dataset.cs;
   if(a==="status")oldSection("Status privacy");
   if(a==="blocked")oldSection("Blocked");
   if(a==="applock")oldSection("App lock PIN");
   if(a==="disappear")go(disappearPage);
   if(a==="liveloc")go(liveLocPage);
   if(a==="chatlock")go(chatLockPage);});
}
function disappearPage(){
 const cur=LS.get("mmdh-disappear-default",0);
 render(head("Disappearing messages")+`<div class="cs-note">Nayi chats ke liye default timer. Har chat mein alag se bhi badal sakte hain (chat info se).</div>
  <div class="cs-chips">${[[0,"Band"],[24,"24 ghante"],[168,"7 din"],[2160,"90 din"]].map(([v,t])=>`<button data-d="${v}" class="${cur===v?"sel":""}">${t}</button>`).join("")}</div>`);
 panel.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{LS.set("mmdh-disappear-default",+b.dataset.d);toast("✅ Default timer save ho gaya");disappearPage()});
}
function liveLocPage(){
 const on=LS.get("mmdh-liveloc-allow",true);
 render(head("Live location")+tglRow("Live location share karne do","Band karo to attach menu se live location nahi bheji ja sakegi","ll",on)
  +`<div class="cs-note">Live location sirf tab share hoti hai jab aap khud bhejte hain, 15 minute ke liye.</div>`);
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-liveloc-allow",e.target.checked);toast("✅ Save ho gaya")};
}
function chatLockPage(){
 const locked=new Set(LS.get("mmdh-chat-locked",[]));
 const chats=(M()&&M().myChats)||[];
 render(head("Chat lock")+`<div class="cs-note">Locked chat kholne par app PIN manga jayega. PIN pehle App lock mein lagayein.</div>`
  +(chats.length?chats.map(c=>`<div class="cs-row" style="cursor:default"><span class="grow"><b>${esc(c.peerName||c.peerUsername||"Chat")}</b></span><span class="cs-tgl"><input type="checkbox" data-lock="${esc(c.chatId)}" ${locked.has(c.chatId)?"checked":""}><span class="tr"></span></span></div>`).join(""):'<div class="cs-note">Abhi koi chat nahi hai.</div>'));
 panel.querySelectorAll("[data-lock]").forEach(c=>c.onchange=()=>{c.checked?locked.add(c.dataset.lock):locked.delete(c.dataset.lock);
   LS.set("mmdh-chat-locked",[...locked]);toast(c.checked?"🔒 Chat lock ho gayi":"Chat unlock ho gayi")});
}
/* ---------- account ---------- */
function accountPage(){
 const m=me()||{};
 render(head("Account")+`
  ${row("➕","Add account","Doosra account add / switch karo","add")}
  <div class="cs-sec">Login and security</div>
  ${row("🔑","Password","Password badlo","pw")}
  ${row("🔐","Two-step verification","App lock PIN lagao","pin")}
  ${row("👆","Fingerprint / Face unlock","Device unlock se app kholo","bio")}
  ${tglRow("Security notifications","Naye device par login ho to khabar mile","secnotif",LS.get("mmdh-sec-notif",true))}
  <div class="cs-sec">Your account</div>
  ${row("@","Username","@"+esc(m.username||""),"user")}
  ${row("📄","Request account info","Apna data export karo (JSON)","export")}
  <div class="cs-div"></div>
  ${row("🗑️","Delete account","Account delete ki request admin ko","del")}`);
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-sec-notif",e.target.checked);toast("✅ Save ho gaya")};
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   const a=r.dataset.cs;
   if(a==="add")oldSection("Accounts");
   if(a==="pw")oldSection("Password badlo");
   if(a==="pin")oldSection("App lock PIN");
   if(a==="bio")oldSection("Fingerprint");
   if(a==="user")toast("@"+(m.username||"")+" — username badla nahi ja sakta");
   if(a==="export")oldSection("Backup");
   if(a==="del")oldSection("Account delete");});
}
/* ---------- lists ---------- */
function listsPage(){
 const lists=LS.get("mmdh-custom-lists",[]);
 const favCount=(window.__mmdhFavs?window.__mmdhFavs().size:0);
 render(head("Lists")+`
  ${row("⭐","Favorites",favCount+" chats","fav")}
  ${row("🕐","Unread","Bina padhe messages wali chats","unread")}
  ${row("👥","Groups","Sirf group chats","groups")}
  <div class="cs-sec">Meri lists</div>
  ${lists.length?lists.map((l,i)=>row("📋",esc(l.name),(l.chats||[]).length+" chats — tap karke edit karo","edit"+i)).join(""):'<div class="cs-note">Abhi koi apni list nahi hai.</div>'}
  <button class="cs-btn" id="csNewList">➕ Nayi list banao</button>`);
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   const a=r.dataset.cs;
   const chip=f=>{close();const b=document.querySelector('#folderChips [data-folder="'+f+'"]');if(b)b.click()};
   if(a==="fav")chip("favorites");else if(a==="unread")chip("unread");else if(a==="groups")chip("groups");
   else if(a.startsWith("edit"))go(()=>listEditPage(+a.slice(4)));});
 $("csNewList").onclick=()=>go(()=>listEditPage(-1));
}
function listEditPage(idx){
 const lists=LS.get("mmdh-custom-lists",[]);
 const l=idx>=0?lists[idx]:{name:"",chats:[]};
 const chats=(M()&&M().myChats)||[];
 render(head(idx>=0?"List edit karo":"Nayi list")+`
  <input class="cs-input" id="csListName" placeholder="List ka naam (masalan: Dost, Kaam)" value="${esc(l.name)}">
  <div class="cs-sec">Chats chuno</div>
  ${chats.length?chats.map(c=>`<div class="cs-row" style="cursor:default"><span class="grow"><b>${esc(c.peerName||c.peerUsername||"Chat")}</b></span><span class="cs-tgl"><input type="checkbox" data-lc="${esc(c.chatId)}" ${(l.chats||[]).includes(c.chatId)?"checked":""}><span class="tr"></span></span></div>`).join(""):'<div class="cs-note">Abhi koi chat nahi hai.</div>'}
  <button class="cs-btn" id="csListSave">Save karo</button>
  ${idx>=0?'<button class="cs-btn2" id="csListDel" style="color:#f15c6d">List delete karo</button>':""}`);
 $("csListSave").onclick=()=>{const name=$("csListName").value.trim();if(!name)return toast("List ka naam likhein");
   const sel=[...panel.querySelectorAll("[data-lc]:checked")].map(c=>c.dataset.lc);
   if(idx>=0)lists[idx]={name,chats:sel};else lists.push({name,chats:sel});
   LS.set("mmdh-custom-lists",lists);toast("✅ List save ho gayi");stack.pop();listsPage()};
 const del=$("csListDel");if(del)del.onclick=()=>{lists.splice(idx,1);LS.set("mmdh-custom-lists",lists);toast("List delete ho gayi");stack.pop();listsPage()};
}
/* ---------- chats / appearance ---------- */
function chatsPage(){
 render(head("Chats")+`
  ${row("🎨","Theme","Dark / light mode","theme")}
  ${row("🖼️","Wallpaper","Chat ka background rang","wall")}
  ${row("🔤","Font size","Chhota / medium / bara","font")}
  ${tglRow("Enter dabane par message bhejo","Band karo to Enter se nayi line aayegi","enter",LS.get("mmdh-enter-send",true))}
  <div class="cs-div"></div>
  ${row("💾","Chat backup","Export / import backup file","backup")}
  ${row("☁️","Cloud backup","Firebase par backup","cloud")}
  ${row("⭐","Starred messages","Star kiye hue messages","star")}
  ${row("🗄️","Archived chats","Archive ki hui chats","arch")}`);
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-enter-send",e.target.checked);toast("✅ Save ho gaya")};
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   const a=r.dataset.cs,L=window.__mmdhLaunch2||{};
   if(a==="theme"||a==="wall"||a==="font")oldSection("Appearance");
   if(a==="backup")oldSection("Backup");
   if(a==="cloud"&&L.cloudBackupScreen){close();L.cloudBackupScreen()}
   if(a==="star")oldSection("Starred");
   if(a==="arch"){close();const t=$("archToggle");if(t)t.click();else toast("Koi archived chat nahi hai")}});
}
function appearancePage(){
 const accents=[["Sabz","#25d366"],["Neela","#4da3ff"],["Jamni","#b388ff"],["Gulabi","#ff7eb6"],["Narangi","#ffb04d"],["Sunehra","#ffd24d"]];
 const cur=(LS.get("mmdh-accent",accents[0])||[])[0];
 render(head("Appearance")+`
  ${row("🌙","App theme","Dark / light mode","theme")}
  ${row("🖼️","Chat wallpaper","Background rang chuno","wall")}
  <div class="cs-sec">Chat theme color (accent)</div>
  <div class="cs-chips">${accents.map(([n,c])=>`<button data-acc="${n}" class="${cur===n?"sel":""}" style="border-color:${c}">● ${n}</button>`).join("")}</div>
  ${row("🔤","Font size","Text ka size","font")}`);
 panel.querySelectorAll("[data-acc]").forEach(b=>b.onclick=()=>oldSection("Accent"));
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>oldSection("Appearance"));
}
/* ---------- events ---------- */
function eventsPage(){
 const L=window.__mmdhLaunch2||{};
 render(head("Events")+`<div class="cs-note">Events ki list, upcoming aur past, yahan se khulti hai. Naya event bhi bana sakte hain.</div>
  <button class="cs-btn" id="csEventsOpen">📅 Events kholo</button>`);
 $("csEventsOpen").onclick=()=>{close();if(L.eventsScreen)L.eventsScreen()};
}
/* ---------- storage ---------- */
async function storagePage(){
 let est="Hisab ho raha hai...";
 render(head("Storage and data")+`
  ${row("💾","Manage storage",est,"size")}
  ${row("☁️","Chat backup","Backup export / cloud backup","backup")}
  ${row("📊","Network usage","Andaza istemal (is device par)","net")}
  <div class="cs-sec">Media auto-download</div>
  ${tglRow("Photo khud download karo","Band karo to photo tap karke khulegi","autodl",LS.get("mmdh-media-auto",true))}
  <div class="cs-sec">Media upload quality</div>
  <div class="cs-chips">${[["standard","Standard"],["hd","HD"]].map(([v,t])=>`<button data-q="${v}" class="${LS.get("mmdh-upload-quality","standard")===v?"sel":""}">${t}</button>`).join("")}</div>
  <div class="cs-note">HD par photo zyada saaf jayegi lekin data zyada lagega.</div>`);
 try{const e=await navigator.storage.estimate();const mb=((e.usage||0)/1048576).toFixed(1);
   const el=panel.querySelector('[data-cs="size"] small');if(el)el.textContent="Is phone par MMDH Chat data: "+mb+" MB";}catch(e){}
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-media-auto",e.target.checked);toast("✅ Save ho gaya")};
 panel.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{LS.set("mmdh-upload-quality",b.dataset.q);toast("✅ Quality save ho gayi");storagePage()});
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   if(r.dataset.cs==="backup")oldSection("Backup");
   if(r.dataset.cs==="net")toast("📊 Andaza: chats aur media is device par save hain, Manage storage mein size dekhein");
   if(r.dataset.cs==="size")oldSection("Storage");});
}
/* ---------- access / language / help / updates / about ---------- */
function accessPage(){
 render(head("Accessibility")
  +tglRow("Zyada contrast","Text aur lines zyada saaf","wa-contrast",LS.get("mmdh-wa-contrast",false))
  +tglRow("Bara font","Har jagah bara text","wa-bigfont",LS.get("mmdh-wa-bigfont",false))
  +tglRow("Animation kam karo","Harkat wale effects band","wa-noanim",LS.get("mmdh-wa-noanim",false)));
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{LS.set("mmdh-"+c.dataset.tgl,c.checked);
   document.documentElement.classList.toggle(c.dataset.tgl,c.checked);toast("✅ Setting lag gayi")});
}
function languagePage(){
 const cur=LS.get("mmdh-lang","roman");
 render(head("App language")+`<div class="cs-chips">${[["roman","Roman Urdu"],["en","English"],["urdu","اردو"]].map(([v,t])=>`<button data-lang="${v}" class="${cur===v?"sel":""}">${t}</button>`).join("")}</div>
  <div class="cs-note">Language badalne par app refresh hogi.</div>`);
 panel.querySelectorAll("[data-lang]").forEach(b=>b.onclick=()=>{LS.set("mmdh-lang",b.dataset.lang);location.reload()});
}
function helpPage(){
 render(head("Help and feedback")+`
  ${row("❓","Help center","Aam sawalon ke jawab","hc")}
  ${row("💬","Admin se rabta","@mmdhadmin ko message karo","admin")}
  ${row("🛡️","Privacy Policy","privacy.html","pp")}
  ${row("📜","Terms","terms.html","terms")}`);
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{
   const a=r.dataset.cs;
   if(a==="pp")window.open("privacy.html","_blank");
   if(a==="terms")window.open("terms.html","_blank");
   if(a==="admin"){close();const si=$("searchInput");if(si){si.value="mmdhadmin";si.dispatchEvent(new Event("input",{bubbles:true}));si.focus()}}
   if(a==="hc")oldSection("Help");});
}
function updatesPage(){
 render(head("App updates")+`
  ${row("🔄","Version","MMDH Chat v3.0.0","v")}
  <button class="cs-btn" id="csCheckUpdate">Update check karo</button>
  <div class="cs-note" id="csUpdateNote">Updates app mein khud automatic aa jate hain.</div>`);
 $("csCheckUpdate").onclick=async()=>{try{const r=await fetch("version.json?t="+Date.now());const j=await r.json();
   $("csUpdateNote").textContent=j.version==="3.0.0"?"✅ Aap ke paas sab se naya version hai (v3.0.0)":"Naya version v"+j.version+" aa gaya hai — app band karke dobara kholein";
   }catch(e){$("csUpdateNote").textContent="Internet check karein"}};
}
function aboutPage(){
 render(head("About")+`<div style="text-align:center;padding:26px 20px">
  <div class="cs-avatar" style="width:92px;height:92px;font-size:40px;margin:0 auto">M</div>
  <h3 style="margin:14px 0 4px">MMDH Chat</h3>
  <div style="color:var(--muted)">Version 3.0.0<br>MANAN &amp; MEDIA DIGITAL HUB (MMDH)</div></div>
  ${row("🛡️","Privacy Policy","","pp")}${row("📜","Terms","","terms")}`);
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>window.open(r.dataset.cs==="pp"?"privacy.html":"terms.html","_blank"));
}
/* ---------- chat lock guard + live location guard ---------- */
document.addEventListener("click",async e=>{
 const item=e.target.closest&&e.target.closest("#chatList .chat-item");
 if(item){const locked=LS.get("mmdh-chat-locked",[]);
   const id=item.dataset.chat||item.getAttribute("data-chat");
   if(id&&locked.includes(id)&&!sessionStorage.getItem("mmdh-unlocked-"+id)){
     e.preventDefault();e.stopPropagation();
     const saved=LS.get("mmdh-pin-hash","");
     if(!saved){toast("Pehle Settings > Privacy > App lock mein PIN lagayein");return}
     const pin=prompt("🔒 Ye chat locked hai. App PIN likhein:");
     if(pin==null)return;
     let h;try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mmdh-pin:"+pin));h=[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(err){h="x"+pin.length+pin.split("").reduce((a,c)=>a+c.charCodeAt(0),0)}
     if(h!==saved){toast("❌ PIN ghalat hai");return}
     sessionStorage.setItem("mmdh-unlocked-"+id,"1");item.click();}}
 const live=e.target.closest&&e.target.closest("#attachLiveLocBtn");
 if(live&&!LS.get("mmdh-liveloc-allow",true)){e.preventDefault();e.stopPropagation();
   toast("📍 Live location band hai — Settings > Privacy > Live location se on karein")}
},true);
/* ---------- entry points: gear button + You tab rows ---------- */
document.addEventListener("click",e=>{
 const gear=e.target.closest&&e.target.closest("#settingsBtn");
 if(gear){e.preventDefault();e.stopPropagation();openClean();return}
 const you=e.target.closest&&e.target.closest("[data-you]");
 if(you){const map={privacy:"privacy",account:"account",lists:"lists",chats:"chats",appearance:"appearance",storage:"storage",access:"access",language:"language",help:"help",invite:"invite",updates:"updates",subs:"subs",events:"events",linked:"linked"};
   if(map[you.dataset.you]){e.preventDefault();e.stopPropagation();panel.classList.add("open");stack=[mainPage];route(map[you.dataset.you])}}
},true);
window.__mmdhCleanSettings={open:openClean};
})();
