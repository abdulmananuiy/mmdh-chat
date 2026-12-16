/* ===== MMDH Chat v3.3.0 — Linked Devices asal flow (QR/code + approve) =====
   Design (backend/custom-token nahi hai, maujooda Firebase rules ke andar):
   - Naya device ek arzi (temporary) account "linkXXXXXXXX" banata hai, apni
     ECDH public key + device info us profile mein rakhta hai, 8-digit code
     aur QR (local generate, kisi bahir ki site ko code nahi jata) dikhata hai.
   - Login wala phone code/QR se request dhoondhta hai, device + check digits
     dikha kar Approve karta hai. Approve par account password is phone par
     re-auth se check hota hai, phir naye device ki public key se AES-GCM
     encrypt ho kar jata hai — password plain kabhi store/transfer nahi hota.
   - Naya device decrypt karke account confirm dikhata hai, phir khud login
     ho jata hai (password wahan likhna nahi parta) aur arzi account delete.
   - Code 2 minute mein expire, phir khud naya code banta hai. */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const M=()=>window.MMDH||null, me=()=>(M()&&M().me)||null, db=()=>(M()&&M().db)||null, auth=()=>(M()&&M().auth)||null;
function toast(m){if(M()&&M().toast)M().toast(m);else{const t=$("toast");if(t){t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),3400)}}}
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const LINK_RE=/^link(\d{8})$/;

/* ---------- QR encoder (Version 3, EC level M, byte mode, mask 0) ----------
   Payload "MMDH-LINK:12345678" (18 bytes). Local banta hai taake link code
   kisi teesri website ko na jaye. */
