# MMDH Chat — Professional Launch Features List
Version 2.8.0 Pro Launch Pack · 16 December 2026
Research base: WhatsApp / Telegram / Signal professional messenger standards 2026 + Play Store launch requirements.

## ✅ Pehle se ho gaya (v2.7 tak)
- Username signup/login (phone number nahi chahiye), profile photo/about, QR + username link share
- 1-to-1 chat, group chat, channels, communities, broadcast-style folders (Sab/Groups/Channels/Unread)
- Text/photo/video/voice/document/location/live location/poll/sticker/view-once/scheduled/disappearing messages
- Reply, reactions, edit, delete for everyone, forward, star, pin message, copy, remind me, in-chat search
- WhatsApp-style selection mode (long-press top bar + emoji pill), ticks: single/double/blue
- Audio/video calls (WhatsApp-style screens, effects, screen share web par), call log chat mein
- Call/message notification (Android foreground service, full-screen incoming call)
- Status text/photo/video 24h + viewers list + status privacy
- 1-to-1 text end-to-end encryption, block/report, report-ban system (30 = 10 din, 50 = 1 month)
- Blue tick (maniuk1ns, mmdhadmin), premium subscription (Rs 299/mo, Rs 2,999/yr) + admin grant
- MMDH AI assistant (free APIs, sequential fallback, app-trained)
- Offline chats (IndexedDB local storage), offline message queue auto-send, duplicate fix
- Auto-update (live website load + service worker), dark/light, wallpaper, font size
- Multi-account switch, privacy settings (online/last seen/photo), storage/cache saaf
- Android/Windows/macOS/iOS/Linux builds, website par app download button

## 🚀 Ab add kiya (v2.8.0 Pro Launch Pack, 16 Dec 2026)
- Onboarding welcome tour (4 slides, pehli dafa khud, Settings se dobara bhi)
- Privacy Policy + Terms: in-app (Settings) + alag pages privacy.html / terms.html (Play Store URL ke liye)
- Login screen par Privacy/Terms ittefaq line
- 🔐 App lock PIN (set/change/remove, background se wapas aane par lock, hash save — PIN plain nahi)
- 💾 Chat backup export (JSON file) + import/restore
- 🎨 Accent colors (6 rang: sabz, neela, jamni, gulabi, narangi, sunehra)
- ⚡ Quick replies chips composer ke upar (edit bhi ho sakti hain)
- 🎧 Voice message speed 1x / 1.5x / 2x button
- 🌐 Message translate (long-press menu, Urdu translation, free API)
- 🔍 Sab chats mein global search (is phone ki save chats se)
- ⭐ Starred messages screen (Settings)
- Enter-to-send setting, media auto-download setting (photo blur, tap par saaf)
- 🔔 Notification permission + test button
- 📤 Profile share (system share sheet / link copy)
- Storage detail (MB + chats/messages count)
- 🗑️ Account delete request (admin @mmdhadmin ko)
- Professional About (version, company, support)
- Crash safety banner (masla ho to chats safe + refresh button)

## ⏳ Baad mein — server/paisa/waqt chahiye
- Play Store signed release AAB (keystore + signing; abhi debug-signed APK hai)
- FCM push notifications (abhi foreground service hai; FCM zyada reliable, Firebase setup + server sender chahiye)
- TURN server calls ke liye (strict NAT par call fail ho sakti hai; free TURN limited, paid reliable)
- Group calls (WebRTC mesh/SFU server chahiye), group admin controls full (add/remove/admin banana)
- Broadcast list full, status reply direct, channel analytics
- Cloud backup (Google Drive), chat export PDF
- Biometric unlock (Flutter native plugin + naya APK), two-step verification email/phone
- Username change, phone number optional linking, contact sync (permission + privacy review)
- Sticker packs store, GIF picker (API key), image editor crop/draw full
- Admin panel web (users, reports, subscription, revenue dashboard) — sell karne ke liye bohat zaroori
- Payment gateway (JazzCash/Easypaisa/Stripe) subscription auto-activate ke liye
- Abuse/spam auto-detection, rate limiting server-side, Firebase rules audit + backups
- Multi-language UI (English/Urdu/Arabic), accessibility pass

## 🏪 Play Store launch checklist (sach)
1. Google Play Console developer account — **$25 one-time** (owner ko khud banana hoga, ID verification bhi)
2. Signed release AAB + keystore mehfooz jagah (key kho gayi to update nahi ho sakega)
3. Privacy Policy URL: https://abdulmananuiy.github.io/mmdh-chat/privacy.html ✅ tayyar
4. Data safety form (Play Console mein sach bharna: account, messages, media collect hota hai)
5. App icon 512, feature graphic 1024x500, kam az kam 2-8 screenshots, short/full description
6. Target API level latest, 64-bit, permissions declaration (full-screen intent, foreground service wajah)
7. Closed testing: naye personal developer accounts ko production se pehle 12 testers / 14 din testing lazmi ho sakti hai (Google policy)
8. Firebase: MFA on (17 Dec 2026 deadline!), billing alert, rules audit, database backup
9. Support email/website, content rating questionnaire, ads declaration (ads nahi hain)
10. Sell karne se pehle: admin panel, payment tareeqa, pricing confirm, terms mein refund policy

## 💰 Sell/market notes
- Free + Premium model tayyar hai (badge, AI priority). Keemat owner confirm kare.
- Pehle 100 users par focus: username share, QR, app download link website par samne hai.
- Har upgrade auto-update se app mein khud aata hai — Play Store update ka intezaar nahi, ye selling point hai.
