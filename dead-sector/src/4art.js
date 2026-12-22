/* ================= ART: every model is painted once, outlined, then reused ================= */
const SPR={};
function spr(key,w,h,fn,q=3,ol=1.5){let s=SPR[key];if(s)return s;const W=M.ceil(w*q),H=M.ceil(h*q),a=mkC(W,H),x=a.getContext('2d');x.translate(W/2,H/2);x.scale(q,q);x.lineCap='round';x.lineJoin='round';fn(x);
const sil=mkC(W,H),y=sil.getContext('2d');y.drawImage(a,0,0);y.globalCompositeOperation='source-in';y.fillStyle='#0b0a0f';y.fillRect(0,0,W,H);
const o=mkC(W,H),z=o.getContext('2d');if(ol)for(let i=0;i<12;i++)z.drawImage(sil,cos(i/12*TAU)*ol*q*.6,sin(i/12*TAU)*ol*q*.6);z.drawImage(a,0,0);
const wh=mkC(W,H),v=wh.getContext('2d');v.drawImage(o,0,0);v.globalCompositeOperation='source-in';v.fillStyle='#fff';v.fillRect(0,0,W,H);
return SPR[key]={c:o,wh,w,h}}
function put(c,s,x,y,a=0,k=1,white){c.save();c.translate(x,y);if(a)c.rotate(a);c.drawImage(white?s.wh:s.c,-s.w/2*k,-s.h/2*k,s.w*k,s.h*k);c.restore()}
const shade=(h,k)=>{let n=parseInt(h.length===4?h.slice(1).replace(/./g,'$&$&'):h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;const f=v=>cl(M.round(k>0?v+(255-v)*k:v*(1+k)),0,255);return`rgb(${f(r)},${f(g)},${f(b)})`};
function R(c,x,y,w,h,col,r=0){c.fillStyle=col;if(r){rr(c,x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
function EL(c,x,y,a,b,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,rot,0,7);c.fill()}
function gr(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function LN(c,p,col,w){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()}
/* ---------- weapons, top view, grip at x=0 ---------- */
const DK='#23262c',MT='#4b515b',LT='#8a929d';
const GART={
viper:[[-3,-2.5,17,5,DK,1],[-2,-1.8,15,2.2,LT],[13,-1.2,4,2.4,MT],[1,-.6,4,1.2,'#ffc247']],
vector:[[-9,-2,8,4,DK,1],[-2,-3.4,17,6.8,MT,1],[0,-2.4,13,2,LT],[15,-1.5,9,3,DK],[4,3,4,6,DK,1],[6,-1,5,1.6,'#35d6e8']],
sweeper:[[-11,-3,10,6,'#7a4c2c',2],[-2,-3.4,13,6.8,DK,1],[11,-2.6,18,5.2,MT],[11,-.5,18,1,DK],[13,-3.6,8,7.2,'#7a4c2c',2],[28,-3,2.5,6,DK]],
toxin:[[-8,-2.4,8,4.8,DK,1],[-1,-3.4,15,6.8,'#3f5148',1],[2,-5.8,9,4.4,'#a6f05a',2],[3,-5,6,1.4,'#e8ffc8'],[14,-1.6,13,3.2,LT],[26,-2.4,3,4.8,DK]],
helios:[[-13,-3.2,12,6.4,DK,2],[-2,-3.6,16,7.2,MT,1],[14,-3.8,24,2.4,LT],[14,1.4,24,2.4,LT],[15,-1.1,22,2.2,'#7fd4ff'],[2,-6.4,11,3,DK,1],[3,-5.8,8,1.4,'#7fd4ff'],[37,-4.4,3,8.8,DK]],
saw:[[-10,-3,10,6,'#a0452f',2],[-1,-4.4,15,8.8,DK,2],[1,-3.4,10,2,'#e0a03c'],[13,-5.6,4,11.2,MT,1]],
napalm:[[-9,-3,9,6,DK,1],[-1,-5.4,14,10.8,'#a23c26',3],[0,-4,11,2.4,'#e07a4a',1],[13,-2,15,4,MT],[27,-3.2,5,6.4,DK,1],[30,-1,3,2,'#ffb23e'],[4,5,9,3,'#c9a23f',1]],
arc:[[-9,-2.6,9,5.2,DK,1],[-1,-4.4,14,8.8,'#37476e',2],[13,-1.4,14,2.8,MT],[15,-4.6,2.4,9.2,'#c98f4a'],[19,-4,2.4,8,'#c98f4a'],[23,-3.4,2.4,6.8,'#c98f4a'],[27,-2.2,4.4,4.4,'#bfeaff',2],[2,-2,7,4,'#9fe4ff',1]],
cryo:[[-10,-2.8,10,5.6,DK,1],[-1,-4.6,16,9.2,'#6f8fa3',2],[1,-3,11,2.6,'#dff8ff',1],[15,-2.6,16,5.2,'#9fc4d8',1],[30,-3.6,4,7.2,'#e8fbff',1]],
vulcan:[[-10,-3.6,10,7.2,DK,1],[-1,-5.8,17,11.6,MT,2],[1,-4.6,13,2.4,LT],[16,-4.4,20,2.2,LT],[16,-1.1,20,2.2,MT],[16,2.2,20,2.2,LT],[20,-5,3,10,DK],[34,-5,3,10,DK],[2,5,10,6,'#6a6a3c',1]],
nova:[[-10,-3,10,6,'#e3dfd6',2],[-1,-4.4,16,8.8,'#cfcac0',2],[1,-2.2,12,4.4,'#d98bff',2],[3,-1,8,1.4,'#fff'],[15,-2.4,12,4.8,DK,1],[26,-3.6,4,7.2,'#cfcac0',1]],
hydra:[[-12,-4,12,8,DK,2],[-1,-7,24,14,'#5c6440',2],[1,-5.8,18,2.6,'#8b9560',1],[22,-6.6,3,3.8,'#ff6a3a',1],[22,-1.9,3,3.8,'#ff6a3a',1],[22,2.8,3,3.8,'#ff6a3a',1]]};
const GLEN={viper:18,vector:25,sweeper:31,toxin:29,helios:40,saw:18,napalm:33,arc:32,cryo:34,vulcan:37,nova:30,hydra:25};
function gunSpr(id,q=3){return spr('g_'+id+q,100,30,c=>{for(const a of GART[id])R(c,...a);if(id==='saw'){c.save();c.translate(17,0);EL(c,0,0,8,8,'#d8d4ca');c.fillStyle='#d8d4ca';for(let i=0;i<10;i++){c.rotate(TAU/10);c.beginPath();c.moveTo(6,-2);c.lineTo(11,0);c.lineTo(6,2);c.fill()}EL(c,0,0,3,3,DK);c.restore()}c.globalCompositeOperation='source-atop';c.fillStyle='rgba(255,255,255,.12)';c.fillRect(-50,-15,100,13)},q,1.1)}
function melSpr(id,q=3){return spr('m_'+id+q,130,34,c=>{if(id==='crowbar'){LN(c,[-4,0,38,0],'#b8492f',4);LN(c,[-4,-1,36,-1],'#e07a55',1.2);c.strokeStyle='#8f3522';c.lineWidth=4;c.beginPath();c.arc(38,5,5,-PI/2,PI/2);c.stroke();R(c,-6,-2.6,10,5.2,DK,2)}
else if(id==='katana'){R(c,-8,-2.2,13,4.4,'#6b2430',1.5);for(let i=0;i<4;i++)R(c,-6+i*3,-2.2,1.2,4.4,'#d9b56a');R(c,5,-4.4,2.6,8.8,'#d9b56a',1);c.fillStyle=gr(c,0,-3,0,3,'#fff','#8fb0c0');c.beginPath();c.moveTo(8,-2);c.quadraticCurveTo(32,-4,54,3);c.quadraticCurveTo(30,1.6,8,2);c.fill()}
else if(id==='baton'){R(c,-8,-3,14,6,DK,2);R(c,6,-2.4,34,4.8,'#4a4f58',2);for(let i=0;i<4;i++)R(c,12+i*7,-3.2,2.4,6.4,'#fff27a',1);EL(c,41,0,3.4,3.4,'#fffbd0')}
else{R(c,-10,-3,16,6,DK,2);R(c,5,-5,4,10,MT,1);c.fillStyle='#3a2f33';c.beginPath();c.moveTo(9,-6);c.lineTo(46,-8);c.lineTo(50,2);c.lineTo(44,7);c.lineTo(9,5);c.fill();c.fillStyle=gr(c,0,0,0,8,'#ff8a3c','#fff0b0');c.beginPath();c.moveTo(12,2);c.lineTo(48,2);c.lineTo(44,7);c.lineTo(12,5);c.fill()}},q,1.1)}
/* ---------- operative ---------- */
function opTorso(op,suit,q=3){return spr('ot_'+op+suit+q,60,64,c=>{const O=OPS[op],U=SUITS[suit],b=U.col,ac=O.col;
R(c,-20,-9.5,13,19,'#2b2e33',4);R(c,-19,-8,10,7,shade(b,-.25),2);R(c,-19,1,10,7,shade(b,-.35),2);R(c,-21,-2,3,4,ac,1);
if(suit==='strider'){R(c,-23,-8,5,5,'#c9d3dc',2);R(c,-23,3,5,5,'#c9d3dc',2)}if(suit==='titan'){EL(c,-17,0,6,6,'#2a3a46');EL(c,-17,0,4,4,'#8fe8ff');EL(c,-17,0,2,2,'#fff')}if(suit==='volt'){LN(c,[-20,-8,-14,-3,-20,0,-14,4,-20,8],'#8fb0ff',1.4)}
c.fillStyle=gr(c,-9,0,10,0,shade(b,-.35),shade(b,.18));c.beginPath();c.ellipse(-1,0,9.5,15,0,0,7);c.fill();
R(c,-5,-9,11,18,shade(b,-.45),4);R(c,-3,-8,8,7,shade(b,.05),2);R(c,-3,1,8,7,shade(b,.05),2);for(let i=0;i<3;i++)R(c,4,-7+i*5,3,4,'#3d3a30',1);
const pw=suit==='titan'?13:suit==='carap'?12:10,ph=suit==='titan'?10:suit==='carap'?9:7;for(const s of[-1,1]){c.save();c.scale(1,s);c.fillStyle=gr(c,-pw/2,0,pw/2,0,shade(b,-.15),shade(b,.38));rr(c,-pw/2-1,11,pw,ph,3);c.fill();R(c,-pw/2+1,11+ph-3,pw-4,2,ac,1);c.restore()}},q)}
function opHead(op,q=3){return spr('oh_'+op+q,40,40,c=>{const O=OPS[op],a=O.col;const base={valk:'#d9dee3',dead:'#6b5f49',bast:'#b9572e',spec:'#3a3350',bio:'#eef1ee',tink:'#c98a35'}[op];
if(op==='spec'){c.fillStyle='#2b2540';c.beginPath();c.moveTo(-14,0);c.quadraticCurveTo(-6,-12,6,-8);c.quadraticCurveTo(11,0,6,8);c.quadraticCurveTo(-6,12,-14,0);c.fill()}
c.fillStyle=c.createRadialGradient?(()=>{const g=c.createRadialGradient(2,-3,1,0,0,11);g.addColorStop(0,shade(base,.35));g.addColorStop(1,shade(base,-.3));return g})():base;if(op==='bast')rr(c,-8.5,-8.5,17,17,4);else{c.beginPath();c.ellipse(0,0,op==='spec'?8:9,8.4,0,0,7)}c.fill();
if(op==='valk'){R(c,-9,-1.4,12,2.8,a,1);for(const s of[-1,1]){c.fillStyle='#b9c2cb';c.beginPath();c.moveTo(2,s*7);c.lineTo(-10,s*13);c.lineTo(-6,s*6);c.fill()}}
if(op==='bast'){R(c,-8,-2,11,4,'#f0c24a');R(c,-8,-7.6,3,15,shade(base,-.4))}if(op==='bio'){R(c,-6,-1.3,8,2.6,'#e04a4a');R(c,-3.3,-4,2.6,8,'#e04a4a')}
if(op==='dead'){EL(c,-1,0,11,9.6,'#5c4f3a');EL(c,-1,0,7.4,7,'#776648');R(c,4,2,8,4,DK,1.5);EL(c,12,4,2,2,'#ff5a4a')}
if(op==='tink'){R(c,-7,-3,7,6,shade(base,-.35),2);for(const s of[-1,1]){EL(c,5,s*3.6,3.4,3.4,'#3a3026');EL(c,5.5,s*3.6,2.1,2.1,a)}}
else if(op!=='dead'){c.strokeStyle='#14161a';c.lineWidth=5;c.beginPath();c.arc(0,0,6.6,-.95,.95);c.stroke();c.strokeStyle=a;c.lineWidth=2.8;c.beginPath();c.arc(0,0,6.8,-.8,.8);c.stroke();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1;c.beginPath();c.arc(0,0,7.2,-.6,-.2);c.stroke()}},q)}
function limb(c,x0,y0,x1,y1,l,s,w,col,dark){/* two-bone arm */const dx=x1-x0,dy=y1-y0,d=M.min(hyp(dx,dy),l*2-.1),a=at2(dy,dx),k=M.acos(cl(d/2/l,-1,1))*s,ex=x0+cos(a+k)*l,ey=y0+sin(a+k)*l;LN(c,[x0,y0,ex,ey,x1,y1],'#0b0a0f',w+2.6);LN(c,[x0,y0,ex,ey],dark,w);LN(c,[ex,ey,x1,y1],col,w*.92)}
/* p: {x,y,a,mva,walk,rec,gun,mel,sw,swt,alpha,white,q} */
function drawOp(c,op,suit,p){const q=p.q||3,b=SUITS[suit].col,wh=p.white;c.save();c.translate(p.x,p.y);if(p.k)c.scale(p.k,p.k);if(p.alpha!==undefined)c.globalAlpha=p.alpha;
if(!p.nosh)EL(c,4,6,17,15,'rgba(0,0,0,.4)');c.lineCap='round';c.lineJoin='round';
c.save();c.rotate(p.mva||0);const st=sin(p.walk||0)*8*(p.mv||0);for(const s of[-1,1]){const f=st*s;LN(c,[-2,s*5.5,f,s*6],'#0b0a0f',10);LN(c,[-2,s*5.5,f,s*6],'#2f3238',7.4);EL(c,f+4,s*6,5,3.4,'#17181b')}c.restore();
c.rotate(p.a);const rc=(p.rec||0)*3.2;
if(p.gun){const L=GLEN[p.gun],two=p.gun!=='viper',gx=two?12:17,gy=two?5:2;if(p.roll){}
put(c,gunSpr(p.gun,q),gx-rc,gy);limb(c,1,13,gx+1-rc,gy+1,11,1,5.6,shade(b,-.05),shade(b,-.3));limb(c,1,-13,gx+(two?M.min(L*.55,17):2)-rc,gy-1,13,-1,5.6,shade(b,-.05),shade(b,-.3));EL(c,gx+1-rc,gy+1,3,3,'#26272b');EL(c,gx+(two?M.min(L*.55,17):2)-rc,gy-1,3,3,'#26272b')}
else if(p.mel){const w=p.swa===undefined?.75:p.swa;c.save();c.rotate(w);put(c,melSpr(p.mel,q),20,0);c.restore();const hx=cos(w)*18,hy=sin(w)*18;limb(c,1,12,hx,hy,12,1,5.6,shade(b,-.05),shade(b,-.3));limb(c,1,-12,hx-cos(w)*5,hy-sin(w)*5,14,-1,5.6,shade(b,-.05),shade(b,-.3));EL(c,hx,hy,3,3,'#26272b')}
put(c,opTorso(op,suit,q),-rc*.3,0,0,1,wh);put(c,opHead(op,q),2-rc*.2,0,0,1,wh);c.restore()}
/* ---------- infected ---------- */
function zTorso(k,v,q=3){const E=EN[k],r=E.r,sk=E.skin,rn=rng(v*77+k.length*991+k.charCodeAt(0)*13);return spr('zt_'+k+v+q,r*4.4,r*4.4,c=>{c.scale(r/14,r/14);const cloth={husk:['#5b6b7d','#7a5a4a','#6d6a52','#74525a'],lurker:['#4c3f5e','#3c3a52'],crawl:['#7a4a44'],det:['#6a3524'],spit:['#4f5a34'],brute:['#2e3540'],split:['#6a4048'],stalk:['#2c3f5c'],howl:['#6a5a48'],reav:['#4a5340','#4c4a40']}[k]||['#444'],cl1=cloth[v%cloth.length];
c.fillStyle=gr(c,-11,0,10,0,shade(sk,-.42),shade(sk,.1));c.beginPath();c.ellipse(-2,0,8.6,14.6,0,0,7);c.fill();
if(k==='brute'){c.fillStyle=gr(c,-12,0,8,0,shade(cl1,-.2),shade(cl1,.25));rr(c,-13,-15,18,30,6);c.fill();R(c,-11,-13,5,26,'#1d222a',2);R(c,-5,-9,9,18,'#3d4755',3);for(const s of[-1,1]){R(c,-7,s*15-4,13,8,'#59636f',3);R(c,-5,s*15-1,9,2,'#e0b13c')}c.fillStyle='rgba(240,240,235,.8)';c.font='700 5px sans-serif';c.save();c.translate(-8,0);c.rotate(-PI/2);c.textAlign='center';c.fillText('RIOT',0,2);c.restore();return}
if(k==='reav'){c.fillStyle=gr(c,-12,0,8,0,shade(cl1,-.3),shade(cl1,.2));c.beginPath();c.ellipse(-2,0,9.6,15,0,0,7);c.fill();R(c,-15,-8,8,16,shade(cl1,-.45),3);R(c,-5,-9,10,18,'#33382c',3);for(let i=0;i<3;i++)R(c,1,-7+i*5,4,4,'#54593f',1);for(const s of[-1,1])R(c,-5,s*14-3,9,6,shade(cl1,.1),2);LN(c,[-9,-10,-1,-13],'#8a1520',3);return}
if(k==='det'){for(let i=0;i<11;i++){const a=rn()*7,d=rn()*9;EL(c,-3+cos(a)*d*.7,sin(a)*d*1.25,2.4+rn()*3.4,2+rn()*3,['#ff7a2e','#ffb23e','#c4481f'][i%3]);}EL(c,-3,0,4.6,5.6,'#ffe27a');EL(c,-3,0,2.4,3,'#fff8d0');LN(c,[-10,-9,-4,-2,-9,3,-2,9],'#5a1c10',1.6);return}
if(k==='spit'){EL(c,-8,0,9,10,'#7fae3c');EL(c,-9,-3,5.6,5,'#b8e84a');EL(c,-6,5,4,3.6,'#cdf56a');EL(c,-10,-4,1.8,1.6,'#f2ffc8');LN(c,[1,-13,4,-6,2,0,4,7,1,13],cl1,4);return}
if(k==='split'){for(const[a,b,s]of[[-7,-7,6],[-9,3,7],[-2,9,5],[-1,-11,4.6],[-12,-3,4]]){EL(c,a,b,s,s*.9,'#a34d5c');EL(c,a+1,b-1,s*.62,s*.55,'#e08a8f');EL(c,a+1.5,b-1.5,s*.25,s*.2,'#ffe0d8')}return}
if(k==='howl'){R(c,-11,-12,12,24,cl1,5);LN(c,[-9,-10,-3,-5,-9,0,-3,5,-9,10],'#3b3026',2);for(const s of[-1,1])EL(c,3,s*7,4,4.4,'#c98a7a');return}
if(k==='stalk'){c.fillStyle=gr(c,-12,0,6,0,'#1a2740',cl1);c.beginPath();c.ellipse(-3,0,8,13.6,0,0,7);c.fill();for(let i=0;i<5;i++)EL(c,-10+i*1.2,-8+i*4,1.6,1.2,'#8fe0ff');return}
if(k==='lurker'){for(let i=0;i<5;i++){c.fillStyle='#e6d6ee';c.beginPath();c.moveTo(-3-i*1.6,-7+i*3.4);c.lineTo(-13-i,-8.5+i*4);c.lineTo(-5-i,-4.6+i*3.4);c.fill()}}
/* torn clothes, wounds, spine */
c.fillStyle=cl1;c.beginPath();c.moveTo(-10,-11);for(let i=0;i<=8;i++)c.lineTo(1+rn()*5,-12+i*3);for(let i=8;i>=0;i--)c.lineTo(-9.6-rn(),-12+i*3);c.fill();c.fillStyle=shade(cl1,-.35);c.fillRect(-9,-6,2.4,13);
for(let i=0;i<3;i++){const a=-9+rn()*18,x=-6+rn()*7;EL(c,x,a,2.6+rn()*2,1.8+rn()*1.6,'#6a1019',rn()*3);EL(c,x+.5,a-.4,1.2,.9,'#b8303a')}LN(c,[-10,-2,-10,2],shade(sk,.35),1.6)},q)}
function zHead(k,v,q=3){const E=EN[k],r=E.r,sk=E.skin,rn=rng(v*131+k.charCodeAt(1)*7);return spr('zh_'+k+v+q,r*3,r*3,c=>{c.scale(r/14,r/14);const eye={det:'#fff6a0',stalk:'#8ff0ff',spit:'#e8ff6a',howl:'#ffd08a',reav:'#ff4a3a'}[k]||'#ff5a3c';
if(k==='brute'){c.fillStyle=gr(c,-8,0,9,0,'#2a313b','#5b6775');c.beginPath();c.ellipse(0,0,8.4,8,0,0,7);c.fill();c.strokeStyle='#0e1116';c.lineWidth=4.4;c.beginPath();c.arc(0,0,6.2,-1,1);c.stroke();c.strokeStyle='#ff5a3c';c.lineWidth=1.8;c.beginPath();c.arc(0,0,6.4,-.7,.7);c.stroke();R(c,-7,-1,7,2,'#e0b13c');return}
if(k==='reav'){c.fillStyle=gr(c,-8,0,9,0,'#33382c','#66704f');c.beginPath();c.ellipse(-1,0,8.4,8,0,0,7);c.fill();EL(c,6,0,4,4.4,'#23262a');for(const s of[-1,1]){EL(c,5.4,s*3,2.4,2.2,'#111');EL(c,5.8,s*3,1.4,1.3,eye)}EL(c,9,0,2,2.4,'#50555a');return}
c.fillStyle=(()=>{const g=c.createRadialGradient(1,-2,1,0,0,9);g.addColorStop(0,shade(sk,.32));g.addColorStop(1,shade(sk,-.28));return g})();c.beginPath();c.ellipse(0,0,8.2,7.4,0,0,7);c.fill();
if(k==='howl'){EL(c,5,0,6,6.4,shade(sk,-.1));EL(c,7,0,4,4.8,'#3a0a10');for(let i=0;i<6;i++){const a=i/6*TAU;EL(c,7+cos(a)*3.4,sin(a)*4.2,.9,.9,'#fff4e0')}}
else if(k!=='det'){EL(c,7,0,2.6,3.4,'#4a0c12');for(let i=-1;i<=1;i++)R(c,7.4,i*2-.4,2,.9,'#efe6cf')}
if(k==='husk'||k==='lurker'||k==='spit'){c.fillStyle=['#2f241d','#4a3a2a','#1f1d1f','#5a4a3a'][v%4];c.beginPath();c.ellipse(-3,0,6,6.6,0,1.1,5.2);c.fill()}EL(c,-2+rn()*3,(rn()-.5)*8,2,1.5,'#7a1520');
if(k==='stalk'){c.fillStyle='#16233c';c.beginPath();c.moveTo(-12,0);c.quadraticCurveTo(-4,-10,5,-7);c.quadraticCurveTo(1,0,5,7);c.quadraticCurveTo(-4,10,-12,0);c.fill()}
for(const s of[-1,1]){EL(c,4.4,s*3.4,2.3,1.9,'#160a0a');EL(c,4.8,s*3.4,1.3,1.1,eye)}},q)}
function bossSpr(k,q=2.4){return spr('b_'+k+q,230,230,c=>{if(k==='b_rav'){c.fillStyle=gr(c,-46,0,30,0,'#4a221c','#b56a54');c.beginPath();c.ellipse(-6,0,32,48,0,0,7);c.fill();for(const s of[-1,1]){c.save();c.scale(1,s);c.fillStyle=gr(c,-20,30,16,56,'#4a4f58','#a3abb5');rr(c,-22,26,38,28,9);c.fill();R(c,-16,46,26,5,'#e0a03c',2);for(let i=0;i<3;i++){c.fillStyle='#d8d2c4';c.beginPath();c.moveTo(-16+i*12,50);c.lineTo(-10+i*12,66);c.lineTo(-6+i*12,50);c.fill()}c.restore()}
R(c,-34,-20,26,40,'#33373e',8);for(let i=0;i<4;i++)R(c,-31,-16+i*9,18,4,'#1b1d21',2);EL(c,-4,0,13,13,'#2a1412');EL(c,-4,0,9,9,'#ff6a2e');EL(c,-4,0,5,5,'#ffe08a');LN(c,[4,-30,14,-12],'#6a1019',4);LN(c,[2,22,12,34],'#6a1019',5);
c.fillStyle=gr(c,8,0,44,0,'#6a3a30','#c98a72');c.beginPath();c.ellipse(24,0,18,16,0,0,7);c.fill();for(const s of[-1,1]){c.fillStyle='#e8e0cc';c.beginPath();c.moveTo(20,s*12);c.quadraticCurveTo(38,s*32,60,s*17);c.quadraticCurveTo(42,s*22,32,s*9);c.fill();EL(c,34,s*7,4,3,'#1a0808');EL(c,35,s*7,2.4,2,'#ffd23e')}R(c,38,-6,5,12,'#3a0a0c',2)}
else if(k==='b_mat'){for(const[a,b,s]of[[-34,0,34],[-26,-26,20],[-26,26,20],[-54,-14,16],[-54,16,17]]){EL(c,a,b,s,s*.92,'#4c5f2e');EL(c,a+2,b-3,s*.78,s*.7,'#7fa044');EL(c,a+4,b-5,s*.4,s*.32,'#c8ee6a');EL(c,a+6,b-7,s*.14,s*.12,'#fbffe0')}c.fillStyle=gr(c,-14,0,26,0,'#3d4a2c','#a9c274');c.beginPath();c.ellipse(4,0,20,28,0,0,7);c.fill();for(let i=-2;i<=2;i++)LN(c,[-10,i*9,14,i*7],'rgba(30,40,20,.5)',2);c.fillStyle=gr(c,16,0,44,0,'#6a7a4a','#d0dca0');c.beginPath();c.ellipse(28,0,15,13,0,0,7);c.fill();for(const s of[-1,1]){c.fillStyle='#2d3520';c.beginPath();c.moveTo(38,s*6);c.quadraticCurveTo(58,s*18,64,s*3);c.quadraticCurveTo(52,s*8,42,s*2);c.fill();for(let i=0;i<3;i++)EL(c,30-i*6,s*(5+i*2.4),2.6-i*.4,2.6-i*.4,'#ff5a3c')}}
else if(k==='b_tem'){for(let i=0;i<8;i++){c.save();c.rotate(i/8*TAU);c.fillStyle=gr(c,20,0,50,0,'#24304c','#7d90b8');c.beginPath();c.moveTo(20,-9);c.lineTo(46,-13);c.lineTo(52,0);c.lineTo(46,13);c.lineTo(20,9);c.fill();R(c,30,-1.6,16,3.2,'#8fe0ff',1);c.restore()}EL(c,0,0,28,28,'#1a2236');EL(c,0,0,23,23,'#3a4d78');EL(c,0,0,17,17,'#7fc4ff');EL(c,-3,-4,10,10,'#dff4ff');EL(c,-3,-4,5,5,'#fff')}
else{c.fillStyle=gr(c,-46,0,30,0,'#1f1c28','#6a6478');c.beginPath();c.ellipse(-8,0,32,46,0,0,7);c.fill();for(const s of[-1,1]){c.save();c.scale(1,s);c.fillStyle=gr(c,-26,26,20,54,'#2c2a36','#a39cb4');c.beginPath();c.moveTo(-26,26);c.lineTo(14,26);c.lineTo(22,42);c.lineTo(4,58);c.lineTo(-28,54);c.fill();R(c,-18,46,28,4,'#ff4a5e',2);R(c,-6,30,20,5,'#ff4a5e',2);R(c,-44,14,22,16,'#3a3646',4);for(let i=0;i<3;i++)EL(c,-38+i*6,22,2.2,4,'#ff9a5c');c.restore()}EL(c,-6,0,12,12,'#14121a');EL(c,-6,0,8,8,'#ff4a5e');EL(c,-6,0,4,4,'#ffd8d0');c.fillStyle=gr(c,8,0,42,0,'#3c3848','#c4bcd4');c.beginPath();c.moveTo(12,-14);c.lineTo(36,-10);c.lineTo(42,0);c.lineTo(36,10);c.lineTo(12,14);c.fill();R(c,30,-8,5,16,'#14121a',2);R(c,31,-7,3,14,'#ff4a5e',1);for(let i=-2;i<=2;i++){c.fillStyle='#e0b13c';c.beginPath();c.moveTo(12,i*6-2);c.lineTo(-2,i*8);c.lineTo(12,i*6+2);c.fill()}}
c.globalCompositeOperation='source-atop';c.fillStyle='rgba(10,8,14,.16)';for(let i=0;i<60;i++){const a=rnd(7),d=rnd(60);c.fillRect(cos(a)*d,sin(a)*d,rnd(1,7),rnd(1,3))}},q,2)}
const CLAW={lurker:1,stalk:1,crawl:1,split:1};
function drawZ(c,e){const E=EN[e.k],r=e.r,k=e.k,wh=e.fl>0,v=e.v;if(E.boss)return drawBoss(c,e);
c.save();c.translate(e.x,e.y);if(e.al!==undefined&&e.al<1)c.globalAlpha=M.max(.12,e.al);EL(c,4,6,r*1.15,r,'rgba(0,0,0,.36)');c.lineCap='round';c.lineJoin='round';
if(e.aff){c.strokeStyle=AFF[e.aff].col;c.globalAlpha*=.75;c.lineWidth=2;c.beginPath();c.arc(0,0,r+7+sin(T0*5)*1.5,0,7);c.stroke();c.globalAlpha=e.al!==undefined?M.max(.12,e.al):1}
const s=r/14,sk=e.cold>99?'#bfeeff':E.skin,dk=shade(E.skin,-.4),w=sin(e.wk),pants=k==='brute'?'#262c36':k==='reav'?'#3c4433':'#3a3a42';
if(!e.crawl){c.save();c.rotate(e.mva);for(const q of[-1,1]){const f=w*8*q*s*e.mv;LN(c,[-2*s,q*5*s,f,q*5.6*s],'#0b0a0f',9.4*s);LN(c,[-2*s,q*5*s,f,q*5.6*s],pants,6.8*s);EL(c,f+3*s,q*5.6*s,4.6*s,3*s,k==='reav'||k==='brute'?'#141519':dk)}c.restore()}
else{c.save();c.rotate(e.a);LN(c,[-6*s,-4*s,-20*s,-6*s+w*2],'#5a1019',5*s);LN(c,[-6*s,4*s,-17*s,5*s-w*2],'#5a1019',5*s);c.restore()}
let a=e.a,lean=0;if(e.st==='wind')lean=-5*s;else if(e.st==='lunge')lean=7*s;c.rotate(a+(k==='brute'||k==='reav'?0:sin(e.wk*.5)*.09));c.translate(lean,0);
/* arms */
if(k==='reav'){put(c,gunSpr('vector'),14*s,4*s,0,s);limb(c,0,12*s,15*s,5*s,10*s,1,5*s,'#59634a','#3c4433');limb(c,0,-12*s,25*s,3*s,13*s,-1,5*s,'#59634a','#3c4433')}
else{const rch=e.st==='wind'?6:e.st==='lunge'?26:k==='husk'||k==='det'?19:k==='howl'?9:14,sp=e.st==='wind'?17:e.st==='lunge'?5:9,sw=w*3.4*e.mv;for(const q of[-1,1]){const hx=(rch+sw*q)*s,hy=q*sp*s;limb(c,0,q*12*s,hx,hy,(CLAW[k]?14:12)*s,q,(k==='brute'?7:4.8)*s,sk,k==='brute'?'#39424e':dk);if(CLAW[k]){for(let i=-1;i<=1;i++)LN(c,[hx,hy,hx+8*s,hy+i*3.4*s-q],'#f0e8d4',1.7*s)}else EL(c,hx+1.5*s,hy,3.2*s,3*s,sk)}}
put(c,zTorso(k,v),0,0,0,r/E.r,wh);put(c,zHead(k,v),7*s,sin(e.wk*.5)*1.2,sin(e.wk*.7)*.12,r/E.r,wh);
if(k==='brute'&&e.guard>0){c.save();c.translate((e.st==='wind'?13:e.st==='lunge'?26:19)*s,0);put(c,spr('shield',26,54,x=>{x.fillStyle=gr(x,-5,0,6,0,'#20262f','#7f8d9c');rr(x,-5,-21,9,42,3);x.fill();R(x,-1,-17,3,9,'#bfe4f0',1);R(x,-3,-4,6,3,'#e0b13c');R(x,-3,2,6,3,'#e0b13c');R(x,-3,8,6,3,'#e0b13c')}),0,0,0,s*.96,e.gfl>0);c.restore()}
if(e.cold>99){c.fillStyle='rgba(190,238,255,.5)';c.beginPath();for(let i=0;i<7;i++){const q=i/7*TAU,z=r*(i%2?1.5:1.1);c.lineTo(cos(q)*z,sin(q)*z)}c.fill();c.strokeStyle='#effcff';c.lineWidth=1.5;c.closePath();c.stroke()}
c.restore();
if(e.stun>0&&e.cold<100)for(let i=0;i<3;i++){const q=T0*5+i*2.1;EL(c,e.x+cos(q)*r,e.y-r-4+sin(q)*3,2,2,'#fff27a')}
if(e.hp<e.mhp){const w2=r*2,y=e.y-r-12;R(c,e.x-r-1,y-1,w2+2,5,'rgba(8,8,12,.75)');R(c,e.x-r,y,w2*M.max(0,e.hp/e.mhp),3,e.aff?AFF[e.aff].col:'#ff5a4a');if(e.guard>0)R(c,e.x-r,y-4,w2*e.guard/e.gm,2,'#bfe4f0')}}
function drawBoss(c,e){const wh=e.fl>0,r=e.r,k=e.k,w=sin(e.wk);c.save();c.translate(e.x,e.y);c.globalAlpha=e.al===undefined?1:M.max(.05,e.al);EL(c,10,14,r*1.35,r*1.2,'rgba(0,0,0,.42)');c.lineCap='round';c.lineJoin='round';
if(k!=='b_tem'){c.save();c.rotate(e.mva);for(const q of[-1,1]){const f=w*18*q*e.mv;LN(c,[-6,q*18,f,q*20],'#0b0a0f',27);LN(c,[-6,q*18,f,q*20],k==='b_mat'?'#4c5f2e':'#2c2a30',22);EL(c,f+12,q*20,13,9,'#17161a')}c.restore();c.rotate(e.a);
const up=e.arm||0;for(const q of[-1,1]){const hx=36+w*7*q*e.mv+up*18,hy=q*(38-up*14);if(k==='b_mat')for(let i=0;i<3;i++){const o=sin(e.wk*1.3+i*1.7)*8;limb(c,4-i*10,q*22,34-i*24+o,q*(50+i*6),26,q,8-i,'#8fae62','#4c5f2e')}else{limb(c,0,q*38,hx,hy,27,q,k==='b_rav'?19:16,k==='b_rav'?'#a9604e':'#4a4658',k==='b_rav'?'#6a3a30':'#2c2a36');EL(c,hx+5,hy,k==='b_rav'?14:11,k==='b_rav'?12:10,k==='b_rav'?'#8a929d':'#ff4a5e');if(k==='b_rav')for(let i=-1;i<=1;i++)R(c,hx+14,hy+i*7-2,8,4,'#d8d2c4',1)}}
put(c,bossSpr(k),0,0,0,1,wh)}else{put(c,bossSpr(k),0,0,T0*.8,1,wh);c.strokeStyle='rgba(159,228,255,.8)';c.lineWidth=2.5;for(let i=0;i<3;i++){const a=T0*3+i*2.1;c.beginPath();c.moveTo(cos(a)*24,sin(a)*24);c.lineTo(cos(a+.3)*44+rnd(-6,6),sin(a+.3)*44+rnd(-6,6));c.lineTo(cos(a+.1)*62,sin(a+.1)*62);c.stroke()}if(e.shd){c.strokeStyle='rgba(143,224,255,.8)';c.fillStyle='rgba(127,196,255,.14)';c.lineWidth=3;c.beginPath();c.arc(0,0,74,0,7);c.fill();c.stroke()}}
c.restore()}
/* ---------- props ---------- */
const bar1='#ff5a3c';
function carSpr(o){return spr('car'+o.id,130,130,c=>{if(!o.hz)c.rotate(PI/2);const b=o.burn?'#3a2f2b':o.col,q=rng(o.sd*1e6|0);for(const[a,s]of[[-29,-1],[27,-1],[-29,1],[27,1]])R(c,a-8,s*20-4,16,8,'#121214',2);c.fillStyle=gr(c,0,-21,0,21,shade(b,.3),shade(b,-.35));rr(c,-45,-20,90,40,10);c.fill();
if(o.k==='van'){R(c,-40,-17,58,34,shade(b,.12),4);for(let i=0;i<4;i++)R(c,-34+i*13,-16,2,32,shade(b,-.25));R(c,20,-16,10,32,'#1d2a33',3);R(c,32,-14,10,28,shade(b,.05),3)}
else{R(c,-25,-16.5,44,33,'#1b252d',7);R(c,-15,-15,22,30,shade(b,.2),4);R(c,9,-14,8,28,'#33505f',3);R(c,11,-13,2,14,'#8fb6c4',1);R(c,-23,-13,6,26,'#2a3f4b',2);LN(c,[24,-14,42,-11],shade(b,-.35),1.4);LN(c,[24,14,42,11],shade(b,-.35),1.4)}
R(c,42,-17,3,8,'#fff2c0',1);R(c,42,9,3,8,'#fff2c0',1);R(c,-45,-17,3,8,'#a8281e',1);R(c,-45,9,3,8,'#a8281e',1);
c.globalCompositeOperation='source-atop';for(let i=0;i<16;i++){EL(c,q.r(-45,45),q.r(-20,20),q.r(1,7),q.r(1,4),q()<.6?'rgba(98,52,28,.55)':'rgba(16,14,14,.45)',q()*3)}for(let i=0;i<3;i++){const x=q.r(-18,16),y=q.r(-12,12);for(let j=0;j<5;j++){const a=q()*7;LN(c,[x,y,x+cos(a)*6,y+sin(a)*6],'rgba(230,240,245,.5)',.6)}}if(o.burn){c.fillStyle='rgba(10,8,8,.5)';c.fillRect(-50,-22,70,44)}},2.4,1.4)}
function drawProp(c,o){const x=o.x+o.w/2,y=o.y+o.h/2;if(o.t==='car')put(c,carSpr(o),x,y);
else if(o.t==='sand'||o.t==='jersey'||o.t==='bench'||o.t==='crate'||o.t==='pump')put(c,spr(o.t+o.w+'x'+o.h,o.w+16,o.h+16,q=>{const w=o.w,h=o.h,hz=w>=h,L=hz?w:h,W2=hz?h:w;if(!hz)q.rotate(PI/2);if(o.t==='sand'){for(let r=0;r<2;r++)for(let i=0;i<L/22;i++){const a=-L/2+i*22+(r?11:0);if(a+20>L/2+4)continue;q.fillStyle=gr(q,0,-W2/2+r*W2/2,0,r*W2/2,'#b59b68','#6f5c39');rr(q,a,-W2/2+r*(W2/2-1),21,W2/2+1,5);q.fill();LN(q,[a+4,-W2/2+r*W2/2+4,a+14,-W2/2+r*W2/2+3],'rgba(255,240,200,.3)',1.2)}}
else if(o.t==='jersey'){q.fillStyle=gr(q,0,-W2/2,0,W2/2,'#c2bcb0','#77726a');rr(q,-L/2,-W2/2,L,W2,3);q.fill();R(q,-L/2+2,-2.5,L-4,5,'#a8a297');for(let i=0;i<L/20-1;i++){q.fillStyle=i%2?'#d9543a':'#f0e8d8';q.beginPath();q.moveTo(-L/2+6+i*20,-W2/2+1);q.lineTo(-L/2+20+i*20,-W2/2+1);q.lineTo(-L/2+14+i*20,-3);q.lineTo(-L/2+i*20,-3);q.fill()}}
else if(o.t==='bench'){for(let i=0;i<3;i++)R(q,-L/2,-W2/2+i*W2/3,L,W2/3-1.5,'#8a6238',1)}
else if(o.t==='crate'){R(q,-L/2,-W2/2,L,W2,'#8a6a42',2);q.strokeStyle='#5c4226';q.lineWidth=3;q.strokeRect(-L/2+3,-W2/2+3,L-6,W2-6);LN(q,[-L/2+4,-W2/2+4,L/2-4,W2/2-4],'#5c4226',4);LN(q,[-L/2+4,-W2/2+3,L/2-6,-W2/2+3],'#b8925e',1.4)}
else{R(q,-L/2,-W2/2,L,W2,'#c9c2b4',4);R(q,-L/2+5,-W2/2+4,L-10,W2-8,'#a33a2c',3);R(q,-8,-6,16,12,'#1b252d',2);R(q,-6,-4,12,4,'#7fe0a0',1)}},2.4,1.2),x,y);
else if(o.t==='fount')put(c,spr('fount',110,110,q=>{EL(q,0,0,44,44,'#8d8576');EL(q,0,0,38,38,'#5c564b');EL(q,0,0,36,36,'#3f5a62');EL(q,-8,-9,18,14,'rgba(170,210,220,.25)');EL(q,0,0,14,14,'#a59c8a');EL(q,0,0,9,9,'#6d6558');EL(q,3,-2,5,4,'#6a1019')}),x,y)}
const barrelSpr=()=>spr('barrel',40,40,q=>{EL(q,0,0,13,13,'#7d231a');EL(q,-1,-1,11,11,'#c23c2a');EL(q,-1,-1,8,8,'#a02e20');q.fillStyle='#ffd23e';q.beginPath();q.moveTo(0,-6.5);q.lineTo(6,4);q.lineTo(-6,4);q.fill();R(q,-.8,-3,1.6,4,'#2a1008');EL(q,0,2.6,.9,.9,'#2a1008')});
function roofSpr(o){return spr('roof'+o.id+RC.seed,o.w,o.h,c=>{const w=o.w,h=o.h,q=rng(o.sd*1e7|0),[a,b,d]=o.tone,cc=(k)=>`rgb(${a*k|0},${b*k|0},${d*k|0})`;c.translate(-w/2,-h/2);c.fillStyle=cc(1.12);c.fillRect(0,0,w,h);c.fillStyle=cc(.72);c.fillRect(9,9,w-18,h-18);for(let i=0;i<30;i++){c.fillStyle=q()<.5?'rgba(0,0,0,.12)':'rgba(255,245,220,.05)';c.fillRect(9+q()*(w-40),9+q()*(h-30),q.r(10,50),q.r(6,30))}
c.fillStyle='rgba(0,0,0,.35)';c.fillRect(9,9,w-18,6);c.fillRect(9,9,6,h-18);
const n=2+(w*h/14000|0);for(let i=0;i<n;i++){const x=q.r(20,w-62),y=q.r(20,h-52),t=q.i(0,3);if(t===0){c.fillStyle='rgba(0,0,0,.4)';c.fillRect(x+6,y+7,40,28);R(c,x,y,40,28,'#9a9c98',3);R(c,x+3,y+3,34,22,'#6d706e',2);c.save();c.translate(x+20,y+14);EL(c,0,0,9,9,'#2a2c2c');for(let j=0;j<4;j++){c.rotate(PI/2);R(c,0,-1.6,8,3.2,'#8d908c')}c.restore()}
else if(t===1){EL(c,x+24,y+26,18,17,'rgba(0,0,0,.4)');EL(c,x+18,y+18,17,17,'#7a5a3c');EL(c,x+17,y+17,13,13,'#94704c');LN(c,[x+4,y+18,x+32,y+18],'#4c3826',2)}
else if(t===2){R(c,x,y,46,30,'#2c3b46',2);for(let j=0;j<3;j++)R(c,x+3+j*14.5,y+3,11.5,24,j===1?'#d9b06a':'#54707f',1)}else{for(let j=0;j<4;j++)R(c,x+j*10,y,7,q.r(16,30),'#7d7f7b',1);LN(c,[x,y+34,x+44,y+34],'#55534e',4)}}
if(o.H>200){c.strokeStyle='rgba(255,210,90,.8)';c.lineWidth=5;c.beginPath();c.arc(w/2,h/2,42,0,7);c.stroke();c.fillStyle='rgba(255,210,90,.8)';c.font='700 54px Impact,sans-serif';c.textAlign='center';c.fillText('H',w/2,h/2+19)}
if(q()<.35){const x=q.r(20,w-60),y=q.r(20,h-60);c.fillStyle='#08080a';c.beginPath();for(let i=0;i<9;i++){const a=i/9*TAU,r=q.r(13,28);c.lineTo(x+20+cos(a)*r,y+20+sin(a)*r)}c.fill();c.strokeStyle=cc(.4);c.lineWidth=3;c.closePath();c.stroke()}},1.4,0)}
/* ---------- item icons ---------- */
function icon(kind,id,sz=52){const key='ic_'+kind+id+sz;if(SPR[key])return SPR[key];const c=mkC(sz*2,sz*2),x=c.getContext('2d');x.scale(sz/26,sz/26);x.translate(26,26);x.lineCap='round';x.lineJoin='round';const I=(CAT[kind]||{})[id],col=I&&I.col||'#fff';
if(kind==='guns'){x.rotate(-.5);const k=M.min(1.75,46/(GLEN[id]+12));put(x,gunSpr(id,4),-(GLEN[id]-10)/2*k,0,0,k)}
else if(kind==='melee'){x.rotate(-.75);put(x,melSpr(id,4),-15,0,0,.82)}
else if(kind==='ops'){put(x,opTorso(id,'scout',4),-5,4,-PI/2,1.02);put(x,opHead(id,4),-1,-3,-PI/2,1.35)}
else if(kind==='suits'){put(x,opTorso(id==='x'?'valk':'valk',id,4),0,3,-PI/2,1.25)}
else if(kind==='thr'){x.rotate(.35);if(id==='acid'){R(x,-5,-16,10,7,'#d8d2c4',2);R(x,-9,-9,18,24,'#2f3a2a',6);R(x,-7,-1,14,14,col,5);EL(x,-3,3,2,3,'#f4ffd8')}else{R(x,-4,-17,8,7,LT,2);LN(x,[4,-15,11,-10,10,-2],LT,2.6);EL(x,0,3,12,14,shade(col,-.55));EL(x,-1,2,9.5,11.5,shade(col,-.2));R(x,-10,1,20,4.5,col,1);EL(x,-4,-4,3,4,'rgba(255,255,255,.4)')}}
else if(kind==='drones'){if(id==='none'){LN(x,[-9,-9,9,9],'#667',4);LN(x,[9,-9,-9,9],'#667',4)}else drawDrone(x,0,0,0,id,1.5)}
else if(kind==='deps')drawDep(x,{x:0,y:id==='wire'?0:2,k:id,a:-.6,icon:1},id==='wire'?.42:1.15);
else if(kind==='skill'){x.strokeStyle=x.fillStyle=OPS[id].col;x.lineWidth=3.4;if(id==='valk'){for(const d of[-9,1]){x.beginPath();x.moveTo(d,-12);x.lineTo(d+11,0);x.lineTo(d,12);x.stroke()}}else if(id==='dead'){x.beginPath();x.arc(0,0,11,0,7);x.stroke();for(let i=0;i<4;i++){x.rotate(PI/2);LN(x,[7,0,17,0],OPS[id].col,3.4)}EL(x,0,0,2.4,2.4,OPS[id].col)}else if(id==='bast'){x.beginPath();x.moveTo(0,-15);x.lineTo(13,-9);x.quadraticCurveTo(13,9,0,16);x.quadraticCurveTo(-13,9,-13,-9);x.closePath();x.stroke();x.globalAlpha=.4;x.fill()}else if(id==='spec'){for(const[o,a]of[[-8,.3],[0,.6],[8,1]]){x.globalAlpha=a;EL(x,o,-7,4.6,5,OPS[id].col);R(x,o-5,0,10,14,OPS[id].col,4)}}else if(id==='bio'){R(x,-4,-14,8,28,OPS[id].col,2);R(x,-14,-4,28,8,OPS[id].col,2)}else{x.beginPath();x.arc(0,0,8,0,7);x.stroke();for(let i=0;i<8;i++){x.rotate(PI/4);R(x,9,-2.4,6,4.8,OPS[id].col,1)}}}
else if(kind==='roll'){x.strokeStyle='#f2ece0';x.lineWidth=3.6;for(const d of[-12,-2]){x.globalAlpha=d<-5?.45:1;x.beginPath();x.moveTo(d,-9);x.lineTo(d+10,0);x.lineTo(d,9);x.stroke()}LN(x,[-16,0,-6,0],'#f2ece0',2)}
else if(kind==='rel'){x.strokeStyle='#f2ece0';x.lineWidth=3.6;x.beginPath();x.arc(0,0,11,-.6,4.4);x.stroke();x.fillStyle='#f2ece0';x.beginPath();x.moveTo(3,-15);x.lineTo(14,-7);x.lineTo(5,-2);x.fill()}
else if(kind==='swap'){for(const s of[-1,1]){LN(x,[-11*s,-5*s,10*s,-5*s],'#f2ece0',3.4);LN(x,[4*s,-11*s,10*s,-5*s,4*s,1*s],'#f2ece0',3.4)}}
return SPR[key]=c}
const iconURL={};function iURL(k,i){const q=k+i;return iconURL[q]||(iconURL[q]=icon(k,i,52).toDataURL())}
function drawDrone(c,x,y,a,id,k=1){const col=DRONES[id].col;c.save();c.translate(x,y);c.scale(k,k);c.rotate(a);for(const[p,q]of[[-8,-8],[8,-8],[-8,8],[8,8]]){LN(c,[0,0,p,q],'#0b0a0f',4.4);LN(c,[0,0,p,q],MT,2.4);c.fillStyle='rgba(210,220,230,.25)';c.beginPath();c.arc(p,q,6,0,7);c.fill();const r=T0*40+p;LN(c,[p-cos(r)*5.6,q-sin(r)*5.6,p+cos(r)*5.6,q+sin(r)*5.6],'rgba(230,236,242,.8)',1.4)}EL(c,0,0,7,6,'#0b0a0f');EL(c,0,0,5.8,4.8,'#5a626d');EL(c,2.4,0,2.6,2.6,col);EL(c,2.8,-.5,1,1,'#fff');if(id!=='medic')R(c,5,-1,6,2,DK);c.restore()}
function drawDep(c,d,k=1){const col=DEPS[d.k].col;c.save();c.translate(d.x,d.y);c.scale(k,k);if(d.k==='claymore'){c.rotate(d.a||0);R(c,-6,-11,9,22,'#0b0a0f',3);R(c,-5,-10,7,20,'#5c6440',2);R(c,0,-8,2,16,'#8b9560');EL(c,-2,0,2,2,(T0*3%1<.5)||d.icon?'#ff4a3a':'#5a1510')}
else if(d.k==='sentry'){for(let i=0;i<3;i++){c.save();c.rotate(i*2.1+.5);LN(c,[0,0,14,0],'#0b0a0f',6);LN(c,[0,0,14,0],MT,3.6);c.restore()}EL(c,0,0,10,10,'#0b0a0f');EL(c,0,0,8.6,8.6,'#59636f');c.rotate(d.a||0);R(c,0,-5.4,21,3.4,'#0b0a0f',1);R(c,0,2,21,3.4,'#0b0a0f',1);R(c,1,-4.8,19,2.2,LT);R(c,1,2.6,19,2.2,LT);EL(c,0,0,4,4,col)}
else if(d.k==='beacon'){EL(c,0,0,11,11,'#0b0a0f');EL(c,0,0,9.6,9.6,'#e6ebe6');R(c,-2,-6,4,12,'#2f9e58');R(c,-6,-2,12,4,'#2f9e58')}
else if(d.k==='wire'){c.strokeStyle='#c9d3dc';c.lineWidth=1.8;for(let j=-2;j<=2;j++){c.beginPath();for(let i=0;i<=44;i++){const a=i*.75;c.lineTo(-52+i*2.4+cos(a)*8,j*20+sin(a)*9)}c.stroke()}c.strokeStyle='rgba(143,224,255,.6)';c.lineWidth=2;c.strokeRect(-58,-54,116,108)}
else{EL(c,0,0,9,9,'#0b0a0f');EL(c,0,0,7.6,7.6,'#3a3350');EL(c,0,0,4,4,col);if(d.icon){c.globalAlpha=.7;put(c,opTorso('spec','scout'),0,-4,-PI/2,.7);put(c,opHead('spec'),0,-9,-PI/2,.8)}}c.restore()}
/* ---------- glow cache ---------- */
const GLW={};function glow(col){let g=GLW[col];if(g)return g;g=GLW[col]=mkC(128,128);const x=g.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64),n=parseInt(col.length===4?col.slice(1).replace(/./g,'$&$&'):col.slice(1),16),r=[n>>16,n>>8&255,n&255].join();q.addColorStop(0,`rgba(${r},1)`);q.addColorStop(.35,`rgba(${r},.42)`);q.addColorStop(.7,`rgba(${r},.1)`);q.addColorStop(1,`rgba(${r},0)`);x.fillStyle=q;x.fillRect(0,0,128,128);return g}