const QR=(function(){
 const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
 let x=1;for(let i=0;i<255;i++){EXP[i]=x;LOG[x]=i;x<<=1;if(x&0x100)x^=0x11d}
 for(let i=255;i<512;i++)EXP[i]=EXP[i-255];
 const mul=(a,b)=>a&&b?EXP[LOG[a]+LOG[b]]:0;
 function rsGen(n){let p=[1];for(let i=0;i<n;i++){const q=new Array(p.length+1).fill(0);
   for(let j=0;j<p.length;j++){q[j]^=mul(p[j],EXP[i]);q[j+1]^=p[j]}p=q}return p}
 function rsEc(data,n){const g=rsGen(n),res=new Array(n).fill(0);
   for(const d of data){const f=d^res.shift();res.push(0);
     for(let i=0;i<n;i++)res[i]^=mul(g[i],f)}return res}
 function codewords(text){
   const bytes=[...new TextEncoder().encode(text)],bits=[];
   const push=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push((v>>i)&1)};
   push(4,4);push(bytes.length,8);bytes.forEach(b=>push(b,8));
   const cap=44*8;push(0,Math.min(4,cap-bits.length));
   while(bits.length%8)bits.push(0);
   const pads=[0xec,0x11];let pi=0;
   while(bits.length<cap){push(pads[pi++%2],8)}
   const data=[];for(let i=0;i<cap;i+=8){let v=0;for(let j=0;j<8;j++)v=(v<<1)|bits[i+j];data.push(v)}
   return data.concat(rsEc(data,26));
 }
 function matrix(text){
   const N=29,m=Array.from({length:N},()=>new Array(N).fill(-1));
   const set=(r,c,v)=>{if(r>=0&&r<N&&c>=0&&c<N)m[r][c]=v};
   function finder(r0,c0){for(let r=-1;r<8;r++)for(let c=-1;c<8;c++){
     const v=(r>=0&&r<7&&(c===0||c===6))||(c>=0&&c<7&&(r===0||r===6))||(r>=2&&r<5&&c>=2&&c<5)?1:0;
     set(r0+r,c0+c,v)}}
   finder(0,0);finder(0,N-7);finder(N-7,0);
   for(let i=8;i<N-8;i++){set(6,i,i%2?0:1);set(i,6,i%2?0:1)}
   /* alignment pattern center (22,22) */
   for(let r=-2;r<=2;r++)for(let c=-2;c<=2;c++)
     set(22+r,22+c,Math.max(Math.abs(r),Math.abs(c))!==1?1:0);
   set(N-8,8,1); /* dark module */
   /* format info reserve */
   for(let i=0;i<9;i++){if(m[8][i]<0)m[8][i]=0;if(m[i][8]<0)m[i][8]=0}
   for(let i=0;i<8;i++){if(m[8][N-1-i]<0)m[8][N-1-i]=0;if(m[N-1-i][8]<0)m[N-1-i][8]=0}
   /* data placement, mask 0: (row+col) even par flip */
   const cw=codewords(text);let bit=0;const total=cw.length*8;
   for(let col=N-1;col>0;col-=2){
     if(col===6)col=5;
     for(let i=0;i<N;i++){
       const row=((col+1)&2)?i:N-1-i;
       for(let k=0;k<2;k++){
         const c=col-k;
         if(m[row][c]<0){
           let v=bit<total?(cw[bit>>3]>>(7-(bit&7)))&1:0;bit++;
           if((row+c)%2===0)v^=1;
           m[row][c]=v;
         }
       }
     }
   }
   /* format bits: EC M (00) + mask 000, BCH, mask 0x5412 */
   let d=0;let rem=d;
   for(let i=0;i<10;i++)rem=(rem<<1)^(((rem>>9)&1)?0x537:0);
   const fmt=((d<<10)|rem)^0x5412;
   const fb=i=>(fmt>>i)&1;
   const pos1=[[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
   pos1.forEach(([r,c],i)=>{m[r][c]=fb(14-i)});
   for(let i=0;i<7;i++)m[N-1-i][8]=fb(14-i);
   for(let i=0;i<8;i++)m[8][N-8+i]=fb(7-i);
   return m;
 }
 function draw(canvas,text){
   const m=matrix(text),N=m.length,quiet=4,scale=Math.max(4,Math.floor(canvas.width/(N+quiet*2)));
   canvas.width=canvas.height=(N+quiet*2)*scale;
   const ctx=canvas.getContext("2d");
   ctx.fillStyle="#fff";ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.fillStyle="#111";
   for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(m[r][c])ctx.fillRect((c+quiet)*scale,(r+quiet)*scale,scale,scale);
 }
 return {draw,matrix,codewords};
})();

/* ---------- crypto helpers ---------- */
async function genKeys(){return crypto.subtle.generateKey({name:"ECDH",namedCurve:"P-256"},true,["deriveKey"])}
async function exportPub(k){return crypto.subtle.exportKey("jwk",k)}
async function importPub(jwk){return crypto.subtle.importKey("jwk",jwk,{name:"ECDH",namedCurve:"P-256"},true,[])}
async function sharedAes(priv,pubJwk){
 const pub=await importPub(pubJwk);
 return crypto.subtle.deriveKey({name:"ECDH",public:pub},priv,
   {name:"AES-GCM",length:256},false,["encrypt","decrypt"]);}
async function checkDigits(pubJwk){
 const h=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(pubJwk.x+"."+pubJwk.y));
 const n=new DataView(h).getUint32(0)%10000;
 return String(n).padStart(4,"0");}
function deviceInfo(){const ua=navigator.userAgent;
 const kind=/Android/i.test(ua)?"Android phone":/iPhone|iPad/i.test(ua)?"iPhone/iPad":
   /Windows/i.test(ua)?"Windows computer":/Mac/i.test(ua)?"Mac computer":"Web browser";
 const inApp=!!(window.flutter_inappwebview||/MMDHChatApp/i.test(ua));
 return {kind,inApp,ua:ua.slice(0,120)};}
const randCode=()=>String(Math.floor(10000000+Math.random()*90000000));
const randPass=()=>{const a=new Uint8Array(24);crypto.getRandomValues(a);return b64(a.buffer).replace(/[+/=]/g,"x")};

