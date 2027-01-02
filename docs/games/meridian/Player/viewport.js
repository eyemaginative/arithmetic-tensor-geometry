'use strict';
(()=>{
 if(typeof document.querySelector!=='function'||document.querySelector('[data-network]')||typeof Optics==='undefined'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const sky=document.createElement('canvas'),ctx=sky.getContext('2d');
 sky.setAttribute('aria-hidden','true');sky.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;opacity:.6;z-index:1;mask-image:linear-gradient(to bottom,transparent 12%,#000 22%,#000 35%,transparent 47%)';
 document.body.appendChild(sky);
 const resize=()=>{sky.width=innerWidth;sky.height=innerHeight};resize();addEventListener('resize',resize);
 let stamp=0;
 function render(now){
   if(now-stamp>50&&!document.hidden){
    ctx.clearRect(0,0,sky.width,sky.height);Optics.drift(ctx,sky.width,sky.height,now*.001);stamp=now
   }requestAnimationFrame(render)
 }
 requestAnimationFrame(render)
})();
