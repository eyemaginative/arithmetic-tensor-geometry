'use strict';
// Room identities survive insertion of new wings. The physical order is a separate concern.
const Journey=(()=>{
 const pack=['Inverter','Delay spool','72 coil','18 coil','27 coil','7 coil','3 coil','16 coil','24 coil','27 coil','32 coil','18 coil','11 coil','45 coil','Patrol tuner'];
 const slots=[[4,0],[6,0],[8,12],[5,8],[7,8],[7,8]];
 function create(wings,storage){
  const rooms=[],by=new Map(),key='atg.meridian.routes.v1',wins={},gap=8;
  const groups=wings.map(w=>{
   const [main,extra]=slots[w.n-1]||[w.main,w.extra||0];
   return w.names.map((name,j)=>{
     const lab=w.n===3&&j===8,rank=w.n===3&&j>8?j-1:j;
     const list=lab||rank>=main+extra&&w.n!==1?'Studio':rank<w.main?'Voyage':'Night';
     const room={wing:w.n,id:j,key:w.n+'-'+j,name,hue:w.hue,title:w.title,list,
      part:w.n===14?['Star fix','Split meter','Clock key','Null print','Fifth copy','Aster core','Atlas print'][j]:w.n===13?['Echo prism','Difference dial','Spare feed','Side marker','Compass','Flight record','Loom print'][j]:w.n===12?['Reverse lever','Predictor','Return gauge','Fuel meter','Twin clock','Orbit counter','Orbit print'][j]:w.n===11?['Split lens','Norm dial','Depth lock','Twin feed','Survey grid','Phase switch','Array print'][j]:w.n===10?['Prism filter','Tail gauge','Phase comb','Fine receiver','Depth comparator','Order lens','Atlas print'][j]:w.n===9?['Split bus','Polarity fork','Twin coupler','Cancellation ring','Recursion lens','Transport compass','Octant print'][j]:w.n===8?['Nine-tooth rack','Depth gauge','Return gear','Phase memory','Flight recorder','Open bench'][j]:w.n===7?['Signal lens','Pulse splitter','Tensegrity seal','Basis bench'][j]:w.n===6?pack[j]:(w.role+' '+String(j+1).padStart(2,'0')),need:null};
     by.set(room.key,room);return room;
   });
  });
  for(const [section,wing] of [...groups.slice(0,6).flatMap(g=>[['Voyage',g],['Night',g]]),...groups.slice(0,6).reverse().map(g=>['Studio',g]),...groups.slice(6).reverse().flatMap(g=>[['Voyage',g],['Night',g],['Studio',g]])]){
    let last=null;
    for(const r of (section==='Studio'&&wing[0].wing===6?wing.slice().reverse():wing))if(r.list===section){
      if(section==='Night'&&!last)last=wing.filter(a=>a.list==='Voyage').slice(-1)[0];
      r.need=section==='Studio'?null:last?.key||null;
      if(r.wing===6&&r.id===16)r.need='6-14';
      if(r.wing===14&&r.id===6)r.need='14-5';
      if(r.wing===13&&r.id===6)r.need='13-5';
      if(r.wing===12&&r.id===6)r.need='12-5';
      if(r.wing===11&&r.id===6)r.need='11-5';
      if(r.wing===10&&r.id===6)r.need='10-5';
      if(r.wing===9&&r.id===6)r.need='9-5';
      if(r.wing===8&&r.id===5)r.need='8-4';
      if(r.wing===7&&r.id===3)r.need='7-2';
      r.at=rooms.length;r.z=gap*r.at;rooms.push(r);last=r;
    }
  }
  const next=r=>rooms[(r.at+1)%rooms.length];
  let bookmark=by.has('14-0')?'14-0':by.has('13-0')?'13-0':by.has('12-0')?'12-0':by.has('11-0')?'11-0':by.has('10-0')?'10-0':by.has('9-0')?'9-0':by.has('8-0')?'8-0':by.has('7-0')?'7-0':'6-0',persistent=false;
  try{
    const old=JSON.parse(storage.getItem(key)||'{}');
    for(const r of rooms){
      const a=old.wins?.[r.key];
      if(r.list!=='Studio'&&typeof a==='string'&&a.length&&a.length<70&&(!r.need||wins[r.need]))wins[r.key]=a;
    }
    if(by.has(old.place)&&(!by.get(old.place).need||wins[by.get(old.place).need]))bookmark=old.place;
    persistent=true;
  }catch{}
  const allowed=r=>!r.need||!!wins[r.need];
  function save(r){
    if(!allowed(r))return;
    bookmark=r.key;
    try{
      // Preserve independent completed rooms if another tab just saved.
      const old=JSON.parse(storage.getItem(key)||'{}');
      for(const a of rooms)if(!wins[a.key]&&a.list!=='Studio'&&typeof old.wins?.[a.key]==='string'&&old.wins[a.key].length<70&&allowed(a))wins[a.key]=old.wins[a.key];
      storage.setItem(key,JSON.stringify({wins,place:r.key}));persistent=true;
    }catch{persistent=false;}
  }
  function award(r,charge){
   if(!r||!allowed(r)||r.list==='Studio'||typeof charge!=='string'||!charge.trim())return false;
   wins[r.key]=charge.slice(0,64);save(allowed(next(r))?next(r):r);return true;
  }
  const previous=r=>rooms[(r.at+rooms.length-1)%rooms.length];
  const pose={x:0,z:0,yaw:0,pitch:.015};
  const face=r=>{pose.yaw=Math.atan2(4.25-pose.x,r.z-pose.z);pose.pitch=.015;};
  const place=r=>{pose.x=-2.25;pose.z=r.z-1.24;face(r);};
  const closest=()=>rooms[Math.max(0,Math.min(rooms.length-1,Math.round(pose.z/gap)))];
  const contact=()=>{const r=closest();return pose.x>=3.41&&Math.abs(pose.z-r.z)<1.58?r:null;};
  function move(forward,strafe,turn,dt,sprint){
   const p=pose,d=Math.min(.09,dt),a=p.yaw+=turn*1.66*d,s=d*(sprint?7.9:4.1)/Math.max(1,Math.hypot(forward,strafe));
   p.x=Math.min(3.52,Math.max(-3.6,p.x+(forward*Math.sin(a)+strafe*Math.cos(a))*s));
   p.z=Math.min(rooms[rooms.length-1].z+3.58,Math.max(-3.58,p.z+(forward*Math.cos(a)-strafe*Math.sin(a))*s));
   const span=by.get('7-2');
   if(span&&!wins[span.key])p.z=Math.min(p.z,span.z+1.54);
   return contact();
  }
  place(by.get(bookmark));
  return {rooms,groups,by,wins,award,allowed,next,previous,save,pose,face,place,closest,contact,move,get bookmark(){return by.get(bookmark)},get persistent(){return persistent}};
 }
 return {create,pack};
})();
if(typeof module!=='undefined')module.exports=Journey;
