// Shared lens for the instrument canvas and its hit surface. Keep HUD and inputs registered.
'use strict';
(()=>{
 if(typeof document.querySelector!=='function')return;
 const surface=document.getElementById('stage')||document.getElementById('board')||document.querySelector('canvas');
 if(!surface?.style||!surface?.getBoundingClientRect)return;
 let zoom=1,tx=0,ty=0,pan=null;
 const control=document.createElement('button');
 control.type='button';control.title='Return to 100% (0). Middle-drag to pan.';
 control.style.cssText='position:fixed;bottom:8px;right:10px;opacity:.85;z-index:5000;background:#06162def;color:#98fff2;font:14px monospace;border:1px solid #ebbb7a;border-radius:8px;padding:9px 14px;cursor:pointer;display:none';
 document.body.appendChild(control);
 function paint(){
  const lim=(n,w)=>Math.max(-w,Math.min(w,n));
  tx=lim(tx,Math.max(0,zoom-1)*surface.offsetWidth*.5);ty=lim(ty,Math.max(0,zoom-1)*surface.offsetHeight*.5);
  surface.style.transformOrigin='50% 50%';surface.style.transform=zoom===1?'':'translate('+tx+'px,'+ty+'px) scale('+zoom+')';
  control.style.display=zoom===1?'none':'block';control.textContent=Math.round(zoom*100)+'%  ·  Reset  0'
 }
 const home=()=>{zoom=1;tx=ty=0;paint();surface.focus?.({preventScroll:true})};control.onclick=home;
 addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.deltaY)return;
  e.preventDefault();
  const q=surface.getBoundingClientRect(),f=e.deltaMode===1?18:e.deltaMode===2?300:1;
  const s=Math.max(.7,Math.min(2.75,zoom*Math.exp(-Math.max(-180,Math.min(180,e.deltaY*f))*.00155)));
  const u=s/zoom-1;tx+=(q.left+q.width/2-e.clientX)*u;ty+=(q.top+q.height/2-e.clientY)*u;zoom=s;paint();
 },{capture:true,passive:false});
 addEventListener('keydown',e=>{if((e.code==='Digit0'||e.code==='Numpad0')&&!e.ctrlKey&&!e.metaKey){e.stopImmediatePropagation();e.preventDefault();home()}},true);
 addEventListener('pointerdown',e=>{if(e.button!==1||zoom<=1)return;pan=[e.clientX-tx,e.clientY-ty];e.preventDefault();e.stopImmediatePropagation()},true);
 addEventListener('pointermove',e=>{if(!pan)return;tx=e.clientX-pan[0];ty=e.clientY-pan[1];e.stopImmediatePropagation();paint()},true);
 for(let name of ['pointerup','pointercancel','blur'])addEventListener(name,()=>pan=null,true);
 addEventListener('resize',paint);
})();
