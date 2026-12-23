/* ================= FIRST PERSON: look, aim up and down, headshots ================= */
for(const[k,...v]of[
['camV','Camera','Kamera','Камера','Kamera','Caméra','Cámara','Câmera','Kamera'],
['camF','First person','Birinchi shaxs','От первого лица','Ego-Sicht','Première personne','Primera persona','Primeira pessoa','Birinci şahıs'],
['camT','Behind','Orqadan','Со спины','Von hinten','De dos','Desde atrás','Por trás','Arkadan'],
['sens','Look speed','Qarash tezligi','Скорость обзора','Blickgeschwindigkeit','Vitesse de vue','Velocidad de cámara','Velocidade da câmera','Bakış hızı'],
['head','HEADSHOT','BOSHIDAN','В ГОЛОВУ','KOPFTREFFER','TIR À LA TÊTE','A LA CABEZA','NA CABEÇA','KAFADAN'],
['clickL','Click to look around','Atrofga qarash uchun bosing','Нажми, чтобы осмотреться','Klicke, um dich umzusehen','Clique pour regarder autour','Haz clic para mirar','Clique para olhar em volta','Etrafa bakmak için tıkla'],
])TX[k]=T8(...v);
const FP={yaw:-PI/2,pit:0,lt:0,sw:0,sy:0,f:0},EYE=54;const fps=()=>is3()&&!!G&&mode!=='menu'&&mode!=='setup';
/* how high things are, so you can shoot over low cover */
const HT={sill:30,shelf:66,desk:28,sand:27,bench:24,grave:32,jersey:30,car:54,crate:44,cont:90,pump:66,fount:22,pil:140};
const eH=e=>{const E=EN[e.k];if(E.boss)return{b_rav:150,b_mat:140,b_tem:170,b_ovr:175,b_arc:150}[e.k]||140;if(E.st)return 54;if(e.crawl||e.k==='crawl')return 22*e.r/14;return 61*e.r/14};
const hitZ=(e,z,m=4)=>{z-=e.z||0;return z>-4&&z<eH(e)+m},isHead=(e,z)=>!EN[e.k].st&&z-(e.z||0)>eH(e)*.77;
const zAt=k=>(P.z||0)+EYE-6+M.tan(P.pt||0)*k;
function ray3(x1,y1,L){const dx=cos(P.a)*L,dy=sin(P.a)*L;let h=2;for(const o of SOL){if(o.t==='tree')continue;const r=segRect(x1,y1,dx,dy,o,0);if(r<h&&zAt(r*L)<topOf(o))h=r}const tp=M.tan(P.pt||0);if(tp<-.001)h=M.min(h,((P.z||0)+EYE-6)/-tp/L);return h}
function look(dx,dy){const k=S.sens||1;FP.yaw+=dx*k;FP.pit=cl(FP.pit-dy*k,-1.25,1.2);FP.sw=cl(FP.sw+dx*8,-3,3);FP.sy=cl(FP.sy+dy*8,-3,3)}
function fpAim(){const n=performance.now(),dt=M.min(.05,(n-(FP.lt||n))/1000);FP.lt=n;let near=null,nb=1;if(isP||isT)for(const e of EE){if(e.em>0||!e.los)continue;const q=d2(e,P);if(q>800)continue;const f=M.abs(adiff(at2(e.y-P.y,e.x-P.x),FP.yaw)),w=M.max(.05,(e.r+14)/q);if(f<w*2.4&&f/w<nb*2.4){nb=f/w;near=e}}
if(isP){const c=v=>v*M.abs(v),k=near&&nb<1.2?.5:1;look(c(PAD.rx)*3.4*dt*k,c(PAD.ry)*2.3*dt*k)}
if(near&&S.aa){const q=d2(near,P),a=adiff(at2(near.y-P.y,near.x-P.x),FP.yaw);FP.yaw+=a*M.min(1,dt*(isT?7:3));const want=M.atan2(eH(near)*.62+(near.z||0)-(P.z||0)-(EYE-6),q);FP.pit+=(want-FP.pit)*M.min(1,dt*(isT?8:3))}
P.a=at2(sin(FP.yaw),cos(FP.yaw));P.pt=FP.pit;P.fire=isP?!!PAD.b[7]:isT?!!(aiT.on&&aiT.f)||!!(S.aa&&near&&nb<.9&&(curG()||d2(near,P)<95)):!!mouse.d;mouse.x=W/2;mouse.y=H/2;mouse.wx=P.x+cos(P.a)*300;mouse.wy=P.y+sin(P.a)*300}
/* the mouse belongs to the game while you play, and to you in menus */
const locked=()=>document.pointerLockElement===cv;
function lockM(){if(!fps()||isT||isP||locked()||mode!=='play'||inOff())return;try{const q=cv.requestPointerLock();if(q&&q.catch)q.catch(()=>{})}catch(e){}}
function freeM(){if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}}
document.addEventListener('pointerlockchange',()=>{FP.had=FP.had||locked();if(!locked()&&FP.had&&fps()&&mode==='play'&&!inOff()&&!isT&&!isP){FP.had=0;UI.pause()}});
/* objective markers with distance */
function marks(w,h){const L=obPts().map(p=>[p.x,p.y,G.st&&G.st.o.k==='exit'?'#5fe08a':'#ffc247',p.k==='nest'?70:90]);if(G.drop)L.push([G.drop.x,G.drop.y,'#8ff0ff',90]);for(const[x,y,c,z]of L){const p=v3p(x,y,z);if(!p[2])continue;const X=p[0]/U,Y=cl(p[1]/U,120,h-150);if(X<40||X>w-40)continue;g.save();g.translate(X,Y);g.rotate(PI/4);g.fillStyle='rgba(10,8,14,.7)';g.fillRect(-8,-8,16,16);g.fillStyle=c;g.fillRect(-5,-5,10,10);g.restore();ft(13,800);g.textAlign='center';g.fillStyle='#fff';shTxt(M.round(hyp(x-P.x,y-P.y)/32)+' m',X,Y+26);g.textAlign='left'}
if(!isT&&!isP&&!locked()&&FP.want!==0&&mode==='play'&&!inOff()){ft(18,800);g.textAlign='center';g.fillStyle='#fff';shTxt(t('clickL'),w/2,h*.62);g.textAlign='left'}
if(G.hs>0){G.hs-=1/60;ft(17,900);g.textAlign='center';g.globalAlpha=M.min(1,G.hs*3);g.fillStyle='#ffd23e';shTxt(t('head'),w/2,h/2+58);g.globalAlpha=1;g.textAlign='left'}}
