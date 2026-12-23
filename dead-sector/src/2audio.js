/* ================= AUDIO ================= */
let AC,aM,aS,aLP,aRev,nBuf,mStep=0,mNext=0,mMode='menu',aLast={};
function initA(){if(AC){if(AC.state==='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)();
const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;cp.connect(AC.destination);
aLP=AC.createBiquadFilter();aLP.type='lowpass';aLP.frequency.value=18000;aLP.connect(cp);aM=AC.createGain();aM.connect(aLP);aS=AC.createGain();aS.connect(cp);
nBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const n=nBuf.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=M.random()*2-1;
const ir=AC.createBuffer(2,AC.sampleRate*1.6,AC.sampleRate);for(let c=0;c<2;c++){const b=ir.getChannelData(c);for(let i=0;i<b.length;i++)b[i]=(M.random()*2-1)*M.pow(1-i/b.length,3.2)}
const cv=AC.createConvolver();cv.buffer=ir;aRev=AC.createGain();aRev.gain.value=.35;aRev.connect(cv);cv.connect(cp);vol();mNext=AC.currentTime+.1;setInterval(sched,60)}catch(e){AC=null}}
function vol(){if(!AC)return;aM.gain.value=S.mute?0:S.vm*.55;aS.gain.value=S.mute?0:S.vs*.8;aRev.gain.value=S.mute?0:.3}
function env(g,T,v,d,a=.002){g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(v,T+a);g.gain.exponentialRampToValueAtTime(.0001,T+a+d)}
function tone(f,d,ty='sine',v=.2,f2,out,T,rv){if(!AC)return;T=T||AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.setValueAtTime(f,T);if(f2)o.frequency.exponentialRampToValueAtTime(M.max(20,f2),T+d);env(g,T,v,d);o.connect(g);g.connect(out||aS);if(rv)g.connect(aRev);o.start(T);o.stop(T+d+.05)}
function noise(d,v,ft='lowpass',f=1000,f2,q=1,out,T,rv){if(!AC)return;T=T||AC.currentTime;const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=nBuf;b.type=ft;b.Q.value=q;b.frequency.setValueAtTime(f,T);if(f2)b.frequency.exponentialRampToValueAtTime(M.max(30,f2),T+d);env(g,T,v,d);s.connect(b);b.connect(g);g.connect(out||aS);if(rv)g.connect(aRev);s.start(T,M.random());s.stop(T+d+.05)}
const thump=(f,v,d=.16)=>tone(f,d,'sine',v,f*.3);
const SX={
sig_lure(){for(let i=0;i<4;i++)tone(i%2?980:720,.14,'sine',.16,i%2?720:980,0,AC.currentTime+i*.13,1);noise(.4,.12,'bandpass',2400,1200,5)},sig_rage(){tone(110,.8,'sawtooth',.3,420,0,0,1);tone(116,.8,'square',.12,390);noise(.7,.4,'bandpass',900,3200,3,0,0,1)},sig_dance(){[0,4,7,12].forEach((n,i)=>tone(mN(36+n),.2,'square',.1,0,0,AC.currentTime+i*.07,1));thump(120,.8,.2)},
quack(){for(const o of[0,.13]){const T=AC.currentTime+o;tone(620,.1,'sawtooth',.14,360,0,T);noise(.09,.12,'bandpass',1100,700,5,0,T)}},tapeS(){noise(.5,.18,'bandpass',2200,900,4);tone(90,.5,'triangle',.2,140)},radio(){noise(.12,.12,'bandpass',1800,2600,5);tone(1250,.05,'square',.035)},
pistol(){noise(.09,.5,'lowpass',5200,700,1,0,0,1);thump(190,.5,.1);noise(.02,.3,'highpass',4000)},
smg(){noise(.06,.34,'lowpass',6200,900,1,0,0,1);thump(230,.28,.06)},
shotgun(){noise(.22,.85,'lowpass',3600,260,1,0,0,1);thump(130,.9,.2);noise(.03,.4,'highpass',3000)},
dart(){noise(.05,.25,'bandpass',2600,900,3);tone(900,.06,'triangle',.12,300)},
rail(){tone(1800,.35,'sawtooth',.16,90,0,0,1);noise(.3,.5,'bandpass',4200,300,1.4,0,0,1);thump(110,.8,.3)},
saw(){tone(420,.16,'sawtooth',.18,900);noise(.14,.25,'bandpass',5000,7000,6)},
flame(){noise(.13,.16,'lowpass',900,350)},
arc(){for(let i=0;i<3;i++)tone(rnd(900,2600),.05,'square',.07,rnd(200,700),0,AC&&AC.currentTime+i*.022);noise(.08,.2,'highpass',3500)},
cryo(){noise(.07,.11,'bandpass',6500,5000,5);tone(2100,.06,'sine',.03,1900)},
lmg(){noise(.075,.42,'lowpass',4200,600,1,0,0,1);thump(150,.45,.08)},
plasma(){tone(720,.14,'sawtooth',.16,160,0,0,1);tone(1440,.1,'sine',.12,300)},
rocket(){noise(.4,.4,'bandpass',900,2600,1,0,0,1);thump(120,.5,.2)},
swing(){noise(.16,.3,'bandpass',700,2600,1.4)},plasmaSwing(){noise(.2,.34,'bandpass',500,1600,1.2);tone(140,.22,'sawtooth',.16,320)},
flesh(){noise(.07,.32,'lowpass',1300,300);thump(120,.3,.07)},metal(){tone(1900,.09,'square',.06,1200);tone(2700,.12,'triangle',.09,2300);noise(.04,.25,'highpass',4000)},
crit(){tone(1500,.07,'triangle',.14,2400);noise(.05,.25,'highpass',2500)},
boom(){noise(.7,1,'lowpass',1500,60,1,0,0,1);thump(80,1,.5);noise(.12,.5,'highpass',1800)},
hurt(){thump(150,.7,.16);noise(.12,.35,'lowpass',900,250)},step(){noise(.03,.05,'lowpass',600)},
shell(){tone(rnd(3200,4200),.05,'sine',.03)},ric(){tone(2400,.12,'sine',.06,1100)},
magOut(){noise(.04,.25,'bandpass',1800,900,3);tone(320,.04,'square',.05)},magIn(){noise(.05,.35,'bandpass',1300,2200,3);thump(260,.25,.05)},rack(){noise(.03,.3,'highpass',2200);tone(520,.04,'square',.07,380)},
perfect(){tone(880,.1,'triangle',.18);tone(1320,.18,'triangle',.18,0,0,AC&&AC.currentTime+.06,1)},dry(){tone(260,.03,'square',.08)},
dash(){noise(.2,.28,'bandpass',500,2400,1)},evade(){tone(520,.5,'sine',.22,130,0,0,1);noise(.4,.2,'bandpass',3000,400,2)},
shard(){tone(1200+(aLast.sh=(aLast.sh||0)+60)%900,.06,'sine',.06)},pick(){tone(620,.09,'triangle',.16);tone(930,.14,'triangle',.16,0,0,AC&&AC.currentTime+.07)},
level(){[523,659,784,1046].forEach((f,i)=>tone(f,.28,'triangle',.16,0,0,AC&&AC.currentTime+i*.07,1))},perk(){[392,587,880].forEach((f,i)=>tone(f,.35,'triangle',.15,0,0,AC&&AC.currentTime+i*.05,1))},
click(){tone(1100,.03,'square',.05,800)},buy(){tone(700,.07,'triangle',.15);tone(1050,.2,'triangle',.15,0,0,AC&&AC.currentTime+.08)},no(){tone(180,.12,'square',.08,130)},
alarm(){tone(440,.28,'sawtooth',.13,660,0,0,1);tone(440,.28,'sawtooth',.13,660,0,AC&&AC.currentTime+.34,1)},wind(){tone(240,.16,'sawtooth',.05,420)},
beep(){tone(1700,.05,'square',.08)},howl(){tone(280,.9,'sawtooth',.13,760,0,0,1);tone(286,.9,'triangle',.16,740)},spit(){noise(.14,.3,'bandpass',700,1500,2)},blink(){tone(1500,.2,'sine',.12,240,0,0,1)},
roar(){tone(95,1.1,'sawtooth',.4,48,0,0,1);noise(1,.45,'lowpass',700,120,2,0,0,1);tone(142,.9,'square',.12,60)},thunder(){noise(2.2,.5,'lowpass',320,50,1,0,0,1)},freeze(){noise(.3,.3,'highpass',5000,2500);tone(2600,.3,'triangle',.08,900,0,0,1)},shatter(){for(let i=0;i<4;i++)tone(rnd(2200,5200),.12,'triangle',.07,0,0,AC&&AC.currentTime+i*.02);noise(.12,.3,'highpass',4500)},
laser(){tone(210,.12,'sawtooth',.07,190)},heal(){tone(700,.2,'sine',.09,1000)},erifle(){noise(.07,.3,'lowpass',2600,500,1,0,0,1);thump(170,.25,.06)},win(){[392,523,659,784].forEach((f,i)=>tone(f,.5,'sawtooth',.06,0,0,AC&&AC.currentTime+i*.11,1))}};
function sfx(k,gap=.03,x,y){if(!AC||S.mute)return;const T=AC.currentTime;if(aLast[k]&&T-aLast[k]<gap)return;if(x!==undefined&&P&&hyp(x-P.x,y-P.y)>900)return;aLast[k]=T;try{SX[k]()}catch(e){}}
/* music: 16th-note scheduler */
const mN=(n)=>55*M.pow(2,n/12);
function sched(){if(!AC||document.hidden)return;const low=G&&G.on&&P.hp<P.mhp*.25;aLP.frequency.setTargetAtTime(low?520:mode==='pause'||mode==='perk'?900:18000,AC.currentTime,.15);
if(mNext<AC.currentTime-.3)mNext=AC.currentTime+.05;const boss=G&&G.on&&G.boss,bpm=mMode==='menu'?84:boss?142:122+M.min(12,G?G.wave:0),sp=60/bpm/4;
while(mNext<AC.currentTime+.16){beat(mStep++,mNext,sp,boss);mNext+=sp}}
function pad(ns,T,d,v){for(const n of ns)for(const dt of[-6,6]){const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();o.type='sawtooth';o.frequency.value=mN(n);o.detune.value=dt;f.type='lowpass';f.frequency.setValueAtTime(260,T);f.frequency.linearRampToValueAtTime(900,T+d*.5);f.frequency.linearRampToValueAtTime(260,T+d);g.gain.setValueAtTime(.0001,T);g.gain.linearRampToValueAtTime(v,T+d*.35);g.gain.linearRampToValueAtTime(.0001,T+d);o.connect(f);f.connect(g);g.connect(aM);g.connect(aRev);o.start(T);o.stop(T+d+.05)}}
function beat(s,T,sp,boss){const i=s%16,bar=s/16|0,v=1;if(mMode==='menu'){const r=[0,-4,3,-2][bar%4];
if(i===0)pad([12+r,19+r,(bar%4===2?24:27)+r],T,sp*16,.028);if(i===0||i===7)tone(mN(r-12),sp*5,'sine',.5,0,aM,T);
if(i%4===2||(bar%2&&i===13))tone(mN([24,31,36,39][(s*7+bar)%4]+r),.5,'triangle',.07,0,aM,T,1);if(i===12&&bar%2)noise(.5,.05,'bandpass',2600,1200,9,aM,T,1);if(i===4)tone(mN(43+r),1.4,'sine',.03,mN(42+r),aM,T,1);return}
const w=G?G.wave:1,inten=M.min(3,(w-1)/3|0)+(boss?2:0),r=boss?[0,1,0,-2][bar%4]:[0,0,-4,-2][bar%4];
if(i%4===0||(inten>1&&i===14)){tone(150,.2,'sine',.85,42,aM,T);noise(.015,.22,'highpass',2500,0,1,aM,T)}
if(i===4||i===12){noise(.17,.42,'bandpass',1900,900,.8,aM,T,1);tone(210,.09,'triangle',.3,120,aM,T)}
if(inten>0||i%4===2)if(i%2===0||inten>1)noise(i%4===2?.07:.025,i%4===2?.13:.06,'highpass',7500,0,1,aM,T);
const bl=boss?[0,0,12,0,1,0,12,0,0,0,12,1,3,0,1,0]:[0,0,12,0,0,12,0,10,0,0,12,0,3,0,7,0];
{const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=mN(bl[i]+r-(boss?0:0));f.type='lowpass';f.Q.value=7;const c=300+inten*170+(i%4===2?500:0);f.frequency.setValueAtTime(c*2.6,T);f.frequency.exponentialRampToValueAtTime(c*.6,T+sp*.9);env(g,T,i%4===0?.12:.24,sp*.85);o.connect(f);f.connect(g);g.connect(aM);o.start(T);o.stop(T+sp+.05)}
if(inten>0&&(i%8===0)&&bar%2===0)pad([24+r,27+r,31+r],T,sp*8,.016);
if(inten>1||boss){const a=boss?[36,37,43,42]:[36,39,43,46];if(i%2)tone(mN(a[(s*3)%4]+r),.12,'square',.03,0,aM,T,1)}
if(boss&&i===0&&bar%4===0)noise(1.2,.16,'highpass',2500,900,1,aM,T,1)}
