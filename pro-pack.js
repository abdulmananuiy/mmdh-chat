
/* ===== MMDH Chat Pro Launch Pack v2.8.0 (additive, no data loss) ===== */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
function toast2(m){const t=$("toast");if(!t)return;t.textContent=m;t.classList.add("show");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("show"),3200)}
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* crash safety banner */
window.addEventListener("error",e=>{if(!$("proCrash")){const b=document.createElement("div");b.id="proCrash";b.style.cssText="position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;background:#3a2b12;color:#ffd98a;border:1px solid #8a6a1f;border-radius:14px;padding:12px 14px;font-size:14px;display:flex;gap:10px;align-items:center";b.innerHTML="<span style='flex:1'>⚠️ Kuch masla hua hai. Chats safe hain — refresh kar lein.</span><button style='background:#f0b429;border:none;border-radius:9px;padding:8px 14px;font-weight:700'>Refresh</button>";b.querySelector("button").onclick=()=>location.reload();document.body.appendChild(b);setTimeout(()=>b.remove(),12000)}});

/* accent colors */
const ACCENTS=[["Sabz","#25d366","#128c7e"],["Neela","#4da3ff","#1d6fd1"],["Jamni","#b388ff","#7c4dff"],["Gulabi","#ff7eb6","#d6336c"],["Narangi","#ffb04d","#e07b1f"],["Sunehra","#ffd24d","#c79a12"]];
function applyAccent(){const a=LS.get("mmdh-accent",ACCENTS[0]);document.documentElement.style.setProperty("--accent",a[1]);document.documentElement.style.setProperty("--green2",a[2])}
applyAccent();

/* media auto-download blur */
function applyMediaPref(root){if(LS.get("mmdh-media-auto",true))return;(root||document).querySelectorAll("#messages img").forEach(img=>{if(img.dataset.proBlur)return;img.dataset.proBlur=1;img.style.filter="blur(14px)";img.title="Photo dekhne ke liye tap karein";img.addEventListener("click",()=>{img.style.filter=""},{once:true})})}

/* voice speed buttons + media pref observer */
const mo=new MutationObserver(()=>{document.querySelectorAll("#messages audio").forEach(a=>{if(a.dataset.proSpeed)return;a.dataset.proSpeed=1;const b=document.createElement("button");b.type="button";b.textContent="1x";b.title="Voice speed";b.style.cssText="background:rgba(255,255,255,.14);color:inherit;border:none;border-radius:12px;padding:3px 10px;font-size:12px;font-weight:700;margin-top:4px";b.onclick=()=>{const rates=[1,1.5,2];const n=rates[(rates.indexOf(a.playbackRate)+1)%3];a.playbackRate=n;b.textContent=n+"x"};a.insertAdjacentElement("afterend",b)});applyMediaPref()});
mo.observe(document.body,{childList:true,subtree:true});

/* enter-to-send setting (default ON = existing behaviour) */
document.addEventListener("keydown",e=>{if(e.target&&e.target.id==="msgInput"&&e.key==="Enter"&&!e.shiftKey&&!LS.get("mmdh-enter-send",true)){e.stopPropagation()}},true);

/* quick replies chips */
function renderQuickReplies(){let bar=$("proQuickBar");const comp=$("composer");if(!comp)return;if(!bar){bar=document.createElement("div");bar.id="proQuickBar";bar.style.cssText="display:flex;gap:8px;overflow-x:auto;padding:6px 12px 0;scrollbar-width:none";comp.insertAdjacentElement("beforebegin",bar)}
 const list=LS.get("mmdh-quick-replies",["Assalam o Alaikum! 😊","Theek hai 👍","Shukriya 🙏","Thodi der mein jawab deta hoon","Call kar loon? 📞"]);
 bar.innerHTML="";list.forEach(q=>{const c=document.createElement("button");c.type="button";c.textContent=q;c.style.cssText="flex-shrink:0;background:var(--panel2);color:var(--text);border:1px solid #2a3942;border-radius:16px;padding:6px 13px;font-size:13px";c.onclick=()=>{const inp=$("msgInput");if(inp){inp.value=q;inp.focus();inp.dispatchEvent(new Event("input",{bubbles:true}))}};bar.appendChild(c)});
 const edit=document.createElement("button");edit.type="button";edit.textContent="✏️";edit.title="Quick replies badlo";edit.style.cssText="flex-shrink:0;background:transparent;border:1px dashed #2a3942;color:var(--muted);border-radius:16px;padding:6px 10px;font-size:13px";edit.onclick=()=>{const v=prompt("Quick replies likho, har ek nayi line par:",list.join("\n"));if(v!=null){LS.set("mmdh-quick-replies",v.split("\n").map(s=>s.trim()).filter(Boolean).slice(0,12));renderQuickReplies();toast2("✅ Quick replies save ho gaye")}};bar.appendChild(edit)}
