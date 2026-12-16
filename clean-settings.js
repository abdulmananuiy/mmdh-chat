/* ===== MMDH Chat v3.3.0 — Clean Settings COMPLETE (har item apni page, purani modal band) ===== */
(function(){
"use strict";
const VER="3.3.0";
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>\"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const M=()=>window.MMDH||null, me=()=>(M()&&M().me)||null, db=()=>(M()&&M().db)||null, auth=()=>(M()&&M().auth)||null;
function toast(m){if(M()&&M().toast)M().toast(m);else{const t=$("toast");if(t){t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3200)}}}
const css=document.createElement("style");css.textContent=`
#settingsModal{display:none!important}
#cleanSettings{position:fixed;inset:0;z-index:130;background:var(--bg);color:var(--text);display:none;overflow-y:auto;overscroll-behavior:contain}
#cleanSettings.open{display:block}
#cleanSettings .cs-wrap{max-width:640px;margin:0 auto;padding-bottom:56px}
.cs-head{position:sticky;top:0;background:var(--bg);z-index:3;padding:14px 18px 8px;display:flex;align-items:center;gap:14px}
.cs-head button{background:none;border:none;color:var(--text);font-size:23px;cursor:pointer;padding:4px;flex-shrink:0}
.cs-head h2{margin:0;font-size:22px;font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-search{margin:4px 18px 10px;background:var(--panel2);border-radius:26px;display:flex;align-items:center;gap:9px;padding:11px 16px;color:var(--muted)}
.cs-search input{flex:1;min-width:0;background:none;border:none;outline:none;color:var(--text);font-size:16px}
.cs-profile{display:flex;align-items:center;gap:14px;padding:14px 18px 6px;cursor:pointer}
.cs-avatar{width:64px;height:64px;border-radius:50%;background:#128c7e;color:#fff;display:flex;align-items:center;justify-content:center;font-size:27px;font-weight:800;overflow:hidden;flex-shrink:0}
.cs-avatar img{width:100%;height:100%;object-fit:cover}
.cs-profile .grow{flex:1;min-width:0}.cs-profile b{font-size:20px;display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cs-profile small{color:var(--muted);font-size:14px;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-iconbtn{width:42px;height:42px;border-radius:50%;border:1.5px solid rgba(128,128,128,.4);background:none;color:var(--accent);font-size:19px;cursor:pointer;flex-shrink:0}
.cs-userpill{display:inline-flex;gap:7px;align-items:center;margin:6px 18px 12px 96px;max-width:calc(100% - 114px);background:var(--panel2);border:1px solid rgba(128,128,128,.25);color:var(--accent);border-radius:20px;padding:6px 14px;font-size:14px;font-weight:700;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cs-row{display:flex;align-items:center;gap:16px;padding:15px 20px;cursor:pointer;min-height:44px;box-sizing:border-box}
.cs-row:hover{background:var(--panel2)}
.cs-row .ic{font-size:21px;width:28px;text-align:center;flex-shrink:0;color:var(--muted)}
.cs-row .grow{flex:1;min-width:0}.cs-row b{display:block;font-size:16.5px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.cs-row small{color:var(--muted);font-size:13.5px;line-height:1.45;display:block;margin-top:1px;overflow-wrap:anywhere}
.cs-row .val{color:var(--muted);font-size:13.5px;flex-shrink:1;text-align:right;overflow-wrap:anywhere}
.cs-sec{padding:20px 20px 6px;color:var(--muted);font-size:13px;font-weight:700;letter-spacing:.5px;text-transform:uppercase}
.cs-div{height:1px;background:rgba(128,128,128,.14);margin:8px 0}
.cs-tgl{position:relative;width:48px;height:28px;flex-shrink:0}
.cs-tgl input{opacity:0;width:100%;height:100%;position:absolute;margin:0;cursor:pointer;z-index:2}
.cs-tgl .tr{position:absolute;inset:0;background:#3a4a52;border-radius:20px;transition:.2s}
.cs-tgl .tr:after{content:"";position:absolute;left:3px;top:3px;width:22px;height:22px;border-radius:50%;background:#cfd8dc;transition:.2s}
.cs-tgl input:checked+.tr{background:var(--accent)}
.cs-tgl input:checked+.tr:after{left:23px;background:#06281c}
.cs-chips{display:flex;gap:8px;flex-wrap:wrap;padding:8px 20px}
.cs-chips button{background:var(--panel2);color:var(--text);border:1px solid rgba(128,128,128,.3);border-radius:20px;padding:9px 15px;font-size:14.5px;cursor:pointer;max-width:100%}
.cs-chips button.sel{background:var(--accent);color:#06281c;border-color:var(--accent);font-weight:800}
.cs-note{padding:10px 20px;color:var(--muted);font-size:13.5px;line-height:1.65;overflow-wrap:anywhere}
.cs-btn{display:block;margin:12px 20px;background:var(--accent);color:#06281c;border:none;border-radius:24px;padding:13px 22px;font-weight:800;font-size:15.5px;cursor:pointer;max-width:calc(100% - 40px)}
.cs-btn2{display:block;margin:10px 20px;background:none;color:var(--accent);border:1.5px solid rgba(128,128,128,.4);border-radius:24px;padding:12px 22px;font-weight:700;font-size:15.5px;cursor:pointer;max-width:calc(100% - 40px)}
.cs-input{width:calc(100% - 40px);margin:8px 20px;padding:13px 16px;border-radius:14px;border:1px solid rgba(128,128,128,.35);background:var(--panel2);color:var(--text);font-size:16px;outline:none;box-sizing:border-box}
.cs-card{margin:12px 20px;background:var(--panel2);border-radius:16px;padding:16px;line-height:1.65;overflow-wrap:anywhere}
.cs-swatches{display:flex;gap:12px;flex-wrap:wrap;padding:10px 20px}
.cs-swatches button{width:46px;height:46px;border-radius:50%;border:3px solid transparent;cursor:pointer;flex-shrink:0}
.cs-swatches button.sel{border-color:var(--accent)}
.cs-pick{display:flex;gap:12px;align-items:center;padding:11px 20px;cursor:pointer;border-bottom:1px solid rgba(128,128,128,.08)}
.cs-pick input{width:20px;height:20px;flex-shrink:0}
.cs-pick .grow{flex:1;min-width:0}.cs-pick small{color:var(--muted);display:block}
@media(min-width:900px){#cleanSettings{left:380px}}
`;
document.head.appendChild(css);
const panel=document.createElement("div");panel.id="cleanSettings";document.body.appendChild(panel);
let stack=[];
const ITEMS=[
 ["⭐","Subscriptions","Premium benefits, plan aur payment","subs"],
 ["🔗","Linked devices","Jin devices par account khula hai","linked"],
 ["🔐","Account","Security, password, PIN, fingerprint","account"],
 ["🛡️","Privacy","Blocked, disappearing, online/last seen","privacy"],
 ["📋","Lists","Favorites aur apni lists","lists"],
 ["💬","Chats","History, backup, cloud backup","chats"],
 ["🎨","Appearance","Theme, wallpaper, accent color","appearance"],
 ["📢","Broadcasts","Ek message bohat logon ko","broadcast"],
 ["📅","Events","Event banao, yaad dehani pao","events"],
 ["🔔","Notifications","Message, group aur call tones","notif"],
 ["🤖","Agents","MMDH AI settings","agents"],
 ["💾","Storage and data","Network usage, auto-download","storage"],
 ["👨‍👩‍👧","Parental controls","Family settings, PIN se chat lock","parental"],
 ["♿","Accessibility","Contrast, animation kam, bara font","access"],
 ["🌐","App language","Roman Urdu / English / اردو","language"],
 ["❓","Help and feedback","Help center, admin se rabta, privacy","help"],
 ["👥","Invite a friend","Dost ko MMDH Chat par bulao","invite"],
 ["🔄","App updates","Version check karo","updates"],
 ["🔀","Accounts Center","Account switch karo","accounts"],
 ["ℹ️","About","MMDH Chat v"+VER+" · MMDH","about"],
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
function go(fn){stack.push(fn);try{const r=fn();if(r&&r.catch)r.catch(e=>{console.error(e);render(head("Settings")+`<div class="cs-note">Ye page khulne mein masla hua. Back dabaa kar dobara try karein.</div>`)})}catch(e){console.error(e);render(head("Settings")+`<div class="cs-note">Ye page khulne mein masla hua. Back dabaa kar dobara try karein.</div>`)}}
function close(){panel.classList.remove("open");stack=[]}
function openClean(){stack=[];panel.classList.add("open");go(mainPage)}
function openRoute(a){panel.classList.add("open");stack=[mainPage];route(a)}
function mainPage(){
 const m=me()||{};
 const photo=m.photo?`<img src="${esc(m.photo)}" alt="">`:esc((m.displayName||m.username||"M")[0].toUpperCase());
 const items=ITEMS.slice();
 if(m.username==="mmdhadmin")items.splice(items.length-1,0,["🛠️","Admin Panel","Users, premium, reports","admin"]);
 render(head("Settings",true)+`
  <div class="cs-profile" id="csProfile"><div class="cs-avatar">${photo}</div>
   <span class="grow"><b>${esc(m.displayName||m.username||"MMDH Chat")}</b><small>${esc(m.about||"Hey there! Main MMDH Chat use kar raha hoon")}</small></span>
   <button class="cs-iconbtn" id="csQr" title="QR code">▦</button>
   <button class="cs-iconbtn" id="csAddAcc" title="Doosra account">⊕</button></div>
  <button class="cs-userpill" id="csUserPill">@ ${esc(m.username||"username")}</button>
  <div class="cs-div"></div>
  ${items.map(([ic,t,s,a])=>row(ic,t,s,a)).join("")}
  <div class="cs-div"></div>
  <div class="cs-row" data-cs="logout"><span class="ic">🚪</span><span class="grow"><b style="color:#f15c6d">Logout karein</b><small>Is device se logout karo</small></span></div>`);
 $("csProfile").onclick=e=>{if(e.target.closest("button"))return;go(profilePage)};
 $("csQr").onclick=()=>go(qrPage);
 $("csAddAcc").onclick=()=>go(accountsPage);
 $("csUserPill").onclick=async()=>{const link=location.origin+location.pathname+"?u="+(m.username||"");
   try{await navigator.clipboard.writeText(link);toast("🔗 Username link copy ho gaya")}catch(e){toast(link)}};
 panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>route(r.dataset.cs));
}
function route(a){
 const pages={subs:subsPage,linked:linkedPage,account:accountPage,privacy:privacyPage,lists:listsPage,
  chats:chatsPage,appearance:appearancePage,broadcast:broadcastPage,events:eventsPage,notif:notifPage,
  agents:agentsPage,storage:storagePage,parental:parentalPage,access:accessPage,language:languagePage,
  help:helpPage,invite:invitePage,updates:updatesPage,accounts:accountsPage,admin:adminPage,about:aboutPage};
 if(a==="logout"){if(confirm("Logout karna hai?")){close();const b=$("setLogoutBtn");if(b)b.click();else location.reload()}return}
 const fn=pages[a];if(fn)go(fn);else go(mainPage);
}
function bindRows(map){panel.querySelectorAll("[data-cs]").forEach(r=>r.onclick=()=>{const f=map[r.dataset.cs];if(f)f()})}
function segHtml(key,opts,cur){return `<div class="cs-chips">${opts.map(([v,t])=>`<button data-seg="${key}:${v}" class="${String(cur)===String(v)?"sel":""}">${t}</button>`).join("")}</div>`}
function bindSegs(cb){panel.querySelectorAll("[data-seg]").forEach(b=>b.onclick=()=>{const i=b.dataset.seg.indexOf(":");cb(b.dataset.seg.slice(0,i),b.dataset.seg.slice(i+1))})}
async function pinHash(p){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mmdh-pin:"+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return "x"+p.length+p.split("").reduce((a,c)=>a+c.charCodeAt(0),0)}}
async function openAdminChat(text){
 const m=me();if(!m)return;
 if(m.username==="mmdhadmin")return toast("Aap khud admin hain ⭐");
 let uid=null;const uc=M()&&M().usersCache;
 if(uc)uc.forEach((u,id)=>{if((u.username||"").toLowerCase()==="mmdhadmin")uid=id});
 if(!uid&&db()){try{uid=(await db().ref("usernames/mmdhadmin").get()).val()}catch(e){}}
 if(!uid)return toast("Admin account abhi nahi mila, thodi der baad try karo");
 close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
 await M().openChat(uid,"mmdhadmin");
 if(text){const inp=$("msgInput");if(inp){inp.value=text;inp.dispatchEvent(new Event("input",{bubbles:true}));inp.focus()}}
}
function userList(){const list=[];const uc=M()&&M().usersCache;
 if(uc)uc.forEach((u,uid)=>{if(me()&&uid!==me().uid&&u.username&&!/^(test|v13test|statustest|offtest|dptest|link\d{8}$)/i.test(u.username))list.push({uid,u})});
 list.sort((a,b)=>(a.u.displayName||a.u.username).localeCompare(b.u.displayName||b.u.username));return list}
function pickerHtml(selected){const list=userList();
 return list.map(({uid,u})=>`<label class="cs-pick"><input type="checkbox" value="${esc(uid)}" data-un="${esc(u.username)}" data-name="${esc(u.displayName||u.username)}" ${selected&&selected.includes(uid)?"checked":""}>
  <span class="grow"><b>${esc(u.displayName||u.username)}</b><small>@${esc(u.username)}</small></span></label>`).join("")
  ||'<div class="cs-note">Abhi koi user load nahi hua — chat list khol kar thodi der baad try karein.</div>'}
function mySettings(){return Object.assign({theme:localStorage.getItem("mmdh-theme")||"light",wallpaper:localStorage.getItem("mmdh-wallpaper")||"#ece5dd",font:localStorage.getItem("mmdh-font")||"medium",sound:true},(me()&&me().settings)||{})}
async function saveMySettings(patch){const m=me();const st=Object.assign(mySettings(),patch);if(m)m.settings=st;
 if(patch.theme)localStorage.setItem("mmdh-theme",patch.theme);
 if(patch.wallpaper)localStorage.setItem("mmdh-wallpaper",patch.wallpaper);
 if(patch.font)localStorage.setItem("mmdh-font",patch.font);
 document.body.classList.toggle("light",st.theme==="light");
 if(st.wallpaper)document.documentElement.style.setProperty("--chat-bg",st.wallpaper);
 document.documentElement.style.setProperty("--msg-font",st.font==="small"?"13.5px":st.font==="large"?"17.5px":"15.5px");
 const tb=$("themeBtn");if(tb)tb.innerHTML=document.body.classList.contains("light")?"☀️":"🌙";
 if(m&&db())try{await db().ref("users/"+m.uid+"/settings").update(patch)}catch(e){}
 toast("✅ Setting save ho gayi")}

/* ---------- profile / QR ---------- */
function profilePage(){
 const m=me()||{};
 render(head("Profile")+`
  <div style="text-align:center;padding:18px"><div class="cs-avatar" style="width:110px;height:110px;font-size:46px;margin:0 auto">${m.photo?`<img src="${esc(m.photo)}">`:esc((m.displayName||m.username||"M")[0].toUpperCase())}</div></div>
  ${row("📷","Profile photo badlo","Gallery se photo chuno","photo")}
  <div class="cs-sec">Naam</div><input class="cs-input" id="csName" maxlength="40" value="${esc(m.displayName||"")}">
  <div class="cs-sec">About</div><input class="cs-input" id="csAbout" maxlength="120" value="${esc(m.about||"")}">
  <button class="cs-btn" id="csSaveProfile">Save karo</button>
  <div class="cs-note">@${esc(m.username||"")} — username badla nahi ja sakta, ye aap ki pehchan hai.</div>`);
 bindRows({photo:()=>{const i=$("profilePhotoInput");if(i)i.click();else toast("Photo picker nahi mila")}});
 $("csSaveProfile").onclick=async()=>{const name=$("csName").value.trim(),about=$("csAbout").value.trim();
   if(!name)return toast("Naam likhein");
   try{await db().ref("users/"+m.uid).update({displayName:name,about});m.displayName=name;m.about=about;toast("✅ Profile save ho gaya")}catch(e){toast("Save nahi hua, internet check karein")}};
}
function qrPage(){
 const m=me()||{};const link=location.origin+location.pathname+"?u="+(m.username||"");
 render(head("QR code")+`<div style="text-align:center;padding:24px 20px">
  <div class="cs-avatar" style="width:84px;height:84px;font-size:34px;margin:0 auto">${m.photo?`<img src="${esc(m.photo)}">`:esc((m.displayName||m.username||"M")[0].toUpperCase())}</div>
  <h3 style="margin:12px 0 2px">${esc(m.displayName||m.username||"")}</h3>
  <div style="color:var(--muted)">@${esc(m.username||"")}</div>
  <img src="https://api.qrserver.com/v1/create-qr-code/?size=340x340&data=${encodeURIComponent(link)}" alt="QR" style="width:230px;height:230px;border-radius:16px;margin:20px auto;display:block;background:#fff;padding:8px">
  <div class="cs-note">Dost ye QR scan karke aap ko chat kar sakta hai.</div></div>
  <button class="cs-btn" id="csQrCopy">🔗 Link copy karo</button>
  <button class="cs-btn2" id="csQrShare">📤 Share karo</button>`);
 $("csQrCopy").onclick=async()=>{try{await navigator.clipboard.writeText(link);toast("🔗 Link copy ho gaya")}catch(e){toast(link)}};
 $("csQrShare").onclick=async()=>{if(navigator.share){try{await navigator.share({title:"MMDH Chat",text:"MMDH Chat par mujh se chat karo: "+link,url:link})}catch(e){}}else $("csQrCopy").click()};
}
/* ---------- subscriptions ---------- */
async function subsPage(){
 const m=me()||{};let sub=null;
 render(head("Subscriptions")+`<div class="cs-note">Load ho raha hai...</div>`);
 if(m.uid&&db()){try{sub=(await db().ref("subscriptions/"+m.uid).get()).val()}catch(e){}}
 const active=sub&&sub.until>Date.now();
 render(head("Subscriptions")+`
  <div class="cs-card">${active?`⭐ <b>Premium active hai</b><br>${esc(sub.plan||"")} — khatam: ${new Date(sub.until).toLocaleDateString()}`:`<b>Free plan</b><br><span style="color:var(--muted)">Premium se ⭐ badge, MMDH AI tez jawab aur priority milti hai.</span>`}</div>
  <div class="cs-sec">Plans (admin se confirm karein)</div>
  ${row("⭐","Monthly — Rs 299","30 din premium","buyMonthly")}
  ${row("👑","Yearly — Rs 2,999","365 din premium","buyYearly")}
  <div class="cs-sec">Payment — JazzCash / Easypaisa</div>
  <div class="cs-note">1️⃣ Neeche se plan chunein, admin <b>@mmdhadmin</b> ko message jayega.<br>
  2️⃣ Admin JazzCash/Easypaisa number bhejega — <b>usi number par</b> payment karein, kisi aur number par nahi.<br>
  3️⃣ Screenshot admin ko bhejein, premium activate ho jayega ⭐<br>
  Payment number yahan is liye nahi likha ke ghalat number par paisay na chale jayein.</div>`);
 bindRows({
  buyMonthly:()=>openAdminChat("Assalam-o-Alaikum, mujhe MMDH Chat subscription buy karni hai (Monthly — Rs 299). Payment ka tareeqa bata dein."),
  buyYearly:()=>openAdminChat("Assalam-o-Alaikum, mujhe MMDH Chat subscription buy karni hai (Yearly — Rs 2,999). Payment ka tareeqa bata dein.")});
}
/* ---------- linked devices ---------- */
async function linkedPage(){
 const m=me();if(!m)return render(head("Linked devices")+`<div class="cs-note">Pehle login karein.</div>`);
 render(head("Linked devices")+`<div class="cs-note">Load ho raha hai...</div>`);
 let sessions={};try{sessions=(await db().ref(`users/${m.uid}/sessions`).get()).val()||{}}catch(e){}
 const mySid=LS.get("mmdh-session-id","");
 const others=Object.entries(sessions).filter(([id])=>id!==mySid).sort((a,b)=>(b[1].lastSeen||0)-(a[1].lastSeen||0));
 const mine=sessions[mySid];
 render(head("Linked devices")+`
  <div style="text-align:center;padding:22px 20px 6px">
   <div style="font-size:74px;line-height:1">💻📱</div>
   <h3 style="margin:14px 0 4px">Doosre device par bhi MMDH Chat</h3>
   <div style="color:var(--muted)">${others.length} of 4 devices linked</div>
   <div class="cs-note">Doosre device par login screen se 🔗 Linked device wala QR/code yahan approve karein — wahan password likhna nahi parega. Har device yahan dikhega, kabhi bhi logout kar sakte hain.</div>
  </div>
  <button class="cs-btn" id="csLinkDevice" style="background:#111b21;color:#fff;width:calc(100% - 40px)">Link a device</button>
  <div class="cs-sec">Ye device</div>
  <div class="cs-row" style="cursor:default"><span class="ic">${mine&&mine.inApp?"📱":"💻"}</span><span class="grow"><b>${esc((mine&&mine.kind)||"Ye device")} <small style="color:var(--accent);display:inline">· ye device</small></b>
   <small>${mine&&mine.inApp?"MMDH Chat app":"Website/browser"}${mine&&mine.lastSeen?" · aakhri dafa "+new Date(mine.lastSeen).toLocaleString():""}</small></span></div>
  <div class="cs-sec">Linked devices</div>
  ${others.length?others.map(([id,s])=>`<div class="cs-row" style="cursor:default"><span class="ic">${s.inApp?"📱":"💻"}</span>
   <span class="grow"><b>${esc(s.kind||"Device")}</b><small>${s.inApp?"MMDH Chat app":"Website/browser"}${s.linked?" · 🔗 linked device se login":""} · aakhri dafa ${s.lastSeen?new Date(s.lastSeen).toLocaleString():""}</small></span>
   <button class="cs-btn2" data-revoke="${esc(id)}" style="margin:0;padding:8px 14px">Logout</button></div>`).join("")
   :'<div class="cs-note">Abhi koi doosra device linked nahi hai.</div>'}
  ${others.length?'<button class="cs-btn2" id="csRevokeAll">Sab doosre devices logout karo</button>':""}`);
 $("csLinkDevice").onclick=()=>go(linkDevicePage);
 panel.querySelectorAll("[data-revoke]").forEach(b=>b.onclick=async()=>{try{await db().ref(`users/${m.uid}/sessions/${b.dataset.revoke}`).remove();toast("✅ Device logout ho gaya")}catch(e){toast("Logout nahi hua, internet check karein")}linkedPage()});
 const all=$("csRevokeAll");if(all)all.onclick=async()=>{for(const[id]of others){try{await db().ref(`users/${m.uid}/sessions/${id}`).remove()}catch(e){}}toast("✅ Sab doosre devices logout ho gaye");linkedPage()};
}
function linkDevicePage(){
 const m=me()||{};
 render(head("Link a device")+`
  <div class="cs-note">Doosre phone/computer par MMDH Chat kholein, login screen par <b>🔗 Linked device se login</b> dabayein. Wahan QR aur 8 number wala code aayega — yahan scan karein ya code likhein, phir Approve karein. Wahan password likhna nahi parega.</div>
  <button class="cs-btn" id="csScanQr" style="background:#111b21;color:#fff;width:calc(100% - 40px)">📷 QR scan karo</button>
  <div id="csScanBox" style="padding:0 20px"></div>
  <div class="cs-sec">Ya code likho</div>
  <div style="display:flex;gap:6px;justify-content:center;padding:8px 20px">${Array.from({length:8},(_,i)=>`<input class="cs-code" data-i="${i}" maxlength="1" inputmode="numeric" style="width:36px;height:48px;text-align:center;font-size:21px;font-weight:800;border-radius:10px;border:1px solid rgba(128,128,128,.4);background:var(--panel2);color:var(--text);outline:none">`).join("")}</div>
  <button class="cs-btn" id="csCodeGo">Device dekho</button>
  <div id="csApproveBox"></div>`);
 const boxes=[...panel.querySelectorAll(".cs-code")];
 boxes.forEach((b,i)=>{b.oninput=()=>{b.value=b.value.replace(/\D/g,"");if(b.value&&i<7)boxes[i+1].focus()};
  b.onkeydown=e=>{if(e.key==="Backspace"&&!b.value&&i>0)boxes[i-1].focus()}});
 async function showRequest(code){
   const box=$("csApproveBox");
   if(!window.__mmdhLinked){box.innerHTML='<div class="cs-note">Update load ho raha hai, app band karke dobara kholein.</div>';return}
   box.innerHTML='<div class="cs-note">Device dhoondh raha hai...</div>';
   try{
     const found=await window.__mmdhLinked.fetchRequest(code);
     if(!found){box.innerHTML='<div class="cs-note">❌ Ye code nahi mila. Naye device par code dekhein — code har 2 minute mein badal jata hai.</div>';return}
     const req=found.req;
     if(req.expiresAt<Date.now()){box.innerHTML='<div class="cs-note">⌛ Code expire ho gaya hai. Naye device par naya code aa gaya hoga, wo likhein.</div>';return}
     const check=await window.__mmdhLinked.checkDigits(req.pubKey);
     const d=req.device||{};
     box.innerHTML=`
      <div class="cs-card">
       <div style="font-size:34px">${d.inApp?"📱":"💻"}</div>
       <b style="font-size:17px">${esc(d.kind||"Naya device")}</b>
       <div style="color:var(--muted)">${d.inApp?"MMDH Chat app":"Website/browser"} · code ${code.slice(0,4)}-${code.slice(4)}</div>
       <div style="margin-top:8px">Check digits: <b>${check}</b> — naye device par bhi yehi digits hone chahiyein.</div>
       <div style="color:var(--muted);margin-top:8px">Approve karne se is device par <b>@${esc(m.username||"")}</b> login ho jayega. Agar ye aap ka device nahi hai to approve na karein.</div>
      </div>
      <div class="cs-sec">Apna password likh kar approve karein</div>
      <input class="cs-input" id="csLinkPass" type="password" autocomplete="current-password" placeholder="Account password">
      <div class="cs-note">Password sirf is phone par check hota hai aur band (encrypted) ho kar naye device ko jata hai — plain kahin save nahi hota.</div>
      <button class="cs-btn" id="csApproveGo">✅ Approve karo</button>`;
     $("csApproveGo").onclick=async()=>{
       const pw=$("csLinkPass").value;
       if(!pw)return toast("Apna password likhein");
       const btn=$("csApproveGo");btn.disabled=true;btn.textContent="Approve ho raha hai...";
       try{
         await window.__mmdhLinked.approve(code,pw);
         toast("🎉 Device link ho gaya — wahan login ho jayega");
         stack.pop();linkedPage();
       }catch(e){
         btn.disabled=false;btn.textContent="✅ Approve karo";
         toast(e.code==="auth/wrong-password"||e.code==="auth/invalid-credential"?"❌ Password ghalat hai":(e.message||"Approve nahi hua, dobara try karein"));
       }
     };
   }catch(e){box.innerHTML='<div class="cs-note">❌ Device nahi mila, internet check karke dobara try karein.</div>'}
 }
 $("csCodeGo").onclick=()=>{const code=boxes.map(b=>b.value).join("");
   if(code.length<8)return toast("Poora 8 number wala code likhein");
   showRequest(code)};
 $("csScanQr").onclick=async()=>{
   const box=$("csScanBox");
   if(!("BarcodeDetector" in window)||!navigator.mediaDevices){
     box.innerHTML='<div class="cs-note">Is phone/browser mein QR scan nahi hai — neeche 8 number wala code likh dein, kaam waisa hi hoga.</div>';return}
   try{
     const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
     box.innerHTML='<video id="csScanVid" autoplay playsinline style="width:100%;border-radius:16px"></video><div class="cs-note">Naye device ka QR camera ke samne rakhein...</div>';
     const vid=$("csScanVid");vid.srcObject=stream;
     const det=new BarcodeDetector({formats:["qr_code"]});
     const stop=()=>stream.getTracks().forEach(t=>t.stop());
     const tick=async()=>{if(!document.body.contains(vid)){stop();return}
       try{const codes=await det.detect(vid);
         if(codes.length){const code=window.__mmdhLinked&&window.__mmdhLinked.parseCode(codes[0].rawValue);
           if(code){stop();box.innerHTML="";boxes.forEach((b,i)=>b.value=code[i]);showRequest(code);return}
           box.innerHTML='<div class="cs-note">Ye MMDH Chat ka link QR nahi hai. Naye device wala QR scan karein ya code likhein.</div>';stop();return}}catch(e){}
       setTimeout(tick,400)};
     tick();
   }catch(e){box.innerHTML='<div class="cs-note">Camera ki ijazat nahi mili — phone settings se camera Allow karein, ya neeche code likh dein.</div>'}};
}

/* ---------- account ---------- */
function accountPage(){
 const m=me()||{};
 render(head("Account")+`
  ${row("➕","Add account","Doosra account add / switch karo","add")}
  <div class="cs-sec">Login and security</div>
  ${row("👆","Passkeys / Fingerprint","Fingerprint ya face se app unlock","bio",LS.get("mmdh-biometric",0)?"On":"")}
  ${row("🔑","Password","Password badlo","pw")}
  ${row("✉️","Email","Login email: "+esc(m.username||"")+"@mmdhchat.app (username se banta hai)","email")}
  ${row("🔐","Two-step verification","App lock PIN lagao","pin",LS.get("mmdh-pin-hash","")?"On":"Off")}
  ${tglRow("Security notifications","Naye device par login ho to khabar mile","secnotif",LS.get("mmdh-sec-notif",true))}
  <div class="cs-sec">Your account</div>
  ${row("@","Username","@"+esc(m.username||""),"user")}
  ${row("📄","Request account info","Apna data export karo (JSON)","export")}
  <div class="cs-div"></div>
  ${row("🗑️","Delete account","Account delete ki request admin ko","del")}`);
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-sec-notif",e.target.checked);toast("✅ Save ho gaya")};
 bindRows({add:()=>go(accountsPage),bio:()=>go(bioPage),pw:()=>go(passwordPage),
  email:()=>toast("✉️ Login username se hota hai, alag email nahi hai"),
  pin:()=>go(pinPage),user:()=>toast("@"+(m.username||"")+" — username badla nahi ja sakta"),
  export:()=>go(backupPage),del:()=>go(deletePage)});
}
function passwordPage(){
 const m=me()||{};
 render(head("Password badlo")+`
  <div class="cs-sec">Maujooda password</div>
  <input class="cs-input" id="csCurPass" type="password" autocomplete="current-password">
  <div class="cs-sec">Naya password (kam az kam 6 characters)</div>
  <input class="cs-input" id="csNewPass" type="password" autocomplete="new-password">
  <button class="cs-btn" id="csPassGo">Password badal do</button>`);
 $("csPassGo").onclick=async()=>{
  const cur=$("csCurPass").value,nw=$("csNewPass").value;
  if(!cur)return toast("Maujooda password likho");
  if(nw.length<6)return toast("Naya password kam az kam 6 characters ka ho");
  try{
   const cred=firebase.auth.EmailAuthProvider.credential(m.username+"@mmdhchat.app",cur);
   await auth().currentUser.reauthenticateWithCredential(cred);
   await auth().currentUser.updatePassword(nw);
   toast("✅ Password badal gaya");stack.pop();accountPage();
  }catch(e){toast(e.code==="auth/wrong-password"||e.code==="auth/invalid-credential"?"Maujooda password ghalat hai":"Password nahi badla, dobara try karo")}};
}
function pinPage(){
 const has=!!LS.get("mmdh-pin-hash","");
 render(head("Two-step verification")+`
  <div class="cs-note">App lock PIN ${has?"laga hua hai 🔐":"abhi nahi laga"}. PIN lagane se app khulne par aur locked chat par PIN manga jayega.</div>
  ${has?`<div class="cs-sec">Maujooda PIN</div><input class="cs-input" id="csPinCur" type="password" inputmode="numeric" maxlength="8">`:""}
  <div class="cs-sec">${has?"Naya PIN (khaali chhoro to PIN hat jayega)":"PIN likho (4-8 number)"}</div>
  <input class="cs-input" id="csPinNew" type="password" inputmode="numeric" maxlength="8">
  <button class="cs-btn" id="csPinGo">${has?"PIN badlo / hatao":"PIN lagao"}</button>
  <div class="cs-note">PIN yaad rakhein — bhool gaye to app lock khulna mushkil hoga.</div>`);
 $("csPinGo").onclick=async()=>{
  if(has){const cur=$("csPinCur").value;
   if(await pinHash(cur)!==LS.get("mmdh-pin-hash",""))return toast("⚠️ Maujooda PIN ghalat hai")}
  const np=$("csPinNew").value.trim();
  if(has&&!np){LS.del("mmdh-pin-hash");toast("🔓 PIN hat gaya");stack.pop();accountPage();return}
  if(!/^\d{4,8}$/.test(np))return toast("⚠️ PIN 4-8 number ka ho");
  LS.set("mmdh-pin-hash",await pinHash(np));toast("🔐 App lock PIN lag gaya");stack.pop();accountPage()};
}
function bioPage(){
 const on=!!LS.get("mmdh-biometric",0);
 render(head("Passkeys / Fingerprint")+`
  <div class="cs-note">Fingerprint/face unlock ${on?"laga hua hai 👆":"abhi nahi laga"}. Ye PIN lock ke saath kaam karta hai — pehle Two-step mein PIN lagayein.</div>
  <button class="cs-btn" id="csBioGo">${on?"Dobara setup karo":"Fingerprint / Face setup karo"}</button>
  ${on?'<button class="cs-btn2" id="csBioOff">Fingerprint unlock band karo</button>':""}`);
 $("csBioGo").onclick=async()=>{
  if(!window.PublicKeyCredential||!navigator.credentials)return toast("Is device/browser mein fingerprint unlock nahi hai — PIN lock use karein 🔐");
  try{
   const avail=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
   if(!avail)return toast("Is device par fingerprint/face available nahi — PIN lock use karein 🔐");
   const cred=await navigator.credentials.create({publicKey:{
    challenge:crypto.getRandomValues(new Uint8Array(32)),rp:{name:"MMDH Chat",id:location.hostname},
    user:{id:new TextEncoder().encode((me()&&me().username)||"mmdh-user"),name:(me()&&me().username)||"user",displayName:(me()&&me().displayName)||"MMDH User"},
    pubKeyCredParams:[{type:"public-key",alg:-7},{type:"public-key",alg:-257}],
    authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required"},timeout:60000}});
   if(cred){LS.set("mmdh-biometric",1);toast("👆 Fingerprint/face unlock lag gaya");bioPage()}
  }catch(e){toast("⚠️ Fingerprint setup nahi hua — PIN lock use karein")}};
 const off=$("csBioOff");if(off)off.onclick=()=>{LS.del("mmdh-biometric");toast("Fingerprint unlock band ho gaya");bioPage()};
}
function deletePage(){
 render(head("Delete account")+`
  <div class="cs-card">⚠️ Account delete karne se aap ka account, profile aur data admin delete kar dega. Ye wapas nahi aayega.<br><br>
  Pehle <b>Chats &gt; Chat backup</b> se backup export kar lena behtar hai.</div>
  <button class="cs-btn" id="csDelGo" style="background:#e5484d;color:#fff">🗑️ Delete ki request admin ko bhejo</button>`);
 $("csDelGo").onclick=()=>{if(confirm("Pakka account delete ki request bhejni hai?"))
   openAdminChat("Assalam-o-Alaikum, mujhe apna MMDH Chat account delete karna hai. Mera username @"+((me()||{}).username||"")+" hai.")};
}
function accountsPage(){
 const m=me()||{};
 let saved=[];try{saved=JSON.parse(localStorage.getItem("mmdh-accounts")||"[]")}catch(e){}
 if(m.username&&!saved.includes(m.username))saved.unshift(m.username);
 render(head("Accounts Center")+`
  <div class="cs-sec">Is phone par accounts</div>
  ${saved.map(u=>`<div class="cs-row" style="cursor:default"><span class="ic">👤</span>
   <span class="grow"><b>@${esc(u)}</b><small>${u===m.username?"Abhi ye account hai":"Switch karne par password likhna hoga"}</small></span>
   ${u!==m.username?`<button class="cs-btn2" data-switch="${esc(u)}" style="margin:0;padding:8px 14px">Switch</button>`:""}</div>`).join("")}
  <button class="cs-btn" id="csAddAccount">➕ Doosra account add karo</button>
  <div class="cs-note">Password save nahi hota — switch par password dobara likhna hoga. Har account ki chats alag mehfooz rehti hain.</div>`);
 panel.querySelectorAll("[data-switch]").forEach(b=>b.onclick=async()=>{
  if(!confirm("@"+b.dataset.switch+" par switch karna hai? Password likhna hoga."))return;
  localStorage.setItem("mmdh-switch-to",b.dataset.switch);close();
  try{await db().ref("users/"+m.uid).update({online:false,lastSeen:Date.now()})}catch(e){}
  await auth().signOut()});
 $("csAddAccount").onclick=async()=>{
  if(!confirm("Doosra account add karna hai? Logout ho kar signup/login screen aayegi."))return;
  close();try{await db().ref("users/"+m.uid).update({online:false,lastSeen:Date.now()})}catch(e){}
  await auth().signOut()};
}
/* ---------- privacy ---------- */
const priv=()=>Object.assign({showOnline:true,showLastSeen:true,photo:"everyone",about:"everyone",readReceipts:true,groups:"everyone",silenceUnknown:false},(me()&&me().privacy)||{});
async function savePriv(patch){const m=me();if(!m)return;m.privacy=Object.assign(priv(),patch);
 try{await db().ref("users/"+m.uid+"/privacy").update(patch)}catch(e){}toast("✅ Privacy save ho gayi")}
function privacyPage(){
 const p=priv();
 render(head("Privacy")+`
  <div class="cs-sec">Kaun dekh sakta hai</div>
  ${tglRow("Last seen and online","Band karo to last seen/online nahi dikhega","lastseen",p.showLastSeen&&p.showOnline)}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Profile picture</b></span></div>${segHtml("photo",[["everyone","Sab ko"],["nobody","Kisi ko nahi"]],p.photo)}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>About</b></span></div>${segHtml("about",[["everyone","Sab ko"],["nobody","Kisi ko nahi"]],p.about)}
  ${row("👁️","Status","Status kis ko dikhe, privacy chuno","status")}
  <div class="cs-div"></div>
  ${tglRow("Read receipts","Band karo to blue tick nahi jayega","receipts",p.readReceipts!==false)}
  ${row("⏳","Disappearing messages","Default timer: "+(LS.get("mmdh-disappear-default",0)?LS.get("mmdh-disappear-default",0)+" ghante":"Band"),"disappear")}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Groups</b><small>Kaun aap ko group mein add kar sakta hai</small></span></div>${segHtml("groups",[["everyone","Sab"],["contacts","Sirf chat wale"],["nobody","Koi nahi"]],p.groups)}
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
 bindSegs(async(k,v)=>{await savePriv({[k]:v});privacyPage()});
 bindRows({status:()=>go(statusPrivacyPage),blocked:()=>go(blockedPage),applock:()=>go(pinPage),
  disappear:()=>go(disappearPage),liveloc:()=>go(liveLocPage),chatlock:()=>go(chatLockPage)});
}
function statusPrivacyPage(){
 const cur=LS.get("mmdh-status-privacy",{mode:"everyone",users:""});
 render(head("Status privacy")+`
  <div class="cs-note">Status lagate waqt ye setting laagu hogi.</div>
  ${segHtml("mode",[["everyone","Sab ko"],["hide","Kuch se chhupao"],["only","Sirf chune hue"]],cur.mode)}
  <div class="cs-sec">Usernames (comma se alag)</div>
  <input class="cs-input" id="csSpUsers" placeholder="e.g. ali, sara123" value="${esc(cur.users||"")}">
  <button class="cs-btn" id="csSpSave">Save karo</button>
  <button class="cs-btn2" id="csSpOpen">👁️ Status lagao</button>`);
 let mode=cur.mode;
 bindSegs((k,v)=>{mode=v;panel.querySelectorAll("[data-seg]").forEach(b=>b.classList.toggle("sel",b.dataset.seg==="mode:"+v))});
 $("csSpSave").onclick=()=>{const users=$("csSpUsers").value.trim();
   LS.set("mmdh-status-privacy",{mode,users});
   const seg=document.querySelector("#statusPrivacy");if(seg)seg.querySelectorAll("button").forEach(b=>b.classList.toggle("sel",b.dataset.v===mode));
   const inp=$("statusPrivacyUsers");if(inp)inp.value=users;
   toast("✅ Status privacy save ho gayi")};
 $("csSpOpen").onclick=()=>{close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
   const b=$("myStatusItem");if(b)b.click();else toast("Chat list ke upar My status par tap karein")};
}
function blockedPage(){
 const m=me()||{};const ids=Object.keys(m.blocked||{});
 const uc=M()&&M().usersCache;
 render(head("Blocked")+`
  ${ids.length?ids.map(uid=>{const u=(uc&&uc.get(uid))||{};
   return `<div class="cs-row" style="cursor:default"><span class="ic">🚫</span>
   <span class="grow"><b>${esc(u.displayName||u.username||uid)}</b><small>@${esc(u.username||"")}</small></span>
   <button class="cs-btn2" data-unblock="${esc(uid)}" style="margin:0;padding:8px 14px">Unblock</button></div>`}).join("")
  :'<div class="cs-note">Koi blocked user nahi hai.</div>'}`);
 panel.querySelectorAll("[data-unblock]").forEach(b=>b.onclick=async()=>{
  try{await db().ref(`users/${m.uid}/blocked/${b.dataset.unblock}`).set(null);
   if(m.blocked)delete m.blocked[b.dataset.unblock];toast("✅ User unblock ho gaya")}catch(e){toast("Unblock nahi hua")}
  blockedPage()});
}
function disappearPage(){
 const cur=LS.get("mmdh-disappear-default",0);
 render(head("Disappearing messages")+`<div class="cs-note">Nayi chats ke liye default timer. Har chat mein alag se bhi badal sakte hain (chat info se).</div>
  ${segHtml("d",[[0,"Band"],[24,"24 ghante"],[168,"7 din"],[2160,"90 din"]],cur)}`);
 bindSegs((k,v)=>{LS.set("mmdh-disappear-default",+v);toast("✅ Default timer save ho gaya");disappearPage()});
}
function liveLocPage(){
 render(head("Live location")+tglRow("Live location share karne do","Band karo to attach menu se live location nahi bheji ja sakegi","ll",LS.get("mmdh-liveloc-allow",true))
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

/* ---------- lists ---------- */
function listsPage(){
 const lists=LS.get("mmdh-custom-lists",[]);
 const favCount=(window.__mmdhFavs?window.__mmdhFavs().size:0);
 const dots=["#25d366","#4da3ff","#b388ff","#ff7eb6","#ffb04d","#ffd24d"];
 render(head("Lists")+`
  ${row("🕐","Unread","Bina padhe messages wali chats","unread")}
  ${row("⭐","Favorites",favCount+" chats","fav")}
  ${row("👥","Groups","Sirf group chats","groups")}
  <div class="cs-sec">Meri lists</div>
  ${lists.length?lists.map((l,i)=>`<div class="cs-row" data-cs="edit${i}"><span class="ic" style="color:${esc(l.color||dots[i%dots.length])}">●</span><span class="grow"><b>${esc(l.name)}</b><small>${(l.chats||[]).length} chats — tap karke edit karo</small></span></div>`).join(""):'<div class="cs-note">Abhi koi apni list nahi hai.</div>'}
  <button class="cs-btn" id="csNewList">➕ Create custom list</button>`);
 bindRows({fav:()=>openFolder("favorites"),unread:()=>openFolder("unread"),groups:()=>openFolder("groups")});
 panel.querySelectorAll("[data-cs^='edit']").forEach(r=>r.onclick=()=>go(()=>listEditPage(+r.dataset.cs.slice(4))));
 $("csNewList").onclick=()=>go(()=>listEditPage(-1));
}
function openFolder(f){close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
 const b=document.querySelector('#folderChips [data-folder="'+f+'"]');if(b)b.click();else toast("Chat list mein ye filter hai")}
function listEditPage(idx){
 const lists=LS.get("mmdh-custom-lists",[]);
 const l=idx>=0?lists[idx]:{name:"",chats:[],color:"#25d366"};
 const chats=(M()&&M().myChats)||[];
 const dots=["#25d366","#4da3ff","#b388ff","#ff7eb6","#ffb04d","#ffd24d","#ff5c5c","#2dd4bf"];
 render(head(idx>=0?"List edit karo":"Create custom list")+`
  <input class="cs-input" id="csListName" placeholder="List ka naam (masalan: Dost, Kaam)" value="${esc(l.name)}">
  <div class="cs-sec">Rang</div>
  <div class="cs-swatches">${dots.map(c=>`<button data-dot="${c}" style="background:${c}" class="${(l.color||dots[0])===c?"sel":""}"></button>`).join("")}</div>
  <div class="cs-sec">Chats chuno</div>
  ${chats.length?chats.map(c=>`<div class="cs-row" style="cursor:default"><span class="grow"><b>${esc(c.peerName||c.peerUsername||"Chat")}</b></span><span class="cs-tgl"><input type="checkbox" data-lc="${esc(c.chatId)}" ${(l.chats||[]).includes(c.chatId)?"checked":""}><span class="tr"></span></span></div>`).join(""):'<div class="cs-note">Abhi koi chat nahi hai.</div>'}
  <button class="cs-btn" id="csListSave">Save karo</button>
  ${idx>=0?'<button class="cs-btn2" id="csListDel" style="color:#f15c6d">List delete karo</button>':""}`);
 let color=l.color||dots[0];
 panel.querySelectorAll("[data-dot]").forEach(b=>b.onclick=()=>{color=b.dataset.dot;
  panel.querySelectorAll("[data-dot]").forEach(x=>x.classList.toggle("sel",x===b))});
 $("csListSave").onclick=()=>{const name=$("csListName").value.trim();if(!name)return toast("List ka naam likhein");
   const sel=[...panel.querySelectorAll("[data-lc]:checked")].map(c=>c.dataset.lc);
   if(idx>=0)lists[idx]={name,chats:sel,color};else lists.push({name,chats:sel,color});
   LS.set("mmdh-custom-lists",lists);toast("✅ List save ho gayi");stack.pop();listsPage()};
 const del=$("csListDel");if(del)del.onclick=()=>{lists.splice(idx,1);LS.set("mmdh-custom-lists",lists);toast("List delete ho gayi");stack.pop();listsPage()};
}
/* ---------- chats / appearance / backup ---------- */
function chatsPage(){
 const st=mySettings();
 render(head("Chats")+`
  <div class="cs-sec">Display</div>
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Theme</b><small>Dark / light mode</small></span></div>${segHtml("theme",[["light","Light"],["dark","Dark"]],st.theme)}
  ${row("🎨","Default chat theme","Wallpaper aur accent color","appearance")}
  ${tglRow("Enter is send","Enter dabane par message jaye, band karo to nayi line","enter",LS.get("mmdh-enter-send",true))}
  ${tglRow("Media visibility","Photo/video gallery mein dikhein (device par laagu hoga)","mediavis",LS.get("mmdh-media-visibility",true))}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Font size</b></span></div>${segHtml("font",[["small","Chhota"],["medium","Medium"],["large","Bara"]],st.font)}
  ${tglRow("Sticker suggestions","Emoji likhne par sticker tajweez","stickersug",LS.get("mmdh-sticker-sug",true))}
  ${tglRow("Keep chats archived","Naya message aane par bhi chat archived rahe","keeparch",LS.get("mmdh-keep-archived",false))}
  <div class="cs-sec">Backup aur history</div>
  ${row("💾","Chat backup","Export / import backup file","backup")}
  ${row("☁️","Cloud backup","Firebase par backup","cloud")}
  ${row("🔄","Transfer chats","Doosre phone par chats le jao","transfer")}
  ${row("🗄️","Chat history","Archived chats, starred messages","history")}
  ${row("⭐","Starred messages","Star kiye hue messages","star")}
  ${row("🔍","Sab chats mein search","Har chat ke messages dhoondho","gsearch")}`);
 bindSegs(async(k,v)=>{await saveMySettings({[k]:v});chatsPage()});
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{
  const map={enter:"mmdh-enter-send",mediavis:"mmdh-media-visibility",stickersug:"mmdh-sticker-sug",keeparch:"mmdh-keep-archived"};
  LS.set(map[c.dataset.tgl],c.checked);toast("✅ Setting save ho gayi")});
 bindRows({appearance:()=>go(appearancePage),backup:()=>go(backupPage),cloud:()=>go(cloudPage),
  transfer:()=>go(transferPage),history:()=>go(historyPage),star:()=>go(starredPage),gsearch:()=>go(globalSearchPage)});
}
function appearancePage(){
 const st=mySettings();
 const accents=[["Sabz","#25d366","#128c7e"],["Neela","#4da3ff","#2563eb"],["Jamni","#b388ff","#7c3aed"],["Gulabi","#ff7eb6","#db2777"],["Narangi","#ffb04d","#ea580c"],["Sunehra","#ffd24d","#ca8a04"]];
 const cur=(LS.get("mmdh-accent",accents[0])||[])[0];
 const walls=["#0b141a","#ece5dd","#10261f","#1c1c2e","#2b1a24","#0f2438"];
 render(head("Appearance")+`
  <div class="cs-sec">App theme</div>${segHtml("theme",[["light","Light"],["dark","Dark"]],st.theme)}
  <div class="cs-sec">Chat wallpaper</div>
  <div class="cs-swatches">${walls.map(w=>`<button data-wall="${w}" style="background:${w}" class="${st.wallpaper===w?"sel":""}"></button>`).join("")}</div>
  <div class="cs-sec">Chat theme color (accent)</div>
  <div class="cs-chips">${accents.map(([n,c])=>`<button data-acc="${n}" class="${cur===n?"sel":""}" style="border-color:${c}">● ${n}</button>`).join("")}</div>
  <div class="cs-sec">Font size</div>${segHtml("font",[["small","Chhota"],["medium","Medium"],["large","Bara"]],st.font)}`);
 bindSegs(async(k,v)=>{await saveMySettings({[k]:v});appearancePage()});
 panel.querySelectorAll("[data-wall]").forEach(b=>b.onclick=async()=>{await saveMySettings({wallpaper:b.dataset.wall});appearancePage()});
 panel.querySelectorAll("[data-acc]").forEach(b=>b.onclick=()=>{const a=accents.find(x=>x[0]===b.dataset.acc);
  LS.set("mmdh-accent",a);document.documentElement.style.setProperty("--accent",a[1]);document.documentElement.style.setProperty("--green2",a[2]);
  toast("🎨 Color lag gaya");appearancePage()});
}
function backupPage(){
 render(head("Chat backup")+`
  <div class="cs-note">Backup file mein is phone ki chats, quick replies aur settings save hoti hain. Doosre phone par import karke restore kar sakte hain.</div>
  <button class="cs-btn" id="csBkExport">💾 Backup export karo</button>
  <button class="cs-btn2" id="csBkImport">📥 Backup import karo</button>
  <div class="cs-div"></div>
  ${row("☁️","Cloud backup","Firebase par backup / restore","cloud")}`);
 bindRows({cloud:()=>go(cloudPage)});
 $("csBkExport").onclick=()=>{
  const data={app:"MMDH Chat",version:VER,exportedAt:new Date().toISOString(),
   cache:LS.get("mmdh-offline-cache-v1",null),quickReplies:LS.get("mmdh-quick-replies",null),accent:LS.get("mmdh-accent",null)};
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:"application/json"}));
  a.download="mmdh-chat-backup.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast("✅ Backup file download ho gayi")};
 $("csBkImport").onclick=()=>{const f=document.createElement("input");f.type="file";f.accept=".json,application/json";
  f.onchange=()=>{const file=f.files[0];if(!file)return;const r=new FileReader();
   r.onload=()=>{try{const d=JSON.parse(r.result);if(d.app!=="MMDH Chat")throw 0;
    if(d.cache)LS.set("mmdh-offline-cache-v1",d.cache);
    if(d.quickReplies)LS.set("mmdh-quick-replies",d.quickReplies);
    if(d.accent)LS.set("mmdh-accent",d.accent);
    toast("✅ Backup restore ho gaya — refresh ho raha hai");setTimeout(()=>location.reload(),1200);
   }catch(e){toast("⚠️ Ye sahi backup file nahi hai")}};
   r.readAsText(file)};f.click()};
}
async function cloudPage(){
 const m=me();if(!m)return render(head("Cloud backup")+`<div class="cs-note">Pehle login karein.</div>`);
 render(head("Cloud backup")+`<div class="cs-note">Load ho raha hai...</div>`);
 let info=null;try{info=(await db().ref(`users/${m.uid}/cloudBackup`).get()).val()}catch(e){}
 render(head("Cloud backup")+`
  <div class="cs-note">Chats ki copy aap ke account mein Firebase par save ho jayegi. Naye phone par login karke restore kar sakenge. Sirf aap ka account isay parh sakta hai.</div>
  <div class="cs-card">${info?`✅ Aakhri backup: ${new Date(info.at).toLocaleString()} · ${info.chats||0} chats`:"Abhi cloud backup nahi hai."}</div>
  <button class="cs-btn" id="csCbUp">☁️ Abhi backup karo</button>
  <button class="cs-btn2" id="csCbDown">📥 Cloud se restore karo</button>
  <button class="cs-btn2" id="csCbDel" style="color:#f15c6d">🗑️ Cloud backup delete karo</button>`);
 $("csCbUp").onclick=async()=>{try{
   const cache=LS.get("mmdh-offline-cache-v1",null);
   const payload={at:Date.now(),version:VER,chats:(cache&&cache.chats||[]).length,
    data:JSON.stringify({cache,quickReplies:LS.get("mmdh-quick-replies",null),favorites:LS.get("mmdh-favorites",[]),broadcasts:LS.get("mmdh-broadcasts",[]),events:LS.get("mmdh-events",[])})};
   if(payload.data.length>4500000)return toast("⚠️ Backup bohat bara hai — pehle purani media chats saaf karein");
   await db().ref(`users/${m.uid}/cloudBackup`).set(payload);toast("✅ Cloud backup ho gaya");cloudPage();
  }catch(e){toast("⚠️ Backup nahi hua — internet check karein")}};
 $("csCbDown").onclick=async()=>{try{
   const v=(await db().ref(`users/${m.uid}/cloudBackup`).get()).val();
   if(!v||!v.data)return toast("Cloud par backup nahi mila");
   if(!confirm("Cloud backup restore karna hai? Is phone ki local copy badal jayegi, server chats safe rahenge."))return;
   const d=JSON.parse(v.data);
   if(d.cache)LS.set("mmdh-offline-cache-v1",d.cache);
   if(d.quickReplies)LS.set("mmdh-quick-replies",d.quickReplies);
   if(d.favorites)LS.set("mmdh-favorites",d.favorites);
   if(d.broadcasts)LS.set("mmdh-broadcasts",d.broadcasts);
   if(d.events)LS.set("mmdh-events",d.events);
   toast("✅ Restore ho gaya — refresh ho raha hai");setTimeout(()=>location.reload(),1100);
  }catch(e){toast("⚠️ Restore nahi hua")}};
 $("csCbDel").onclick=async()=>{if(confirm("Cloud backup delete karna hai?")){
   try{await db().ref(`users/${m.uid}/cloudBackup`).remove();toast("Cloud backup delete ho gaya")}catch(e){toast("Delete nahi hua")}
   cloudPage()}};
}
function transferPage(){
 render(head("Transfer chats")+`
  <div class="cs-note">Chats doosre phone par le jane ke 2 tareeqay hain:</div>
  <div class="cs-card"><b>1️⃣ Wahi account se login (sab se asaan)</b><br>
  Naye phone par MMDH Chat lagayein aur wahi username/password se login karein — chats server se khud sync ho jayengi.</div>
  <div class="cs-card"><b>2️⃣ Backup file</b><br>
  Yahan se backup export karke file naye phone par bhejein, wahan Chat backup &gt; Import se restore karein.</div>
  <button class="cs-btn" id="csTrBackup">💾 Backup page kholo</button>
  <button class="cs-btn2" id="csTrCloud">☁️ Cloud backup kholo</button>`);
 $("csTrBackup").onclick=()=>go(backupPage);
 $("csTrCloud").onclick=()=>go(cloudPage);
}
function historyPage(){
 const chats=(M()&&M().myChats)||[];
 const arch=chats.filter(c=>c.archived);
 render(head("Chat history")+`
  ${row("🗄️","Archived chats",arch.length+" chats archive mein","arch")}
  ${row("⭐","Starred messages","Star kiye hue messages","star")}
  ${row("💾","Chat backup","Export / import / cloud","backup")}
  <div class="cs-div"></div>
  <button class="cs-btn2" id="csClearCache" style="color:#f15c6d">🗑️ Is phone ka cache saaf karo</button>
  <div class="cs-note">Sirf is phone ki local copy saaf hogi — server par chats bilkul safe hain, internet par dobara sync ho jayengi.</div>`);
 bindRows({star:()=>go(starredPage),backup:()=>go(backupPage),
  arch:()=>{close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
   const t=$("archToggle");if(t)t.click();else toast("Koi archived chat nahi hai")}});
 $("csClearCache").onclick=()=>{if(!confirm("Is phone ka local cache saaf karna hai? Server chats safe rahenge."))return;
  const b=$("clearCacheBtn");if(b)b.click();else{LS.del("mmdh-offline-cache-v1");toast("Cache saaf ho gaya");setTimeout(()=>location.reload(),700)}};
}
function cacheChats(){const c=LS.get("mmdh-offline-cache-v1",null);return(c&&c.chats)||[]}
function starredPage(){
 let items=[];cacheChats().forEach(ch=>{const star=ch.starred||{};
  (ch.messages||[]).forEach(m=>{if(star[m.id]||m.starred)items.push({chat:ch.peerName||ch.peerUsername||"Chat",text:m.text||"📎 Media",time:m.time})})});
 items.sort((a,b)=>(b.time||0)-(a.time||0));
 render(head("Starred messages")+(items.length?items.slice(0,100).map(i=>`
  <div class="cs-row" style="cursor:default"><span class="ic">⭐</span><span class="grow"><b>${esc(i.text)}</b>
  <small>${esc(i.chat)}${i.time?" · "+new Date(i.time).toLocaleString():""}</small></span></div>`).join("")
  :'<div class="cs-note">Abhi koi starred message nahi hai. Message ko press karke ⭐ dabayein.</div>'));
}
function globalSearchPage(){
 render(head("Sab chats mein search")+`
  <input class="cs-input" id="csGsInput" placeholder="Message likho jo dhoondhna hai...">
  <div id="csGsResults"><div class="cs-note">Likhna shuru karein, har chat se result aayega.</div></div>`);
 const inp=$("csGsInput");inp.focus();
 inp.oninput=()=>{const q=inp.value.trim().toLowerCase();const box=$("csGsResults");
  if(q.length<2){box.innerHTML='<div class="cs-note">Kam az kam 2 harf likhein.</div>';return}
  let out=[];
  cacheChats().forEach(ch=>{(ch.messages||[]).forEach(m=>{
   if(m.text&&m.text.toLowerCase().includes(q))out.push({chat:ch.peerName||ch.peerUsername||"Chat",text:m.text,time:m.time})})});
  out.sort((a,b)=>(b.time||0)-(a.time||0));
  box.innerHTML=out.length?out.slice(0,80).map(i=>`
   <div class="cs-row" style="cursor:default"><span class="ic">💬</span><span class="grow"><b>${esc(i.text)}</b>
   <small>${esc(i.chat)}${i.time?" · "+new Date(i.time).toLocaleString():""}</small></span></div>`).join("")
   :'<div class="cs-note">Koi message nahi mila.</div>'};
}

/* ---------- broadcasts / events ---------- */
async function broadcastPage(){
 const m=me();if(!m)return render(head("Broadcasts")+`<div class="cs-note">Pehle login karein.</div>`);
 render(head("Broadcasts")+`<div class="cs-note">Load ho raha hai...</div>`);
 let lists=LS.get("mmdh-broadcasts",[]);
 try{const s=await db().ref(`users/${m.uid}/broadcastLists`).get();if(s.exists()){lists=Object.values(s.val()||{});LS.set("mmdh-broadcasts",lists)}}catch(e){}
 render(head("Broadcasts")+`
  <div class="cs-note">Ek message chune hue logon ko alag alag chat mein jayega — group nahi banta, jawab sirf aap ko aayega.</div>
  ${lists.length?lists.map((l,i)=>`<div class="cs-row" style="cursor:default"><span class="ic">📢</span>
   <span class="grow"><b>${esc(l.name)}</b><small>${(l.members||[]).length} log</small></span>
   <button class="cs-btn" data-bc-send="${i}" style="margin:0;padding:9px 15px">Message bhejo</button>
   <button class="cs-btn2" data-bc-del="${i}" style="margin:0 0 0 6px;padding:9px 12px">🗑️</button></div>`).join("")
   :'<div class="cs-note">Abhi koi broadcast list nahi hai.</div>'}
  <div class="cs-sec">Nayi list banao</div>
  <input class="cs-input" id="csBcName" placeholder="List ka naam, e.g. Dost">
  ${pickerHtml()}
  <button class="cs-btn" id="csBcCreate">List banao</button>`);
 const save=async()=>{LS.set("mmdh-broadcasts",lists);
  try{const obj={};lists.forEach((l,i)=>obj["l"+i]=l);await db().ref(`users/${m.uid}/broadcastLists`).set(obj)}catch(e){}};
 $("csBcCreate").onclick=async()=>{
  const name=$("csBcName").value.trim();if(!name)return toast("List ka naam likho");
  const picked=[...panel.querySelectorAll(".cs-pick input:checked")].map(i=>({uid:i.value,username:i.dataset.un,name:i.dataset.name}));
  if(!picked.length)return toast("Kam az kam 1 banda chuno");
  lists.push({name,members:picked,createdAt:Date.now()});await save();toast("✅ Broadcast list ban gayi");broadcastPage()};
 panel.querySelectorAll("[data-bc-del]").forEach(b=>b.onclick=async()=>{lists.splice(+b.dataset.bcDel,1);await save();broadcastPage()});
 panel.querySelectorAll("[data-bc-send]").forEach(b=>b.onclick=()=>go(()=>broadcastSendPage(lists[+b.dataset.bcSend])));
}
function broadcastSendPage(l){
 render(head("📢 "+(l.name||"Broadcast"))+`
  <div class="cs-note">${(l.members||[]).length} logon ko jayega: ${esc((l.members||[]).map(x=>x.name).join(", "))}</div>
  <textarea class="cs-input" id="csBcText" rows="4" placeholder="Message likho..."></textarea>
  <button class="cs-btn" id="csBcGo">Sab ko bhejo</button>`);
 $("csBcGo").onclick=async()=>{
  const text=$("csBcText").value.trim();if(!text)return toast("Message likho");
  let ok=0;
  for(const mem of (l.members||[])){try{
   await M().sendPayload({type:"text",text},text,{chatId:M().chatIdFor(me().uid,mem.uid),peerUid:mem.uid,peerUsername:mem.username,peerName:mem.name,isGroup:false});ok++}catch(e){}}
  toast(`✅ Broadcast ${ok}/${(l.members||[]).length} logon ko chala gaya`);
  stack.pop();broadcastPage()};
}
async function eventsPage(filter){
 const m=me();if(!m)return render(head("Events")+`<div class="cs-note">Pehle login karein.</div>`);
 filter=filter||"all";
 render(head("Events")+`<div class="cs-note">Load ho raha hai...</div>`);
 let evs=LS.get("mmdh-events",[]);
 try{const s=await db().ref(`users/${m.uid}/events`).get();if(s.exists()){evs=Object.values(s.val()||{});LS.set("mmdh-events",evs)}}catch(e){}
 evs.sort((a,b)=>a.when-b.when);
 const now=Date.now();
 const upcoming=evs.filter(e=>e.when>=now),past=evs.filter(e=>e.when<now).reverse();
 const notResp=upcoming.filter(e=>e.groupId&&!e.responded);
 const shown=filter==="scheduled"?upcoming:filter==="notresp"?notResp:upcoming;
 const groups=(M()&&M().myChats||[]).filter(c=>c.isGroup);
 const evRow=(e,i)=>`<div class="cs-row" style="cursor:default"><span class="ic">📅</span>
   <span class="grow"><b>${esc(e.title)}</b><small>${new Date(e.when).toLocaleString()}${e.groupName?" · "+esc(e.groupName):""}${e.when<now?" · ho gaya":""}</small></span>
   <button class="cs-btn2" data-ev-del="${esc(e.title)}|${e.when}" style="margin:0;padding:8px 12px">🗑️</button></div>`;
 render(head("Events")+`
  ${segHtml("f",[["all","All"],["scheduled","Scheduled"],["notresp","Not responded"]],filter)}
  ${shown.length?shown.map(evRow).join(""):`
   <div class="cs-card" style="text-align:center"><div style="font-size:44px">📅</div>
   <b>No upcoming events</b><br><span style="color:var(--muted)">Naya event banayein, group ko khabar bhi chali jayegi.</span></div>`}
  <div class="cs-sec">Naya event</div>
  <input class="cs-input" id="csEvTitle" placeholder="Event ka naam, e.g. Dost ki dawat">
  <input class="cs-input" id="csEvWhen" type="datetime-local">
  <select class="cs-input" id="csEvGroup"><option value="">Group ko khabar na bhejo</option>
   ${groups.map(g=>`<option value="${esc(g.chatId)}" data-name="${esc(g.peerName||"Group")}">${esc(g.peerName||"Group")}</option>`).join("")}</select>
  <button class="cs-btn" id="csEvCreate">➕ Create event</button>
  <div class="cs-note">Event se 1 ghanta pehle app khuli ho to yaad dilaya jayega.</div>
  ${past.length?`<div class="cs-sec">Past events</div>${past.map(evRow).join("")}`:""}`);
 bindSegs((k,v)=>eventsPage(v));
 const save=async()=>{LS.set("mmdh-events",evs);
  try{const o={};evs.forEach((e,i)=>o["e"+i]=e);await db().ref(`users/${m.uid}/events`).set(o)}catch(e){}};
 $("csEvCreate").onclick=async()=>{
  const title=$("csEvTitle").value.trim(),when=$("csEvWhen").value;
  if(!title||!when)return toast("Naam aur time dono likho");
  const sel=$("csEvGroup"),gid=sel.value,gname=gid?sel.selectedOptions[0].dataset.name:"";
  evs.push({title,when:new Date(when).getTime(),groupId:gid,groupName:gname,reminded:false});await save();
  if(gid){const g=groups.find(x=>x.chatId===gid);
   if(g)try{await M().sendPayload({type:"text",text:`📅 Event: ${title}\n🕐 ${new Date(when).toLocaleString()}`},"📅 Event: "+title,g)}catch(e){}}
  toast("✅ Event ban gaya");eventsPage(filter)};
 panel.querySelectorAll("[data-ev-del]").forEach(b=>b.onclick=async()=>{
  const[title,when]=b.dataset.evDel.split("|");
  evs=evs.filter(e=>!(e.title===title&&String(e.when)===when));await save();eventsPage(filter)});
}
/* ---------- notifications ---------- */
function playTone(kind){
 if(kind==="none")return;
 try{const ctx=new(window.AudioContext||window.webkitAudioContext)();
  const notes={default:[880,1174],soft:[523,659],pop:[1046],bell:[1568,2093]}[kind]||[880];
  notes.forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=f;o.type="sine";
   g.gain.setValueAtTime(.14,ctx.currentTime+i*.16);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+i*.16+.32);
   o.connect(g).connect(ctx.destination);o.start(ctx.currentTime+i*.16);o.stop(ctx.currentTime+i*.16+.34)});
 }catch(e){}
}
function notifPage(){
 const st=mySettings();
 const tones=[["default","Default 🔔"],["soft","Soft 🎵"],["pop","Pop 💬"],["bell","Bell 🛎️"],["none","Band 🔇"]];
 const cur=LS.get("mmdh-tones",{msg:"default",group:"default",call:"default"});
 const toneSeg=k=>`<div class="cs-chips">${tones.map(([v,t])=>`<button data-tone="${k}:${v}" class="${cur[k]===v?"sel":""}">${t}</button>`).join("")}</div>`;
 render(head("Notifications")+`
  ${tglRow("Conversation tones","Chat khuli ho tab bhi tone baje","convtones",LS.get("mmdh-conv-tones",true))}
  ${tglRow("Reminders","Schedule/event ki yaad dehani","reminders",LS.get("mmdh-reminders",true))}
  <div class="cs-sec">Messages</div>
  ${tglRow("Message sound","Naye message par awaz + upar notification","sound",st.sound!==false)}
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Notification tone</b></span></div>${toneSeg("msg")}
  ${tglRow("Vibrate","Message par phone vibrate ho (device par laagu)","vibrate",LS.get("mmdh-vibrate",true))}
  ${tglRow("Light","Notification light (device par laagu hoga)","light",LS.get("mmdh-notif-light",false))}
  ${tglRow("High priority notifications","Upar banner ki tarah dikhe","highpri",LS.get("mmdh-high-pri",true))}
  ${tglRow("Reaction notifications","Koi reaction de to khabar mile","reactions",LS.get("mmdh-reaction-notif",true))}
  <div class="cs-sec">Groups</div>
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Group tone</b></span></div>${toneSeg("group")}
  ${tglRow("Group vibrate","Group message par vibrate (device par laagu)","gvibrate",LS.get("mmdh-group-vibrate",true))}
  <div class="cs-sec">Calls</div>
  <div class="cs-row" style="cursor:default"><span class="grow"><b>Call ringtone</b></span></div>${toneSeg("call")}
  <div class="cs-sec">Status</div>
  ${tglRow("Status notifications","Koi status lagaye to khabar mile","statusnotif",LS.get("mmdh-status-notif",false))}
  <div class="cs-sec">App icon badge</div>
  ${tglRow("Unread count badge","App icon par unread number (device/launcher par laagu)","badge",LS.get("mmdh-icon-badge",true))}
  <div class="cs-div"></div>
  <button class="cs-btn" id="csToneTest">▶️ Tone suno</button>
  <button class="cs-btn2" id="csNotifPerm">🔔 Notification permission / test</button>
  <div class="cs-note">Call har haal mein aaye is ke liye phone Settings mein: Apps &gt; MMDH Chat &gt; Notifications <b>Allow</b>, Battery <b>Unrestricted</b>, Xiaomi/Oppo/Vivo par <b>Autostart ON</b> aur app ko recent apps mein lock karein.</div>`);
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=async()=>{
  if(c.dataset.tgl==="sound"){await saveMySettings({sound:c.checked});return}
  const map={convtones:"mmdh-conv-tones",reminders:"mmdh-reminders",vibrate:"mmdh-vibrate",light:"mmdh-notif-light",
   highpri:"mmdh-high-pri",reactions:"mmdh-reaction-notif",gvibrate:"mmdh-group-vibrate",statusnotif:"mmdh-status-notif",badge:"mmdh-icon-badge"};
  LS.set(map[c.dataset.tgl],c.checked);toast("✅ Setting save ho gayi")});
 panel.querySelectorAll("[data-tone]").forEach(b=>b.onclick=()=>{
  const[k,v]=b.dataset.tone.split(":");cur[k]=v;LS.set("mmdh-tones",cur);playTone(v);notifPage()});
 $("csToneTest").onclick=()=>playTone(cur.msg);
 $("csNotifPerm").onclick=async()=>{
  if(!("Notification" in window))return toast("Is browser mein notification nahi hai");
  const p=await Notification.requestPermission();
  if(p==="granted"){new Notification("MMDH Chat 🔔",{body:"Notification theek kaam kar raha hai 😊",icon:"icon-192.png"});toast("✅ Notification bhej diya")}
  else toast("⚠️ Notification Allow nahi hua — phone settings se Allow karein")};
}
/* ---------- agents / storage / parental / access ---------- */
function agentsPage(){
 render(head("Agents — MMDH AI")+`
  <div class="cs-note">MMDH AI chat list ke upar hai. Jawab ka style yahan se chunein.</div>
  <div class="cs-sec">Jawab ka style</div>
  ${segHtml("style",[["friendly","😊 Dostana"],["short","⚡ Chhota jawab"],["detail","📚 Tafseel se"]],LS.get("mmdh-ai-style","friendly"))}
  ${tglRow("Emoji zyada","Jawab mein zyada emoji","aiemoji",LS.get("mmdh-ai-emoji",true))}
  <button class="cs-btn" id="csAiOpen">💬 MMDH AI se chat karo</button>
  <button class="cs-btn2" id="csAiClear">🗑️ AI chat history saaf karo</button>`);
 bindSegs((k,v)=>{LS.set("mmdh-ai-style",v);toast("✅ AI style save ho gaya");agentsPage()});
 panel.querySelector("[data-tgl]").onchange=e=>{LS.set("mmdh-ai-emoji",e.target.checked);toast("✅ Save ho gaya")};
 $("csAiOpen").onclick=()=>{close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
  const r=$("aiRow");if(r)r.click();else toast("Chat list ke upar MMDH AI hai")};
 $("csAiClear").onclick=()=>{const b=$("aiClearBtn");if(b)b.click();
  Object.keys(localStorage).filter(k=>k.toLowerCase().includes("ai")&&k.includes("histor")).forEach(k=>localStorage.removeItem(k));
  toast("✅ AI history saaf ho gayi")};
}
async function storagePage(){
 render(head("Storage and data")+`<div class="cs-note">Hisab ho raha hai...</div>`);
 let est="";try{const e=await navigator.storage.estimate();est=((e.usage||0)/1048576).toFixed(1)+" MB istemal ho raha hai"}catch(e){}
 const chats=cacheChats();const msgs=chats.reduce((a,c)=>a+((c.messages||[]).length),0);
 render(head("Storage and data")+`
  ${row("💾","Manage storage",(est?est+" · ":"")+chats.length+" chats, "+msgs+" messages is phone par","manage")}
  ${row("☁️","Chat backup","Backup export / cloud backup","backup")}
  ${row("📊","Network usage","Andaza istemal is device par","net")}
  <div class="cs-div"></div>
  ${tglRow("Use less data for calls","Call par kam data lage, quality thodi kam ho sakti hai","lessdata",LS.get("mmdh-less-data-calls",false))}
  <div class="cs-sec">Media upload quality</div>
  ${segHtml("upq",[["standard","Standard"],["hd","HD"]],LS.get("mmdh-upload-quality","standard"))}
  <div class="cs-sec">Auto-download quality</div>
  ${segHtml("dlq",[["standard","Standard"],["hd","HD"]],LS.get("mmdh-download-quality","standard"))}
  <div class="cs-sec">Media auto-download</div>
  ${tglRow("Mobile data par","Photo khud download ho","dlmobile",LS.get("mmdh-dl-mobile",true))}
  ${tglRow("Wi-Fi par","Photo khud download ho","dlwifi",LS.get("mmdh-dl-wifi",true))}
  ${tglRow("Roaming par","Roaming mein auto-download","dlroam",LS.get("mmdh-dl-roaming",false))}
  ${tglRow("Photo bhejne se pehle edit","Caption, crop, filter wala screen","imgedit",!LS.get("mmdh-img-edit-off",false))}
  <div class="cs-note">Auto-download band ho to photo tap karke khulegi. Network wala asar device ke internet par laagu hoga.</div>`);
 bindSegs((k,v)=>{LS.set(k==="upq"?"mmdh-upload-quality":"mmdh-download-quality",v);toast("✅ Quality save ho gayi");storagePage()});
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{
  const map={lessdata:"mmdh-less-data-calls",dlmobile:"mmdh-dl-mobile",dlwifi:"mmdh-dl-wifi",dlroam:"mmdh-dl-roaming"};
  if(c.dataset.tgl==="imgedit")LS.set("mmdh-img-edit-off",!c.checked);
  else LS.set(map[c.dataset.tgl],c.checked);
  LS.set("mmdh-media-auto",LS.get("mmdh-dl-mobile",true)||LS.get("mmdh-dl-wifi",true));
  toast("✅ Setting save ho gayi")});
 bindRows({backup:()=>go(backupPage),
  manage:()=>toast("💾 "+(est||"Size maloom nahi")+" — cache saaf karne ke liye Chats > Chat history"),
  net:()=>toast("📊 Andaza: "+chats.length+" chats, "+msgs+" messages is phone par save hain")});
}
function parentalPage(){
 render(head("Parental controls")+`
  <div class="cs-note">Family ke liye safety settings. PIN lock lagane se app khulne par PIN manga jayega.</div>
  ${tglRow("App lock PIN lazmi","Har dafa app khulne par PIN","waParPin",LS.get("mmdh-waParPin",false))}
  ${tglRow("Status chhupao","Doosron ke status na dikhein","waParStatus",LS.get("mmdh-waParStatus",false))}
  ${tglRow("Naye log search band","Username search se naye log na milein","waParSearch",LS.get("mmdh-waParSearch",false))}
  ${tglRow("Call sirf doston se","Sirf chat wale log call kar sakein","waParCall",LS.get("mmdh-waParCall",false))}
  <button class="cs-btn" id="csParPin">🔐 PIN lagao / badlo</button>`);
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{
  LS.set("mmdh-"+c.dataset.tgl,c.checked);
  const sr=$("statusRow");if(sr)sr.style.display=LS.get("mmdh-waParStatus",false)?"none":"";
  const si=$("searchInput");
  if(si&&LS.get("mmdh-waParSearch",false)){si.placeholder="Search band hai (parental controls)";si.disabled=true}
  else if(si){si.disabled=false;si.placeholder="Search..."}
  toast("✅ Setting save ho gayi")});
 $("csParPin").onclick=()=>go(pinPage);
}
function accessPage(){
 render(head("Accessibility")
  +tglRow("Zyada contrast","Text aur lines zyada saaf","wa-contrast",LS.get("mmdh-wa-contrast",false))
  +tglRow("Bara font","Har jagah bara text","wa-bigfont",LS.get("mmdh-wa-bigfont",false))
  +tglRow("Animation kam karo","Harkat wale effects band","wa-noanim",LS.get("mmdh-wa-noanim",false))
  +row("🔤","Font size","Chhota / medium / bara","font"));
 panel.querySelectorAll("[data-tgl]").forEach(c=>c.onchange=()=>{LS.set("mmdh-"+c.dataset.tgl,c.checked);
   document.documentElement.classList.toggle(c.dataset.tgl,c.checked);toast("✅ Setting lag gayi")});
 bindRows({font:()=>go(appearancePage)});
}

/* ---------- language / help / invite / updates / admin / about ---------- */
function languagePage(){
 const cur=LS.get("mmdh-lang","roman");
 render(head("App language")+`
  ${[["roman","Roman Urdu","Urdu English harfon mein"],["en","English","English language"],["urdu","اردو","اردو رسم الخط"]]
    .map(([v,t,s])=>`<div class="cs-row" data-lang="${v}"><span class="ic">${cur===v?"✅":"🌐"}</span><span class="grow"><b>${t}</b><small>${s}</small></span></div>`).join("")}
  <div class="cs-note">Home, tabs aur menu ki language badal jayegi. App refresh hogi.</div>`);
 panel.querySelectorAll("[data-lang]").forEach(r=>r.onclick=()=>{LS.set("mmdh-lang",r.dataset.lang);location.reload()});
}
function helpPage(){
 render(head("Help and feedback")+`
  ${row("📖","Help center — app guide","MMDH AI se poochho, step-by-step batayega","ai")}
  ${row("💬","Admin se rabta","@mmdhadmin ko message karo","admin")}
  ${row("🐞","Masla report karo","Admin ko masla batao","bug")}
  ${row("🛡️","Privacy Policy","Aap ka data kaise safe hai","pp")}
  ${row("📜","Terms of Use","App ke qawaneen","terms")}
  ${row("🎬","Welcome tour dobara dekho","App ki pehchan wali slides","tour")}`);
 bindRows({
  ai:()=>{close();const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
   const r=$("aiRow");if(r)r.click();else toast("Chat list ke upar MMDH AI hai")},
  admin:()=>openAdminChat(""),bug:()=>openAdminChat("Assalam-o-Alaikum, app mein ek masla hai: "),
  pp:()=>window.open("privacy.html","_blank"),terms:()=>window.open("terms.html","_blank"),
  tour:()=>{LS.del("mmdh-onboarded");close();location.reload()}});
}
function invitePage(){
 const m=me()||{};const link=location.origin+location.pathname+(m.username?"?u="+m.username:"");
 render(head("Invite a friend")+`
  <div style="text-align:center;padding:22px 20px 4px"><div style="font-size:64px">👥</div>
  <h3 style="margin:10px 0 4px">Dost ko MMDH Chat par bulao</h3>
  <div style="color:var(--muted)">Link bhejo, dost signup karke seedha aap ko chat karega.</div></div>
  <div class="cs-card" style="text-align:center;word-break:break-all">${esc(link)}</div>
  <button class="cs-btn" id="csInvShare">📤 Share karo</button>
  <button class="cs-btn2" id="csInvCopy">🔗 Link copy karo</button>`);
 $("csInvCopy").onclick=async()=>{try{await navigator.clipboard.writeText(link);toast("🔗 Invite link copy ho gaya")}catch(e){toast(link)}};
 $("csInvShare").onclick=async()=>{const text="MMDH Chat par aao, mera username @"+(m.username||"")+" hai: "+link;
  if(navigator.share){try{await navigator.share({title:"MMDH Chat",text,url:link})}catch(e){}}
  else $("csInvCopy").click()};
}
function updatesPage(){
 render(head("App updates")+`
  ${row("🔄","Version","MMDH Chat v"+VER,"v")}
  <button class="cs-btn" id="csCheckUpdate">Update check karo</button>
  <div class="cs-note" id="csUpdateNote">Har upgrade app mein khud automatic aa jata hai — naya APK dobara lagane ki zaroorat nahi.</div>
  <div class="cs-sec">App download</div>
  ${row("🤖","Android App","v2.3.0 · 43 MB · APK","dlAndroid")}
  ${row("💻","Windows","v2.3.0 · 12 MB · ZIP","dlWin")}
  ${row("🍎","macOS","v2.3.0 · 17 MB · ZIP, pehli dafa right-click > Open","dlMac")}
  ${row("📱","iOS","v2.3.0 · 6.7 MB · unsigned IPA, sideload chahiye","dlIos")}`);
 const base="https://github.com/abdulmananuiy/mmdh-chat/releases/download/v2.3.0/";
 bindRows({v:()=>toast("MMDH Chat v"+VER),
  dlAndroid:()=>window.open(base+"mmdh-chat.apk","_blank"),
  dlWin:()=>window.open(base+"mmdh-chat-windows.zip","_blank"),
  dlMac:()=>window.open(base+"mmdh-chat-macos.zip","_blank"),
  dlIos:()=>window.open(base+"mmdh-chat-ios-unsigned.ipa","_blank")});
 $("csCheckUpdate").onclick=async()=>{const note=$("csUpdateNote");note.textContent="Check ho raha hai...";
  try{const r=await fetch("version.json?t="+Date.now(),{cache:"no-store"});const j=await r.json();
   if(j.version&&j.version!==VER){note.innerHTML="✨ Naya version v"+esc(j.version)+" aa gaya hai!<br><br>";
    const b=document.createElement("button");b.className="cs-btn";b.textContent="Abhi update karo";b.onclick=()=>location.reload();note.appendChild(b)}
   else note.textContent="✅ Aap ke paas sab se naya version hai (v"+VER+")";
  }catch(e){note.textContent="Internet check karein"}};
}
async function adminPage(){
 const m=me();
 if(!m||m.username!=="mmdhadmin")return render(head("Admin Panel")+`<div class="cs-note">Ye sirf admin ke liye hai.</div>`);
 render(head("Admin Panel")+`<div class="cs-note">Load ho raha hai...</div>`);
 try{
  const[us,rs,ss]=await Promise.all([db().ref("users").get(),db().ref("reports").get(),db().ref("subscriptions").get()]);
  const users=us.val()||{},reports=rs.val()||{},subs=ss.val()||{};
  const list=Object.entries(users).filter(([,u])=>u.username).sort((a,b)=>(b[1].online?1:0)-(a[1].online?1:0));
  const real=list.filter(([,u])=>!/^(test|v13test|statustest|offtest|dptest|link\d{8}$)/i.test(u.username));
  const premium=Object.values(subs).filter(s=>s.until>Date.now()).length;
  render(head("Admin Panel")+`
   <div style="display:flex;gap:10px;flex-wrap:wrap;padding:12px 20px">
    ${[[real.length,"Asal users"],[list.length,"Kul accounts"],[premium,"Premium active"],[Object.keys(reports).length,"Report hue users"]]
     .map(([n,t])=>`<span style="background:var(--panel2);border-radius:12px;padding:10px 14px"><b>${n}</b><br><small style="color:var(--muted)">${t}</small></span>`).join("")}
   </div>
   <input class="cs-input" id="csAdmSearch" placeholder="User search karo...">
   <div id="csAdmList"></div>`);
  const draw=q=>{
   const rows=list.filter(([,u])=>!q||u.username.includes(q)||(u.displayName||"").toLowerCase().includes(q)).slice(0,80).map(([uid,u])=>{
    const rc=Object.keys(reports[uid]||{}).length;
    const sub=subs[uid],prem=sub&&sub.until>Date.now();
    const ban=rc>=50?"1 month band":rc>=30?"10 din band":"";
    return`<div class="cs-row" style="cursor:default"><span class="ic">${u.online?"🟢":"⚪"}</span>
     <span class="grow"><b>${esc(u.displayName||u.username)} ${prem?"⭐":""}</b>
     <small>@${esc(u.username)}${rc?" · ⚠️ "+rc+" reports":""}${ban?" · 🚫 "+ban:""}${prem?" · Premium "+new Date(sub.until).toLocaleDateString()+" tak":""}</small></span>
     <button class="cs-btn2" data-adm-chat="${esc(uid)}" data-un="${esc(u.username)}" style="margin:0;padding:8px 12px">Chat</button>
     <button class="cs-btn2" data-adm-prem="${esc(uid)}" style="margin:0 0 0 6px;padding:8px 12px">${prem?"Premium hatao":"⭐ 30 din"}</button></div>`}).join("");
   $("csAdmList").innerHTML=rows||'<div class="cs-note">Koi user nahi mila.</div>';
   panel.querySelectorAll("[data-adm-chat]").forEach(b=>b.onclick=()=>{close();
    const nav=document.querySelector('#waNav [data-tab="chats"]');if(nav)nav.click();
    M().openChat(b.dataset.admChat,b.dataset.un)});
   panel.querySelectorAll("[data-adm-prem]").forEach(b=>b.onclick=async()=>{
    const uid=b.dataset.admPrem,sub=subs[uid];
    try{
     if(sub&&sub.until>Date.now()){await db().ref("subscriptions/"+uid).remove();toast("Premium hat gaya")}
     else{await db().ref("subscriptions/"+uid).set({plan:"Monthly",until:Date.now()+30*864e5,grantedBy:m.uid,grantedAt:Date.now()});toast("⭐ Premium de diya (30 din)")}
    }catch(e){toast("Premium change nahi hua")}
    adminPage()});
  };
  draw("");
  $("csAdmSearch").oninput=e=>draw(e.target.value.trim().toLowerCase());
 }catch(e){render(head("Admin Panel")+`<div class="cs-note">Admin data load nahi hua — internet check karein.</div>`)}
}
function aboutPage(){
 render(head("About")+`<div style="text-align:center;padding:26px 20px">
  <img src="icon-192.png" alt="MMDH Chat" style="width:92px;height:92px;border-radius:24px">
  <h3 style="margin:14px 0 4px">MMDH Chat</h3>
  <div style="color:var(--muted)">Version ${VER}<br>MANAN &amp; MEDIA DIGITAL HUB (MMDH)<br>
  Username chat · Calls · Status · Groups · Channels · MMDH AI<br>Support: app mein @mmdhadmin</div></div>
  ${row("🛡️","Privacy Policy","","pp")}${row("📜","Terms","","terms")}`);
 bindRows({pp:()=>window.open("privacy.html","_blank"),terms:()=>window.open("terms.html","_blank")});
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
     if(await pinHash(pin)!==saved){toast("❌ PIN ghalat hai");return}
     sessionStorage.setItem("mmdh-unlocked-"+id,"1");item.click();}}
 const live=e.target.closest&&e.target.closest("#attachLiveLocBtn");
 if(live&&!LS.get("mmdh-liveloc-allow",true)){e.preventDefault();e.stopPropagation();
   toast("📍 Live location band hai — Settings > Privacy > Live location se on karein")}
},true);
/* ---------- entry points: gear, You rows, avatar/edit, ⋮ menu ---------- */
document.addEventListener("click",e=>{
 const t=e.target;
 const gear=t.closest&&t.closest("#settingsBtn");
 if(gear){e.preventDefault();e.stopPropagation();openClean();return}
 const you=t.closest&&t.closest("[data-you]");
 if(you){e.preventDefault();e.stopPropagation();openRoute(you.dataset.you);return}
 const av=t.closest&&t.closest("#youAvatar,#youEditBtn,#myPhoto");
 if(av){e.preventDefault();e.stopPropagation();panel.classList.add("open");stack=[mainPage];go(profilePage);return}
 const menuBtn=t.closest&&t.closest("#waMenu [data-menu]");
 if(menuBtn){const k=menuBtn.dataset.menu;
  const map={broadcast:"broadcast",linked:"linked",events:"events",settings:null};
  if(k==="settings"){e.preventDefault();e.stopPropagation();
   const menu=$("waMenu");if(menu)menu.classList.remove("open");openClean();return}
  if(map[k]){e.preventDefault();e.stopPropagation();
   const menu=$("waMenu");if(menu)menu.classList.remove("open");openRoute(map[k]);return}
  if(k==="starred"){e.preventDefault();e.stopPropagation();
   const menu=$("waMenu");if(menu)menu.classList.remove("open");
   panel.classList.add("open");stack=[mainPage];go(starredPage);return}
  if(k==="statusprivacy"){e.preventDefault();e.stopPropagation();
   const menu=$("waMenu");if(menu)menu.classList.remove("open");
   panel.classList.add("open");stack=[mainPage];go(statusPrivacyPage);return}
 }
},true);
/* purani settings modal kabhi na khule */
const sm=$("settingsModal");
if(sm){sm.classList.remove("show","open");
 new MutationObserver(()=>{if(sm.classList.contains("show")||sm.classList.contains("open"))sm.classList.remove("show","open")})
  .observe(sm,{attributes:true,attributeFilter:["class"]});}
window.__mmdhCleanSettings={open:openClean,openRoute,version:VER};
})();