/* ---------- naya device: QR/code dikhao, approval ka intezaar ---------- */
let linkState=null; /* {code,tempUid,tempPass,priv,pubJwk,timer,poll,expiresAt} */
function panel(){
 let p=$("linkPanel");
 if(!p){p=document.createElement("div");p.id="linkPanel";
  p.style.cssText="position:fixed;inset:0;z-index:200;background:var(--bg,#0b141a);color:var(--text,#e9edef);overflow-y:auto;display:none";
  document.body.appendChild(p);}
 return p;
}
function showPanel(html){const p=panel();p.innerHTML=`<div style="max-width:480px;margin:0 auto;padding:22px 22px 48px">${html}</div>`;p.style.display="block";return p}
function hidePanel(){panel().style.display="none"}
async function cleanupTemp(){
 const s=linkState;if(!s)return;
 clearInterval(s.timer);clearInterval(s.poll);
 try{
   if(auth()&&auth().currentUser&&auth().currentUser.uid===s.tempUid){
     await db().ref("users/"+s.tempUid).remove().catch(()=>{});
     await db().ref("usernames/link"+s.code).remove().catch(()=>{});
     await auth().currentUser.delete().catch(()=>{});
   }
 }catch(e){}
 sessionStorage.removeItem("mmdh-link-pending");
 linkState=null;
}
async function startLinkLogin(){
 if(!db()||!auth())return toast("Internet check karein, phir try karein");
 if(me())return toast("Aap pehle se login hain");
 showPanel(`<h2 style="margin:8px 0">🔗 Linked device se login</h2>
  <p style="color:var(--muted);line-height:1.65">Code ban raha hai...</p>`);
 for(let attempt=0;attempt<5;attempt++){
  const code=randCode(),tempPass=randPass();
  try{
   const cred=await auth().createUserWithEmailAndPassword("link"+code+"@mmdhchat.app",tempPass);
   const tempUid=cred.user.uid;
   const keys=await genKeys(),pubJwk=await exportPub(keys.publicKey);
   const expiresAt=Date.now()+120000;
   sessionStorage.setItem("mmdh-link-pending",code);
   await db().ref("users/"+tempUid).set({username:"link"+code,displayName:"Linked device",
     online:false,lastSeen:Date.now(),
     linkRequest:{code,pubKey:{kty:pubJwk.kty,crv:pubJwk.crv,x:pubJwk.x,y:pubJwk.y},
       device:deviceInfo(),createdAt:Date.now(),expiresAt}});
   await db().ref("usernames/link"+code).set(tempUid);
   linkState={code,tempUid,tempPass,priv:keys.privateKey,pubJwk,expiresAt};
   renderWaiting(await checkDigits(pubJwk));
   linkState.poll=setInterval(pollApproval,2500);
   linkState.timer=setInterval(tickCountdown,500);
   return;
  }catch(e){
   if(e.code==="auth/email-already-in-use")continue;
   showPanel(`<h2>🔗 Linked device se login</h2>
    <p style="line-height:1.65">Code nahi ban saka — internet check karke dobara try karein.</p>
    <button id="lkRetry" style="background:var(--accent,#25d366);border:none;border-radius:24px;padding:13px 24px;font-weight:800;cursor:pointer">Dobara try karo</button>
    <button id="lkBack" style="background:none;border:1px solid rgba(128,128,128,.5);color:inherit;border-radius:24px;padding:12px 22px;font-weight:700;cursor:pointer;margin-left:8px">Wapas</button>`);
   $("lkRetry").onclick=startLinkLogin;$("lkBack").onclick=hidePanel;
   return;
  }
 }
 toast("Code nahi ban saka, dobara try karein");hidePanel();
}
function renderWaiting(check){
 const s=linkState;if(!s)return;
 const p=showPanel(`
  <button id="lkCancel" style="background:none;border:none;color:inherit;font-size:22px;cursor:pointer;padding:4px">←</button>
  <h2 style="margin:6px 0 4px">🔗 Linked device se login</h2>
  <p style="color:var(--muted);line-height:1.65">Apne login wale phone par <b>Settings &gt; Linked devices &gt; Link a device</b> kholein, phir ye QR scan karein ya code likhein. Password yahan likhna nahi parega.</p>
  <div style="text-align:center;margin:18px 0"><canvas id="lkQr" width="280" height="280" style="border-radius:16px;max-width:80vw"></canvas></div>
  <div style="text-align:center;font-size:34px;font-weight:800;letter-spacing:6px">${s.code.slice(0,4)}-${s.code.slice(4)}</div>
  <p style="text-align:center;color:var(--muted)">Check digits: <b style="color:inherit">${check}</b> · phone par bhi yehi digits dikhne chahiyein</p>
  <p style="text-align:center;color:var(--muted)" id="lkCount">Code 2:00 mein expire hoga, phir khud naya ban jayega</p>
  <p style="text-align:center" id="lkStatus">⏳ Phone se approve honay ka intezaar hai...</p>`);
 QR.draw($("lkQr"),"MMDH-LINK:"+s.code);
 $("lkCancel").onclick=async()=>{await cleanupTemp();hidePanel();toast("Link login band kar diya")};
}
function tickCountdown(){
 const s=linkState;if(!s)return;
 const left=Math.max(0,Math.round((s.expiresAt-Date.now())/1000));
 const el=$("lkCount");
 if(el)el.textContent="Code "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0")+" mein expire hoga, phir khud naya ban jayega";
 if(left<=0){const st=$("lkStatus");if(st)st.textContent="⌛ Code expire ho gaya, naya code ban raha hai...";
   cleanupTemp().then(()=>startLinkLogin());}
}
async function pollApproval(){
 const s=linkState;if(!s||!db())return;
 try{
  const okUid=(await db().ref("usernames/linkok"+s.code).get()).val();
  if(!okUid)return;
  const pair=[s.tempUid,okUid].sort().join("_");
  const ap=(await db().ref("chats/"+pair+"/linkApproval").get()).val();
  if(!ap||!ap.cipher)return;
  clearInterval(s.poll);clearInterval(s.timer);
  const aes=await sharedAes(s.priv,ap.pubKey);
  const plain=await crypto.subtle.decrypt({name:"AES-GCM",iv:unb64(ap.iv)},aes,unb64(ap.cipher));
  const data=JSON.parse(new TextDecoder().decode(plain));
  if(!data.username||!data.password)throw new Error("bad approval");
  const p=showPanel(`
   <h2 style="margin:8px 0">✅ Approve ho gaya</h2>
   <p style="line-height:1.7">Is device par ye account login hoga:</p>
   <div style="background:var(--panel2,#202c33);border-radius:16px;padding:18px;font-size:19px;font-weight:800">@${esc(data.username)}</div>
   <p style="color:var(--muted);line-height:1.65">Agar ye aap ka account nahi hai to <b>Cancel</b> dabayein — kisi aur ne approve kiya hoga.</p>
   <button id="lkGo" style="background:var(--accent,#25d366);color:#06281c;border:none;border-radius:24px;padding:14px 28px;font-weight:800;font-size:16px;cursor:pointer">Login karein</button>
   <button id="lkNo" style="background:none;border:1px solid rgba(128,128,128,.5);color:inherit;border-radius:24px;padding:13px 24px;font-weight:700;cursor:pointer;margin-left:8px">Cancel</button>`);
  $("lkNo").onclick=async()=>{await cleanupTemp();hidePanel();toast("Login cancel kar diya")};
  $("lkGo").onclick=async()=>{
   $("lkGo").disabled=true;$("lkGo").textContent="Login ho raha hai...";
   const code=s.code,tempUid=s.tempUid;
   try{
     await cleanupTemp(); /* arzi account delete, phir asal login */
     await auth().signInWithEmailAndPassword(data.username+"@mmdhchat.app",data.password);
     LS.set("mmdh-linked-device",1);LS.set("mmdh-linked-at",Date.now());
     /* approval ke nishan saaf karo (ab asal account se ijazat hai) */
     try{await db().ref("usernames/linkok"+code).remove()}catch(e){}
     try{const pair2=[tempUid,auth().currentUser.uid].sort().join("_");
         await db().ref("chats/"+pair2+"/linkApproval").remove()}catch(e){}
     hidePanel();toast("🎉 Linked device se login ho gaya");
   }catch(e){
     showPanel(`<h2>🔗 Login nahi hua</h2>
      <p style="line-height:1.65">Password shayad badal gaya hai. Phone se dobara approve karein ya username/password se login karein.</p>
      <button id="lkRetry2" style="background:var(--accent,#25d366);border:none;border-radius:24px;padding:13px 24px;font-weight:800;cursor:pointer">Dobara try karo</button>
      <button id="lkBack2" style="background:none;border:1px solid rgba(128,128,128,.5);color:inherit;border-radius:24px;padding:12px 22px;font-weight:700;cursor:pointer;margin-left:8px">Wapas</button>`);
     $("lkRetry2").onclick=startLinkLogin;$("lkBack2").onclick=hidePanel;
   }
  };
 }catch(e){/* decrypt fail = ghalat approval, intezaar jaari rakho */
   if(linkState&&!linkState.poll)linkState.poll=setInterval(pollApproval,2500);}
}

