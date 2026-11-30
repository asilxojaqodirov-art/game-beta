const fs=require('fs'),{JSDOM,VirtualConsole}=require('jsdom');
const html=fs.readFileSync('DEAD SECTOR - ZERO HOUR.html','utf8');
const errors=[];
const vc=new VirtualConsole();
vc.on('jsdomError',e=>{ if(!/Not implemented/.test(e.message)) errors.push('jsdomError: '+(e.stack||e.message)); });
vc.on('error',(...a)=>errors.push('console.error: '+a.join(' ')));
function ctxStub(){
  const o={canvas:{width:800,height:600}};
  return new Proxy(o,{get:(t,p)=>{
    if(p in t) return t[p];
    if(p==='measureText')return ()=>({width:10});
    if(p==='getImageData')return ()=>({data:new Uint8ClampedArray(4)});
    if(p==='putImageData')return ()=>{};
    if(p==='createLinearGradient'||p==='createRadialGradient'||p==='createPattern')return ()=>({addColorStop(){}});
    if(p==='isPointInPath'||p==='isPointInStroke')return ()=>false;
    if(p==='getTransform')return ()=>({a:1,b:0,c:0,d:1,e:0,f:0});
    if(p==='createImageData')return ()=>({data:new Uint8ClampedArray(4),width:1,height:1});
    return ()=>{};
  },set:()=>true});
}
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,url:'http://localhost/',
  beforeParse(w){
    w.HTMLCanvasElement.prototype.getContext=function(){ return this.__ctx||(this.__ctx=ctxStub()); };
    w.HTMLCanvasElement.prototype.toDataURL=function(){ return 'data:image/png;base64,iVBORw0KGgo='; };
    w.HTMLCanvasElement.prototype.toBlob=function(cb){ cb&&cb(null); };
    w.addEventListener('error',e=>errors.push('window.error: '+(e.error&&e.error.stack||e.message)));
    w.addEventListener('unhandledrejection',e=>errors.push('rejection: '+e.reason));
    w.process=undefined;
  }});
const w=dom.window;
setTimeout(()=>{
  const ui=w.document.getElementById('ui');
  const txt=(ui?ui.textContent:'').replace(/\s+/g,' ').trim();
  console.log('=== __NS keys:', w.__NS?Object.keys(w.__NS).length:'MISSING');
  if(w.__NS) console.log('=== __NS:', Object.keys(w.__NS).join(','));
  console.log('=== ui text:', txt.slice(0,200));
  console.log('=== boot-ok:', !/BOOT FAILURE|RUNTIME/i.test(txt));
  const seq=[['menu','loadout'],['menu','skills'],['menu','lab'],['menu','stats'],['menu','settings'],['menu','menu']];
  for(const [fn,arg] of seq){
    try{ if(w.__NS&&w.__NS[fn]){ w.__NS[fn](arg); console.log('  '+fn+'("'+arg+'") OK ->', (w.document.getElementById('ui').textContent||'').replace(/\s+/g,' ').trim().slice(0,60)); }
      else console.log('  '+fn+' MISSING'); }catch(e){ errors.push(fn+'("'+arg+'"): '+e.message); console.log('  '+fn+'("'+arg+'") FAILED: '+e.message); }
  }
  // save round-trip through __NS.S accessor
  try{ const S=w.__NS.S; console.log('=== S accessor:', S? ('level='+S.best?.level+' cr='+S.cr):'none'); }catch(e){ errors.push('S: '+e.message); }
  console.log('\n=== ERRORS ('+errors.length+') ===');
  errors.slice(0,10).forEach(e=>console.log(String(e).slice(0,500)+'\n---'));
  process.exit(0);
},3000);
