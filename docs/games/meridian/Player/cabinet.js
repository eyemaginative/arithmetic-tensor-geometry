'use strict';
function Cabinet(book,world,close){
 const $=id=>document.getElementById(id),all=Prints.catalog(world),lookup=new Map(all.map(r=>[r.key,r]));
 const panel=$('vault'),body=$('cabBody'),p=book.current();
 let pick=book.list().slice(-1)[0]||'14-0',model=false,notice='',timer,filter='earned';
 const make=(el,tag,text,cls)=>{let a=document.createElement(tag);if(text)a.textContent=text;if(cls)a.className=cls;el.appendChild(a);return a};
 const row=el=>make(el,'div','','cab-buttons');
 const note=(el,t)=>make(el,'p',t,'caption');
 const act=(el,t,fn,cls='')=>{
  let b=make(el,'button',t,cls);b.type='button';b.onclick=()=>{try{fn()}catch(e){alert(e.message)}};return b
 };
 function drop(el,txt,rows,k,fn){
  const label=make(el,'label',txt),s=make(label,'select');for(const [v,l] of rows){let o=make(s,'option',l);o.value=v}
  s.value=k;s.onchange=()=>fn(s.value);return s
 }
 const show=(title,sub)=>{panel.hidden=false;$('claim').hidden=true;$('cabTitle').textContent=title;$('cabSub').textContent=sub;body.replaceChildren();$('cabClose').focus()};
 const draw=(canvas,r,w)=>{canvas.width=w;canvas.height=Math.round(w*850/600);canvas.setAttribute('aria-label',r.name+' · '+r.kind);Prints.draw(canvas.getContext('2d'),r)};
 function download(url,name){let a=make(body,'a');a.href=url;a.download=name;a.click();a.remove()}
 function exportFile(){
  const url=URL.createObjectURL(new Blob([book.dump()],{type:'application/json'}));
  download(url,'Meridian-'+p.name.replace(/[^A-Za-z0-9_-]/g,'_')+'-'+Date.now()+'.json');
  setTimeout(()=>URL.revokeObjectURL(url),30000);book.mark();notice='Backup requested. Keep the downloaded JSON somewhere safe.';profile()
 }
 let exporting=false;
 async function album(btn){
   if(exporting)return;
   exporting=true;btn.disabled=true;
   const backup=book.dump(),rows=book.list().map(id=>lookup.get(id));
   try{
     await document.fonts.ready;
     const c=document.createElement('canvas');c.width=600;c.height=850;
     const out=await Album.collect(backup,rows,r=>{
       Prints.draw(c.getContext('2d'),r);
       return new Promise((res,rej)=>c.toBlob(a=>a?res(a):rej(Error('Image export failed.')),'image/png'))
     },(i,n)=>{btn.textContent='Saving art   '+i+' / '+n});
     const url=URL.createObjectURL(out);
     download(url,'Meridian-Album-'+Date.now()+'.zip');
     setTimeout(()=>URL.revokeObjectURL(url),60000);
     if(book.dump()===backup)book.mark();
     notice='Album requested. Check Downloads for the ZIP. Restore with Meridian.json inside it.';
     if(btn.isConnected)profile()
   }catch(e){alert('Album unavailable. Use Export save to preserve the collection. '+e.message)}
   finally{exporting=false;btn.disabled=false;btn.textContent='Export album ZIP'}
 }
 function reload(){
   if(!book.persistent){alert(book.error);return}
   location.hash='resume';location.reload()
 }
 function profile(){
   browse=null;
   show('Observer profile','MERIDIAN   /   LOCAL SAVES');
   const box=make(body,'div','','profile-pane'),s=make(box,'section');
   make(s,'small',p.name+'    /    '+Object.keys(world.wins).length+' repairs and puzzles    /    '+book.list().length+' cards');
   note(s,'Last doorway · '+world.bookmark.name+'   —   '+(book.persistent?'Progress saves automatically in this browser.':'Temporary session.'));
   const x=row(s),name=make(x,'input');name.maxLength=28;name.value=p.name;name.setAttribute('aria-label','Profile name');
   act(x,'Rename',()=>{book.rename(name.value);profile()});
   act(x,'New profile',()=>{const n=prompt('Choose a name for the new profile.');if(n?.trim()){book.add(n);reload()}}).disabled=!book.persistent||book.names.length>=12;
   if(book.names.length>1)drop(s,'Switch profile',book.names.map((n,i)=>[i,i+1+'  /  '+n]),book.selected,i=>{book.select(+i);reload()}).disabled=!book.persistent;
   const b=make(box,'section');
   make(b,'h3','Carry your collection');
   note(b,'Back up this profile before clearing browser data, moving to another device or changing preview addresses. A backup includes earned equipment, all cards and spare copies. Unfinished turns stay in the room.');
   make(b,'p',book.error||notice||(p.revision===p.backup?'Export requested for this version. Check your downloads.':'This version has no exported backup.'),'notice');
   const opt=row(b);act(opt,'Export save',exportFile,'primary');
   const collect=act(opt,'Export album ZIP',()=>album(collect));collect.disabled=exporting;
   note(b,'The album includes a PNG of every earned print and Meridian.json. Extract that file to restore. Export save downloads just the JSON.');
   const input=make(b,'input');input.type='file';input.accept='.json,application/json';input.hidden=true;
   input.onchange=async()=>{
    try{
     const f=input.files[0];if(!f)return;
     if(f.size>160000)throw Error('Save too large.');
     const raw=await f.text(),safe=book.restore(raw);
     if(!confirm('Restore '+safe.name+' with '+Object.keys(safe.route.wins).length+' completed rooms as a separate profile?'))return;
     book.add('',raw);reload()
    }catch(e){alert('Restore stopped. Select a valid Meridian JSON file. '+e.message)}
   };
   act(opt,'Restore as new profile',()=>input.click()).disabled=!book.persistent||book.names.length>=12;
   act(opt,'View cards',()=>{notice='';cards()});
   const lower=make(box,'section');
   note(lower,'Start over in a new profile to keep your collection. Reset erases progress and cards in this profile only. Other profiles and downloaded backups stay intact.');
   act(row(lower),'Reset this profile',()=>{
    const word=prompt('This clears '+p.name+' including all local cards, equipment and progress. Export first if needed. Type RESET to erase.');
    if(word==='RESET'){book.reset(word);reload()}
   },'danger').disabled=!book.persistent
 }
 const captions=[
  '',
  'Follow a bright diagonal through the cube. Its ends are the places where all three binary labels agree.',
  'The two triangular faces cast a single shadow. Rotate the prism and watch which edges line up.',
  'Three relays sit inside an icosahedral frame. Look at how a cut around one relay divides its connections.',
  'Turn the conjugate tetrahedra. Each tip has a partner across the center. Their paired orbits share an axis.',
  'A residue splits into possible lifts. Look for the common branch before two tips separate.',
  'Three perpendicular rings measure the same signal. Each ring carries its own scale.',
  'Three independent struts span a pair of triangles. Look for the nine ties that keep the structure together.',
  'The wheel has eighteen seats and nine jewel positions. Watch how often two patterns meet on a full turn.',
  'Trace the outer orbit into the inner one. Several output paths can draw on one product.',
  'Try the different orientations of the probe. The rings preserve a record of your observation.'
 ];
 let browse=null;
 function cards(){
   const owns=book.list();
   show('ATG Terminal','CARD ART    ·    '+p.name+'   /   '+owns.length+' OF '+all.length+' CARDS    ·    '+all.filter(a=>a.rare&&owns.includes(a.key)).length+' RARE');
   let selected=all.filter(r=>filter==='earned'?owns.includes(r.key):filter==='rare'?r.rare:filter==='all'||r.wing===+filter);
   if(!selected.length){selected=all;filter='all'}
   if(!selected.find(r=>r.key===pick))pick=selected[0].key;
   const cur=lookup.get(pick),own=owns.includes(pick);
   const grid=make(body,'div','','cab-rows'),left=make(grid,'div','','card-preview');
   const pane=make(left,'div','','art-clip'),canvas=make(pane,'canvas');
   draw(canvas,own?cur:Prints.seal(cur),900);canvas.tabIndex=0;canvas.title='Scroll to zoom. Drag to pan or turn the model.';
   const right=make(grid,'div'),rare=cur.rare;
   make(right,'small','R'+cur.wing+'   /   '+cur.title.toUpperCase()+'    ·    '+(rare?'RARE':'COMMON')).style.color=rare?'#ffd996':'#74ffe7';
   make(right,'h3',cur.name);
   note(right,cur.wing===14?(!own?'Restore the archive to reveal this design.':['The pulse spreads from one vertex through five golden links.','A receiver saves one end of each pair alongside the sum.','Six clear bells leave a seventh clock untested.','Two balanced diameters leave the network silent.','Five saved lights move the worst delivery below ten hops.','The final lantern separates the last two senders.','A doubled pair and four single stars protect the archive.'][cur.id]):cur.wing===13?(!own?'Complete the flight to reveal this design.':['Two receiver dishes meet two braided rails. Each ship tells only part of the story.','Opposite signals share one sum and one difference.','A lost channel reappears as a single independent reading.','Two ends of the same diameter share one address.','A spherical triangle turns a compass through a quarter turn.','The dock is right. Is the heading right, too?','Multiple routes leave identical final readings.'][cur.id]):cur.wing===12?(!own?'Dispatch the convoy to reveal this print.':['Two paths meet inside a five-position clock. Following the switches in the opposite order leads somewhere else.','Seven stops frame a reversed braid. Each subtraction retraces one addition.','The third strand carries an unobserved reading. It follows the same route as its two guides.','Five rows of five mark every return address. All twenty-five remain distinct.','The outer route consumes nine cells. The five-point star carries the same traffic.','One route crosses two clocks. Look for the five and seven stops.','Twelve crossings record the first shared return. Opposite points mark a change of sign.'][cur.id]):cur.wing===11?(!own?'The array is waiting for an observation. Finish the experiment to reveal its print.':['Two missing prime bands identify a shared multiple. The horizontal rail carries the surviving signal.','Reflected square frames mark the pair of conjugate readings. Their product sets the gain.','The nested triangles mark successive powers of three. A deeper correction leaves the first nonzero digit intact.','The dishes lose different frequencies. Together they recover every tested band.','Grid points at the intersection of two shadows count only once.','A reversed feed separates the top rows except at two, where both signs agree.','Bend the completed grid into a dish. Each point pairs two gains, while the rim marks the measuring frame.'][cur.id]):!own&&cur.wing===10?'The prime rings mark an unrecorded observation. Complete the experiment to reveal its geometric print.':cur.key==='9-6'?'Three quarter circles bound a spherical triangle. The highlighted arc at each corner takes you to the next axis.':cur.wing===10?['The 2, 5 and 11 rings carry powers of the primes that your lenses admitted.','The twin rails enclose the tail of the inverse-square series. Their separation shrinks with exposure.','A comb of eight pulses runs in two groups of four. Find the tooth displaced by the interference.','The curved trace connects neighboring samples in the complex plane.','Two depths report different grid minima. Compare where the two lines dip.','Two color paths combine. The triangles and squares record the two powers that survived.','The seventeen meridians mark the real coordinates of your survey.'][cur.id]:captions[cur.wing]);
   let yaw=.42,pitch=-.36,view=1,drag=null,panX=0,panY=0;
   const controls=row(left);
   function paint(){
     const w=pane.clientWidth||320,h=pane.clientHeight||453;
     if(model){
       const g=canvas.getContext('2d');g.fillStyle='#040e1f';g.fillRect(0,0,900,1275);
       const sky=g.createRadialGradient(450,600,60,450,620,571);
       sky.addColorStop(0,'#174159');sky.addColorStop(1,'#051025');
       g.fillStyle=sky;g.fillRect(0,0,900,1275);Prints.solid(g,cur,450,635,view*398,yaw,pitch);
       canvas.style.transform='';
     }else{
       const limit=(u,v)=>Math.max(-v,Math.min(v,u));
       panX=limit(panX,w*(view-1)/2);panY=limit(panY,h*(view-1)/2);
       canvas.style.transform='translate('+panX+'px,'+panY+'px) scale('+view+')'
     }
   }
   function home(){view=1;yaw=.42;pitch=-.36;panX=panY=0;paint()}
   if(!own){canvas.style.filter='grayscale(.32) brightness(.8)';model=false}
   const label=own?'COLLECTED    ·    '+(p.copies[pick]||0)+((p.copies[pick]===1)?' SPARE':' SPARES'):'PREVIEW    ·    COMPLETE TO EARN';
   make(left,'small',label);
   act(controls,model?'View print':'Rotate geometry',()=>{model=!model;cards()}).disabled=!own;
   act(controls,'Reset view',home);
   const zoom=v=>{view=Math.max(1,Math.min(3,view*v));paint()};
   pane.onwheel=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();zoom(Math.exp(-Math.sign(e.deltaY)*.16))}};
   canvas.onpointerdown=e=>{if(e.button!==0)return;canvas.focus();canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY]};
   canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag[0],dy=e.clientY-drag[1];drag=[e.clientX,e.clientY];
     if(model){yaw+=dx*.015;pitch+=dy*.015}else{panX+=dx;panY+=dy}paint()
   };
   canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=()=>drag=null;
   paint();
   const filterRow=make(right,'div','','picker');
   drop(filterRow,'Collection',[['earned','My collection'],['all','All designs'],['rare','Rare designs'],...Wings.map(q=>[q.n,'R'+q.n+' · '+q.title])],filter,v=>{filter=v;notice='';if(!owns.length&&v==='earned')notice='Complete a puzzle to receive your first card.';cards()});
   drop(filterRow,'Card',selected.map(a=>[a.key,(owns.includes(a.key)?'✓  ':'◇  ')+a.name+(a.rare?'  ·  Rare':'')]),pick,v=>{pick=v;notice='';cards()});
   const actions=row(right),hop=n=>{pick=selected[(selected.indexOf(cur)+n+selected.length)%selected.length].key;notice='';cards()};
   act(actions,'← Previous',()=>hop(-1));act(actions,'Next →',()=>hop(1));
   act(actions,'Save art',()=>{
     let a=document.createElement('canvas');draw(a,cur,1200);
     download(a.toDataURL('image/png'),'Meridian-'+cur.key+'-'+cur.name.replace(/[^a-z0-9_-]+/gi,'_')+'.png')
   },'primary').disabled=!own;
   act(actions,'Profile & backup',()=>{notice='';profile()});
   note(right,'Wheel or + / − to zoom. Drag to '+(model?'turn the solid.':'pan an enlarged print.')+' Use ← / → to browse.');
   if(notice||!owns.length||book.error)make(right,'div',book.error||notice||'Previewing designs. Complete a puzzle in any wing to receive your first card.','notice');
   const foot=make(right,'div','','future');make(foot,'span','Exchange');make(foot,'span','Features Coming Soon');
   browse=e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||document.activeElement?.tagName==='SELECT')return;
    const k=e.code;
    if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();if(!e.repeat)hop(k==='ArrowLeft'?-1:1)}
    if(k==='Digit0'||k==='Numpad0')home();
    if(['Equal','NumpadAdd','Minus','NumpadSubtract'].includes(k)){e.preventDefault();zoom(k==='Equal'||k==='NumpadAdd'?1.2:1/1.2)}
   };
 }
 function award(r,replay){
   const tag=book.reward(r.key,replay),a=lookup.get(r.key);pick=r.key;filter='earned';model=false;
   $('cardLabel').textContent=tag+'  /  '+(a.rare?'Rare':'Common');
   $('cardName').textContent=a.name;draw($('earnedArt'),a,168);
   $('claim').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('claim').hidden=true,4700);
   update()
 }
 function update(){$('cards').innerHTML='ATG Terminal <kbd>C</kbd>';$('cards').title='View card art · '+book.list().length+' earned';$('profile').textContent=book.persistent?'Profile':'Export save'}
 update();$('cabClose').onclick=close;
 return {award,key:e=>browse?.(e),open(which,room){model=false;notice='';if(which==='cards'){if(!book.list().includes(pick))pick=book.list().slice(-1)[0]||'14-0';filter=book.list().length?'earned':'14';if(room&&lookup.has(room.key)){pick=room.key;filter=book.list().includes(pick)?'earned':String(room.wing)}cards()}else profile()}}
}
