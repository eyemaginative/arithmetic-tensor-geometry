'use strict';
(async()=>{
 const $=v=>document.getElementById(v),glass=$('glass'),g=glass.getContext('2d'),bay=$('bay'),radio=$('radio');
 let store;try{store=window.localStorage}catch{}
 const book=Archive.open(store,Journey,Wings);
 const world=Journey.create(Wings,book.adapter),p=world.pose,keys=new Set();
 const syncArt=()=>{world.collected=new Set(book.list())};
 syncArt();
 let target=world.bookmark,inside=null,native=null,paused=false,ready=false,walking=false,quiet=false,menu=false,drag=null,bonusWon=false,justWon=false;
 let visit='',phaseNow='',recovered=null;
 const pins={};let incoming=null;let ticket=0,last=0,art=[],t=0,arrowLock=false,playing='',startTime=0;
 let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const tracks=['04_Cross_Current','05_Umbra','06_Relay_Drive','Heliac','Switchback','Parallax','Parallax','Flywheel','Counterflow','Night_Parallax','Signal_Bloom','Phase_Runner','Twin_Wake','Auric_Drive'];
 const pad=n=>String(n).padStart(2,'0'),set=(id,msg)=>{$(id).textContent=msg;};
 const active=()=>!inside&&!books&&!menu&&!document.hidden&&!paused;
 const startRadio=()=>{
   if(!ready||!active()||quiet){radio.pause();return;}
   const name=tracks[target.wing-1];
   if(playing!==name){playing=name;radio.src='Music/'+name+'.mp3';radio.volume=.38;}
   if(radio.paused)radio.play().catch(()=>{});
 };
 const quietUI=()=>{$('mute').innerHTML=(quiet?'Muted':'Audio on')+' <kbd>U</kbd>';};
 const send=(name,value)=>{if(native)native.SendMessage('Meridian',name,value);};
 const sync=()=>send('Place',[p.x,p.z,p.yaw,p.pitch].join(','));
 const clear=()=>{keys.clear();$('sight').hidden=true;press=drag=null;walking=false;send('Steer','0,0,0,0');};
 const photo=()=>{syncArt();send('Lights',world.rooms.map(r=>world.collected.has(r.key)?'2':world.allowed(r)?'1':'0').join(''))};
 const gateText=r=>{const need=world.by.get(r.need);
   return !world.allowed(r)?'Sealed. Recover the '+need.part+' in '+need.name+'.':
   world.wins[r.key]?'Restored. Walk in to replay or aim at the next arch.':
   need?need.part+' online   ·   '+world.wins[need.key]+'   /   Walk through the arch.':
   'Hold W to walk through the arch. Press M to visit another wing.';
 };
 function point(r,warp=false,lock=false){
   target=r;arrowLock=lock;
   if(warp&&!world.allowed(r))return;
   if(warp){visit='';clear();world.place(r);sync();}else if(lock){world.face(r);sync();}
   set('position','WING '+pad(r.wing)+'   /   '+r.title.toUpperCase()+'     ·     '+r.list.toUpperCase()+'  '+pad(r.id+1));
   set('title',r.name);set('info',gateText(r));$('go').innerHTML=(world.allowed(r)?'Walk in':'Find part')+' <kbd>Enter</kbd>';
   startRadio();
 }
 const adjacent=d=>{clear();const i=target.at+d;if(i<0||i>=world.rooms.length){openMap();return;}point(world.rooms[i],false,true);};
 function go(){
   if(!active()||!ready)return;
   if(!world.allowed(target)){let needed=target;while(!world.allowed(needed))needed=world.by.get(needed.need);point(needed,true);return;}
   world.face(target);sync();walking=true;arrowLock=true;startRadio();set('info','Walking to '+target.name+'   ·   Move or press Esc to stop.');
 }
 function visitWing(phase){
   disconnect();
   const door=world.by.get(phase==='array'?'11-0':'12-0');
   point(door,true); visit=phase;
   set('info','Lost Convoy    /    '+(phase==='array'?'Recover the missing coordinates':'Route both ships')+'    ·    Enter to board');
   $('go').innerHTML='Continue mission <kbd>Enter</kbd>';
 }
 function enter(r){
   if(!active()||!ready)return;
   if(visit && r.key!==(visit==='array'?'11-0':'12-0')){visit='';recovered=null}
   if(visit)r=world.by.get('13-0');
   if(!world.allowed(r)){clear();p.x=2.4;sync();point(r);return;}
   clear();inside=r;bonusWon=justWon=false;world.save(r);radio.pause();ticket++;
   $('walk').hidden=true;$('inside').hidden=false;
   set('current','R'+r.wing+'   /   '+r.name);
   const last=world.previous(r);
   const prev=world.by.get(r.need)||(world.wins[last.key]?last:null);
   incoming=prev;$('pin').hidden=!prev;
   $('pin').innerHTML=(pins[r.key]?'Compare':'Pin')+' <kbd>I</kbd>';
   set('chip',prev?prev.part+' installed   ·   '+world.wins[prev.key]:r.list==='Studio'?'Free experimentation':'Meridian   /   '+r.title);
   $('out').innerHTML='Gallery <kbd>Y</kbd>';
   $('badge').hidden=false;set('badge','Entering '+r.name+'…');
   const mission=visit||(r.key==='13-0'?'brief':'');
   phaseNow=mission;visit='';
   if(mission){
     const phase=mission==='brief'?'Distress beacon':mission==='array'?'Recovery Array':'Star Switchyard';
     set('current','R13   /   The Lost Convoy');set('chip',phase+'   ·   Expedition');
     $('pin').hidden=true;
     bay.src='Bay13.html#bay-0-'+ticket+'-'+Number(quiet)+'~'+mission;
     startTime=performance.now();return;
   }
   const slug=r.key==='7-3'?'Loft':'Bay'+r.wing;
   const cargo=(r.wing===8||r.wing===9||r.wing===10||r.wing===11||r.wing===12||r.wing===13||r.wing===14)&&r.need?'~'+encodeURIComponent(world.wins[r.need]||''):r.wing===7&&r.id>0?'~'+encodeURIComponent(world.wins['7-0']||''):'';
   bay.src=slug+'.html#bay-'+r.id+'-'+ticket+'-'+Number(quiet)+cargo;startTime=performance.now();
 }
 function reading(msg){
   if(!inside||!incoming||menu||!msg)return;
   const prev=pins[inside.key];
   if(!prev){
     pins[inside.key]=msg;set('chip','Reading pinned. Change the instrument, then press I to compare.');
     $('pin').innerHTML='Compare <kbd>I</kbd>';bay.contentWindow.focus();return;
   }
   set('power',incoming.part+'   /   '+inside.name);
   set('then',prev);set('now',msg);$('memo').hidden=false;
   bay.contentWindow.postMessage({atg:'station-pause',pause:true},location.origin);$('dismiss').focus();
 }
 function dismiss(){
   $('memo').hidden=true;
   if(inside){bay.contentWindow.postMessage({atg:'station-pause',pause:false},location.origin);bay.contentWindow.focus();}
 }
 $('pin').onclick=()=>bay.contentWindow.postMessage({atg:'station-read'},location.origin);
 $('repin').onclick=()=>{if(inside)pins[inside.key]=$('now').textContent;dismiss();};
 $('dismiss').onclick=dismiss;
 const disconnect=()=>{
   clear();inside=null;$('inside').hidden=true;$('badge').hidden=true;bay.removeAttribute('src');$('walk').hidden=false;
   window.focus();startRadio();
 };
 function leave(){
   if(!inside)return;
   const old=inside,won=justWon;
   disconnect();
   if(won){
     const r=world.next(old);p.x=.3;p.z=old.z+.38;p.pitch=.01;
     if(old.key==='7-2'){p.x=-1.62;p.z=old.z-2.5}
     point(r,false,true);
     if(old.key==='7-2'){p.pitch=-.185;sync()}
     set('info',old.key==='7-2'?'Tensegrity seal installed. Hold W to cross the span into Basis Loft.':'Recovered '+old.part+'   ·   Hold W for '+r.name+'.');
   }else point(old,true);
 }
 function jump(r){
   if(!world.allowed(r)){set('caption',gateText(r));return;}
   if(inside===r){closeMap();return;}
   if(inside)disconnect();closeMap();point(r,true);
 }
 function selectWing(n){
   const list=world.groups[n-1];$('rooms').replaceChildren();
   [...$('wings').children].forEach((b,i)=>b.classList.toggle('selected',i===n-1));
   set('caption','Select an open room to arrive outside its door. Leaving a puzzle clears its unfinished moves. Each wing has its own starting room.');
   for(const r of list){
     const b=document.createElement('button'),note=document.createElement('small'),taken=world.wins[r.key];
     b.textContent=pad(r.id+1)+'   '+r.name+'  ';
     note.textContent=r.key==='7-3'?(world.allowed(r)?'Balance the Prism · B inside':'Balance the Prism · Needs seal'):taken?'✓ '+r.part:!world.allowed(r)?'Needs '+world.by.get(r.need).part:r.list==='Studio'?'Free play':r.list+'   ·   Open';
     b.className=!world.allowed(r)?'sealed':taken?'done':'';
     b.appendChild(note);b.onclick=()=>jump(r);$('rooms').appendChild(b);
   }
 }
 function openMap(){
   if(!ready||menu)return;
   clear();menu=true;radio.pause();$('chart').hidden=false;
   if(inside)bay.contentWindow.postMessage({atg:'station-pause',pause:true},location.origin);
   set('count',Object.keys(world.wins).length+' / '+world.rooms.filter(r=>r.list!=='Studio').length+' RESTORED   ·   '+world.rooms.length+' ROOMS');
   set('save',book.persistent?'Progress and cards autosave here. Press P in the gallery to export.':'Browser storage unavailable. Unlocks last for this visit.');
   $('wings').replaceChildren();
   for(const w of Wings){const b=document.createElement('button');b.textContent='R'+w.n+'   '+w.title;b.onclick=()=>selectWing(w.n);$('wings').appendChild(b);}
   selectWing((inside||target).wing);$('close').focus();
 }
 function closeMap(){
   menu=false;$('chart').hidden=true;
   if(inside){bay.contentWindow.postMessage({atg:'station-pause',pause:false},location.origin);bay.contentWindow.focus();}
   startRadio();
 }
 addEventListener('message',ev=>{
   const d=ev.data;
   if(ev.origin!==location.origin||!inside||ev.source!==bay.contentWindow||d?.atg!=='meridian1'||d.n!==inside.wing||d.id!==inside.id||d.ticket!==String(ticket))return;
   if(d.kind==='ready'){$('badge').hidden=true;if(!menu)bay.contentWindow.focus();}
   if(d.kind==='read')reading(d.charge);
   if(d.kind==='mute'){quiet=d.charge==='1';quietUI();}
   if(inside.key==='13-0'&&!justWon){
     if(menu&&['to-array','to-yard','cleared'].includes(d.kind))return;
     if(d.kind==='to-array'&&phaseNow==='brief'){recovered=null;visitWing('array');return}
     if(d.kind==='to-yard'&&phaseNow==='array'&&Relay.recover(d.proof)){recovered=d.proof.slice();visitWing('yard');return}
     if(d.kind==='cleared'&&(phaseNow!=='yard'||!recovered||!Array.isArray(d.proof)||d.proof.length!==3))return;
   }
   if(d.kind==='bonus'&&!bonusWon&&Array.isArray(d.proof)&&d.proof.length===(inside.key==='14-6'?4:inside.key==='13-6'?4:inside.key==='12-6'?4:inside.key==='11-6'?4:inside.key==='10-6'?3:2)){
     const [a,b]=d.proof;
     const ok=inside.key==='14-6'?!!Golden.receipt(6,d.proof):inside.key==='13-6'?!!Relay.receipt(6,d.proof):inside.key==='12-6'?!!Yard.receipt(6,d.proof):inside.key==='11-6'?!!Recovery.receipt(6,d.proof):inside.key==='10-6'?!!Probe.receipt(6,d.proof):inside.key==='9-6'?!!Forge.receipt(6,d.proof):inside.key==='7-3'&&Number.isInteger(a)&&Number.isInteger(b)&&a>=105&&a<=175&&a%5===0&&b>=6&&b<=14&&Gate.balance(a,b).balanced;
     if(ok){bonusWon=true;cab.award(inside,book.list().includes(inside.key));photo()}
   }
   if(d.kind==='cleared'&&!justWon){
     const replay=!!world.wins[inside.key];
     const payload=inside.wing===14?Golden.receipt(inside.id,d.proof):inside.wing===13?Relay.receipt(inside.id,inside.id===0?[...recovered,...d.proof]:d.proof):inside.wing===12?Yard.receipt(inside.id,d.proof):inside.wing===11?Recovery.receipt(inside.id,d.proof):inside.wing===10?Probe.receipt(inside.id,d.proof):inside.wing===9?Forge.receipt(inside.id,d.proof):inside.wing===8?Repair.receipt(inside.id,d.proof):inside.wing===7?Gate.receipt(inside.id,d.proof,world.wins['7-0']):d.charge;
     if(!payload||!world.award(inside,payload))return;
     justWon=true;cab.award(inside,replay);photo();set('chip','Recovered '+inside.part+'    /    '+world.wins[inside.key]);
     $('out').innerHTML='Walk onward <kbd>Y</kbd>';
   }
   if(d.kind==='leave')leave();if(d.kind==='chart')openMap();
 });
 $('map').onclick=$('chartOpen').onclick=openMap;$('close').onclick=closeMap;$('out').onclick=leave;
 $('prev').onclick=()=>adjacent(-1);$('next').onclick=()=>adjacent(1);$('resume').onclick=()=>jump(world.bookmark);
 $('go').onclick=go;$('mute').onclick=()=>{quiet=!quiet;quietUI();startRadio()};
 addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(!$('memo').hidden){if(e.code==='Escape'||e.code==='KeyI'){dismiss();e.preventDefault();}return;}
   if(e.code==='KeyM'||e.code==='Escape'&&menu){if(!e.repeat)menu?closeMap():openMap();e.preventDefault();return;}
   if(menu)return;
   if(inside){if(e.code==='KeyY')leave();else if(e.code==='KeyI')$('pin').onclick();else if(e.code!=='Tab')bay.contentWindow.focus();return;}
   if(!ready||e.code==='Tab'||e.code==='Enter'&&['A','BUTTON'].includes(document.activeElement?.tagName)&&document.activeElement.matches(':focus-visible'))return;
   if(!/^Key[WASDFJLU]$|^Arrow(Left|Right)$|^Shift(Left|Right)$|^(Escape|Enter)$/.test(e.code))return;
   e.preventDefault();if(e.repeat)return;
   if(e.code==='KeyU'){$('mute').onclick();return;}
   startRadio();document.activeElement?.blur?.();
   if(e.code==='Enter')return go();
   if(e.code==='ArrowLeft'||e.code==='ArrowRight')return adjacent(e.code==='ArrowLeft'?-1:1);
   if(e.code==='KeyF'){clear();point(target,false,true);return;}
   if(e.code==='Escape'){clear();point(world.closest());return;}
   if(!e.code.startsWith('Shift'))walking=false;
   keys.add(e.code);
 });
 addEventListener('keyup',e=>keys.delete(e.code));
 addEventListener('blur',clear);addEventListener('pagehide',()=>{paused=true;clear();startRadio();});
 addEventListener('pageshow',()=>{paused=false;startRadio();});
 document.addEventListener('visibilitychange',()=>{clear();startRadio();});
 let lens=1,studyLens=1,press=null,books=false;
 const choose=(x,y)=>Optics.target(world,x,y,innerWidth,innerHeight,lens,!!native);
 const zoomText=()=>{set('mag',Math.round(lens*100)+'%');send('Zoom',String(studyMode?studyLens:lens));if(studyMode&&!native)updateStudy()};
 function showBook(which,room){
   if(!active()||studyMode||!ready||books)return;
   clear();books=true;$('sight').hidden=true;$('walk').inert=true;cab.open(which,room)
 }
 function exitBook(){
   books=false;$('walk').inert=false;$('vault').hidden=true;glass.focus();startRadio()
 }
 const cab=Cabinet(book,world,exitBook);
 $('cards').onclick=()=>showBook('cards');$('profile').onclick=()=>showBook('profile');
 addEventListener('keydown',e=>{
  if(books){
    if(e.code==='Escape'){e.preventDefault();exitBook()}
    cab.key(e);
    if(e.code==='Tab'){
     let nodes=[...$('vault').querySelectorAll('button:not(:disabled),select:not(:disabled),input:not([hidden]),summary')],last=nodes[nodes.length-1];
     if(e.shiftKey&&document.activeElement===nodes[0]){e.preventDefault();last.focus()}
     else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();nodes[0].focus()}
    }
    e.stopImmediatePropagation();return
  }
  if(e.ctrlKey||e.metaKey||e.altKey||!active()||!ready)return;
  if((e.code==='Digit0'||e.code==='Numpad0')){
    if(studyMode)studyLens=1;else lens=1;zoomText();e.preventDefault();e.stopImmediatePropagation()
  }
  if(!studyMode&&(e.code==='KeyC'||e.code==='KeyP')){
    e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)showBook(e.code==='KeyC'?'cards':'profile')
  }
 },true);
 addEventListener('wheel',e=>{
  if(!active()||!ready||e.ctrlKey||e.metaKey||!e.deltaY)return;
  hint.hidden=true;
  e.preventDefault();
  if(studyMode)studyLens=Optics.zoom(studyLens,e,1.74);else lens=Optics.zoom(lens,e);
  zoomText()
 },{passive:false});
 glass.onpointerdown=e=>{
  if(!active()||!ready||studyMode||e.button!==0)return;
  walking=false;startRadio();press=[e.clientX,e.clientY];drag=press;glass.setPointerCapture(e.pointerId);
 };
 const hint=$('sight');
 glass.onpointermove=e=>{
   if(!active()||studyMode)return;
   if(!drag){
      let hit=choose(e.clientX,e.clientY);glass.style.cursor=hit?'pointer':'grab';
      hint.hidden=!hit;
      if(hit){hint.textContent=hit.machine?'ATG ART  ·  '+hit.r.name:'Inspect  ·  '+hit.r.name;hint.style.left=Math.max(12,Math.min(innerWidth-270,e.clientX+17))+'px';hint.style.top=Math.min(innerHeight-54,e.clientY+19)+'px'}return
   }
   hint.hidden=true;
   if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<4)return;
   press=null;p.yaw+=(e.clientX-drag[0])*.0038;p.pitch=Math.min(.33,Math.max(-.33,p.pitch-(e.clientY-drag[1])*.0021));drag=[e.clientX,e.clientY];arrowLock=false;sync();
 };
 glass.onpointerleave=()=>hint.hidden=true;
 glass.onpointerup=e=>{
  if(press&&e&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<5){
    let hit=choose(e.clientX,e.clientY);hint.hidden=true;
    if(hit){if(hit.machine)showBook('cards',hit.r);else examine(hit.r)}
  }
  drag=press=null
 };
 glass.onlostpointercapture=glass.onpointercancel=()=>{press=drag=null;hint.hidden=true;};
 function resize(){
   const scale=Math.min(devicePixelRatio||1,1920/innerWidth,1350/innerHeight);
   glass.width=Math.round(innerWidth*scale);glass.height=Math.round(innerHeight*scale);if(ready&&studyMode&&!native)updateStudy();
 }
 addEventListener('resize',resize);resize();
 // Gallery only. Pause walking and retain the precise return position.
 let studyMode=false;
 const forms=[
   null,
   ['The shared diagonal','Find the two bright tips on opposite corners. Label each axis 0 and 1. Where on the cube do all three indices agree?'],
   ['The shadow prism','Look along the three parallel edges. Turn the prism until the triangular faces overlap. How narrow can you make its shadow?'],
   ['Three-way relay','Find the three white nodes on the inner triangle. Isolate one in your mind. The capacities of the two links crossing that cut limit what can reach it.'],
   ['Conjugate stars','Each tip has a partner directly opposite it. A half-turn can swap the two colors. What stays the same when you exchange the two conjugate readings?'],
   ['Nine branches','Follow one of three branches to its three tips. Each residue modulo 3 has three lifts modulo 9. An extra equation can rule some of them out.'],
   ['The three receivers','Find the ring with eight marks and the one with nine. They measure remainders. The third ring represents the ordinary real value of the same signal.'],
   ['The suspended prism','Find three brass struts. None touches another. Two triangles and three crossing ties connect their six tips. Rotate it until the upper triangle seems to float.'],
   ['The index wheel','Follow the eighteen teeth. Nine are set with blue jewels. When does a single broken tooth return to its seat?'],
   ['The product lattice','Trace four feeds to seven jewels. One product can supply several output ports. Can you spot two paths that share a source?'],
   ['The prime antenna','From the tip to the base, count two, three, five and seven jewels. Each ring has a prime number of positions. How many clicks before all four return to their starting positions if each advances one step per click?'],
   ['The receiving array','Look across the two offset grids. From which angle do the rows coincide? A second instrument is useful when it sees what the first one misses.'],
   ['The braided switchyard','Follow either rail to its starting point. At an apparent crossing, turn the seal sideways. Which rail passes in front?'],
   ['The antipodal cage','Find the two ends of the bright diameter. The navigation map gives them the same address. Can you follow a path to the other side?'],
   ['The golden network','Turn the twelve stars. Each has five neighbors. Find a pair of opposite stars. Can any neighbor see both at once?']
 ];
 const overlay=$('study'),inspect=$('observe'),spinButton=$('study-spin');
 let studyTarget=null,spin=false,angle=0,tilt=0,dragStudy=null,priorFocus=null;
 function setSpin(enable){
   spin=enable;
   spinButton.setAttribute('aria-pressed',String(spin));
   spinButton.innerHTML=(spin?'Pause':'Spin')+' <kbd>Space</kbd>';
 }
 function updateStudy(){
    angle%=360;tilt%=360;
    if(!native){
      const w=glass.width,h=glass.height,x=w/2,y=h*.445;
      const bg=g.createRadialGradient(x,y,2,x,y,h*.77);bg.addColorStop(0,'#143d56');bg.addColorStop(.56,'#081525');bg.addColorStop(1,'#020619');
      g.fillStyle=bg;g.fillRect(0,0,w,h);Prints.solid(g,studyTarget.wing>=10&&!world.collected.has(studyTarget.key)?Prints.seal(studyTarget):studyTarget,x,y,Math.min(w*.33,h*.30)*studyLens,.43+angle*.01745,-.33+tilt*.01745);
      return
    }
    send('Inspect',[studyTarget.at,angle.toFixed(2),tilt.toFixed(2),0].join(','));
 }
 function resetView(){
   angle=tilt=0;studyLens=1;zoomText();setSpin(false);updateStudy();
 }
 function examine(r=target){
   if(!ready||!active()||studyMode)return;
   clear();studyTarget=r;studyMode=true;priorFocus=document.activeElement;
   const form=forms[studyTarget.wing],state=(world.collected?.has(studyTarget.key)||world.wins[studyTarget.key])?'RESTORED':world.allowed(studyTarget)?'ONLINE':'SEALED';
   set('study-where','R'+studyTarget.wing+'   /   BAY '+pad(studyTarget.id+1)+'   /   '+studyTarget.name+'   /   '+state);
   set('study-name',form[0]);set('study-text',form[1]);
   $('walk').classList.add('study');$('walk').inert=true;overlay.hidden=false;
   resetView();$('study-exit').focus();startRadio();
 }
 function endDrag(e){
    if(!dragStudy||e&&e.pointerId!==dragStudy.id)return;
    dragStudy=null;overlay.removeAttribute('dragging');
 }
 function exitStudy(){
   if(!studyMode)return;
   endDrag();setSpin(false);clear();
   send('Inspect','-1,0,0,0');sync();
   $('walk').inert=false;$('walk').classList.remove('study');
   overlay.hidden=true;studyMode=false;zoomText();
   if(priorFocus?.tagName==='BUTTON')priorFocus.focus();
   else glass.focus();
 }
 inspect.onclick=()=>examine();
 $('study-exit').onclick=exitStudy;
 $('study-reset').onclick=resetView;
 spinButton.onclick=()=>setSpin(!spin);
 overlay.onpointerdown=e=>{
   if(!studyMode||e.target.closest('button')||dragStudy||e.button!==0)return;
   e.preventDefault();overlay.setPointerCapture(e.pointerId);
   dragStudy={id:e.pointerId,x:e.clientX,y:e.clientY};
   overlay.setAttribute('dragging','');setSpin(false);
 };
 overlay.onpointermove=e=>{
   if(!studyMode||dragStudy?.id!==e.pointerId)return;
   angle+=(e.clientX-dragStudy.x)*.52;tilt+=(e.clientY-dragStudy.y)*.52;
   dragStudy.x=e.clientX;dragStudy.y=e.clientY;updateStudy();
 };
 overlay.onpointerup=overlay.onpointercancel=overlay.onlostpointercapture=endDrag;
 addEventListener('blur',()=>endDrag());
 addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.code==='KeyG'&&ready&&active()&&!studyMode){
     e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)examine();return;
   }
   if(!studyMode)return;
   e.stopImmediatePropagation();
   if(e.code==='Tab'){
     const b=[$('study-exit'),spinButton,$('study-reset')];
     const i=b.indexOf(document.activeElement);
     e.preventDefault();b[(i+(e.shiftKey?2:1))%3].focus();return;
   }
   if(e.code==='Enter')return;
   e.preventDefault();
   if(e.code.startsWith('Arrow')){
     const d=e.shiftKey?20:6;
     setSpin(false);
     angle+=e.code==='ArrowRight'?d:e.code==='ArrowLeft'?-d:0;
     tilt+=e.code==='ArrowDown'?d:e.code==='ArrowUp'?-d:0;
     updateStudy();return;
   }
   if(e.repeat)return;
   if(e.code==='Escape'||e.code==='KeyG')exitStudy();
   if(e.code==='KeyR')resetView();
   if(e.code==='Space')setSpin(!spin);
   if(e.code==='KeyU')$('mute').onclick();
 },true);

 let tick=0;
 function step(now){
   requestAnimationFrame(step);
   const dt=Math.min(.075,Math.max(0,(now-last)/1000));last=now; if(studyMode){if(spin&&!document.hidden){angle=(angle+dt*21)%360;updateStudy();}return;}
   if(!active()){if(inside&&!$('badge').hidden&&now-startTime>12000)set('badge','Still loading. Press Y to leave or try the individual game in Practice.');return;}
   const k=name=>Number(keys.has(name)),speed=k('ShiftLeft')||k('ShiftRight');
   const forward=walking?1:k('KeyW')-k('KeyS'),side=k('KeyD')-k('KeyA'),rot=k('KeyL')-k('KeyJ');
   if(rot||side||forward||walking)hint.hidden=true;
   if(rot||side||forward<0)arrowLock=false;
   if(walking){world.face(target);if(native)sync();}
   if(native)send('Steer',[forward,side,rot,speed].join(','));else world.move(forward,side,rot,dt,speed);
   const r=world.contact();
   if(r&&(forward||side||walking)){enter(r);return;}
   if(!arrowLock&&target!==world.closest())point(world.closest());
   if(arrowLock&&world.closest()===target&&!walking)arrowLock=false;
   if(target.key==='7-2'&&!world.wins['7-2']&&p.z>=target.z+1.52)
     set('info','Bridge retracted. Face the third arch with F and restore the Tensegrity seal.');
   if(!reduced)t+=dt;
   if(!native&&(now-tick>29||forward||rot||side||drag)){
     tick=now;drawMeridian(g,glass.width,glass.height,world,target,art,t,lens);
   }
 }
 try{
   const initial=location.hash.match(/^#(14|13|12|11|10|[1-9])$/);
   // A shared wing selects its first door. Keep every earned item in the same save.
   const entry=Number(initial?.[1] || location.hash!=='#resume' && document.documentElement?.dataset?.wing || 0);
   const slug=({7:'tensegrity',8:'repair-bay',9:'circuit-forge',10:'deep-sky-probe',11:'recovery-array',12:'star-switchyard',13:'antipode-relay',14:'golden-network'})[entry];
   const fallback=$('lighter')?.querySelector?.('a');
   if(entry && world.groups[entry-1]){
     if(fallback)fallback.href=document.getElementById('unity').dataset?.edition==='2d' ? (slug ? slug+'/' : './#'+entry) : 'gallery.html#'+entry;
     if(initial && slug && document.getElementById('unity').dataset?.edition==='3d' && document.baseURI && window.history?.replaceState){
       // Keep the Unity shell in place. The explicit base keeps all asset URLs stable.
       try{window.history.replaceState(window.history.state,'',new URL(slug+'/'+location.search,document.baseURI).href)}catch{}
     }
     point(world.groups[entry-1][0],true);
   }
   if(!window.startMeridianUnity&&document.getElementById('unity').dataset?.edition==='3d')throw Error('Missing Unity startup script');
   if(window.startMeridianUnity){
     $('unity').hidden=false;
     window.meridianPose=(x,z,yaw,pitch)=>{if(active()&&ready&&!studyMode)Object.assign(p,{x,z,yaw,pitch});};
     native=await window.startMeridianUnity($('unity'),s=>set('badge',s));
     send('Layout',world.rooms.map(r=>r.wing===14?'E':r.wing===13?'D':r.wing===12?'C':r.wing===11?'B':r.wing===10?'A':String(r.wing)).join(''));sync();photo();send('Motion',reduced?'0':'1');
   }else{
     art=await Promise.all(['FirstLight','Eclipse','Aurelia','Binary','Orbit','Meridian','DeepField','Helix','Corona','Nadir','Array','Junction','Umbriel','Auric'].map(async (a,i)=>{
      const pic=new Image();pic.src=["../shared-index-workshop/FirstLight.png", "../eclipse-gantry/Eclipse.png", "../relay-foundry/Aurelia.png", "../twin-observatories/Binary.png", "../branching-lift/Orbit.png", "../three-receivers/Meridian.png", "../shared-index-workshop/DeepField.png", "Helix.png", "Corona.png", "Nadir.png", "Array.png", "Junction.png", "Umbriel.png", "Auric.png"][i];
      await pic.decode();return pic;
     }));
     await document.fonts.ready;
   }
   $('badge').hidden=true;ready=true;point(target);requestAnimationFrame(step);
 }catch(e){$('lighter').hidden=false;$('badge').hidden=false;
   set('badge',window.startMeridianUnity?'Could not open the 3D gallery. Try the 2D gallery or Three Receivers below.':'The gallery could not load. Check your connection or play Three Receivers below.');
   console.error('Meridian startup',e);}
})();