setInterval(()=>{if($("composer")&&!$("proQuickBar"))renderQuickReplies()},1500);

/* generic modal */
function proModal(title,bodyHtml){let m=$("proModal");if(!m){m=document.createElement("div");m.id="proModal";m.className="modal";m.innerHTML='<div class="box"><h3 id="proModalTitle"></h3><div id="proModalBody" style="text-align:left"></div><div class="row-btns"><button class="btn2 primary" id="proModalClose" type="button">Band karo</button></div></div>';document.body.appendChild(m);$("proModalClose").onclick=()=>m.classList.remove("open");m.addEventListener("click",e=>{if(e.target===m)m.classList.remove("open")})}
 $("proModalTitle").textContent=title;$("proModalBody").innerHTML=bodyHtml;m.classList.add("open");return $("proModalBody")}

const PRIVACY=`<div style="color:var(--muted);font-size:14px;line-height:1.75;max-height:55dvh;overflow-y:auto">
<p><b style="color:var(--text)">MMDH Chat Privacy Policy</b> (v2.8.0, December 2026)</p>
<p>1. <b>Account:</b> Sirf username + password chahiye. Phone number ya email lazmi nahi.</p>
<p>2. <b>Messages:</b> 1-to-1 text messages end-to-end encrypted hain jahan mumkin ho. Media, group aur call signaling server (Firebase) se guzarta hai taake delivery ho sake.</p>
<p>3. <b>Data kahan hai:</b> Account, chats aur status Firebase par save hote hain; chats ki copy aap ke phone ki local storage mein bhi rehti hai offline use ke liye.</p>
<p>4. <b>Hum kya nahi karte:</b> Aap ka data bechte nahi, ads ke liye use nahi karte, password kabhi plain text mein save nahi hota.</p>
<p>5. <b>Report/Block:</b> Report karne par sirf report ki maloomat admin tak jati hai. 30 reports par account 10 din, 50 par 1 month band ho sakta hai.</p>
<p>6. <b>Subscription:</b> Payment admin (@mmdhadmin) se chat mein tay hota hai; card ki maloomat app mein nahi li jati.</p>
<p>7. <b>Account delete:</b> Settings se delete request bhej sakte hain; admin aap ka account aur data delete kar dega.</p>
<p>8. <b>Rabta:</b> App mein @mmdhadmin ko message karein.</p></div>`;
const TERMS=`<div style="color:var(--muted);font-size:14px;line-height:1.75;max-height:55dvh;overflow-y:auto">
<p><b style="color:var(--text)">MMDH Chat Terms of Use</b> (v2.8.0, December 2026)</p>
<p>1. App dostana chat ke liye hai. Spam, harassment, fake account ya ghalat content par report/ban ho sakta hai.</p>
<p>2. Apna password kisi ko na dein. Account ki hifazat aap ki zimmedari hai.</p>
<p>3. Doosron ki photo/video un ki ijazat ke baghair share na karein.</p>
<p>4. Subscription ki keemat aur muddat admin se confirm karein; premium badge aur AI priority milti hai.</p>
<p>5. Service "jaisi hai" bunyad par hai; internet ya server maslay par delivery mein der ho sakti hai. Offline messages queue se khud chale jate hain.</p>
<p>6. Qawaneen todne par account band kiya ja sakta hai.</p>
<p>7. Rabta: @mmdhadmin (app ke andar).</p></div>`;

