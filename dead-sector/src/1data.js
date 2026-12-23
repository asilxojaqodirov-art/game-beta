"use strict";
/* ================= CORE ================= */
const M=Math,PI=M.PI,TAU=PI*2,$=id=>document.getElementById(id),hyp=M.hypot,cos=M.cos,sin=M.sin,at2=M.atan2;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?M.random()*a:a+M.random()*(b-a),ri=(a,b)=>M.floor(rnd(a,b+1)),pick=a=>a[M.random()*a.length|0];
const adiff=(a,b)=>at2(sin(a-b),cos(a-b)),d2=(a,b)=>hyp(a.x-b.x,a.y-b.y);
const rng=s=>{s=s>>>0||1;const f=()=>{s=s+0x6D2B79F5|0;let t=M.imul(s^s>>>15,1|s);t=t+M.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.r=(a,b)=>a+f()*(b-a);f.i=(a,b)=>M.floor(f.r(a,b+1));f.p=a=>a[f()*a.length|0];return f};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ================= TEXT: [English, O'zbekcha] ================= */
const TX={
tag:["Quarantine line 7 has fallen. Hold the city.","7-karantin chizig'i quladi. Shaharni ushlab tur."],
deploy:["DEPLOY","JANGGA"],hub:["Hub","Shtab"],armory:["Armory","Arsenal"],lab:["Tech Lab","Laboratoriya"],ranked:["Ranked","Reyting"],miles:["Milestones","Yutuqlar"],settings:["Settings","Sozlamalar"],
ops:["Operatives","Operativlar"],suits:["Exo-suits","Ekzo-kostyumlar"],guns:["Firearms","O'qotar qurollar"],melee:["Melee","Yaqin jang"],thr:["Throwables","Granatalar"],drones:["Drones","Dronlar"],deps:["Deployables","Qurilmalar"],
credits:["Credits","Kreditlar"],cores:["Cores","Yadrolar"],level:["Level","Daraja"],buy:["Buy","Sotib olish"],equip:["Equip","Taqish"],equipped:["Equipped","Taqilgan"],locked:["Unlocks at level {0}","{0}-darajada ochiladi"],
slot:["Slot {0}","{0}-uya"],unequip:["Empty the slot (melee)","Uyani bo'shatish (yaqin jang)"],upgrade:["Upgrade to Mk {0}","Mk {0} ga oshirish"],maxed:["Fully upgraded","To'liq oshirilgan"],
meleeTag:["MELEE","YAQIN JANG"],mode:["Operation","Operatsiya"],threat:["Threat","Xavf"],threatD:["Reach wave 10 to unlock the next threat level. Each one: +25% enemy health, +15% damage, +35% credits and score.","Keyingi xavf darajasini ochish uchun 10-to'lqinga yeting. Har biri: dushman joni +25%, zarari +15%, kredit va ochko +35%."],
wave:["WAVE","TO'LQIN"],left:["{0} hostiles left","{0} ta dushman qoldi"],incoming:["Next wave in {0}","Keyingi to'lqin: {0}"],cleared:["WAVE CLEARED","TO'LQIN TOZALANDI"],flawless:["Flawless","Benuqson"],bossIn:["BOSS CONTACT","BOSS YAQINLASHMOQDA"],phase:["Phase {0}","{0}-bosqich"],enraged:["ENRAGED","QUTURDI"],
score:["Score","Ochko"],kills:["Kills","O'ldirishlar"],best:["Best wave","Eng yaxshi to'lqin"],bestS:["Best score","Eng yaxshi ochko"],runs:["Runs","O'yinlar"],time:["Time","Vaqt"],acc:["Accuracy","Aniqlik"],combo:["Best style","Eng yaxshi uslub"],
over:["SIGNAL LOST","SIGNAL YO'QOLDI"],overD:["You held out until wave {0}.","{0}-to'lqingacha turdingiz."],newbest:["New personal best","Yangi shaxsiy rekord"],again:["Redeploy","Yana jangga"],toHub:["Back to hub","Shtabga qaytish"],
paused:["PAUSED","PAUZA"],resume:["Resume","Davom etish"],quit:["End run","O'yinni tugatish"],
lvlup:["LEVEL UP","DARAJA OSHDI"],choose:["Choose one upgrade","Bitta yaxshilanishni tanlang"],reroll:["Reroll ({0})","Almashtirish ({0})"],common:["Common","Oddiy"],rare:["Rare","Noyob"],epic:["Epic","Epik"],
lang:["Language","Til"],ctl:["Controls","Boshqaruv"],pc:["PC, keyboard and mouse","PC, klaviatura va sichqoncha"],mob:["Mobile, touch","Mobil, sensorli"],rec:["Recommended","Tavsiya etiladi"],setup:["Before you deploy","Jangdan oldin"],start:["Enter the sector","Sektorga kirish"],
music:["Music","Musiqa"],sfx:["Sound effects","Ovoz effektlari"],mute:["Mute all","Ovozni o'chirish"],aim:["Aim assist on touch","Sensorli nishon yordami"],shake:["Screen shake","Ekran titrashi"],qual:["Graphics","Grafika"],qAuto:["Auto","Avto"],qHi:["High","Yuqori"],qLo:["Low","Past"],on:["On","Yoniq"],off:["Off","O'chiq"],
callsign:["Callsign","Taxallus"],exp:["Copy save code","Saqlash kodini nusxalash"],imp:["Load save code","Saqlash kodini yuklash"],paste:["Paste a save code here","Saqlash kodini shu yerga qo'ying"],copied:["Copied","Nusxalandi"],copyFail:["Select the code and copy it","Kodni belgilab nusxalang"],loaded:["Save loaded","Saqlash yuklandi"],badcode:["That code is not valid","Bu kod noto'g'ri"],reset:["Reset all progress","Barcha progressni o'chirish"],resetQ:["Press again to erase everything","Hammasini o'chirish uchun yana bosing"],
rotate:["Rotate to landscape for the best view","Yaxshi ko'rinish uchun telefonni yoting"],
daily:["Daily Operation","Kunlik operatsiya"],dailyD:["Same city, same loadout, same twist for everyone today. Your armory does not count, only skill.","Bugun hamma uchun bir xil shahar, jihoz va shart. Arsenalingiz hisobga olinmaydi, faqat mahorat."],playDaily:["Play today's operation","Bugungi operatsiyani o'ynash"],
duel:["Duel","Duel"],duelD:["Start a duel, then send your code to a friend. They get the same run and your score to beat.","Duel boshlang va kodni do'stingizga yuboring. U xuddi shu o'yinni va sizning ochkongizni oladi."],newDuel:["Start a new duel","Yangi duel boshlash"],accept:["Accept duel","Duelni qabul qilish"],duelCode:["Paste a duel code","Duel kodini qo'ying"],copyDuel:["Copy duel code","Duel kodini nusxalash"],beat:["Beat {0}: {1}","{0} ni yeng: {1}"],won:["Duel won","Duel yutildi"],lost:["Duel lost","Duel yutqazildi"],
league:["League","Liga"],leagueD:["Every normal run moves your rating. Score below what your league expects and you drop.","Har bir oddiy o'yin reytingni o'zgartiradi. Ligangiz kutganidan kam ochko olsangiz, tushasiz."],target:["Score to climb: {0}","Ko'tarilish uchun ochko: {0}"],toNext:["{0} RP to {1}","{1} ligasigacha {0} RP"],
board:["Leaderboard","Peshqadamlar"],bAll:["All time","Umumiy"],bDay:["Today","Bugun"],bMine:["My runs","Mening o'yinlarim"],noScores:["No scores yet. Finish a run to take first place.","Hali natija yo'q. Birinchi bo'lish uchun o'yinni tugating."],offline:["No connection to the shared board. Your own runs are saved here.","Umumiy jadvalga ulanib bo'lmadi. O'z o'yinlaringiz shu yerda saqlanadi."],you:["you","siz"],
reload:["RELOADING","O'QLANMOQDA"],empty:["OUT OF AMMO","O'Q TUGADI"],perfectR:["Perfect reload","Mukammal o'qlash"],perfectE:["Perfect evade","Mukammal chap berish"],ready:["READY","TAYYOR"],guard:["Guard broken","Qalqon sindi"],airdrop:["Supply drop inbound","Yordam yuki tushmoqda"],claim:["Hold position","Joyingizda turing"],
rFull:["Full heal","To'liq davolash"],rAmmo:["Infinite ammo, 10 s","Cheksiz o'q, 10 s"],rGear:["Gear refilled","Jihozlar to'ldirildi"],rCred:["+{0} credits","+{0} kredit"],pMed:["Medkit","Aptechka"],pAmmo:["Ammo","O'q-dori"],pGear:["Gear","Jihoz"],revive:["Second Heart","Ikkinchi yurak"],
h_move:["Move","Yurish"],h_aim:["Aim and fire","Nishon va otish"],h_dash:["Evade: dodge just before a hit lands","Chap berish: zarba oldidan bosing"],h_rel:["Reload. Press again in the bright zone to finish instantly","O'qlash. Yorqin zonada yana bossangiz darhol tugaydi"],h_skill:["Operative skill","Operativ qobiliyati"],h_thr:["Throwable","Granata"],h_dep:["Deployable","Qurilma"],h_swap:["Swap weapon","Qurolni almashtirish"],h_pause:["Pause","Pauza"],h_mute:["Mute","Ovoz"],guide:["Controls","Boshqaruv tugmalari"],
k_lmb:["Mouse + left click","Sichqoncha + chap tugma"],k_rmb:["G / right click","G / o'ng tugma"],k_space:["Space","Bo'sh joy"],k_joyL:["Left thumb","Chap bosh barmoq"],k_joyR:["Right thumb, push far to fire","O'ng bosh barmoq, uzoqqa surib oting"],
passive:["Passive","Passiv"],skill:["Skill","Qobiliyat"],dmg:["Damage","Zarar"],rate:["Fire rate","Otish tezligi"],magz:["Magazine","O'qdon"],range:["Reach","Masofa"],speed:["Speed","Tezlik"],hp:["Health","Jon"],shield:["Shield","Qalqon"],
unlocked:["Milestone","Yutuq"],rankup:["Level {0}","{0}-daraja"],earned:["Earned","Topildi"],mutator:["Twist","Shart"],loadout:["Loadout","Jihozlar"],lvl:["Lv {0}","{0}-dar."],mobS:["Mobile","Mobil"],pad:["Controller","Kontroller"],padD:["Gamepad, sticks and triggers","Geympad, stik va tepkilar"],padOn:["Controller connected","Kontroller ulandi"],k_ls:["Left stick","Chap stik"],k_rs:["Right stick","O'ng stik"],k_wheel:["Mouse wheel","Sichqoncha g'ildiragi"],
labD:["Permanent upgrades paid with credits. They count in normal runs and co-op, not in the Daily Operation or duels.","Kreditlar evaziga doimiy yaxshilanishlar. Oddiy va birgalikdagi o'yinlarda ishlaydi, kunlik va duelda ishlamaydi."],
coop:["Co-op","Birgalikda"],coopD:["Up to 4 players hold the same city. Everyone keeps their own loadout, credits and upgrades.","4 tagacha o'yinchi bitta shaharni himoya qiladi. Har kim o'z jihozi, krediti va yaxshilanishlari bilan."],host:["Create a room","Xona ochish"],join:["Join","Qo'shilish"],roomCode:["Room code","Xona kodi"],copyCode:["Copy invite","Taklifni nusxalash"],squad:["Squad","Jamoa"],hostTag:["host","mezbon"],waitH:["Waiting for the host to start","Mezbon boshlashini kuting"],startCo:["Start co-op run","Birgalikda boshlash"],leave:["Leave room","Xonadan chiqish"],connecting:["Connecting","Ulanmoqda"],direct:["Direct connection","To'g'ridan-to'g'ri aloqa"],relay:["Relay connection","Oraliq server orqali"],noRoom:["No room with that code, or it already started","Bunday xona yo'q yoki o'yin boshlangan"],netFail:["Could not reach the server. Check your internet.","Serverga ulanib bo'lmadi. Internetni tekshiring."],hostLeft:["The host left. The run is over.","Mezbon chiqib ketdi. O'yin tugadi."],left1:["{0} left","{0} chiqib ketdi"],joined:["{0} joined","{0} qo'shildi"],coopOff:["Co-op needs the app or the web version. It cannot run inside claude.ai.","Birgalikda o'ynash uchun ilova yoki veb-versiya kerak. claude.ai ichida ishlamaydi."],
downed:["You are down","Siz yiqildingiz"],downD:["A teammate can stand next to you to revive you","Jamoadoshingiz yoningizda turib tiriltirishi mumkin"],reviving:["Reviving","Tiriltirilmoqda"],mateDown:["{0} is down","{0} yiqildi"],mateUp:["{0} is back up","{0} qayta turdi"],lvPend:["{0} upgrades after this wave","Bu to'lqindan keyin {0} ta yaxshilanish"],update:["You are playing offline","Siz oflayn o'ynayapsiz"],global:["World","Dunyo"],exit:["Exit game","O'yindan chiqish"],full:["Fullscreen","To'liq ekran"],
tired:["Out of breath","Nafas yetmayapti"],need:["Needs {0} cores","{0} ta yadro kerak"]};
let S;const LIX={},lx=p=>{const l=S&&S.lang||'en';if(l==='en')return p[0];if(l==='uz')return p[1];const i=LIX[p[0]];return i===undefined?p[0]:DIC[l][i]};const t=(k,...a)=>{let s=TX[k]?lx(TX[k]):k;a.forEach((v,i)=>s=s.replace('{'+i+'}',v));return s},tt=p=>Array.isArray(p)?lx(p):p;
/* ================= ITEMS ================= */
const OPS={
valk:{n:'Valkyrie',role:["Agile recon","Chaqqon razvedka"],hp:100,sp:1.08,c:0,lv:1,col:'#35d6e8',pa:["Stamina returns 45% faster","Chidamlilik 45% tezroq tiklanadi"],sk:'Overdrive',sd:["5 s of speed, faster fire and instant reload","5 s tezlik, tez otish va darhol o'qlash"],cd:22},
dead:{n:'Deadeye',role:["Tactical marksman","Taktik mergan"],hp:95,sp:1,c:1800,lv:4,col:'#ffc247',pa:["+15% critical chance","Kritik ehtimoli +15%"],sk:'Kill-Box',sd:["5 s of guaranteed crits and zero spread","5 s kafolatli kritik va nol yoyilish"],cd:24},
bast:{n:'Bastion',role:["Heavy breacher","Og'ir hujumchi"],hp:140,sp:.92,c:3200,lv:7,col:'#ff7b3d',pa:["Takes 12% less damage, hard to push","12% kam zarar oladi, surish qiyin"],sk:'Aegis Pulse',sd:["3 s of invulnerability and a blast that throws everything back","3 s daxlsizlik va hammani otib yuboruvchi portlash"],cd:28},
spec:{n:'Specter',role:["Shadow infiltrator","Soya josusi"],hp:85,sp:1.06,c:4800,lv:10,col:'#a78bff',pa:["+25% melee damage","Yaqin jang zarari +25%"],sk:'Phase Cloak',sd:["Dash through enemies, then 3.5 s unseen","Dushmanlar orasidan o'tish, so'ng 3.5 s ko'rinmaslik"],cd:20},
bio:{n:'Bio-Tech',role:["Combat medic","Jangovar shifokor"],hp:105,sp:1,c:6000,lv:13,col:'#5fe08a',pa:["Healing is 25% stronger","Davolash 25% kuchliroq"],sk:'Nano-Field',sd:["A field that restores health for 6 s","6 s jon tiklaydigan maydon"],cd:30},
tink:{n:'Tinker',role:["Gadget specialist","Qurilmalar ustasi"],hp:95,sp:1,c:7500,lv:16,col:'#ffa53b',pa:["Drones and turrets fire 25% faster","Dron va turellar 25% tezroq otadi"],sk:'Overclock',sd:["Doubles drone and turret output for 8 s, refills one deployable","Dron va turel kuchini 8 s ikki barobar qiladi, bitta qurilma beradi"],cd:26}};
const SUITS={
scout:{n:'Scout Rig',c:0,lv:1,col:'#5a6573',d:["Standard issue. No bonuses.","Standart jihoz. Bonussiz."]},
strider:{n:'Kinetic Strider',c:2200,lv:5,col:'#3a8f9c',sp:.08,st:.3,d:["+8% speed, +30% stamina regeneration","Tezlik +8%, chidamlilik tiklanishi +30%"]},
carap:{n:'Ballistic Carapace',c:4200,lv:9,col:'#6d6a4c',hp:35,dr:.12,sp:-.03,d:["+35 health, 12% damage reduction, slightly slower","Jon +35, zarar 12% kam, biroz sekin"]},
volt:{n:'Volt-Weave Suit',c:6800,lv:14,col:'#4a5fb8',hp:10,volt:1,d:["Taking a hit releases a stunning shockwave","Zarba olganda karaxt qiluvchi to'lqin chiqaradi"]},
titan:{n:'Aegis Titan Exo',c:12000,lv:20,co:3,col:'#8b8f98',sh:60,sp:-.04,d:["60-point energy shield that recharges out of combat","Jangsiz paytda tiklanadigan 60 birlik energiya qalqoni"]}};
/* ty: b bullet, ray hitscan, flame, saw, rocket, plasma */
const GUNS={
viper:{n:'Viper-9 Sidearm',c:0,lv:1,d:17,r:.2,sp:.035,v:980,m:14,rl:1.05,res:Infinity,rc:.5,kb:60,col:'#ffe08a',snd:'pistol',d_:["Reliable sidearm with endless reserve ammo","Zaxira o'qi tugamaydigan ishonchli to'pponcha"]},
vector:{n:'Vector-X Burst SMG',c:900,lv:2,d:11,r:.068,sp:.085,v:920,m:34,rl:1.35,res:238,rc:.32,kb:35,col:'#bfe9ff',snd:'smg',d_:["Shreds up close, drinks ammo","Yaqindan maydalaydi, o'qni ko'p yeydi"]},
sweeper:{n:'Trench Sweeper',c:1500,lv:3,d:11,r:.5,sp:.2,pl:8,v:820,m:7,rl:1.7,res:49,rc:1.6,kb:150,life:.42,col:'#ffb26b',snd:'shotgun',d_:["Auto-shotgun. Pushes crowds back","Avto-drobovik. To'dani orqaga suradi"]},
toxin:{n:'Toxin Injector',c:2600,lv:6,d:15,r:.13,sp:.04,v:900,m:24,rl:1.4,res:168,rc:.4,kb:40,fx:'poison',col:'#a6f05a',snd:'dart',d_:["Darts that stack poison","Zaharni to'plovchi ignalar"]},
helios:{n:'Helios Gauss Rifle',c:3600,lv:8,d:120,r:.95,sp:0,m:5,rl:2,res:35,rc:2.4,kb:260,ty:'ray',pr:99,col:'#7fd4ff',snd:'rail',d_:["Pierces everything in a line","Chiziqdagi hammasini teshib o'tadi"]},
saw:{n:'Sawblade Ripper',c:4700,lv:11,d:34,r:.36,sp:.02,v:640,m:10,rl:1.8,res:70,rc:1,kb:60,ty:'saw',pr:99,bn:5,col:'#e6e2d8',snd:'saw',d_:["Blades bounce off walls and keep cutting","Tishli disklar devordan qaytib kesaveradi"]},
napalm:{n:'Hellfire Napalm Thrower',c:5600,lv:12,d:7,r:.045,sp:.17,v:470,m:90,rl:2.1,res:450,rc:.12,kb:10,ty:'flame',pr:99,life:.62,fx:'burn',col:'#ff8a2e',snd:'flame',d_:["Sets crowds and streets on fire","To'da va ko'chalarni yoqadi"]},
arc:{n:'Voltaic Arc Caster',c:7200,lv:15,d:21,r:.16,sp:0,m:26,rl:1.5,res:182,rc:.35,kb:20,ty:'arc',fx:'zap',col:'#9fe4ff',snd:'arc',d_:["Lightning that jumps between targets","Nishonlar orasida sakrovchi chaqmoq"]},
cryo:{n:'Cryo-Lance',c:8600,lv:17,co:1,d:7,r:.05,sp:0,m:80,rl:1.8,res:400,rc:.08,kb:0,ty:'ray',pr:2,fx:'cold',col:'#c2f3ff',snd:'cryo',d_:["Freezing beam. Frozen targets shatter","Muzlatuvchi nur. Muzlaganlar parchalanadi"]},
vulcan:{n:'Vulcan Rotary LMG',c:10500,lv:19,co:1,d:15,r:.052,sp:.1,v:980,m:130,rl:3.3,res:520,rc:.3,kb:55,spin:1,slow:.78,col:'#ffd35c',snd:'lmg',d_:["Slows you down, stops everything else","Sizni sekinlashtiradi, qolganini to'xtatadi"]},
nova:{n:'Nova Plasma Repeater',c:13000,lv:22,co:2,d:30,r:.15,sp:.03,v:780,m:24,rl:1.5,res:168,rc:.5,kb:80,ty:'plasma',col:'#d98bff',snd:'plasma',d_:["Bolts that burst on impact","Tekkanda portlovchi zaryadlar"]},
hydra:{n:'Hydra Micro-Missile Pod',c:16000,lv:25,co:3,d:62,r:.8,sp:.35,pl:3,v:430,m:4,rl:2.4,res:28,rc:1.5,kb:120,ty:'rocket',col:'#ff9a5c',snd:'rocket',d_:["Three homing rockets per pull","Har otishda uchta o'zi izlovchi raketa"]}};
const MEL={
crowbar:{n:'Tactical Crowbar',c:0,lv:1,d:36,r:.66,arc:1.75,rg:72,kb:340,st:9,col:'#ffd9a0',d_:["Balanced swing, heavy push","Muvozanatli zarba, kuchli surish"]},
katana:{n:'Combat Katana',c:2400,lv:5,d:30,r:.44,arc:1.85,rg:80,kb:170,st:7,bleed:1,reflect:1,col:'#9ff0ff',d_:["Very fast, causes bleeding, returns enemy fire","Juda tez, qon oqizadi, dushman o'qini qaytaradi"]},
baton:{n:'Riot Shock Baton',c:4400,lv:11,d:40,r:.62,arc:1.75,rg:76,kb:270,stun:.55,st:9,zap:1,col:'#fff27a',d_:["Stuns and arcs to nearby enemies","Karaxt qiladi va yaqindagilarga sakraydi"]},
cleaver:{n:'Thermal Plasma Cleaver',c:11000,lv:18,co:2,d:98,r:1,arc:1.95,rg:90,kb:460,st:16,burn:1,wipe:1,col:'#ff7a3c',d_:["Huge damage, ignites, destroys enemy projectiles","Ulkan zarar, yoqadi, dushman o'qlarini yo'q qiladi"]}};
const THR={
thermite:{n:'Thermite Incendiary',c:0,lv:1,col:'#ff8a2e',d:["Burning pool for 6 s","6 s yonuvchi maydon"]},
shrapnel:{n:'Shrapnel Cluster',c:1500,lv:4,col:'#ffd35c',d:["One blast, then six more","Bitta portlash, keyin yana oltita"]},
cryon:{n:'Cryo-Nova Freeze Bomb',c:2800,lv:8,col:'#9fe8ff',d:["Freezes a wide area","Keng hududni muzlatadi"]},
acid:{n:'Corrosive Acid Vial',c:4000,lv:12,col:'#a6f05a',d:["Melts armor, strong against bosses","Zirhni eritadi, bosslarga kuchli"]},
vortex:{n:'Singularity Vortex',c:8000,lv:18,co:1,col:'#b18bff',d:["Pulls enemies in, then detonates","Dushmanlarni tortib, so'ng portlaydi"]}};
const DRONES={
none:{n:["None","Yo'q"],c:0,lv:1,col:'#778',d:["No companion","Yordamchisiz"]},
striker:{n:'Striker Pulse Drone',c:2500,lv:6,col:'#ffc247',d:["Shoots the nearest threat","Eng yaqin dushmanni otadi"]},
medic:{n:'Aegis Medic Drone',c:4200,lv:10,col:'#5fe08a',d:["Heals you when you are hurt","Yaralanganda davolaydi"]},
cryod:{n:'Cryo-Beam Drone',c:5500,lv:13,col:'#9fe8ff',d:["Slows and freezes","Sekinlashtiradi va muzlatadi"]},
seeker:{n:'Seeker Missile Drone',c:8200,lv:17,co:1,col:'#ff7b3d',d:["Launches homing rockets","O'zi izlovchi raketa uchiradi"]},
tesla:{n:'Tesla Coil Drone',c:11000,lv:21,co:2,col:'#8fb8ff',d:["Constant chain lightning","Uzluksiz zanjirli chaqmoq"]}};
const DEPS={
claymore:{n:'Proximity Claymore',c:0,lv:1,col:'#ff5a4a',d:["Explodes when enemies step close","Dushman yaqinlashsa portlaydi"]},
beacon:{n:'Nano-Heal Beacon',c:2000,lv:7,col:'#5fe08a',d:["Heals inside its ring for 10 s","10 s davomida doira ichida davolaydi"]},
wire:{n:'Stasis Razor-Wire Grid',c:3000,lv:9,col:'#c9d3dc',d:["Slows and cuts. Smart enemies walk around it","Sekinlashtirib kesadi. Aqlli dushman aylanib o'tadi"]},
sentry:{n:'Auto-Sentry Laser Turret',c:5200,lv:13,col:'#35d6e8',d:["Holds a street for 22 s","22 s ko'chani ushlab turadi"]},
decoy:{n:'Holographic Decoy',c:7000,lv:16,co:1,col:'#a78bff',d:["Lures enemies, then explodes","Dushmanlarni chalg'itib, portlaydi"]}};
const CAT={ops:OPS,suits:SUITS,guns:GUNS,melee:MEL,thr:THR,drones:DRONES,deps:DEPS};
const LAB={
hp:{n:["Vitality","Hayotiylik"],d:["+8 max health","Maks. jon +8"],v:8},
ag:{n:["Agility","Chaqqonlik"],d:["+2% speed, +6% stamina","Tezlik +2%, chidamlilik +6%"],v:.02},
mm:{n:["Melee Mastery","Yaqin jang mahorati"],d:["+7% melee damage, +3% arc","Yaqin zarar +7%, yoy +3%"],v:.07},
sc:{n:["Scavenger","Yig'uvchi"],d:["+7% credits","Kredit +7%"],v:.07},
cr:{n:["Critical Optics","Kritik optika"],d:["+2% critical chance","Kritik ehtimoli +2%"],v:.02}};
const labCost=l=>[600,1500,3200,6000,10000][l],labCore=l=>[0,0,0,1,2][l];
const MODES={
dusk:{n:["Quarantine Dusk","Karantin shomi"],m:1,d:["Low sun, long shadows","Past quyosh, uzun soyalar"]},
rain:{n:["Acid Downpour","Kislotali jala"],m:1.35,d:["Rain, lightning, shorter sight","Yomg'ir, chaqmoq, qisqa ko'rinish"]},
black:{n:["Total Blackout","To'liq zulmat"],m:1.85,d:["Only your flashlight. Buildings hide what is behind them","Faqat chirog'ingiz. Binolar ortini ko'rsatmaydi"]}};
const MUTS=[
{id:'swift',n:["Fast infected","Tez zombilar"],d:["Enemies move 20% faster","Dushmanlar 20% tezroq"]},
{id:'glass',n:["Glass cannon","Mo'rt kuch"],d:["You deal 60% more damage and have half health","Zararingiz 60% ko'p, joningiz yarmi"]},
{id:'boom',n:["Volatile","Portlovchi"],d:["Every fifth enemy is a Detonator","Har beshinchi dushman Detonator"]},
{id:'elite',n:["Elite hunt","Elita ovi"],d:["Three times as many elites","Elitalar uch barobar ko'p"]},
{id:'blade',n:["Blades only","Faqat tig'lar"],d:["No guns. Melee damage +50%","Qurolsiz. Yaqin zarar +50%"]},
{id:'dry',n:["Dry supply","Kam ta'minot"],d:["Half the ammo, twice the gear","O'q yarmi, jihoz ikki barobar"]}];
const PERKS={
dmg:{r:0,x:5,n:["Hot Rounds","Qizigan o'qlar"],d:["+14% gun damage","Qurol zarari +14%"]},
rof:{r:0,x:4,n:["Hair Trigger","Sezgir tepki"],d:["+10% fire rate","Otish tezligi +10%"]},
rel:{r:0,x:3,n:["Quick Hands","Chaqqon qo'llar"],d:["+22% reload speed","O'qlash +22% tez"]},
mag:{r:0,x:3,n:["Deep Magazines","Chuqur o'qdon"],d:["+25% magazine, refills reserve","O'qdon +25%, zaxirani to'ldiradi"]},
crit:{r:0,x:4,n:["Dead Center","Aniq markaz"],d:["+7% critical chance","Kritik ehtimoli +7%"]},
exec:{r:0,x:3,n:["Executioner","Jallod"],d:["+30% melee damage, wider cleave","Yaqin zarar +30%, keng zarba"]},
hp:{r:0,x:5,n:["Field Plating","Dala zirhi"],d:["+20 max health, heals 20","Maks. jon +20, 20 davolaydi"]},
spd:{r:0,x:3,n:["Adrenaline Rush","Adrenalin"],d:["+6% movement speed","Harakat tezligi +6%"]},
stam:{r:0,x:3,n:["Second Wind","Ikkinchi nafas"],d:["+30% stamina regeneration","Chidamlilik tiklanishi +30%"]},
magn:{r:0,x:2,n:["Shard Magnet","Parcha magniti"],d:["Collect shards from much further away","Parchalarni ancha uzoqdan yig'adi"]},
arm:{r:1,x:3,n:["Hardened","Chiniqqan"],d:["Take 8% less damage","8% kam zarar"]},
pierce:{r:1,x:2,n:["Tungsten Core","Volfram o'zak"],d:["Bullets pierce one more enemy","O'q yana bir dushmanni teshadi"]},
rico:{r:1,x:2,n:["Ricochet Rounds","Rikoshet"],d:["Bullets bounce off walls once more","O'q devordan yana bir marta qaytadi"]},
critd:{r:1,x:3,n:["Weak Points","Zaif nuqtalar"],d:["+40% critical damage","Kritik zarar +40%"]},
vamp:{r:1,x:3,n:["Vampiric Kills","Vampir"],d:["+1 health per kill","Har o'ldirishga +1 jon"]},
fire:{r:1,x:2,n:["Incendiary Tips","Yondiruvchi uchlar"],d:["12% chance to ignite","12% yoqish ehtimoli"]},
frost:{r:1,x:2,n:["Cryo Tips","Muz uchlar"],d:["Hits chill enemies","Zarbalar dushmanni sovutadi"]},
bando:{r:1,x:2,n:["Bandolier","Granata kamari"],d:["+1 throwable and deployable, refills both","Granata va qurilma +1, ikkalasini to'ldiradi"]},
drone:{r:1,x:3,n:["Drone Overdrive","Dron tezlatgich"],d:["+35% drone and turret output","Dron va turel kuchi +35%"]},
multi:{r:2,x:2,n:["Split Shot","Bo'lingan o'q"],d:["+1 projectile, 15% less damage each","+1 o'q, har birida 15% kam zarar"]},
expl:{r:2,x:2,n:["Explosive Crits","Portlovchi kritik"],d:["Critical hits explode","Kritik zarbalar portlaydi"]},
chain:{r:2,x:2,n:["Tesla Coating","Tesla qoplama"],d:["10% chance to chain lightning","10% zanjirli chaqmoq ehtimoli"]},
wave:{r:2,x:1,n:["Blade Wave","Tig' to'lqini"],d:["Every third melee swing launches a cutting wave","Har uchinchi zarba kesuvchi to'lqin uchiradi"]},
last:{r:2,x:1,n:["Last Stand","So'nggi kurash"],d:["+40% damage below 35% health","35% jondan pastda zarar +40%"]},
time:{r:2,x:1,n:["Bullet Time","Vaqt sekinlashuvi"],d:["Perfect evades slow time twice as long","Mukammal chap berish vaqtni ikki barobar uzoq sekinlashtiradi"]},
heart:{r:2,x:1,n:["Second Heart","Ikkinchi yurak"],d:["Revive once with half health","Bir marta yarim jon bilan tirilish"]}};
const EN={
husk:{n:"Husk",hp:44,sp:92,r:14,d:13,xp:1,cr:1,sc:10,w:1,cost:1,skin:'#9aa57e'},
lurker:{n:"Lurker",hp:34,sp:168,r:12,d:12,xp:1,cr:2,sc:18,w:2,cost:1.5,skin:'#b59ac4'},
crawl:{n:"Crawler",hp:18,sp:185,r:9,d:8,xp:0,cr:0,sc:6,w:99,cost:.5,skin:'#c98d7a'},
det:{n:"Detonator",hp:38,sp:140,r:14,d:38,xp:1,cr:2,sc:20,w:3,cost:1.6,skin:'#e0884a'},
spit:{n:"Bile-Spitter",hp:52,sp:98,r:15,d:14,xp:2,cr:2,sc:24,w:3,cost:2,skin:'#94c45c'},
brute:{n:"Riot Brute",hp:210,sp:78,r:21,d:24,xp:4,cr:5,sc:60,w:4,cost:5,skin:'#8b8f86'},
split:{n:"Brood-Splitter",hp:120,sp:94,r:18,d:16,xp:2,cr:3,sc:36,w:6,cost:3,skin:'#c77f86'},
stalk:{n:"Phase-Stalker",hp:62,sp:128,r:13,d:18,xp:2,cr:3,sc:40,w:7,cost:3,skin:'#7fa4d8'},
howl:{n:"Howler",hp:95,sp:96,r:15,d:10,xp:3,cr:4,sc:50,w:7,cost:4,skin:'#d8c0a0'},
reav:{n:"Reaver",hp:80,sp:118,r:14,d:9,xp:3,cr:4,sc:55,w:8,cost:4,skin:'#a0a8a0'},
b_rav:{n:"Iron Ravager",hp:2300,sp:104,r:42,d:34,xp:25,cr:80,sc:1500,boss:1,skin:'#a9604e'},
b_mat:{n:"Plague Matriarch",hp:3000,sp:66,r:46,d:26,xp:25,cr:80,sc:1700,boss:1,skin:'#8fae62'},
b_tem:{n:"Tempest Core",hp:2700,sp:96,r:36,d:24,xp:25,cr:80,sc:1900,boss:1,skin:'#7fb4ff'},
b_ovr:{n:"Overlord Prime",hp:4200,sp:70,r:44,d:30,xp:30,cr:110,sc:2500,boss:1,skin:'#b0a8b8'}};
EN.b_arc={n:'The Architect',hp:5200,sp:92,r:34,d:26,xp:30,cr:200,sc:5000,boss:1,skin:'#5a4a72'};EN.nest={n:'Nest',hp:360,sp:0,r:27,d:0,xp:4,cr:8,sc:120,w:99,cost:0,skin:'#8a3a44',st:1};
const BOSSES=['b_rav','b_mat','b_tem','b_ovr'];
const AFF={arm:{n:["Armored","Zirhli"],col:'#c9d3dc'},swift:{n:["Swift","Tez"],col:'#ffe45c'},vol:{n:["Volatile","Portlovchi"],col:'#ff7b3d'},reg:{n:["Regenerating","Tiklanuvchi"],col:'#5fe08a'}};
const ACH=[
{id:'blade',n:["Blade Master","Tig' ustasi"],d:["Kill 100 enemies with melee","Yaqin jangda 100 dushman"],g:()=>[S.st.melee,100],r:400},
{id:'boss1',n:["Boss Slayer","Boss qotili"],d:["Defeat a boss","Bitta bossni yeng"],g:()=>[S.st.boss,1],r:400},
{id:'boss4',n:["Apex Predator","Oliy yirtqich"],d:["Defeat all four bosses","To'rttala bossni yeng"],g:()=>[Object.keys(S.st.bk).length,4],r:2500},
{id:'unt',n:["Untouchable","Daxlsiz"],d:["Clear wave 5 or later without damage","5-to'lqin yoki undan keyingisini zararsiz tozala"],g:()=>[S.st.flaw,1],r:600},
{id:'w5b',n:["Blackout Survivor","Zulmatdan omon"],d:["Reach wave 6 in Total Blackout","To'liq zulmatda 6-to'lqinga yet"],g:()=>[S.st.wb,6],r:800},
{id:'w10',n:["Hold the Line","Chiziqni ushla"],d:["Reach wave 10","10-to'lqinga yet"],g:()=>[S.best.wave,10],r:900},
{id:'w20',n:["Zero Hour","Nol soat"],d:["Reach wave 20","20-to'lqinga yet"],g:()=>[S.best.wave,20],r:4000},
{id:'dodge',n:["Ghost Step","Arvoh qadam"],d:["Land 50 perfect evades","50 ta mukammal chap berish"],g:()=>[S.st.pe,50],r:700},
{id:'rel',n:["Clockwork","Soat mexanizmi"],d:["Land 50 perfect reloads","50 ta mukammal o'qlash"],g:()=>[S.st.pr,50],r:700},
{id:'k1k',n:["Exterminator","Qirg'inchi"],d:["Kill 1,500 enemies","1500 dushmanni o'ldir"],g:()=>[S.st.kills,1500],r:1500},
{id:'sss',n:["Stylish","Uslubchi"],d:["Reach style rank SSS","SSS uslub darajasiga yet"],g:()=>[S.st.style,6],r:1000},
{id:'thr3',n:["No Fear","Qo'rquvsiz"],d:["Reach wave 10 on Threat 3","3-xavfda 10-to'lqinga yet"],g:()=>[S.st.t3,10],r:3000}];
const LEAGUES=[{n:["Bronze","Bronza"],p:0,c:'#c08457'},{n:["Silver","Kumush"],p:300,c:'#c4ccd6'},{n:["Gold","Oltin"],p:800,c:'#ffc247'},{n:["Platinum","Platina"],p:1500,c:'#6fd8d0'},{n:["Diamond","Olmos"],p:2500,c:'#8fb8ff'},{n:["Apex","Apeks"],p:4000,c:'#ff5a6a'}];
const leagueOf=rp=>{let i=0;LEAGUES.forEach((l,k)=>{if(rp>=l.p)i=k});return i},expectS=rp=>M.round(2500+rp*7+rp*rp*.004);
const STY=['D','C','B','A','S','SS','SSS'],STM=[1,1.25,1.5,2,2.5,3,4],STC=['#8b95a1','#9fb4c4','#5fe08a','#35d6e8','#ffc247','#ff7b3d','#ff4a5e'];
/* ================= SAVE ================= */
const BETA=0,KEY='deadsector_zerohour_v2';
const defS=()=>({v:2,v5:1,lang:null,ctl:null,call:'',cr:0,co:0,xp:0,rp:0,own:{valk:1,scout:1,viper:1,crowbar:1,thermite:1,none:1,claymore:1},mk:{},eq:{op:'valk',suit:'scout',s:['viper',null],mel:'crowbar',thr:'thermite',drone:'none',dep:'claymore'},lab:{hp:0,ag:0,mm:0,sc:0,cr:0},ach:{},best:{wave:0,kills:0,score:0,style:0},st:{runs:0,kills:0,melee:0,boss:0,bk:{},flaw:0,wb:0,pe:0,pr:0,style:0,t3:0,time:0},hist:[],daily:{},vm:.55,vs:.8,mute:0,aa:1,shake:1,q:'auto',mode:'dusk',thrt:0,thrMax:0,tut:0,diff:1,fps:0,bh:0,sto:{st:{},tp:{},dk:{}},v3:1,cam:'f',sens:1});
const merge=x=>{const d=defS();for(const k in x)if(k in d)d[k]=(d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))?Object.assign(d[k],x[k]):x[k];for(const s of[0,1])if(d.eq.s[s]&&!GUNS[d.eq.s[s]]&&!/^(hound|echo|quack|zero)$/.test(d.eq.s[s]))d.eq.s[s]=null;return d};
function loadS(){try{let x=JSON.parse(localStorage.getItem(KEY)||'null');if(!x||!x.v5){const b=JSON.parse(localStorage.getItem('deadsector_beta_v5')||'null');if(x)x.tut=0;if(b&&(!x||(b.xp||0)>(x.xp||0))){if(x)for(const k of['best','daily','rp'])if(x[k]!==undefined)b[k]=x[k];else delete b[k];else for(const k of['best','daily','rp'])delete b[k];x=b}if(x)x.v5=1}if(x)return merge(x);const o=JSON.parse(localStorage.getItem('deadsector_zerohour_v1')||'null'),d=defS();if(o){d.lang=o.lang;d.ctl=o.ctl}return d}catch(e){return defS()}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=loadS();addEventListener('pagehide',save);addEventListener('beforeunload',save);
const lvNeed=l=>M.round(500*M.pow(l-1,1.8)),lvOf=x=>{let l=1;while(l<60&&x>=lvNeed(l+1))l++;return l};
const enc=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o)))),dec=s=>JSON.parse(decodeURIComponent(escape(atob(s.trim()))));