/* ---------- login wala phone: approve flow (clean settings se call) ---------- */
async function fetchRequest(code){
 const tempUid=(await db().ref("usernames/link"+code).get()).val();
 if(!tempUid)return null;
 const prof=(await db().ref("users/"+tempUid).get()).val();
 if(!prof||!prof.linkRequest||prof.linkRequest.code!==code)return null;
 return {tempUid,req:prof.linkRequest};
}
async function approve(code,password){
 const m=me();if(!m)throw new Error("Pehle login karein");
 const found=await fetchRequest(code);
 if(!found)throw new Error("Ye code nahi mila — naye device par code dobara dekhein");
 const {tempUid,req}=found;
 if(req.expiresAt<Date.now())throw new Error("Code expire ho gaya hai — naye device par naya code aayega");
 /* 4 se zyada linked devices nahi */
 try{const sessions=(await db().ref("users/"+m.uid+"/sessions").get()).val()||{};
   const mySid=LS.get("mmdh-session-id","");
   const others=Object.keys(sessions).filter(id=>id!==mySid).length;
   if(others>=4)throw new Error("Pehle se 4 devices linked hain — ek ko logout karke phir link karein");
 }catch(e){if(/4 devices/.test(e.message))throw e}
 /* password is phone par check (re-auth), plain kahin save nahi hota */
 const cred=firebase.auth.EmailAuthProvider.credential(m.username+"@mmdhchat.app",password);
 await auth().currentUser.reauthenticateWithCredential(cred);
 const keys=await genKeys(),pubJwk=await exportPub(keys.publicKey);
 const aes=await sharedAes(keys.privateKey,req.pubKey);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv},aes,
   new TextEncoder().encode(JSON.stringify({username:m.username,password,uid:m.uid,at:Date.now()})));
 const pair=[tempUid,m.uid].sort().join("_");
 await db().ref("chats/"+pair+"/linkApproval").set({
   cipher:b64(cipher),iv:b64(iv),
   pubKey:{kty:pubJwk.kty,crv:pubJwk.crv,x:pubJwk.x,y:pubJwk.y},
   approvedBy:m.uid,at:Date.now()});
 await db().ref("usernames/linkok"+code).set(m.uid);
 return req;
}

/* ---------- login screen par button ---------- */
function injectButton(){
 const form=$("authForm");
 if(!form||$("linkLoginBtn"))return;
 const b=document.createElement("button");
 b.id="linkLoginBtn";b.type="button";
 b.textContent="🔗 Linked device se login (QR / code)";
 b.style.cssText="width:100%;margin-top:12px;background:none;border:1.5px solid var(--accent,#25d366);color:var(--accent,#25d366);border-radius:24px;padding:13px 20px;font-weight:800;font-size:15.5px;cursor:pointer";
 b.onclick=startLinkLogin;
 form.appendChild(b);
}
const iv=setInterval(()=>{injectButton();if($("linkLoginBtn"))clearInterval(iv)},600);
setTimeout(()=>clearInterval(iv),30000);

window.__mmdhLinked={startLinkLogin,fetchRequest,approve,checkDigits,QR,
  parseCode:v=>{const m=String(v||"").match(/MMDH-LINK:(\d{8})/)||String(v||"").match(/\b(\d{4})-?(\d{4})\b/);
    return m?(m[2]?m[1]+m[2]:m[1]):null}};
})();
