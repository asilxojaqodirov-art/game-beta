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
    w.addEventListener('error',e=>errors.push('window.error: '+(e.error&&e.error.stack||e.message)));
    // deterministic rAF so frames actually advance
    let t=0; w.requestAnimationFrame=cb=>{ t+=16.7; return w.setTimeout(()=>cb(t),1); };
  }});
const w=dom.window;
setTimeout(()=>{
  const ui=()=>w.document.getElementById('ui');
  console.log('phase1 ui:', ui().textContent.replace(/\s+/g,' ').trim().slice(0,70));
  // pick language (uz) then start
  try{
    const btns=[...w.document.querySelectorAll('button,[onclick]')];
    console.log('buttons:', btns.length);
    const deployBtn=btns.find(b=>/startRun/.test(b.getAttribute('onclick')||''));
    console.log('deploy button found:', !!deployBtn, deployBtn?deployBtn.getAttribute('onclick').slice(0,60):'');
  }catch(e){ errors.push('btn scan: '+e.message); }
  // enter loadout then start a run
  try{ w.__NS.menu('loadout'); }catch(e){ errors.push('menu: '+e.message); }
  try{ w.__NS.startRun(); console.log('startRun() called'); }catch(e){ errors.push('startRun: '+e.stack.split('\n').slice(0,3).join(' | ')); }
  setTimeout(()=>{
    const txt=ui().textContent.replace(/\s+/g,' ').trim();
    console.log('phase2 ui:', txt.slice(0,140));
    console.log('mode accessor:', String(w.__NS.mode));
    const S=w.__NS.S; console.log('level', S.best&&S.best.level, 'cr', S.cr);
    console.log('\n=== ERRORS ('+errors.length+') ===');
    errors.slice(0,8).forEach(e=>console.log(String(e).slice(0,600)+'\n---'));
    process.exit(0);
  },1500);
},2500);
