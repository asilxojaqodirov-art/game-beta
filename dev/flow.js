const fs=require('fs'),{JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync('DEAD SECTOR - ZERO HOUR.html','utf8');
const errors=[];
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{ if(!/Not implemented/.test(e.message)) errors.push('jsdomError: '+(e.stack||e.message)); });
vc.on('error',(...a)=>errors.push('console.error: '+a.join(' ')));
function ctxStub(){const o={canvas:{width:800,height:600}};return new Proxy(o,{get:(t,p)=>{
  if(p in t)return t[p];
  if(p==='measureText')return ()=>({width:10});
  if(p==='getImageData')return ()=>({data:new Uint8ClampedArray(4)});
  if(p==='getTransform')return ()=>({a:1,b:0,c:0,d:1,e:0,f:0});
  if(p==='createImageData')return ()=>({data:new Uint8ClampedArray(4),width:1,height:1});
  if(p==='createLinearGradient'||p==='createRadialGradient'||p==='createPattern')return ()=>({addColorStop(){}});
  if(p==='isPointInPath'||p==='isPointInStroke')return ()=>false;
  return ()=>{};},set:()=>true});}
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'http://localhost/',
  beforeParse(w){
    w.HTMLCanvasElement.prototype.getContext=function(){return this.__ctx||(this.__ctx=ctxStub());};
    w.HTMLCanvasElement.prototype.toDataURL=function(){return 'data:image/png;base64,iVBORw0KGgo=';};
    w.matchMedia=w.matchMedia||function(q){return{matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}};};
    w.addEventListener('error',e=>errors.push('window.error: '+(e.error&&e.error.stack||e.message)));
    let t=0; w.requestAnimationFrame=cb=>{t+=16.7;return w.setTimeout(()=>cb(t),1);};
    Object.defineProperty(w,'innerWidth',{value:891,configurable:true});
    Object.defineProperty(w,'innerHeight',{value:414,configurable:true});
  }});
const w=dom.window;
const uiTxt=()=>(w.document.getElementById('ui').textContent||'').replace(/\s+/g,' ').trim();
const step=(label,fn)=>{ try{ fn(); console.log('  ['+label+'] ok'); }catch(e){ errors.push(label+': '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')); console.log('  ['+label+'] FAIL: '+e.message); } };
setTimeout(()=>{
  console.log('1. gate :', uiTxt().slice(0,60));
  step('ob1(uz)', ()=>w.ob1('uz'));
  console.log('2. after lang:', uiTxt().slice(0,90));
  step('ob2()', ()=>w.ob2());
  console.log('3. deploy screen:', uiTxt().slice(0,140));
  const btns=[...w.document.querySelectorAll('[onclick]')];
  console.log('   onclick elements:', btns.length, '| startRun refs:', btns.filter(b=>/startRun/.test(b.getAttribute('onclick'))).length);
  step('menu(loadout)', ()=>w.__NS.menu('loadout'));
  console.log('4. loadout:', uiTxt().slice(0,110));
  step('startRun()', ()=>w.__NS.startRun());
  let frames=0; 
  setTimeout(()=>{
    console.log('5. in play? ui text len =', uiTxt().length, '| ui class =', w.document.getElementById('ui').className);
    console.log('   save: lang='+w.__NS.S.lang+' ctl='+w.__NS.S.ctl+' cr='+w.__NS.S.cr);
    // exercise touch handler definitions exist
    console.log('   handlers:', ['tstart','tmove','tend'].map(h=>h+':'+(typeof w[h])).join(' '));
    console.log('   BTN layout fns:', typeof w.getBtnLayout, typeof w.btnScale);
    console.log('\n=== ERRORS ('+errors.length+') ===');
    errors.slice(0,8).forEach(e=>console.log(String(e).slice(0,500)+'\n---'));
    process.exit(0);
  },2200);
},2200);