/* onboarding */
function showOnboarding(){const slides=[["💬","MMDH Chat mein khush amdeed!","Username se signup karo — phone number ki zaroorat nahi. Dost ko username search karke chat shuru karo."],["📞","Call, video aur status","Audio/video call, voice message, photo, video status, groups aur channels — sab ek app mein."],["🔒","Safe aur offline","1-to-1 chat encrypted, chats phone mein save — internet na ho tab bhi purani chats dikhti hain, message queue se khud chala jata hai."],["✨","MMDH AI dost","Chat list ke upar MMDH AI hai — sawal poochho, app ki madad bhi wahi dega."]];
 let i=0;const o=document.createElement("div");o.id="proOnboard";o.style.cssText="position:fixed;inset:0;z-index:9998;background:radial-gradient(900px 500px at 50% -10%,#144d43 0%,var(--bg) 65%);display:flex;align-items:center;justify-content:center;padding:22px";
 function draw(){const s=slides[i];o.innerHTML=`<div style="max-width:380px;width:100%;text-align:center"><div style="font-size:72px;margin-bottom:18px">${s[0]}</div><h2 style="font-size:25px;margin-bottom:12px">${s[1]}</h2><p style="color:var(--muted);line-height:1.7;font-size:15.5px;min-height:78px">${s[2]}</p><div style="display:flex;gap:7px;justify-content:center;margin:20px 0">${slides.map((_,j)=>`<span style="width:${j===i?26:9}px;height:9px;border-radius:5px;background:${j===i?"var(--accent)":"#2a3942"};transition:.25s"></span>`).join("")}</div><button id="proObNext" style="width:100%;padding:15px;border-radius:14px;background:var(--accent);color:#06281c;font-size:16px;font-weight:800;border:none">${i===slides.length-1?"Shuru karein 🚀":"Aage ➜"}</button>${i<slides.length-1?'<button id="proObSkip" style="background:none;border:none;color:var(--muted);margin-top:14px;font-size:14px">Skip karo</button>':""}</div>`;
  o.querySelector("#proObNext").onclick=()=>{i++;if(i>=slides.length){LS.set("mmdh-onboarded",1);o.remove()}else draw()};
  const sk=o.querySelector("#proObSkip");if(sk)sk.onclick=()=>{LS.set("mmdh-onboarded",1);o.remove()}}
 draw();document.body.appendChild(o)}
if(!LS.get("mmdh-onboarded",0))setTimeout(showOnboarding,600);

