/* ================= CITY ================= */
/* a person is 60 tall, so 34 units are about a metre */const ST=230,BW=620,BH=600,PX=BW+ST,PY=BH+ST,HS=ST/2;let WW=3630,WH=2720,NC=4,NR=3,CXW=HS+PX*2,CYW=HS+PY,OUTB=[],FS=1.2,AR=1,GEN=0,SPN=[],SPP=[],RCH=null;
/* districts: how likely each kind of block is */
const THM={city:{b4:3,b2:2,b3:2,tower:1,plaza:1,lot:1,gas:.7,park:.8,hosp:.4,yard:.3},docks:{yard:5,ware:3,lot:1,b2:1,gas:.5,tower:.4},park:{park:5,plaza:1.5,hosp:1,b3:1,b2:1,lot:.4},void:{ruin:1}};
function setWorld(nc,nr){NC=nc;NR=nr;AR=nc*nr/12;WW=ST+nc*(BW+ST);WH=ST+nr*(BH+ST);CXW=HS+PX*(nc>>1);CYW=HS+PY*(nr>>1);allocNav()}
/* storeys: a floor is 100 tall, so even small buildings tower over people */const flo=o=>M.max(o.H<100?2:3,M.round((o.H-(o.H>200?0:20))/(o.H>200?24:30)))+(o.out?3:0);
let SOL=[],LAMP=[],BARR=[],MAN=[],NEON=[],PUD=[],FL=null,FC=null,mapRng;
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=M.max(1,M.ceil(w));c.height=M.max(1,M.ceil(h));return c};
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function genCity(seed,o={}){setWorld(o.nc||4,o.nr||3);const q=mapRng=rng(seed);SOL=[];LAMP=[];BARR=[];MAN=[];NEON=[];PUD=[];
const add=(x,y,w,h,t,e)=>{const o=Object.assign({x,y,w,h,t,hp:Infinity,H:0,id:SOL.length,sd:q()},e);SOL.push(o);return o};
const tones=[[132,122,118],[98,116,136],[150,134,112],[116,110,134],[96,120,116],[156,112,90],[170,160,144]];
const bld=(x,y,w,h,H)=>{const o=add(x,y,w,h,'b',{H:H||q.r(85,190),tone:q.p(tones)});if(q()<.62){const side=q()<.5?'s':q.p(['n','e','w']),col=q.p(['#ff4a7a','#35d6e8','#ffb23e','#8dff7a','#ff6a3a']);o.neon={side,col,txt:q.p(['PHARMACY','HOTEL','NOODLES','ARCADE','24H','PAWN','CLINIC','BAR','GARAGE','DINER','RADIO','BANK'])};
const nx=side==='e'?x+w+14:side==='w'?x-14:x+w/2,ny=side==='s'?y+h+14:side==='n'?y-14:y+h/2;NEON.push({x:nx,y:ny,c:col,r:150,o})}return o};
const th=o.th&&THM[o.th]?o.th:'city';let kinds=['b4','b4','b4','b2','b2','b3','b3','tower','plaza','plaza','lot','gas'];if(th!=='city'||NC*NR!==12){const W=THM[th],K=Object.keys(W),T=K.reduce((a,k)=>a+W[k],0);kinds=th==='city'?['tower','plaza','gas','hosp','park','yard','b4','b3']:th==='docks'?['yard','yard','ware','ware','tower']:th==='park'?['park','park','hosp','plaza']:[];while(kinds.length<NC*NR){let u=q()*T,k=K[0];for(const x of K){k=x;if((u-=W[x])<0)break}kinds.push(k)}kinds.length=NC*NR}
for(let i=kinds.length-1;i>0;i--){const j=q.i(0,i);[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
const blocks=[];const car=(x,y,hz)=>{const w=hz?132:58,h=hz?58:132;if(SOL.some(o=>x<o.x+o.w+16&&x+w>o.x-16&&y<o.y+o.h+16&&y+h>o.y-16))return;add(x,y,w,h,'car',{hp:240,hz,col:q.p(['#7d3b32','#3b566e','#8a8576','#4c5a44','#a0813c','#5b5f68','#2f3338']),burn:q()<.22,k:q()<.24?'van':'car'});const L=SOL[SOL.length-1];L.ht=L.k==='van'?82:54};
for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const x=ST+i*(BW+ST),y=ST+j*(BH+ST),k=kinds[j*NC+i],m=26,w=BW-m*2,h=BH-m*2,X=x+m,Y=y+m;blocks.push({x,y,k});
if(k==='b4'){const a=q.r(210,270),b=q.r(200,260),g=84;bld(X,Y,a,b);bld(X+a+g,Y,w-a-g,b);bld(X,Y+b+g,a,h-b-g);if(q()<.75)bld(X+a+g,Y+b+g,w-a-g,h-b-g);else{add(X+a+g+20,Y+b+g+24,44,44,'crate',{hp:70});add(X+a+g+90,Y+b+g+70,44,44,'crate',{hp:70});BARR.push({x:X+a+g+120,y:Y+b+g+30,hp:28})}}
else if(k==='b2'){const g=92,a=q.r(215,270);if(q()<.5){bld(X,Y,a,h);bld(X+a+g,Y,w-a-g,h)}else{bld(X,Y,w,a-14);bld(X,Y+a+g-14,w,h-a-g+14)}add(X+a+26,Y+h*.42,44,44,'crate',{hp:70})}
else if(k==='b3'){const g=88;bld(X,Y,w,210);bld(X,Y+210+g,230,h-210-g);bld(X+230+g,Y+210+g,w-230-g,h-210-g)}
else if(k==='tower'){bld(X+90,Y+86,w-180,h-172,q.r(230,280));add(X+6,Y+16,96,20,'sand');add(X+w-104,Y+h-34,96,20,'sand');BARR.push({x:X+22,y:Y+h-24,hp:28})}
else if(k==='plaza'){add(X+w/2-42,Y+h/2-42,84,84,'fount',{H:0});for(const[a,b]of[[.12,.14],[.86,.14],[.12,.84],[.86,.84],[.5,.1],[.5,.9]])add(X+w*a-10,Y+h*b-10,20,20,'tree',{H:46});add(X+70,Y+h/2-9,64,18,'bench');add(X+w-134,Y+h/2-9,64,18,'bench')}
else if(k==='lot'){for(let c=0;c<6;c++){if(q()<.62)car(X+18+c*90,Y+16,0);if(q()<.62)car(X+18+c*90,Y+h-148,0)}add(X+w/2-60,Y+h/2-10,120,20,'jersey');BARR.push({x:X+w-24,y:Y+h/2,hp:28})}
else if(k==='park'){const gv=q()<.4;for(let c=0;c<24;c++){const a=X+q.r(0,w-20),b=Y+q.r(0,h-20);if(hyp(a-X-w/2,b-Y-h/2)>112)add(a,b,20,20,'tree',{H:46})}add(X+w/2-32,Y+18,64,18,'bench');add(X+w/2-32,Y+h-36,64,18,'bench');if(gv)for(let c=0;c<7;c++)for(const d of[0,1])add(X+30+c*78,Y+(d?h-132:100),30,14,'grave',{hp:60})}
else if(k==='yard'){const col=['#a8452f','#2f6a86','#b98a2e','#4b6b4a','#7a7f86','#8a3a56'];for(let c=0;c<5;c++)for(let d=0;d<2;d++){if(q()<.16)continue;const a=X+4+d*286,b=Y+2+c*108;add(a+(c%2?0:26),b,204,66,'cont',{H:30,col:q.p(col)})}add(X+w/2-22,Y+h-40,44,44,'crate',{hp:70});BARR.push({x:X+w-14,y:Y+h/2,hp:28})}
else if(k==='ware'){const g=100;bld(X,Y,w,210,88);bld(X,Y+210+g,w-150,h-210-g,88);add(X+w-104,Y+218+g,44,44,'crate',{hp:70});add(X+w-54,Y+218+g,44,44,'crate',{hp:70});add(X+w-104,Y+h-46,96,20,'jersey')}
else if(k==='hosp'){const t=bld(X,Y,w,190,150);t.cross=1;t.tone=[196,200,196];t.neon=null;for(const s of[0,1]){const o=bld(X+s*(w-160),Y+190,160,h-190,120);o.tone=[186,192,190]}add(X+w/2-10,Y+h/2+40,20,20,'tree',{H:46});add(X+w/2-50,Y+h-24,100,20,'sand')}
else if(k==='ruin'){for(const[a,b]of[[.2,.2],[.8,.2],[.2,.8],[.8,.8]])add(X+w*a-32,Y+h*b-32,64,64,'pil',{H:40})}
else{bld(X,Y,230,190,70);add(X+250,Y+h/2-6,30,70,'pump',{hp:120});add(X+400,Y+h/2-6,30,70,'pump',{hp:120});for(const[a,b]of[[250,40],[276,60],[500,h-30],[480,h-54],[60,h-60]])BARR.push({x:X+a,y:Y+b,hp:28});car(X+312,Y+h/2-36,0)}}
for(const o of SOL)if(o.neon===null)NEON=NEON.filter(n=>n.o!==o);const VO=th==='void';const sx=CXW,sy=CYW,far=(x,y,d)=>hyp(x-sx,y-sy)>d;
for(let i=0;i<(VO?0:26*AR);i++){const hz=q()<.5;let x,y;if(hz){y=HS+q.i(0,NR)*PY+q.p([-94,36]);x=q.r(60,WW-150)}else{x=HS+q.i(0,NC)*PX+q.p([-94,36]);y=q.r(60,WH-150)}if(far(x,y,230))car(x,y,hz)}
for(let i=0;i<(VO?4:14*AR);i++){const hz=q()<.5,x=hz?HS+q.i(0,NC)*PX-50:q.r(200,WW-200),y=hz?q.r(200,WH-200):HS+q.i(0,NR)*PY-50,w=hz?100:20,h=hz?20:100;if(far(x,y,170)&&!SOL.some(o=>x<o.x+o.w+44&&x+w>o.x-44&&y<o.y+o.h+44&&y+h>o.y-44))add(x,y,w,h,q()<.55?'sand':'jersey')}
for(const[a,b,w,h]of[[-190,-70,90,20],[110,60,90,20]])add(sx+a,sy+b,w,h,'sand');
mkHouses(seed,th);
for(let j=0;j<=NR;j++)for(let i=0;i<=NC;i++){const x=HS+i*PX,y=HS+j*PY;for(const[a,b]of[[-1,-1],[1,1]]){const lx=x+a*132,ly=y+b*132;if(lx>20&&ly>20&&lx<WW-20&&ly<WH-20)LAMP.push({x:lx,y:ly,dx:-a*.7,dy:-b*.7,fl:q()<.3,c:q()<.8?'#ffcf8a':'#bfe0ff',ph:q()*9})}
if((i+j)%2)MAN.push({x,y})}
for(let j=0;j<NR;j++)for(let i=0;i<NC;i++){const x=ST+i*PX+BW/2,y=ST+j*PY-14;LAMP.push({x,y,dx:0,dy:-1,fl:q()<.3,c:'#ffcf8a',ph:q()*9});if(q()<.5)MAN.push({x:x+80,y:y-100})}
for(let i=0;i<8*AR;i++){const p={x:HS+q.i(0,NC)*PX+q.r(-60,60),y:q.r(100,WH-100),hp:28};if(far(p.x,p.y,200)&&freeAt(p.x,p.y,20))BARR.push(p)}
BARR=BARR.filter(b=>!SOL.some(o=>b.x>o.x-13&&b.x<o.x+o.w+13&&b.y>o.y-13&&b.y<o.y+o.h+13));
for(let i=0;i<30*AR;i++)PUD.push({x:q.r(60,WW-60),y:q.r(60,WH-60),r:q.r(24,70),a:q.r(0,3),k:q.r(.4,.75)});
OUTB=[];if(!VO)for(let j=-2;j<NR+2;j++)for(let i=-2;i<NC+2;i++){if(i>=0&&i<NC&&j>=0&&j<NR)continue;const u=rng((seed*7+i*131+j*977)|0),x=ST+i*PX+(i<0?-64:i>=NC?64:0),y=ST+j*PY+(j<0?-64:j>=NR?64:0),far2=i<-1||j<-1||i>NC||j>NR,put=(X,Y,w,h)=>OUTB.push({x:X,y:Y,w,h,t:'b',H:u.r(130,215)*(far2?1.25:1),tone:u.p(tones),id:9000+OUTB.length,sd:u(),out:1});const v=u();if(v<.4)put(x+20,y+20,BW-40,BH-40);else if(v<.7){const a=u.r(240,330);put(x+20,y+20,a,BH-40);put(x+a+70,y+20,BW-a-90,BH-40)}else{const a=u.r(230,320);put(x+20,y+20,BW-40,a);put(x+20,y+a+70,BW-40,BH-a-90)}}
for(const o of SOL)if(o.t==='b')o.fl=flo(o);for(const o of HOUSES)o.fl=flo(o);for(const o of OUTB)o.fl=flo(o);
GEN++;FTL.th=th;blocks.q=q;blocks.th=th;bakeFloor(blocks);buildNav();
SPN=[];for(let j=0;j<=NR;j++)for(let i=0;i<=NC;i++)for(const[a,b]of[[0,0],[PX/2,0],[0,PY/2],[PX/4,0],[0,PY/4]]){const x=HS+i*PX+a,y=HS+j*PY+b;if(x<WW-20&&y<WH-20&&freeAt(x,y,24))SPN.push({x,y})}
/* keep only places you can walk to from the start */
solve(FLD[0],CXW,CYW);RCH=Uint8Array.from(FLD[0].d,v=>v<65535?1:0);SPN=SPN.filter(p=>RCH[cell(p.x,p.y)]);SPP=SPN.concat(MAN.filter(p=>RCH[cell(p.x,p.y)]),HOUSES.map(h=>({x:h.x+h.w/2,y:h.y+h.h/2,in:1})).filter(p=>RCH[cell(p.x,p.y)]));for(const h of HOUSES)h.loot=h.loot.filter(l=>RCH[cell(l.x,l.y)])}
/* a clear spot. nook: prefers corners between walls, away from the streets */
function spotAt(q,mn,mx,r=26,nook,from){let b=null,bs=-1e9;const F=from||P||{x:CXW,y:CYW};for(let i=0;i<(nook?260:90);i++){let x,y;if(nook){x=ST+q.i(0,NC-1)*PX+q.r(10,BW-10);y=ST+q.i(0,NR-1)*PY+q.r(10,BH-10)}else{x=q.r(60,WW-60);y=q.r(60,WH-60)}if(!freeAt(x,y,r))continue;const d=hyp(x-F.x,y-F.y);let s=-(d<mn?mn-d:d>mx?d-mx:0)*3+q()*90;if(nook)for(const[a,c]of[[90,0],[-90,0],[0,90],[0,-90]])if(!freeAt(x+a,y+c,2))s+=130;if(s>bs&&RCH[cell(x,y)]){bs=s;b={x,y}}}return b||{x:CXW,y:CYW}}
function freeAt(x,y,r){if(x<r||y<r||x>WW-r||y>WH-r)return false;for(const o of SOL)if(x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)return false;return true}
/* ---------- floor bake ---------- */
let nTile;function noiseTile(){if(nTile)return nTile;const c=mkC(256,256),x=c.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=M.random()<.5?0:255,a=M.random()*M.random()*46;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}x.putImageData(d,0,0);return nTile=c}
/* the floor is painted once onto several canvases, because one canvas of this size would not fit on phones */
let TS=2048;const FTL={T:[],L:[],key:''};
function mkFloor(){TS=S.v3?1024:2048;FS=[.7,.92,1.2][QL];if(isT)FS=M.min(FS,.92);FS=M.min(FS,M.sqrt([4e6,7e6,11e6][QL]*(isT?.75:1)/(WW*WH)));const w=M.ceil(WW*FS),h=M.ceil(WH*FS),key=w+'x'+h+'t'+TS;if(FTL.key!==key){for(const t of FTL.T)t.c.width=t.c.height=1;FTL.T=[];FTL.key=key;for(let y=0;y<h;y+=TS-4)for(let x=0;x<w;x+=TS-4){const c=mkC(M.min(TS,w-x),M.min(TS,h-y));FTL.T.push({c,g:c.getContext('2d'),x:x/FS,y:y/FS,w:c.width/FS,h:c.height/FS,px:x,py:y})}}FTL.L=FTL.T;for(const t of FTL.T)t.g.setTransform(FS,0,0,FS,-t.px,-t.py)}
/* draws on every tile that the area touches */
FC=(()=>{const o={};for(const k of['fillRect','strokeRect','clearRect','beginPath','closePath','moveTo','lineTo','ellipse','arc','rect','roundRect','bezierCurveTo','quadraticCurveTo','fill','stroke','clip','save','restore','translate','rotate','scale','fillText','drawImage','setLineDash'])if(CanvasRenderingContext2D.prototype[k])o[k]=(...a)=>{for(const t of FTL.L)t.g[k](...a)};for(const k of['createLinearGradient','createRadialGradient','createPattern'])o[k]=(...a)=>FTL.T[0].g[k](...a);for(const k of['fillStyle','strokeStyle','lineWidth','globalAlpha','globalCompositeOperation','textAlign','font','lineCap','lineJoin','shadowColor','shadowBlur'])Object.defineProperty(o,k,{set(v){for(const t of FTL.L)t.g[k]=v},get(){return FTL.T[0].g[k]}});return o})();
function flAt(x,y,r){FTL.L=FTL.T.filter(t=>x+r>t.x&&x-r<t.x+t.w&&y+r>t.y&&y-r<t.y+t.h);for(const t of FTL.L)t.d=1;return FTL.L.length}
let BAKE=0;function bakeFloor(blocks){BAKE=1;try{bakeF(blocks)}finally{BAKE=0}}function bakeF(blocks){const q=blocks.q,m=RC.mode,VO=blocks.th==='void';mkFloor();FL=1;const f=FC;f.globalAlpha=1;f.globalCompositeOperation='source-over';
f.fillStyle=VO?'#2a2433':blocks.th==='docks'?(m==='rain'?'#47545a':'#5a5a5c'):blocks.th==='park'?'#585b56':m==='rain'?'#4a565d':'#5b5c63';f.fillRect(0,0,WW,WH);
for(let i=0;i<260*AR;i++){f.fillStyle=q()<.5?'rgba(20,20,26,.10)':'rgba(170,160,150,.05)';f.beginPath();f.ellipse(q()*WW,q()*WH,q.r(30,170),q.r(20,100),q()*3,0,7);f.fill()}
/* asphalt patches, seams */
for(let i=0;i<46*AR;i++){f.fillStyle=q()<.6?'rgba(28,28,33,.42)':'rgba(120,115,110,.16)';f.fillRect(q()*WW,q()*WH,q.r(40,150),q.r(30,90))}
/* lanes */
f.fillStyle=VO?'#6a4a86':'#c9a23f';const dash=(x,y,hz)=>{if(VO&&q()<.6)return;f.globalAlpha=q.r(.35,.8);hz?f.fillRect(x,y-2.5,38,5):f.fillRect(x-2.5,y,5,38)};
for(let j=0;j<=NR;j++)for(let x=0;x<WW;x+=66){const mx=(x-ST+PX*2)%PX;if(x>ST&&mx<BW-60&&mx>20)dash(x,HS+j*PY,1)}
for(let i=0;i<=NC;i++)for(let y=0;y<WH;y+=66){const my=(y-ST+PY*2)%PY;if(y>ST&&my<BH-60&&my>20)dash(HS+i*PX,y,0)}
f.fillStyle='#d8d4ca';for(let j=0;j<=NR;j++)for(let i=0;i<=NC;i++){const x=HS+i*PX,y=HS+j*PY;for(let k=-96;k<=84;k+=24){f.globalAlpha=q.r(.22,.6);if(j<NR)f.fillRect(x+k,y+122,13,40);if(j>0)f.fillRect(x+k,y-162,13,40);if(i<NC)f.fillRect(x+122,y+k,40,13);if(i>0)f.fillRect(x-162,y+k,40,13)}}
f.globalAlpha=1;
/* tyre marks */
for(let i=0;i<16*AR;i++){f.strokeStyle='rgba(12,12,14,.34)';f.lineWidth=6;const x=q()*WW,y=HS+q.i(0,NR)*PY+q.r(-50,50),c=q.r(-90,90);for(const o of[0,22]){f.beginPath();f.moveTo(x,y+o);f.bezierCurveTo(x+90,y+o,x+130,y+o+c*.4,x+230,y+o+c);f.stroke()}}
/* blocks */
for(const b of blocks){f.fillStyle='rgba(0,0,0,.35)';rr(f,b.x-5,b.y-3,BW+12,BH+12,16);f.fill();f.fillStyle='#aaa69a';rr(f,b.x-4,b.y-4,BW+8,BH+8,15);f.fill();f.fillStyle=b.k==='lot'||b.k==='gas'?'#5d5f64':b.k==='plaza'?'#94876d':b.k==='park'?(m==='rain'?'#3c4a3a':'#545a3a'):b.k==='yard'||b.k==='ware'?'#66655f':b.k==='ruin'?'#3a3244':b.k==='hosp'?'#8f918c':'#858278';rr(f,b.x,b.y,BW,BH,12);f.fill();
f.save();rr(f,b.x,b.y,BW,BH,12);f.clip();
if(b.k==='lot'){f.strokeStyle='rgba(220,214,200,.5)';f.lineWidth=3;for(let c=0;c<=6;c++){const x=b.x+28+c*90;f.beginPath();f.moveTo(x,b.y+30);f.lineTo(x,b.y+186);f.moveTo(x,b.y+BH-30);f.lineTo(x,b.y+BH-186);f.stroke()}}
else if(b.k==='park'){for(let i=0;i<170;i++){f.fillStyle=q.p(['rgba(120,128,70,.35)','rgba(38,48,26,.4)','rgba(150,130,80,.2)']);f.fillRect(b.x+q()*BW,b.y+q()*BH,q.r(3,16),2)}f.strokeStyle='#8d8063';f.lineWidth=30;f.beginPath();f.moveTo(b.x+BW/2,b.y);f.quadraticCurveTo(b.x+BW*.7,b.y+BH*.5,b.x+BW/2,b.y+BH);f.moveTo(b.x,b.y+BH/2);f.quadraticCurveTo(b.x+BW/2,b.y+BH*.3,b.x+BW,b.y+BH/2);f.stroke();f.fillStyle='#4d5a52';f.beginPath();f.ellipse(b.x+BW/2,b.y+BH/2,108,80,.3,0,7);f.fill();const g=f.createRadialGradient(b.x+BW/2-20,b.y+BH/2-16,4,b.x+BW/2,b.y+BH/2,100);g.addColorStop(0,'#8fb3b4');g.addColorStop(1,'#2f4a54');f.fillStyle=g;f.beginPath();f.ellipse(b.x+BW/2,b.y+BH/2,98,70,.3,0,7);f.fill()}
else if(b.k==='gas'){f.fillStyle='rgba(200,60,50,.35)';f.fillRect(b.x+250,b.y+200,240,220);f.strokeStyle='#d9b53f';f.lineWidth=4;f.strokeRect(b.x+250,b.y+200,240,220)}
else{const st=b.k==='plaza'?36:46;f.strokeStyle='rgba(0,0,0,.2)';f.lineWidth=1.5;f.beginPath();for(let x=0;x<=BW;x+=st){f.moveTo(b.x+x,b.y);f.lineTo(b.x+x,b.y+BH)}for(let y=0;y<=BH;y+=st){f.moveTo(b.x,b.y+y);f.lineTo(b.x+BW,b.y+y)}f.stroke();for(let i=0;i<40;i++){f.fillStyle=q()<.5?'rgba(0,0,0,.1)':'rgba(255,245,225,.06)';f.fillRect(b.x+q.i(0,16)*st,b.y+q.i(0,16)*st,st,st)}
if(b.k==='plaza'){f.strokeStyle='rgba(60,45,30,.35)';f.lineWidth=10;for(const r of[80,130]){f.beginPath();f.arc(b.x+BW/2,b.y+BH/2,r,0,7);f.stroke()}for(const[a,c]of[[.17,.2],[.83,.2],[.17,.8],[.83,.8]]){f.fillStyle='#4a4f33';f.beginPath();f.arc(b.x+BW*a,b.y+BH*c,38,0,7);f.fill();f.fillStyle='#5c6240';for(let i=0;i<26;i++){const an=q()*7,r=q()*34;f.fillRect(b.x+BW*a+cos(an)*r,b.y+BH*c+sin(an)*r,4,2)}}}}
f.restore()}
/* hazard borders */
for(let x=0;x<WW;x+=36){f.fillStyle=(x/36)%2?'#d9a72e':'#1b1b1e';f.globalAlpha=.8;for(const y of[0,WH-14]){f.beginPath();f.moveTo(x,y);f.lineTo(x+36,y);f.lineTo(x+22,y+14);f.lineTo(x-14,y+14);f.fill()}}for(let y=0;y<WH;y+=36){f.fillStyle=(y/36)%2?'#d9a72e':'#1b1b1e';for(const x of[0,WW-14]){f.beginPath();f.moveTo(x,y);f.lineTo(x+14,y+14);f.lineTo(x+14,y+50);f.lineTo(x,y+36);f.fill()}}f.globalAlpha=1;
/* stencils */
f.fillStyle='rgba(226,214,190,.42)';f.textAlign='center';f.font='700 46px Impact,"Arial Narrow",sans-serif';const SN=VO?[]:[['QUARANTINE',CXW,CYW-190,0],[{docks:'PIER 4',park:'GREEN ZONE'}[blocks.th]||'ZONE 7',CXW,CYW+160,0]];if(!VO)for(let i=0;i<5*AR;i++){const v=q()<.5;SN.push([q.p(['KEEP OUT','ZONE 7','NO EXIT','EVAC \u2192','HOLD LINE','SLOW','DANGER']),v?HS+q.i(0,NC)*PX:ST+q.i(0,NC-1)*PX+BW/2,v?ST+q.i(0,NR-1)*PY+BH/2:HS+q.i(0,NR)*PY,v?PI/2:0])}for(const[tx,x,y,a]of SN){f.save();f.translate(x,y);f.rotate(a);f.fillText(tx,0,16);f.restore()}
/* cracks */
f.lineCap='round';for(let i=0;i<150*AR;i++){let x=q()*WW,y=q()*WH,a=q()*7;f.strokeStyle='rgba(14,14,17,.6)';f.lineWidth=q.r(.8,2.4);f.beginPath();f.moveTo(x,y);for(let k=0;k<8;k++){a+=q.r(-.8,.8);x+=cos(a)*q.r(8,24);y+=sin(a)*q.r(8,24);f.lineTo(x,y)}f.stroke()}
houseFloor(f);
/* puddles */
for(const p of PUD){f.save();f.translate(p.x,p.y);f.rotate(p.a);const g=f.createRadialGradient(-p.r*.2,-p.r*.2,2,0,0,p.r);const c=m==='rain'?['rgba(140,176,186,.55)','rgba(66,92,104,.6)']:m==='dusk'?['rgba(236,170,110,.5)','rgba(74,70,84,.6)']:['rgba(70,86,104,.5)','rgba(26,32,42,.7)'];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);f.fillStyle=g;f.beginPath();for(let i=0;i<=40;i++){const an=i/40*TAU,r=p.r*(.82+.1*sin(an*2+p.a*5)+.08*sin(an*5+p.a));f.lineTo(cos(an)*r,sin(an)*r*p.k)}f.fill();f.restore()}
/* debris */
for(let i=0;i<520*M.min(AR,2);i++){const x=q()*WW,y=q()*WH,s=q.r(1.5,6);f.fillStyle=q.p(['#8d877b','#5a5751','#b7ab93','#3b3a3c','#7a6552']);f.save();f.translate(x,y);f.rotate(q()*6);f.fillRect(-s,-s*.4,s*2,s*.8);f.restore()}
for(let i=0;i<40*AR;i++){const x=q()*WW,y=q()*WH;f.fillStyle='rgba(214,206,188,.55)';f.save();f.translate(x,y);f.rotate(q()*6);f.fillRect(-7,-5,14,10);f.fillStyle='rgba(60,56,50,.4)';for(let k=0;k<3;k++)f.fillRect(-5,-3+k*3,10,1);f.restore()}
for(const p of MAN){f.fillStyle='#26262a';f.beginPath();f.arc(p.x,p.y,19,0,7);f.fill();f.strokeStyle='#75726b';f.lineWidth=3;f.stroke();f.lineWidth=2;f.strokeStyle='#4a4945';for(let k=-12;k<=12;k+=6){f.beginPath();f.moveTo(p.x+k,p.y-12);f.lineTo(p.x+k,p.y+12);f.stroke()}}
for(let i=0;i<26*AR;i++)stampBlood(q()*WW,q()*WH,q.r(8,20),'#4a1216');FTL.L=FTL.T;
f.fillStyle=f.createPattern(noiseTile(),'repeat');f.fillRect(0,0,WW,WH);
/* shadows */if(S.v3)return;
const L=m==='dusk'?[.95,.55,.44]:[.12,.14,.4];f.fillStyle=`rgba(14,12,26,${L[2]})`;f.beginPath();for(const o of SOL.concat(HOUSES)){if(o.ho)continue;const H=o.H||({car:14,sand:9,jersey:11,crate:20,fount:12,pump:26,bench:7,grave:9}[o.t]||8),a=H*L[0],b=H*L[1];if(o.t==='tree')continue;const x=o.x,y=o.y,X=x+o.w,Y=y+o.h;f.moveTo(x,Y);f.lineTo(x,y);f.lineTo(X,y);f.lineTo(X+a,y+b);f.lineTo(X+a,Y+b);f.lineTo(x+a,Y+b);f.closePath()}f.fill();
f.save();f.shadowColor='rgba(0,0,0,.7)';f.shadowBlur=22;f.fillStyle='rgba(0,0,0,.5)';for(const o of SOL)if(o.t==='b')f.fillRect(o.x,o.y,o.w,o.h);f.restore();
for(const o of SOL)if(o.t==='b')for(let i=0;i<16;i++){const s=q.r(2,8),e=q()<.5,x=e?o.x+q()*o.w:o.x+(q()<.5?-8:o.w+4),y=e?o.y+(q()<.5?-8:o.h+4):o.y+q()*o.h;f.fillStyle=q.p(['#8f8779','#6a645b','#a39a88']);f.fillRect(x+q.r(-8,8),y+q.r(-8,8),s,s*.7)}
if(m==='dusk')for(const o of LAMP){f.strokeStyle='rgba(14,12,26,.4)';f.lineWidth=4;f.beginPath();f.moveTo(o.x,o.y);f.lineTo(o.x+66,o.y+38);f.stroke()}}
function stampBlood(x,y,r,c){if(!BAKE&&is3()&&V3.splat)return V3.splat(x,y,r*1.5,c,.75);if(!FC||!flAt(x,y,r*2.6))return;const f=FC;f.fillStyle=c;f.globalAlpha=.62;f.beginPath();f.ellipse(x,y,r,r*rnd(.6,1),rnd(3),0,7);f.fill();for(let i=0;i<6;i++){const a=rnd(7),d=r*rnd(.7,2);f.beginPath();f.arc(x+cos(a)*d,y+sin(a)*d,r*rnd(.08,.32),0,7);f.fill()}f.globalAlpha=1}
function stampSpray(x,y,a,c){if(!BAKE&&is3()&&V3.splat)return V3.splat(x+cos(a)*36,y+sin(a)*36,13,c,.6,0,2.1,a);if(!FC||!flAt(x,y,72))return;const f=FC;f.fillStyle=c;f.globalAlpha=.5;for(let i=0;i<7;i++){const d=rnd(8,58),b=a+rnd(-.35,.35),s=rnd(1,4.2);f.beginPath();f.ellipse(x+cos(b)*d,y+sin(b)*d,s*1.9,s*.8,b,0,7);f.fill()}f.globalAlpha=1}
function stampScorch(x,y,r){if(!BAKE&&is3()&&V3.splat)return V3.splat(x,y,r*1.2,'#0a0808',.85,1);if(!FC||!flAt(x,y,r*2.6))return;const f=FC,g=f.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(8,7,8,.8)');g.addColorStop(.5,'rgba(16,13,14,.5)');g.addColorStop(1,'rgba(16,13,14,0)');f.fillStyle=g;f.beginPath();f.arc(x,y,r,0,7);f.fill();f.strokeStyle='rgba(10,8,8,.5)';f.lineWidth=2;for(let i=0;i<9;i++){const a=rnd(7);f.beginPath();f.moveTo(x+cos(a)*r*.3,y+sin(a)*r*.3);f.lineTo(x+cos(a)*r*rnd(.7,1.2),y+sin(a)*r*rnd(.7,1.2));f.stroke()}}
/* ================= NAVIGATION ================= */
const CS=30,BKS=120;let NX=0,NY=0,NN=0,BLK,BLB,HAZ,CRD,BKX,BKY,BK=[],navDirty=0;const FLD=[0,1,2,3].map(()=>({d:null,x:0,y:0}));
function allocNav(){const x=M.ceil(WW/CS),y=M.ceil(WH/CS);BKX=M.ceil(WW/BKS);BKY=M.ceil(WH/BKS);if(x===NX&&y===NY)return;NX=x;NY=y;NN=x*y;BLK=new Uint8Array(NN);BLB=new Uint8Array(NN);HAZ=new Uint16Array(NN);CRD=new Uint16Array(NN);for(const f of FLD)f.d=new Uint16Array(NN).fill(65535)}
const cell=(x,y)=>cl(y/CS|0,0,NY-1)*NX+cl(x/CS|0,0,NX-1);
function buildNav(){BLK.fill(0);BLB.fill(0);BK=Array.from({length:BKX*BKY},()=>[]);
for(const o of SOL){for(let y=M.max(0,(o.y-70)/BKS|0);y<=M.min(BKY-1,(o.y+o.h+70)/BKS|0);y++)for(let x=M.max(0,(o.x-70)/BKS|0);x<=M.min(BKX-1,(o.x+o.w+70)/BKS|0);x++)BK[y*BKX+x].push(o);
mark(BLK,o,13);if(o.t==='b'||o.t==='fount'||o.t==='pil')mark(BLB,o,40)}navDirty=0}
function mark(A,o,r){for(let y=M.max(0,(o.y-r)/CS|0);y<=M.min(NY-1,(o.y+o.h+r)/CS|0);y++)for(let x=M.max(0,(o.x-r)/CS|0);x<=M.min(NX-1,(o.x+o.w+r)/CS|0);x++){const cx=x*CS+15,cy=y*CS+15;if(cx>o.x-r&&cx<o.x+o.w+r&&cy>o.y-r&&cy<o.y+o.h+r)A[y*NX+x]=1}}
const near=(x,y)=>BK[cl(y/BKS|0,0,BKY-1)*BKX+cl(x/BKS|0,0,BKX-1)];
const NB=[[1,0,10],[-1,0,10],[0,1,10],[0,-1,10],[1,1,14],[1,-1,14],[-1,1,14],[-1,-1,14]];
let BQ=[];
/* weighted flood from the target. Hazards and crowding cost extra, so the horde splits across streets */
function solve(F,tx,ty,big,many){const D=F.d,B=big?BLB:BLK;D.fill(65535);F.x=tx;F.y=ty;let s=cell(tx,ty);if(B[s]){let b=1e9,bs=s;const sx=s%NX,sy=s/NX|0;for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const X=sx+x,Y=sy+y;if(X<0||Y<0||X>=NX||Y>=NY)continue;const c=Y*NX+X;if(!B[c]&&x*x+y*y<b){b=x*x+y*y;bs=c}}s=bs}
D[s]=0;BQ=[[s]];if(many)for(const q of many){const c=cell(q.x,q.y);if(!B[c]&&D[c]){D[c]=0;BQ[0].push(c)}}for(let c=0;c<BQ.length;c++){const b=BQ[c];if(!b)continue;for(let i=0;i<b.length;i++){const n=b[i];if(D[n]!==c)continue;const x=n%NX,y=n/NX|0;for(let k=0;k<8;k++){const v=NB[k],X=x+v[0],Y=y+v[1];if(X<0||Y<0||X>=NX||Y>=NY)continue;const m=Y*NX+X;if(B[m])continue;if(k>3&&(B[y*NX+X]||B[Y*NX+x]))continue;const w=c+v[2]+(big?0:HAZ[m]+CRD[m]);if(w<D[m]){D[m]=w;(BQ[w]||(BQ[w]=[])).push(m)}}}BQ[c]=null}}
const nvO={x:0,y:0};
function follow(F,e,big){const D=F.d;let c=cell(e.x,e.y),x=c%NX,y=c/NX|0,best=c;for(let s=0;s<2;s++){let bd=D[best];const bx=best%NX,by=best/NX|0;let nb=best;for(let k=0;k<8;k++){const X=bx+NB[k][0],Y=by+NB[k][1];if(X<0||Y<0||X>=NX||Y>=NY)continue;const m=Y*NX+X;if(k>3&&((big?BLB:BLK)[by*NX+X]||(big?BLB:BLK)[Y*NX+bx]))continue;if(D[m]<bd){bd=D[m];nb=m}}if(nb===best)break;best=nb}
if(best===c){nvO.x=F.x-e.x;nvO.y=F.y-e.y}else{nvO.x=(best%NX)*CS+15-e.x;nvO.y=(best/NX|0)*CS+15-e.y}const l=hyp(nvO.x,nvO.y)||1;nvO.x/=l;nvO.y/=l;return nvO}
function segRect(x1,y1,dx,dy,o,p=0){let a=0,b=1;const X0=o.x-p,X1=o.x+o.w+p,Y0=o.y-p,Y1=o.y+o.h+p;if(M.abs(dx)<1e-6){if(x1<X0||x1>X1)return 2}else{let u=(X0-x1)/dx,v=(X1-x1)/dx;if(u>v)[u,v]=[v,u];a=M.max(a,u);b=M.min(b,v)}if(M.abs(dy)<1e-6){if(y1<Y0||y1>Y1)return 2}else{let u=(Y0-y1)/dy,v=(Y1-y1)/dy;if(u>v)[u,v]=[v,u];a=M.max(a,u);b=M.min(b,v)}return a<=b?a:2}
/* low=true also counts sandbags and other waist-high cover (for walking) */
function ray(x1,y1,x2,y2,low,p=0,up=0){const dx=x2-x1,dy=y2-y1;let h=2;const x0=M.min(x1,x2)-p,x3=M.max(x1,x2)+p,y0=M.min(y1,y2)-p,y3=M.max(y1,y2)+p;for(const o of SOL){if(o.x>x3||o.x+o.w<x0||o.y>y3||o.y+o.h<y0||!low&&(o.t==='sand'||o.t==='bench'||o.t==='tree'||o.t==='grave'||o.t==='sill'||o.t==='desk')||up>28&&topOf(o)<=up)continue;const r=segRect(x1,y1,dx,dy,o,p);if(r<h)h=r}return h}
const los=(a,b,low,p,up)=>ray(a.x,a.y,b.x,b.y,low,p,up)>1;
function collide(e,r,bigOK){const L=near(e.x,e.y),ez=e.z||0;let hit=null;for(let i=0;i<L.length;i++){const o=L[i];if(ez>0&&!bigOK&&ez>=topOf(o)-7)continue;const nx=cl(e.x,o.x,o.x+o.w),ny=cl(e.y,o.y,o.y+o.h);let dx=e.x-nx,dy=e.y-ny,d=dx*dx+dy*dy;if(d<r*r){hit=o;if(bigOK&&o.t!=='b'&&o.t!=='fount'&&o.t!=='pil'){breakSol(o,999);continue}if(d<1e-6){const l=e.x-o.x,rt=o.x+o.w-e.x,tp=e.y-o.y,bt=o.y+o.h-e.y,m=M.min(l,rt,tp,bt);if(m===l)e.x=o.x-r;else if(m===rt)e.x=o.x+o.w+r;else if(m===tp)e.y=o.y-r;else e.y=o.y+o.h+r}else{d=M.sqrt(d);const p=(r-d)/d;e.x+=dx*p;e.y+=dy*p}}}
e.x=cl(e.x,r,WW-r);e.y=cl(e.y,r,WH-r);return hit}
function breakSol(o,d){if(o.hp===Infinity&&!(d>=999&&o.t!=='b'&&o.t!=='fount'&&o.t!=='pil'))return;if(CO.on&&CO.cl){if(!CO.cos)CO.hq.push(['br',o.id,M.round(d)]);return}o.hp-=d;if(o.hp>0)return;if(SOL.indexOf(o)<0)return;rmSol(o);if(CO.on)CO.ev.push(['bs',o.id]);if(o.t==='car'||o.t==='pump')explode(o.x+o.w/2,o.y+o.h/2,o.t==='pump'?170:130,95,'env')}
function rmSol(o){if(V3.brk)V3.brk(o);const i=SOL.indexOf(o);if(i<0)return;SOL.splice(i,1);navDirty=1;for(const l of BK){const k=l.indexOf(o);if(k>=0)l.splice(k,1)}const x=o.x+o.w/2,y=o.y+o.h/2;
if(o.t!=='car'&&o.t!=='pump'){for(let i=0;i<16;i++)PT(x+rnd(-o.w,o.w)/2,y+rnd(-o.h,o.h)/2,'gib',o.t==='crate'?'#8a6a42':'#9a8a6a',160,rnd(.4,.9),rnd(2,6));sfx('metal')}}
