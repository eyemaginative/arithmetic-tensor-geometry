'use strict';
// Room tickets and the first route are local to the current Meridian session.
const Link7=(()=>{
 const hash=location.hash.match(/^#bay-([0-3])-(\d+)-([01])(?:~([^#]*))?$/);
 const id=hash?Number(hash[1]):0,ticket=hash?.[2]||'';
 const route=Gate.cargo(decodeURIComponent(hash?.[4]||''));
 const send=(kind,charge='',proof=null)=>{
   if(ticket&&window.parent!==window)window.parent.postMessage({atg:'meridian1',n:7,id,ticket,kind,charge,proof},location.origin);
 };
 let paused=false;
 function attach(read,audible){
   const pause=()=>audible(!paused&&!document.hidden);
   window.addEventListener('message',e=>{
     if(e.origin!==location.origin||e.source!==window.parent||!ticket)return;
     if(e.data?.atg==='station-read')send('read',read());
     if(e.data?.atg==='station-pause'){paused=!!e.data.pause;pause()}
   });
   document.addEventListener('visibilitychange',pause);
   window.addEventListener('keydown',e=>{
     if(e.altKey||e.metaKey||e.ctrlKey)return;
     if(paused){e.preventDefault();e.stopImmediatePropagation();return}
     const kind=({KeyY:'leave',KeyM:'chart',KeyI:'read'})[e.code];
     if(kind){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)send(kind,kind==='read'?read():'')}
   },true);
   send('ready');pause();
 }
 return {id,route,send,attach,quiet:hash?.[3]==='1',get paused(){return paused||document.hidden}};
})();