/* PIN app lock */
async function pinHash(p){try{const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("mmdh-pin:"+p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}catch(e){return "x"+p.length+p.split("").reduce((a,c)=>a+c.charCodeAt(0),0)}}
let pinUnlockedAt=0;
function showPinLock(){if($("proPinLock"))return;const o=document.createElement("div");o.id="proPinLock";o.style.cssText="position:fixed;inset:0;z-index:9997;background:var(--bg);display:flex;align-items:center;justify-content:center;padding:22px";
 o.innerHTML=`<div style="max-width:320px;width:100%;text-align:center"><div style="font-size:58px">🔐</div><h2 style="margin:14px 0 8px">MMDH Chat lock hai</h2><p style="color:var(--muted);margin-bottom:20px">Apna PIN likho</p><input id="proPinInput" type="password" inputmode="numeric" maxlength="8" placeholder="••••" style="width:100%;padding:15px;border-radius:14px;border:1px solid #2a3942;background:var(--panel2);color:var(--text);font-size:22px;text-align:center;letter-spacing:8px;outline:none"><button id="proPinGo" style="width:100%;padding:15px;border-radius:14px;background:var(--accent);color:#06281c;font-size:16px;font-weight:800;border:none;margin-top:14px">Unlock karo</button><p id="proPinErr" style="color:#f15c6d;margin-top:12px;font-size:14px"></p></div>`;
 document.body.appendChild(o);const inp=o.querySelector("#proPinInput");inp.focus();
 const go=async()=>{if(await pinHash(inp.value)===LS.get("mmdh-pin-hash","")){pinUnlockedAt=Date.now();o.remove()}else{o.querySelector("#proPinErr").textContent="PIN ghalat hai, dobara likho";inp.value=""}};
 o.querySelector("#proPinGo").onclick=go;inp.addEventListener("keydown",e=>{if(e.key==="Enter")go()})}
if(LS.get("mmdh-pin-hash",""))setTimeout(showPinLock,400);
document.addEventListener("visibilitychange",()=>{if(document.hidden){pinUnlockedAt=pinUnlockedAt||Date.now()}else if(LS.get("mmdh-pin-hash","")&&Date.now()-pinUnlockedAt>60000)showPinLock()});

/* backup export/import */
function exportBackup(){const data={app:"MMDH Chat",version:"2.8.0",exportedAt:new Date().toISOString(),cache:LS.get("mmdh-offline-cache-v1",null),quickReplies:LS.get("mmdh-quick-replies",null),accent:LS.get("mmdh-accent",null)};
 const blob=new Blob([JSON.stringify(data)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="mmdh-chat-backup-"+new Date().toISOString().slice(0,10)+".json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast2("💾 Backup download ho gaya")}
function importBackup(file){const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.app!=="MMDH Chat")throw 0;if(d.cache)LS.set("mmdh-offline-cache-v1",d.cache);if(d.quickReplies)LS.set("mmdh-quick-replies",d.quickReplies);if(d.accent){LS.set("mmdh-accent",d.accent);applyAccent()}toast2("✅ Backup restore ho gaya — refresh ho raha hai");setTimeout(()=>location.reload(),1200)}catch(e){toast2("⚠️ Ye sahi backup file nahi hai")}};r.readAsText(file)}

/* global search + starred from local cache */
function cacheChats(){const c=LS.get("mmdh-offline-cache-v1",null);return(c&&c.chats)||[]}
function globalSearch(){const body=proModal("🔍 Sab chats mein search",'<input id="proGsInput" placeholder="Message likho jo dhoondhna hai..." style="width:100%;padding:13px 14px;border-radius:12px;border:1px solid #2a3942;background:var(--panel2);color:var(--text);font-size:16px;outline:none"><div id="proGsResults" style="margin-top:12px;max-height:50dvh;overflow-y:auto"></div>');
 const inp=body.querySelector("#proGsInput"),res=body.querySelector("#proGsResults");inp.focus();
 inp.oninput=()=>{const q=inp.value.trim().toLowerCase();if(q.length<2){res.innerHTML="";return}let hits=[];
  cacheChats().forEach(ch=>{(ch.messages||[]).forEach(m=>{if(m.text&&m.text.toLowerCase().includes(q))hits.push({chat:ch.peerUsername||ch.name||"Chat",text:m.text,time:m.time})})});
  res.innerHTML=hits.length?hits.slice(0,60).map(h=>`<div style="padding:10px 12px;border-bottom:1px solid #222d34"><b style="color:var(--accent);font-size:13px">@${esc(h.chat)}</b><div style="font-size:14.5px;margin-top:2px">${esc(h.text)}</div><small style="color:var(--muted)">${h.time?new Date(h.time).toLocaleString():""}</small></div>`).join(""):'<p style="color:var(--muted);padding:14px">Is phone ki save chats mein nahi mila.</p>'}}
function starredScreen(){let items=[];cacheChats().forEach(ch=>{const star=ch.starred||{};(ch.messages||[]).forEach(m=>{if(star[m.id]||m.starred)items.push({chat:ch.peerUsername||ch.name||"Chat",text:m.text||"📎 Media",time:m.time})})});
 proModal("⭐ Starred messages",items.length?'<div style="max-height:55dvh;overflow-y:auto">'+items.map(h=>`<div style="padding:10px 12px;border-bottom:1px solid #222d34"><b style="color:var(--accent);font-size:13px">@${esc(h.chat)}</b><div style="font-size:14.5px;margin-top:2px">${esc(h.text)}</div></div>`).join("")+"</div>":'<p style="color:var(--muted);line-height:1.7">Abhi koi starred message is phone par save nahi. Message ko press karke ⭐ Star karo — chat kholne par starred yahan bhi dikhenge jab chat is phone par load ho.</p>')}

/* translate in message menu */
setInterval(()=>{const menu=$("msgMenu");if(menu&&!$("menuTranslate")){const b=document.createElement("button");b.className="item";b.id="menuTranslate";b.textContent="🌐 Translate karo";b.onclick=async()=>{menu.classList.remove("show");const sel=document.querySelector(".msg.selected");const txt=sel?sel.innerText.replace(/\s*\d{1,2}:\d{2}\s*(AM|PM)?\s*✓*$/i,"").trim():"";if(!txt){toast2("Pehle message select karo");return}
 toast2("🌐 Translate ho raha hai...");
 try{const r=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(txt.slice(0,450))+"&langpair=autodetect|ur");const j=await r.json();const tr=j&&j.responseData&&j.responseData.translatedText;proModal("🌐 Translation (Urdu)",`<p style="color:var(--muted);font-size:14px;line-height:1.7">${esc(txt)}</p><hr style="border-color:#222d34;margin:12px 0"><p style="font-size:16px;line-height:1.8">${esc(tr||"Translation nahi mili")}</p>`)}catch(e){toast2("⚠️ Internet par translation nahi mili")}};
 menu.appendChild(b)}},1200);

