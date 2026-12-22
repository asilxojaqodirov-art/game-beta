/* ================= STORY: objectives, secrets, radio ================= */
const cnt=o=>Object.keys(o).length,tmr=s=>(s/60|0)+':'+String(M.max(0,s%60)|0).padStart(2,'0');
const msOpen=i=>i===8?cnt(S.sto.tp)>=8:i===0||!!(S.sto.st[i-1]&1);
const msNext=()=>{for(let i=0;i<8;i++)if(!(S.sto.st[i]&1))return i;return msOpen(8)&&!(S.sto.st[8]&1)?8:7};
const msCfg=i=>({type:'story',ms:i,mode:SM[i].m,seed:4100+i*97,threat:DIFF[S.diff].t});
function say(w,l){G.st.rad.push({w,l,t:0,m:2.6+tt(l).length*.055})}
function storyInit(){const m=SM[RC.ms],q=rng(RC.seed^0x77);G.wave=m.w;G.inW=1;G.tot=1;G.st={m,i:-1,o:null,q,T:0,rad:[],rest:4,wait:RC.ms===8?1.5:2.5,trail:[],trT:0};
if(RC.ms<8){if(!S.sto.tp[RC.ms])G.st.tape=spotAt(q,900,2600,20,1);if(!S.sto.dk[RC.ms])G.st.duck=spotAt(q,700,2600,20,1);jukeInit()}
say(RC.ms===3?'HOLT':RC.ms===8?'???':'MIRA',m.b);shout(t('mission',RC.ms===8?'?':RC.ms+1),tt(m.n),'#ffc247',3)}
/* a jukebox somewhere in the city. shoot it and see */
function jukeInit(){if(CO.on)return;const q=rng(RC.seed^0x1d0c);const p=spotAt(q,350,1500,26,1);G.juke={x:p.x,y:p.y}}
function mkObj(k,n){const s=G.st,q=s.q,o={k,n,v:0,p:[]},street=(a,b)=>{let c=SPN.filter(p=>{const d=d2(p,P);return d>a&&d<b});if(!c.length)c=SPN.slice().sort((x,y)=>d2(y,P)-d2(x,P)).slice(0,3);return Object.assign({},c[q.i(0,c.length-1)])},far=(cnt,a,b,nook)=>{const L=[];for(let i=0;i<cnt;i++){let best=null,bs=-1;for(let j=0;j<7;j++){const p=spotAt(q,a,b,nook?24:46,nook),d=L.reduce((m,z)=>M.min(m,d2(z,p)),900);if(d>bs){bs=d;best=p}}L.push(best)}return L};
if(k==='reach'||k==='exit')o.p=[street(700,1700)];
else if(k==='hold'){const l=s.last;o.p=[l&&l.k==='reach'?l.p[0]:street(400,1100)]}
else if(k==='fuel'||k==='file')o.p=far(n,450,2100,1);
else if(k==='relay')o.p=far(n,500,2100,0).map(p=>Object.assign(p,{v:0}));
else if(k==='nest')for(const p of far(n,520,2100,0)){const e=mkE('nest',p.x,p.y,{em:0});EE.push(e);o.p.push(e)}
else if(k==='kill')o.b=G.kills;
else if(k==='boss'){const p=spawnPt(300,800)||{x:CXW,y:CYW-200},e=mkE(n,p.x,p.y,{em:1.2,bt:2.6});EE.push(e);G.boss=e;o.e=e;shout(t('bossIn'),EN[n].n,'#ff5a4a',3);sfx('roar');sfx('alarm')}
return o}
const OBT={kill:'oKill',reach:'oReach',hold:'oHold',fuel:'oFuel',file:'oFile',relay:'oRelay',nest:'oNest',surv:'oSurv',boss:'oBoss',exit:'oExit'};
const obText=o=>o.k==='boss'?t('oBoss',EN[o.n].n):t(OBT[o.k]);
function obProg(o){switch(o.k){case'kill':return[M.min(o.n,G.kills-o.b),o.n];case'hold':case'surv':return[o.v,o.n,1];case'fuel':case'file':return[o.n-o.p.length,o.n];case'relay':return[o.p.filter(p=>p.v>=10).length,o.n];case'nest':return[o.p.filter(e=>e.dead).length,o.n]}return null}
const obPts=()=>{const o=G.st&&G.st.o;if(!o||G.st.wait>0)return[];return o.k==='relay'?o.p.filter(p=>p.v<10):o.k==='nest'?o.p.filter(e=>!e.dead):o.k==='boss'||o.k==='kill'||o.k==='surv'?[]:o.p};
function storyTick(dt){eggs(dt);recall(dt);const s=G.st;s.T+=dt;s.trT-=dt;if(s.trT<=0){s.trT=.32;s.trail.push({x:P.x,y:P.y});if(s.trail.length>9)s.trail.shift()}
if(s.rad.length){const r=s.rad[0];if(!r.t)sfx('radio');r.t+=dt;if(r.t>r.m)s.rad.shift()}
let heavy=0;const o=s.o;if(s.wait>0){s.wait-=dt;if(s.wait<=0){s.i++;if(s.i>=s.m.o.length){endRun(0,1);return}s.last=s.o;s.o=mkObj(...s.m.o[s.i]);sfx('perk');G.wave=s.m.w+(s.i>>1)}}
else if(o){let done=0;if(o.k==='kill')done=G.kills-o.b>=o.n;else if(o.k==='reach'||o.k==='exit')done=d2(o.p[0],P)<74;
else if(o.k==='hold'){if(d2(o.p[0],P)<185){heavy=1;o.v+=dt}else o.v=M.max(0,o.v-dt*.1);done=o.v>=o.n}
else if(o.k==='surv'){heavy=1;o.v+=dt;done=o.v>=o.n}
else if(o.k==='fuel'||o.k==='file'){for(let i=o.p.length-1;i>=0;i--)if(d2(o.p[i],P)<34){ring(P.x,P.y,70,'#ffc247',.35);sfx('pick');o.p.splice(i,1);txt(P.x,P.y-34,(o.n-o.p.length)+' / '+o.n,'#ffc247',17)}done=!o.p.length}
else if(o.k==='relay'){for(const p of o.p)if(p.v<10&&d2(p,P)<115){heavy=1;p.v+=dt;if(p.v>=10){sfx('level');ring(p.x,p.y,220,'#35d6e8',.6);light(p.x,p.y,500,'#8ff0ff',.6)}}done=o.p.every(p=>p.v>=10)}
else if(o.k==='nest')done=o.p.every(e=>e.dead);else if(o.k==='boss')done=o.e.dead;
if(done){s.wait=o.k==='boss'?3:s.i===s.m.o.length-1?.05:1.8;if(o.k!=='exit'){sfx('win');shout(obText(o),'\u2713','#5fe08a',1.8);heal(P.mhp*.3);for(const i of[0,1])if(LO.s[i]&&P.rs[i]!==Infinity)P.rs[i]=M.min(resOf(LO.s[i]),P.rs[i]+M.ceil(magOf(LO.s[i])*1.5));P.gc=M.min(PS.gmax,P.gc+1);P.dc=M.min(PS.dmax,P.dc+1)}}}
/* a supply drop now and then, so a long fight never runs dry */
s.sup=(s.sup===undefined?38:s.sup)-dt;if(s.sup<=0&&!G.drop){s.sup=RC.ms===8?45:55;const p=spotAt(rng(M.random()*1e9|0),240,620,40);G.drop={x:p.x,y:p.y,f:3.2,c:0,l:50};txt(P.x,P.y-40,t('airdrop'),'#8ff0ff',15)}
if(RC.ms===8)return;const boss=o&&o.k==='boss'&&!o.e.dead;if(!G.queue.length){s.rest-=dt;if(s.rest<=0){G.salt=(G.salt||0)+1;let L=buildWave(G.wave).slice(0,9+G.wave*2);if(RC.ms===6)L=L.map((k,i)=>k==='husk'&&i%5===0?'reav':k);G.queue=L;s.rest=heavy?1.5:boss?9:5}}
feed(dt,M.min(PMAX>300?46:36,(8+G.wave*1.5)*(1+.1*RC.threat)*(heavy?1.35:boss?.5:1)),heavy?1.5:boss?.5:.8)}
/* ---------- easter eggs ---------- */
const shotAt=(p,r)=>BU.some(b=>hyp(b.x-p.x,b.y-p.y)<r+b.r)||P.swT>0&&d2(p,P)<72;
function eggs(dt){const s=G.st,i=RC.ms;if(s&&s.tape&&d2(s.tape,P)<32){s.tape=null;S.sto.tp[i]=1;if(S.sto.st[i]&1)S.sto.st[i]|=4;sfx('tapeS');s.rad.length=0;say(t('tape',i+1),TAPES[i]);UI.toast(t('tapeGot'),t('tapes',cnt(S.sto.tp)));if(cnt(S.sto.tp)===8)UI.toast(t('secOpen'));G.cr+=150*crD();save()}
if(s&&s.duck&&(d2(s.duck,P)<30||shotAt(s.duck,12))){const d=s.duck;s.duck=null;S.sto.dk[i]=1;sfx('quack');burst(d.x,d.y,22,'gib','#ffd84a',300,.8,5);ring(d.x,d.y,120,'#ffe06a',.5);G.cr+=200*crD();UI.toast(t('duckGot'),t('ducks',cnt(S.sto.dk)));if(cnt(S.sto.dk)===8){S.own.quack=1;UI.toast(GUNS.quack.n,t('reward'))}ckAch();save()}
const j=G.juke;if(j&&!j.u&&shotAt(j,20)){j.u=1;G.dance=9;G.dn=0;G.dT=0;shout(t('juke'),'','#ff6ad5',2.4);sty(60)}
if(G.dance>0){G.dance-=dt;G.dT-=dt;if(G.dT<=0){G.dT=.19;const n=G.dn++;if(AC&&!S.mute){tone(mN(24+[0,0,12,0,10,0,7,3][n%8]+(n>>4)%2*3),.16,'square',.07);if(n%2)tone(mN(43+[0,3,7,5][(n>>1)%4]),.12,'triangle',.09);if(n%4===0)thump(110,.5,.14)}if(n%2===0&&j)light(j.x+rnd(-160,160),j.y+rnd(-120,120),300,pick(['#ff6ad5','#35d6e8','#ffd23e','#5fe08a']),.4)}}}
/* ---------- the secret boss ---------- */
Object.assign(ATT,{
clock(e,p2){e.st='busy';e.tm=p2?6:5.2;const n=p2?4:3,s=pick([1,-1]),a0=at2(P.y-e.y,P.x-e.x)+PI/n,L=820;sfx('alarm');for(let i=0;i<n;i++)TGl(e.x,e.y,a0+i/n*TAU,L,26,1,()=>{},{o:e,c:'#d9b56a'});let k=0,h=0;e.tick=dt=>{k+=dt;h-=dt;if(k<1)return;const a=a0+s*(k-1)*(p2?.62:.5);e.lz=[];for(let i=0;i<n;i++){const q=a+i/n*TAU,D=M.min(1,ray(e.x,e.y,e.x+cos(q)*L,e.y+sin(q)*L))*L;e.lz.push({a:q,D});if(h<=0){const dx=P.x-e.x,dy=P.y-e.y,al=dx*cos(q)+dy*sin(q);if(al>0&&al<D&&M.abs(dx*sin(q)-dy*cos(q))<P.r+9){h=.4;hurt(18,e.x,e.y)}}}sfx('laser',.12)}},
/* strikes everywhere you have just been */
echoes(e,p2){e.st='busy';e.tm=1.6;const L=G.st?G.st.trail.slice():[{x:P.x,y:P.y}];if(p2)for(const p of L.slice(-4))L.push({x:2*P.x-p.x,y:2*P.y-p.y});L.forEach((p,i)=>later(()=>{if(!G||!G.on||e.dead||mode==='over')return;TGc(p.x,p.y,62,.75,()=>{light(p.x,p.y,260,'#ff6ad5',.25);ring(p.x,p.y,62,'#ff6ad5',.3);sfx('boom',.12);burst(p.x,p.y,8,'spark','#ff9ae0',300,.4,3);if(hyp(P.x-p.x,P.y-p.y)<62+8)hurt(20,p.x,p.y)},{c:'#ff6ad5'})},i*120))},
pull(e,p2){e.st='busy';e.tm=2.6;sfx('howl');TGc(e.x,e.y,200,2.1,()=>{if(e.dead)return;shakeIt(14);sfx('boom');stampScorch(e.x,e.y,150);if(d2(e,P)<200+P.r)hurt(36,e.x,e.y);RW.push({x:e.x,y:e.y,r:150,v:340,m:620,d:18})},{o:e,c:'#b18bff'});let k=0;e.tick=dt=>{k+=dt;if(k>2.05)return;const a=at2(e.y-P.y,e.x-P.x),v=p2?150:120;if(P.roll<=0){P.x+=cos(a)*v*dt;P.y+=sin(a)*v*dt}if(rnd()<dt*40){const b=rnd(TAU),r=rnd(150,420);PT(e.x+cos(b)*r,e.y+sin(b)*r,'spark','#b18bff',300,.5,3,b+PI)}}},
split(e,p2){if(EE.length>7){e.bt=.2;return}for(let i=0;i<(p2?4:2);i++){const p=spotAt(rng(M.random()*1e9|0),200,380,20);EE.push(mkE(i%2?'reav':'stalk',p.x,p.y,{em:.6}))}ATT.tele(e,p2)}});
/* ---------- results ---------- */
function stDone(win){const i=RC.ms,m=SM[i],r={i,win,T:G.st.T,cr:0,co:0,k:0};if(!win)return r;const b=S.sto.st[i]||0;r.k=1|(G.st.T<m.par?2:0)|(S.sto.tp[i]?4:0);S.sto.st[i]=b|r.k;const first=!(b&1);r.cr=M.round((first?m.cr:m.cr*.2)*crD());r.co=first?(m.co||1):0;S.cr+=r.cr;S.co+=r.co;const w=MWEP[i+1];if(w&&!S.own[w[1]]){S.own[w[1]]=1;r.w=w}return r}
/* ---------- drawing ---------- */
function stDraw(){if(!G)return;const s=G.st,j=G.juke;
if(j&&inV(j.x,j.y)){EL(g,j.x+4,j.y+8,22,14,'rgba(0,0,0,.45)');put(g,spr('juke',56,56,q=>{R(q,-18,-20,36,40,'#5a1f3a',9);R(q,-15,-17,30,16,'#ffd23e',7);R(q,-12,-14,24,11,'#35d6e8',5);for(let i=0;i<5;i++)R(q,-13+i*5.600,2,3.600,12,['#ff6ad5','#ffd23e','#5fe08a','#35d6e8','#ff7b3d'][i],1);R(q,-15,16,30,3,'#d9b56a',1)}),j.x,j.y,0,G.dance>0?1+.1*sin(T0*16):1)}
if(!s)return;if(s.duck&&inV(s.duck.x,s.duck.y)){EL(g,s.duck.x+2,s.duck.y+7,13,6,'rgba(0,0,0,.4)');drawDuck(g,s.duck.x,s.duck.y,sin(T0*2)*.08,.9)}
if(s.tape&&inV(s.tape.x,s.tape.y)){const y=s.tape.y+sin(T0*3)*2;EL(g,s.tape.x+2,s.tape.y+8,14,6,'rgba(0,0,0,.4)');put(g,spr('tape',44,32,q=>{R(q,-15,-10,30,20,'#1b1720',2);R(q,-12,-8,24,8,'#f2ead8',1);R(q,-10,-6,20,1.400,'#ff6ad5');for(const a of[-6,6]){EL(q,a,4.500,3.400,3.400,'#d9b56a');EL(q,a,4.500,1.400,1.400,'#1b1720')}}),s.tape.x,y,-.15)}
const o=s.o;if(!o||s.wait>0)return;const circ=(p,r,c,v)=>{if(!inV(p.x,p.y,r+20))return;g.globalAlpha=.13;EL(g,p.x,p.y,r,r,c);g.globalAlpha=.9;g.strokeStyle=c;g.lineWidth=3;g.setLineDash([16,10]);g.lineDashOffset=-T0*26;g.beginPath();g.arc(p.x,p.y,r,0,7);g.stroke();g.setLineDash([]);if(v>0){g.lineWidth=8;g.beginPath();g.arc(p.x,p.y,r,-PI/2,-PI/2+TAU*M.min(1,v));g.stroke()}g.globalAlpha=1};
const bob=sin(T0*3)*3;if(o.k==='reach')circ(o.p[0],70,'#ffc247');else if(o.k==='exit')circ(o.p[0],70+bob,'#5fe08a');else if(o.k==='hold')circ(o.p[0],185,'#ffc247',o.v/o.n);
if(o.k==='reach'||o.k==='hold'){const p=o.p[0];put(g,spr('radio',60,60,q=>{R(q,-18,-12,36,26,'#3d4a3a',4);R(q,-14,-8,14,18,'#1a201a',2);for(let i=0;i<4;i++)R(q,-12,-6+i*4,10,1.600,'#7d8858');EL(q,8,-2,5,5,'#d9b56a');EL(q,8,8,2.600,2.600,'#ff5a4a');LN(q,[14,-12,22,-26],'#8a929d',2)}),p.x,p.y)}
if(o.k==='exit'){g.save();g.translate(o.p[0].x,o.p[0].y);g.fillStyle='#5fe08a';for(let i=0;i<3;i++){g.globalAlpha=.3+.7*((T0*1.5-i*.33)%1+1)%1;g.beginPath();g.moveTo(-16,14-i*17);g.lineTo(0,0-i*17);g.lineTo(16,14-i*17);g.lineTo(0,6-i*17);g.fill()}g.restore();g.globalAlpha=1}
if(o.k==='fuel'||o.k==='file')for(const p of o.p){if(!inV(p.x,p.y))continue;EL(g,p.x+3,p.y+9,15,8,'rgba(0,0,0,.4)');g.strokeStyle='#ffc247';g.lineWidth=2;g.globalAlpha=.8;g.beginPath();g.arc(p.x,p.y,25+bob*.6,0,7);g.stroke();g.globalAlpha=1;put(g,o.k==='fuel'?spr('fuel',40,52,q=>{R(q,-10,-17,20,34,'#8a929d',5);R(q,-8,-9,16,20,'#ff9a3a',3);R(q,-5,-7,4,16,'#ffe0a0',2);R(q,-5,-21,10,5,'#3b4048',2)}):spr('file',46,40,q=>{R(q,-17,-11,16,6,'#b98a4a',2);R(q,-17,-8,34,22,'#d9b06a',2);R(q,-13,-4,26,15,'#f6f0e0',1);for(let i=0;i<3;i++)R(q,-10,-1+i*4,i===2?12:20,1.400,'#8a8070');R(q,5,5,7,4,'#c23a30',1)}),p.x,p.y+bob-3)}
if(o.k==='relay')for(const p of o.p){const ok=p.v>=10,c=ok?'#5fe08a':'#35d6e8';circ(p,ok?40:110,c,ok?0:p.v/10);if(!inV(p.x,p.y))continue;EL(g,p.x+5,p.y+9,24,15,'rgba(0,0,0,.45)');put(g,spr('relay',64,64,q=>{R(q,-19,-17,38,34,'#3a4656',4);R(q,-15,-13,30,26,'#5a6a7d',3);for(let i=0;i<3;i++)R(q,-11,-9+i*7,13,4,'#1b2230',1);EL(q,9,0,5,5,'#1b2230');R(q,-22,-4,4,8,'#d9b56a');R(q,18,-4,4,8,'#d9b56a')}),p.x,p.y);EL(g,p.x+9,p.y,3.4,3.4,ok||T0*3%1<.5?c:'#1b2230')}}
function stLights(Q){if(!G)return;const s=G.st;if(G.juke)Q(G.juke.x,G.juke.y,G.dance>0?320:120,'#ff6ad5',G.dance>0?.8:.5);if(!s)return;if(s.tape)Q(s.tape.x,s.tape.y,95,'#ff6ad5',.45+.2*sin(T0*3));if(s.duck)Q(s.duck.x,s.duck.y,70,'#ffd84a',.45);const o=s.o;if(!o)return;if(o.k!=='nest')for(const p of o.p)Q(p.x,p.y,o.k==='hold'?300:o.k==='relay'?230:170,o.k==='exit'?'#5fe08a':o.k==='relay'?'#35d6e8':'#ffc247',.65);else for(const p of o.p)if(!p.dead)Q(p.x,p.y,170,'#ff8a5a',.6)}
/* objective, one line, with a bar */
function stHud(cx,Tt,L,w,nar){const s=G.st,o=s.o;if(!o||s.wait>0&&s.i<0)return;const a=obText(o),p=obProg(o),b=p?(p[2]?tmr(p[1]-p[0]+.99):p[0]+' / '+p[1]):'';if(nar){ft(14,800);g.textAlign='left';g.fillStyle='#ffc247';shTxt(a+(b?'  '+b:''),L,Tt+88);if(p)meter(L,Tt+94,150,3,p[0]/p[1],'#ffc247');return}
ft(17,800);const tw=M.max(208,g.measureText(a).width+(b?84:36));box(cx-tw/2,Tt,tw,44,'rgba(255,194,71,.5)');g.textAlign='left';g.fillStyle='#f2ece0';g.fillText(a,cx-tw/2+16,Tt+26);if(b){g.textAlign='right';g.fillStyle='#ffc247';g.fillText(b,cx+tw/2-14,Tt+26)}if(p)meter(cx-tw/2+14,Tt+35,tw-28,3,p[0]/p[1],'#ffc247');g.textAlign='left'}
function stRadio(cx,Tt,w,nar){const r=G.st.rad[0];if(!r||!r.t)return;const W0=M.min(nar?w-28:620,w-28),s=tt(r.l),fs=nar||isT?14:17;ft(fs,600);const words=s.split(' '),L=[];let l='';for(const x of words){const n=l?l+' '+x:x;if(g.measureText(n).width>W0-32&&l){L.push(l);l=x}else l=n}L.push(l);const h=30+L.length*(fs+6),y=Tt+(nar?226:isT?(G.boss&&!G.boss.dead?120:114):G.boss&&!G.boss.dead?68:56),a=M.min(1,r.t*5,(r.m-r.t)*4);g.globalAlpha=a;box(cx-W0/2,y,W0,h,r.w==='???'||/\d/.test(r.w)?'#ff6ad5':r.w==='HOLT'?'#ff7b3d':'#35d6e8',.88);g.textAlign='left';ft(13,800);g.fillStyle=r.w==='???'||/\d/.test(r.w)?'#ff9ae0':r.w==='HOLT'?'#ffb27a':'#8ff0ff';g.fillText(r.w,cx-W0/2+16,y+19);ft(fs,600);g.fillStyle='#f2ece0';let n=(r.t*46)|0;L.forEach((x,i)=>{if(n>0)g.fillText(x.slice(0,n),cx-W0/2+16,y+19+(i+1)*(fs+5));n-=x.length});g.globalAlpha=1}
