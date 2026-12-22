/* ================= CITY ================= */
const WW=2740,WH=2040,FS=1.2,ST=180,BW=460,BH=440;
let SOL=[],LAMP=[],BARR=[],MAN=[],NEON=[],PUD=[],FL=null,FC=null,mapRng;
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=M.max(1,M.ceil(w));c.height=M.max(1,M.ceil(h));return c};
function rr(c,x,y,w,h,r){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h)}
function genCity(seed){const q=mapRng=rng(seed);SOL=[];LAMP=[];BARR=[];MAN=[];NEON=[];PUD=[];
const add=(x,y,w,h,t,e)=>{const o=Object.assign({x,y,w,h,t,hp:Infinity,H:0,id:SOL.length,sd:q()},e);SOL.push(o);return o};
const tones=[[132,122,118],[98,116,136],[150,134,112],[116,110,134],[96,120,116],[156,112,90],[170,160,144]];
const bld=(x,y,w,h,H)=>{const o=add(x,y,w,h,'b',{H:H||q.r(85,190),tone:q.p(tones)});if(q()<.62){const side=q()<.5?'s':q.p(['n','e','w']),col=q.p(['#ff4a7a','#35d6e8','#ffb23e','#8dff7a','#ff6a3a']);o.neon={side,col,txt:q.p(['PHARMACY','HOTEL','NOODLES','ARCADE','24H','PAWN','CLINIC','BAR','GARAGE','DINER','RADIO','BANK'])};
const nx=side==='e'?x+w+14:side==='w'?x-14:x+w/2,ny=side==='s'?y+h+14:side==='n'?y-14:y+h/2;NEON.push({x:nx,y:ny,c:col,r:150,o})}return o};
const kinds=['b4','b4','b4','b2','b2','b3','b3','tower','plaza','plaza','lot','gas'];for(let i=kinds.length-1;i>0;i--){const j=q.i(0,i);[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
const blocks=[];const car=(x,y,hz)=>{const w=hz?90:42,h=hz?42:90;if(SOL.some(o=>x<o.x+o.w+16&&x+w>o.x-16&&y<o.y+o.h+16&&y+h>o.y-16))return;add(x,y,w,h,'car',{hp:240,hz,col:q.p(['#7d3b32','#3b566e','#8a8576','#4c5a44','#a0813c','#5b5f68','#2f3338']),burn:q()<.22,k:q()<.2?'van':'car'})};
for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=ST+i*(BW+ST),y=ST+j*(BH+ST),k=kinds[j*4+i],m=26,w=BW-m*2,h=BH-m*2,X=x+m,Y=y+m;blocks.push({x,y,k});
if(k==='b4'){const a=q.r(150,190),b=q.r(140,180),g=66;bld(X,Y,a,b);bld(X+a+g,Y,w-a-g,b);bld(X,Y+b+g,a,h-b-g);if(q()<.75)bld(X+a+g,Y+b+g,w-a-g,h-b-g);else{add(X+a+g+20,Y+b+g+24,44,44,'crate',{hp:70});add(X+a+g+90,Y+b+g+70,44,44,'crate',{hp:70});BARR.push({x:X+a+g+120,y:Y+b+g+30,hp:28})}}
else if(k==='b2'){const g=74,a=q.r(155,200);if(q()<.5){bld(X,Y,a,h);bld(X+a+g,Y,w-a-g,h)}else{bld(X,Y,w,a-14);bld(X,Y+a+g-14,w,h-a-g+14)}add(X+a+18,Y+h*.42,38,38,'crate',{hp:70})}
else if(k==='b3'){const g=70;bld(X,Y,w,150);bld(X,Y+150+g,170,h-150-g);bld(X+170+g,Y+150+g,w-170-g,h-150-g)}
else if(k==='tower'){bld(X+70,Y+66,w-140,h-132,q.r(230,280));add(X+6,Y+16,96,20,'sand');add(X+w-104,Y+h-34,96,20,'sand');BARR.push({x:X+22,y:Y+h-24,hp:28})}
else if(k==='plaza'){add(X+w/2-42,Y+h/2-42,84,84,'fount',{H:0});for(const[a,b]of[[.12,.14],[.86,.14],[.12,.84],[.86,.84],[.5,.1],[.5,.9]])add(X+w*a-10,Y+h*b-10,20,20,'tree',{H:46});add(X+70,Y+h/2-9,64,18,'bench');add(X+w-134,Y+h/2-9,64,18,'bench')}
else if(k==='lot'){for(let c=0;c<6;c++){if(q()<.62)car(X+16+c*66,Y+14,0);if(q()<.62)car(X+16+c*66,Y+h-104,0)}add(X+w/2-60,Y+h/2-10,120,20,'jersey');BARR.push({x:X+w-24,y:Y+h/2,hp:28})}
else{bld(X,Y,170,130,70);add(X+190,Y+h/2-6,30,70,'pump',{hp:120});add(X+290,Y+h/2-6,30,70,'pump',{hp:120});for(const[a,b]of[[176,40],[200,60],[360,h-30],[340,h-50],[60,h-60]])BARR.push({x:X+a,y:Y+b,hp:28});car(X+226,Y+h/2-20,0)}}
const sx=1370,sy=710,far=(x,y,d)=>hyp(x-sx,y-sy)>d;
for(let i=0;i<26;i++){const hz=q()<.5;let x,y;if(hz){y=90+q.i(0,3)*620+q.p([-66,24]);x=q.r(60,WW-150)}else{x=90+q.i(0,4)*640+q.p([-66,24]);y=q.r(60,WH-150)}if(far(x,y,230))car(x,y,hz)}
for(let i=0;i<14;i++){const hz=q()<.5,x=hz?90+q.i(0,4)*640-50:q.r(200,WW-200),y=hz?q.r(200,WH-200):90+q.i(0,3)*620-50,w=hz?100:20,h=hz?20:100;if(far(x,y,170)&&!SOL.some(o=>x<o.x+o.w+44&&x+w>o.x-44&&y<o.y+o.h+44&&y+h>o.y-44))add(x,y,w,h,q()<.55?'sand':'jersey')}
for(const[a,b,w,h]of[[-190,-70,90,20],[110,60,90,20]])add(sx+a,sy+b,w,h,'sand');
for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=90+i*640,y=90+j*620;for(const[a,b]of[[-1,-1],[1,1]]){const lx=x+a*104,ly=y+b*104;if(lx>20&&ly>20&&lx<WW-20&&ly<WH-20)LAMP.push({x:lx,y:ly,dx:-a*.7,dy:-b*.7,fl:q()<.3,c:q()<.8?'#ffcf8a':'#bfe0ff',ph:q()*9})}
if((i+j)%2)MAN.push({x,y})}
for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=ST+i*640+BW/2,y=ST+j*620-14;LAMP.push({x,y,dx:0,dy:-1,fl:q()<.3,c:'#ffcf8a',ph:q()*9});if(q()<.5)MAN.push({x:x+80,y:y-76})}
for(let i=0;i<8;i++){const p={x:90+q.i(0,4)*640+q.r(-60,60),y:q.r(100,WH-100),hp:28};if(far(p.x,p.y,200)&&freeAt(p.x,p.y,20))BARR.push(p)}
BARR=BARR.filter(b=>!SOL.some(o=>b.x>o.x-13&&b.x<o.x+o.w+13&&b.y>o.y-13&&b.y<o.y+o.h+13));
for(let i=0;i<30;i++)PUD.push({x:q.r(60,WW-60),y:q.r(60,WH-60),r:q.r(24,70),a:q.r(0,3),k:q.r(.4,.75)});
blocks.q=q;bakeFloor(blocks);buildNav()}
function freeAt(x,y,r){if(x<r||y<r||x>WW-r||y>WH-r)return false;for(const o of SOL)if(x>o.x-r&&x<o.x+o.w+r&&y>o.y-r&&y<o.y+o.h+r)return false;return true}
/* ---------- floor bake ---------- */
let nTile;function noiseTile(){if(nTile)return nTile;const c=mkC(256,256),x=c.getContext('2d'),d=x.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=M.random()<.5?0:255,a=M.random()*M.random()*46;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=a}x.putImageData(d,0,0);return nTile=c}
function bakeFloor(blocks){const q=blocks.q,m=RC.mode;if(!FL){FL=mkC(WW*FS,WH*FS);FC=FL.getContext('2d')}const f=FC;f.setTransform(FS,0,0,FS,0,0);f.globalAlpha=1;f.globalCompositeOperation='source-over';
f.fillStyle=m==='rain'?'#4a565d':'#5b5c63';f.fillRect(0,0,WW,WH);
for(let i=0;i<260;i++){f.fillStyle=q()<.5?'rgba(20,20,26,.10)':'rgba(170,160,150,.05)';f.beginPath();f.ellipse(q()*WW,q()*WH,q.r(30,170),q.r(20,100),q()*3,0,7);f.fill()}
/* asphalt patches, seams */
for(let i=0;i<46;i++){f.fillStyle=q()<.6?'rgba(28,28,33,.42)':'rgba(120,115,110,.16)';f.fillRect(q()*WW,q()*WH,q.r(40,150),q.r(30,90))}
/* lanes */
f.fillStyle='#c9a23f';const dash=(x,y,hz)=>{f.globalAlpha=q.r(.35,.8);hz?f.fillRect(x,y-2.5,38,5):f.fillRect(x-2.5,y,5,38)};
for(let j=0;j<4;j++)for(let x=0;x<WW;x+=66){const mx=(x-ST+1280)%640;if(x>ST&&mx<BW-60&&mx>20)dash(x,90+j*620,1)}
for(let i=0;i<5;i++)for(let y=0;y<WH;y+=66){const my=(y-ST+1240)%620;if(y>ST&&my<BH-60&&my>20)dash(90+i*640,y,0)}
f.fillStyle='#d8d4ca';for(let j=0;j<4;j++)for(let i=0;i<5;i++){const x=90+i*640,y=90+j*620;for(let k=-72;k<=60;k+=24){f.globalAlpha=q.r(.22,.6);if(j<3)f.fillRect(x+k,y+100,13,34);if(j>0)f.fillRect(x+k,y-134,13,34);if(i<4)f.fillRect(x+100,y+k,34,13);if(i>0)f.fillRect(x-134,y+k,34,13)}}
f.globalAlpha=1;
/* tyre marks */
for(let i=0;i<16;i++){f.strokeStyle='rgba(12,12,14,.34)';f.lineWidth=6;const x=q()*WW,y=90+q.i(0,3)*620+q.r(-50,50),c=q.r(-90,90);for(const o of[0,22]){f.beginPath();f.moveTo(x,y+o);f.bezierCurveTo(x+90,y+o,x+130,y+o+c*.4,x+230,y+o+c);f.stroke()}}
/* blocks */
for(const b of blocks){f.fillStyle='rgba(0,0,0,.35)';rr(f,b.x-5,b.y-3,BW+12,BH+12,16);f.fill();f.fillStyle='#aaa69a';rr(f,b.x-4,b.y-4,BW+8,BH+8,15);f.fill();f.fillStyle=b.k==='lot'||b.k==='gas'?'#5d5f64':b.k==='plaza'?'#94876d':'#858278';rr(f,b.x,b.y,BW,BH,12);f.fill();
f.save();rr(f,b.x,b.y,BW,BH,12);f.clip();
if(b.k==='lot'){f.strokeStyle='rgba(220,214,200,.5)';f.lineWidth=3;for(let c=0;c<=6;c++){const x=b.x+32+c*66;f.beginPath();f.moveTo(x,b.y+30);f.lineTo(x,b.y+138);f.moveTo(x,b.y+BH-30);f.lineTo(x,b.y+BH-138);f.stroke()}}
else if(b.k==='gas'){f.fillStyle='rgba(200,60,50,.35)';f.fillRect(b.x+196,b.y+170,190,150);f.strokeStyle='#d9b53f';f.lineWidth=4;f.strokeRect(b.x+196,b.y+170,190,150)}
else{const st=b.k==='plaza'?36:46;f.strokeStyle='rgba(0,0,0,.2)';f.lineWidth=1.5;f.beginPath();for(let x=0;x<=BW;x+=st){f.moveTo(b.x+x,b.y);f.lineTo(b.x+x,b.y+BH)}for(let y=0;y<=BH;y+=st){f.moveTo(b.x,b.y+y);f.lineTo(b.x+BW,b.y+y)}f.stroke();for(let i=0;i<40;i++){f.fillStyle=q()<.5?'rgba(0,0,0,.1)':'rgba(255,245,225,.06)';f.fillRect(b.x+q.i(0,12)*st,b.y+q.i(0,12)*st,st,st)}
if(b.k==='plaza'){f.strokeStyle='rgba(60,45,30,.35)';f.lineWidth=10;for(const r of[80,130]){f.beginPath();f.arc(b.x+BW/2,b.y+BH/2,r,0,7);f.stroke()}for(const[a,c]of[[.17,.2],[.83,.2],[.17,.8],[.83,.8]]){f.fillStyle='#4a4f33';f.beginPath();f.arc(b.x+BW*a,b.y+BH*c,38,0,7);f.fill();f.fillStyle='#5c6240';for(let i=0;i<26;i++){const an=q()*7,r=q()*34;f.fillRect(b.x+BW*a+cos(an)*r,b.y+BH*c+sin(an)*r,4,2)}}}}
f.restore()}
/* hazard borders */
for(let x=0;x<WW;x+=36){f.fillStyle=(x/36)%2?'#d9a72e':'#1b1b1e';f.globalAlpha=.8;for(const y of[0,WH-14]){f.beginPath();f.moveTo(x,y);f.lineTo(x+36,y);f.lineTo(x+22,y+14);f.lineTo(x-14,y+14);f.fill()}}for(let y=0;y<WH;y+=36){f.fillStyle=(y/36)%2?'#d9a72e':'#1b1b1e';for(const x of[0,WW-14]){f.beginPath();f.moveTo(x,y);f.lineTo(x+14,y+14);f.lineTo(x+14,y+50);f.lineTo(x,y+36);f.fill()}}f.globalAlpha=1;
/* stencils */
f.fillStyle='rgba(226,214,190,.42)';f.textAlign='center';f.font='700 46px Impact,"Arial Narrow",sans-serif';for(const[tx,x,y,a]of[['QUARANTINE',1370,520,0],['ZONE 7',1370,870,0],['KEEP OUT',730,1330,0],['ZONE 7',2010,710,PI/2],['NO EXIT',90,1020,PI/2],['EVAC \u2192',1050,90,0],['HOLD LINE',1690,1950,0]]){f.save();f.translate(x,y);f.rotate(a);f.fillText(tx,0,16);f.restore()}
/* cracks */
f.lineCap='round';for(let i=0;i<150;i++){let x=q()*WW,y=q()*WH,a=q()*7;f.strokeStyle='rgba(14,14,17,.6)';f.lineWidth=q.r(.8,2.4);f.beginPath();f.moveTo(x,y);for(let k=0;k<8;k++){a+=q.r(-.8,.8);x+=cos(a)*q.r(8,24);y+=sin(a)*q.r(8,24);f.lineTo(x,y)}f.stroke()}
/* puddles */
for(const p of PUD){f.save();f.translate(p.x,p.y);f.rotate(p.a);const g=f.createRadialGradient(-p.r*.2,-p.r*.2,2,0,0,p.r);const c=m==='rain'?['rgba(140,176,186,.55)','rgba(66,92,104,.6)']:m==='dusk'?['rgba(236,170,110,.5)','rgba(74,70,84,.6)']:['rgba(70,86,104,.5)','rgba(26,32,42,.7)'];g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);f.fillStyle=g;f.beginPath();for(let i=0;i<=40;i++){const an=i/40*TAU,r=p.r*(.82+.1*sin(an*2+p.a*5)+.08*sin(an*5+p.a));f.lineTo(cos(an)*r,sin(an)*r*p.k)}f.fill();f.restore()}
/* debris */
for(let i=0;i<520;i++){const x=q()*WW,y=q()*WH,s=q.r(1.5,6);f.fillStyle=q.p(['#8d877b','#5a5751','#b7ab93','#3b3a3c','#7a6552']);f.save();f.translate(x,y);f.rotate(q()*6);f.fillRect(-s,-s*.4,s*2,s*.8);f.restore()}
for(let i=0;i<40;i++){const x=q()*WW,y=q()*WH;f.fillStyle='rgba(214,206,188,.55)';f.save();f.translate(x,y);f.rotate(q()*6);f.fillRect(-7,-5,14,10);f.fillStyle='rgba(60,56,50,.4)';for(let k=0;k<3;k++)f.fillRect(-5,-3+k*3,10,1);f.restore()}
for(const p of MAN){f.fillStyle='#26262a';f.beginPath();f.arc(p.x,p.y,19,0,7);f.fill();f.strokeStyle='#75726b';f.lineWidth=3;f.stroke();f.lineWidth=2;f.strokeStyle='#4a4945';for(let k=-12;k<=12;k+=6){f.beginPath();f.moveTo(p.x+k,p.y-12);f.lineTo(p.x+k,p.y+12);f.stroke()}}
for(let i=0;i<26;i++)stampBlood(q()*WW,q()*WH,q.r(8,20),'#4a1216');
f.fillStyle=f.createPattern(noiseTile(),'repeat');f.fillRect(0,0,WW,WH);
/* shadows */
const L=m==='dusk'?[.95,.55,.44]:[.12,.14,.4];f.fillStyle=`rgba(14,12,26,${L[2]})`;f.beginPath();for(const o of SOL){const H=o.H||({car:14,sand:9,jersey:11,crate:20,fount:12,pump:26,bench:7}[o.t]||8),a=H*L[0],b=H*L[1];if(o.t==='tree')continue;const x=o.x,y=o.y,X=x+o.w,Y=y+o.h;f.moveTo(x,Y);f.lineTo(x,y);f.lineTo(X,y);f.lineTo(X+a,y+b);f.lineTo(X+a,Y+b);f.lineTo(x+a,Y+b);f.closePath()}f.fill();
f.save();f.shadowColor='rgba(0,0,0,.7)';f.shadowBlur=22;f.fillStyle='rgba(0,0,0,.5)';for(const o of SOL)if(o.t==='b')f.fillRect(o.x,o.y,o.w,o.h);f.restore();
for(const o of SOL)if(o.t==='b')for(let i=0;i<16;i++){const s=q.r(2,8),e=q()<.5,x=e?o.x+q()*o.w:o.x+(q()<.5?-8:o.w+4),y=e?o.y+(q()<.5?-8:o.h+4):o.y+q()*o.h;f.fillStyle=q.p(['#8f8779','#6a645b','#a39a88']);f.fillRect(x+q.r(-8,8),y+q.r(-8,8),s,s*.7)}
if(m==='dusk')for(const o of LAMP){f.strokeStyle='rgba(14,12,26,.4)';f.lineWidth=4;f.beginPath();f.moveTo(o.x,o.y);f.lineTo(o.x+66,o.y+38);f.stroke()}}
function stampBlood(x,y,r,c){if(!FC)return;const f=FC;f.fillStyle=c;f.globalAlpha=.62;f.beginPath();f.ellipse(x,y,r,r*rnd(.6,1),rnd(3),0,7);f.fill();for(let i=0;i<6;i++){const a=rnd(7),d=r*rnd(.7,2);f.beginPath();f.arc(x+cos(a)*d,y+sin(a)*d,r*rnd(.08,.32),0,7);f.fill()}f.globalAlpha=1}
function stampSpray(x,y,a,c){if(!FC)return;const f=FC;f.fillStyle=c;f.globalAlpha=.5;for(let i=0;i<7;i++){const d=rnd(8,58),b=a+rnd(-.35,.35),s=rnd(1,4.2);f.beginPath();f.ellipse(x+cos(b)*d,y+sin(b)*d,s*1.9,s*.8,b,0,7);f.fill()}f.globalAlpha=1}
function stampScorch(x,y,r){if(!FC)return;const f=FC,g=f.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(8,7,8,.8)');g.addColorStop(.5,'rgba(16,13,14,.5)');g.addColorStop(1,'rgba(16,13,14,0)');f.fillStyle=g;f.beginPath();f.arc(x,y,r,0,7);f.fill();f.strokeStyle='rgba(10,8,8,.5)';f.lineWidth=2;for(let i=0;i<9;i++){const a=rnd(7);f.beginPath();f.moveTo(x+cos(a)*r*.3,y+sin(a)*r*.3);f.lineTo(x+cos(a)*r*rnd(.7,1.2),y+sin(a)*r*rnd(.7,1.2));f.stroke()}}
/* ================= NAVIGATION ================= */
const CS=30,NX=M.ceil(WW/CS),NY=M.ceil(WH/CS),NN=NX*NY,BLK=new Uint8Array(NN),BLB=new Uint8Array(NN),HAZ=new Uint16Array(NN),CRD=new Uint16Array(NN),BKS=120,BKX=M.ceil(WW/BKS),BKY=M.ceil(WH/BKS);
let BK=[],navDirty=0;const FLD=[0,1,2,3].map(()=>({d:new Uint16Array(NN).fill(65535),x:0,y:0}));
const cell=(x,y)=>cl(y/CS|0,0,NY-1)*NX+cl(x/CS|0,0,NX-1);
function buildNav(){BLK.fill(0);BLB.fill(0);BK=Array.from({length:BKX*BKY},()=>[]);
for(const o of SOL){for(let y=M.max(0,(o.y-70)/BKS|0);y<=M.min(BKY-1,(o.y+o.h+70)/BKS|0);y++)for(let x=M.max(0,(o.x-70)/BKS|0);x<=M.min(BKX-1,(o.x+o.w+70)/BKS|0);x++)BK[y*BKX+x].push(o);
mark(BLK,o,13);if(o.t==='b'||o.t==='fount')mark(BLB,o,40)}navDirty=0}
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
function ray(x1,y1,x2,y2,low,p=0){const dx=x2-x1,dy=y2-y1;let h=2;for(const o of SOL){if(!low&&(o.t==='sand'||o.t==='bench'||o.t==='tree'))continue;const r=segRect(x1,y1,dx,dy,o,p);if(r<h)h=r}return h}
const los=(a,b,low,p)=>ray(a.x,a.y,b.x,b.y,low,p)>1;
function collide(e,r,bigOK){const L=near(e.x,e.y);let hit=null;for(let i=0;i<L.length;i++){const o=L[i];const nx=cl(e.x,o.x,o.x+o.w),ny=cl(e.y,o.y,o.y+o.h);let dx=e.x-nx,dy=e.y-ny,d=dx*dx+dy*dy;if(d<r*r){hit=o;if(bigOK&&o.t!=='b'&&o.t!=='fount'){breakSol(o,999);continue}if(d<1e-6){const l=e.x-o.x,rt=o.x+o.w-e.x,tp=e.y-o.y,bt=o.y+o.h-e.y,m=M.min(l,rt,tp,bt);if(m===l)e.x=o.x-r;else if(m===rt)e.x=o.x+o.w+r;else if(m===tp)e.y=o.y-r;else e.y=o.y+o.h+r}else{d=M.sqrt(d);const p=(r-d)/d;e.x+=dx*p;e.y+=dy*p}}}
e.x=cl(e.x,r,WW-r);e.y=cl(e.y,r,WH-r);return hit}
function breakSol(o,d){if(o.hp===Infinity&&!(d>=999&&o.t!=='b'&&o.t!=='fount'))return;if(CO.on&&CO.cl){if(!CO.cos)CO.hq.push(['br',o.id,M.round(d)]);return}o.hp-=d;if(o.hp>0)return;if(SOL.indexOf(o)<0)return;rmSol(o);if(CO.on)CO.ev.push(['bs',o.id]);if(o.t==='car'||o.t==='pump')explode(o.x+o.w/2,o.y+o.h/2,o.t==='pump'?170:130,95,'env')}
function rmSol(o){const i=SOL.indexOf(o);if(i<0)return;SOL.splice(i,1);navDirty=1;for(const l of BK){const k=l.indexOf(o);if(k>=0)l.splice(k,1)}const x=o.x+o.w/2,y=o.y+o.h/2;
if(o.t!=='car'&&o.t!=='pump'){for(let i=0;i<16;i++)PT(x+rnd(-o.w,o.w)/2,y+rnd(-o.h,o.h)/2,'gib',o.t==='crate'?'#8a6a42':'#9a8a6a',160,rnd(.4,.9),rnd(2,6));sfx('metal')}}