/* settings Pro section */
function injectSettings(){const modal=$("settingsModal");if(!modal||$("proSettings"))return;const box=modal.querySelector(".box");if(!box)return;
 const sec=document.createElement("div");sec.id="proSettings";
 const row=(label,sub,inner)=>`<div class="set-row"><span class="grow">${label}${sub?`<small>${sub}</small>`:""}</span>${inner}</div>`;
 const tgl=(id,on)=>`<span class="switch-tgl"><input type="checkbox" id="${id}" ${on?"checked":""}><span class="track"></span></span>`;
 sec.innerHTML=`<div class="set-section">🚀 Pro / Launch features</div>
 ${row("Enter dabane se message jaye","Band karo to Enter se nayi line",tgl("proEnterSend",LS.get("mmdh-enter-send",true)))}
 ${row("Media auto-download","Band karo to photo tap par saaf dikhegi",tgl("proMediaAuto",LS.get("mmdh-media-auto",true)))}
 <div class="field" style="margin-top:10px"><label>Accent color</label><div class="swatch-row" id="proAccentRow">${ACCENTS.map((a,i)=>`<button type="button" data-acc="${i}" title="${a[0]}" style="width:38px;height:38px;border-radius:50%;background:${a[1]};border:3px solid ${LS.get("mmdh-accent",ACCENTS[0])[1]===a[1]?"#fff":"transparent"}"></button>`).join("")}</div></div>
 <div class="row-btns" style="flex-wrap:wrap">
 <button class="btn2" id="proPinBtn" type="button">🔐 App lock PIN ${LS.get("mmdh-pin-hash","")?"badlo / hatao":"lagao"}</button>
 <button class="btn2" id="proBackupBtn" type="button">💾 Backup export</button>
 <button class="btn2" id="proImportBtn" type="button">📥 Backup import</button>
 <button class="btn2" id="proSearchBtn" type="button">🔍 Sab chats search</button>
 <button class="btn2" id="proStarBtn" type="button">⭐ Starred messages</button>
 <button class="btn2" id="proNotifBtn" type="button">🔔 Notification test</button>
 <button class="btn2" id="proShareBtn" type="button">📤 Profile share</button>
 <button class="btn2" id="proTourBtn" type="button">🎬 Welcome tour</button>
 <button class="btn2" id="proPrivacyBtn" type="button">🛡️ Privacy Policy</button>
 <button class="btn2" id="proTermsBtn" type="button">📜 Terms</button>
 </div>
 <div class="set-row"><span class="grow">Storage detail<small id="proStorageInfo">Hisab ho raha hai...</small></span></div>
 <button class="btn2 danger" id="proDeleteBtn" type="button" style="width:100%">🗑️ Account delete request</button>
 <p style="color:var(--muted);font-size:12px;margin-top:6px">Delete request admin @mmdhadmin ko jayegi — wo account aur data delete kar dega. Pehle backup export kar lein.</p>`;
 const about=[...box.querySelectorAll(".set-section")].find(s=>s.textContent.trim()==="About");
 if(about)box.insertBefore(sec,about);else box.appendChild(sec);
 sec.querySelector("#proEnterSend").onchange=e=>{LS.set("mmdh-enter-send",e.target.checked);toast2("✅ Setting save ho gayi")};
 sec.querySelector("#proMediaAuto").onchange=e=>{LS.set("mmdh-media-auto",e.target.checked);toast2(e.target.checked?"✅ Media auto-download ON":"✅ Media tap par dikhega")};
 sec.querySelectorAll("[data-acc]").forEach(b=>b.onclick=()=>{LS.set("mmdh-accent",ACCENTS[+b.dataset.acc]);applyAccent();sec.querySelectorAll("[data-acc]").forEach(x=>x.style.borderColor="transparent");b.style.borderColor="#fff";toast2("🎨 Color lag gaya")});
 sec.querySelector("#proPinBtn").onclick=async()=>{if(LS.get("mmdh-pin-hash","")){const cur=prompt("Maujooda PIN likho:");if(cur==null)return;if(await pinHash(cur)!==LS.get("mmdh-pin-hash","")){toast2("⚠️ PIN ghalat hai");return}const np=prompt("Naya PIN likho (4-8 number), khaali chhoro to PIN hat jayega:");if(np==null)return;if(!np){LS.del("mmdh-pin-hash");toast2("🔓 PIN hat gaya")}else if(/^\d{4,8}$/.test(np)){LS.set("mmdh-pin-hash",await pinHash(np));toast2("🔐 Naya PIN lag gaya")}else toast2("⚠️ PIN 4-8 number ka ho")}
  else{const np=prompt("PIN likho (4-8 number). Yaad rakhna — bhool gaye to app lock khulna mushkil hoga:");if(np==null)return;if(/^\d{4,8}$/.test(np)){LS.set("mmdh-pin-hash",await pinHash(np));pinUnlockedAt=Date.now();toast2("🔐 App lock PIN lag gaya")}else toast2("⚠️ PIN 4-8 number ka ho")}};
 sec.querySelector("#proBackupBtn").onclick=exportBackup;
 sec.querySelector("#proImportBtn").onclick=()=>{const f=document.createElement("input");f.type="file";f.accept=".json,application/json";f.onchange=()=>f.files[0]&&importBackup(f.files[0]);f.click()};
 sec.querySelector("#proSearchBtn").onclick=globalSearch;
 sec.querySelector("#proStarBtn").onclick=starredScreen;
 sec.querySelector("#proNotifBtn").onclick=async()=>{if(!("Notification"in window)){toast2("Is browser mein notification nahi hai");return}const p=await Notification.requestPermission();if(p==="granted"){new Notification("MMDH Chat 🔔",{body:"Notification theek kaam kar raha hai 😊",icon:"icon-192.png"});toast2("✅ Notification bhej diya")}else toast2("⚠️ Notification Allow nahi hua — phone settings se Allow karein")};
 sec.querySelector("#proShareBtn").onclick=async()=>{const link=($("shareLinkText")||{}).textContent||location.href;const text="MMDH Chat par mujh se chat karo: "+link;if(navigator.share){try{await navigator.share({title:"MMDH Chat",text,url:link})}catch(e){}}else{try{await navigator.clipboard.writeText(text);toast2("📋 Share link copy ho gaya")}catch(e){prompt("Link copy karo:",text)}}};
 sec.querySelector("#proTourBtn").onclick=()=>{modal.classList.remove("open");showOnboarding()};
 sec.querySelector("#proPrivacyBtn").onclick=()=>proModal("🛡️ Privacy Policy",PRIVACY);
 sec.querySelector("#proTermsBtn").onclick=()=>proModal("📜 Terms of Use",TERMS);
 sec.querySelector("#proDeleteBtn").onclick=()=>{if(confirm("Account delete ki request admin ko bhejni hai? Pehle backup export kar lena behtar hai."))location.href="?u=mmdhadmin"};
 (async()=>{let txt="";try{if(navigator.storage&&navigator.storage.estimate){const e=await navigator.storage.estimate();txt="App data takreeban "+((e.usage||0)/1048576).toFixed(1)+" MB"}}catch(e){}
  const chats=cacheChats();const msgs=chats.reduce((a,c)=>a+((c.messages||[]).length),0);txt+=(txt?" · ":"")+chats.length+" chats, "+msgs+" messages is phone par save";const el=sec.querySelector("#proStorageInfo");if(el)el.textContent=txt})();
 /* about version professional */
 const aboutRow=about&&about.nextElementSibling;if(aboutRow)aboutRow.innerHTML='<span class="grow">MMDH Chat<small>Version 2.8.0 Pro · MANAN &amp; MEDIA DIGITAL HUB (MMDH)<br>Offline chats · Calls · Status · AI dost<br>Support: app mein @mmdhadmin</small></span>'}
setInterval(injectSettings,1200);
})();
