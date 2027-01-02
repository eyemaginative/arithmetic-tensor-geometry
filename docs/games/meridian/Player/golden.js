'use strict';
(async()=>{
 const $=id=>document.getElementById(id),canvas=$('board'),sky=$('sky'),audio=$('music'),say=$('say'),c=canvas.getContext('2d');
 const ratio=Math.min(1.6,Math.max(1,devicePixelRatio*innerWidth/1600));
 canvas.width=Math.round(1600*ratio);canvas.height=Math.round(900*ratio);c.scale(canvas.width/1600,canvas.height/900);
 const {ln,plate,cir,glow,star,path,el,brass,h,backdrop,ivory,gold,mint}=Art(c,sky);
 const id=Link14.id,lab=id===6,w=Golden.wheels[id],story=Golden.stories[id],label=Golden.names[id],flow='GOLDEN NETWORK    /    '+label;
 const {tags,V}=Golden;
 const mono='MonoAT',sans='SansAT',title='SerifAT',blue='#7fe4ff',soft='#c1d7e5',pink='#e9b6ff',ink='#041529',white='#f5fcff',tau=Math.PI*2;
 let sel=0,pos=w.map(()=>0),undo=[],past=[],out=null,won=false,awarded=false,hint=0,popup='',clock=0,last=0;
 let active=true,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,roll=.065,pitch=.76,btns=[],hot='',musicIndex=0,quiet=Link14.quiet,volume=.4,fx=.7,mix=0,ac=null;
 let flare=-5,grab=-1,exam=-1,lastKey='',lastVal;
 const tracks=['Auric_Drive','Afterglow','Phase_Runner'];
 function get(){const k=pos.join('|');if(k!==lastKey){lastKey=k;lastVal=Golden.trial(id,pos)}return lastVal}
 const summary=()=>w.map(([n,v],i)=>n+' '+v[pos[i]]).join('   /   ');
 const record=()=>{const e=get();return summary()+'    ·    '+[
   'Receivers '+e.pins.map(j=>e.y[j]).join(' / '),'Rank '+e.test.rank,'Rank '+e.test.rank+' on clock '+e.p,
   'Active outputs '+e.y.filter(Boolean).length,'Rank '+e.test.rank+' on 5, peak '+e.trip?.peak,'Rank '+e.test.rank+', peak '+e.trip?.peak,
   'Universal '+(e.other?.rank===12?'yes':'no')+', peak '+e.trip?.peak+', cases at 11 hops '+e.trip?.eleven
 ][id]};
 function announce(t){say.textContent=t}
 function sound(){
  audio.volume=volume;
  if(active&&!quiet&&!Link14.paused){if(audio.paused)audio.play().catch(()=>{});}else audio.pause()
 }
 function note(k,yes=false){
  if(quiet||!active||!fx||typeof AudioContext==='undefined')return;
  try{
   ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{});
   const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();
   o.type='sine';o.frequency.value=210+k*35;o.frequency.exponentialRampToValueAtTime(yes?840:345,t+.12);
   g.gain.value=0;g.gain.linearRampToValueAtTime(.053*fx,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+(yes?.58:.14));
   o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+.62)
  }catch{}
 }
 function setMusic(){musicIndex=(musicIndex+1)%tracks.length;audio.src='Music/'+tracks[musicIndex]+'.mp3';sound();announce(tracks[musicIndex].replace(/_/g,' '))}
 function change(i,d){
  if(won&&!lab)return;
  grab=-1;undo.push(pos.slice());if(undo.length>80)undo.shift();sel=i;pos[i]=Golden.mod(pos[i]+d,w[i][1].length);
  out=null;won=false;note(i);announce(summary())
 }
 function evaluate(){
  if(won&&!lab){Link14.send('leave');return}
  out=get();won=out.ok;grab=-1;
  past.unshift([summary(),out.report]);past=past.slice(0,6);
  announce(out.report+(won?'  '+story.why:'  Try again.'));note(won?10:0,won);
  if(won){flare=clock;if(!awarded){Link14.send(lab?'bonus':'cleared',out.charge,pos.slice());awarded=true}popup='win'}
 }
 function press(k,repeat=false){
  if(Link14.paused)return;sound();
  if(k==='KeyU'&&!repeat){quiet=!quiet;Link14.send('mute',quiet?'1':'0');sound();return}
  if(k==='KeyN'&&!repeat){setMusic();return}
  if(k==='Space'&&!repeat){motion=!motion;return}
  if(k==='KeyO'&&!repeat&&popup!=='win'){popup=popup==='mix'?'':'mix';return}
  if(popup==='win'&&k==='KeyF'){popup='data';return}
  if(popup){
   if(popup==='mix'&&/^Arrow/.test(k)){
    if(['ArrowDown','ArrowUp'].includes(k))mix=1-mix;
    else{let d=k==='ArrowRight'?.05:-.05;const v=Math.max(0,Math.min(1,(mix?fx:volume)+d));if(mix){fx=v;note(4)}else volume=v;sound()}
    return
   }
   if(k==='KeyT'&&popup==='hint'&&!repeat){hint=Math.min(3,hint+1);announce(story.hints[hint-1]);return}
   if(k==='Enter'&&!repeat&&popup==='win'&&!lab){popup='';evaluate();return}
   if(['Escape','Enter','KeyG','KeyC','KeyF','KeyR'].includes(k)&&!repeat){
    if(popup==='data'&&won){popup='win';return}popup='';if(k==='KeyR'&&(!won||lab))press(k);
   }
   return
  }
  if(k==='Enter'||k==='NumpadEnter'){if(!repeat)evaluate();return}

  if(k==='KeyG'){popup='guide';announce(story.guide);return}
  if(k==='KeyC'){popup='log';return}
  if(k==='KeyT'&&!repeat){popup='hint';hint=Math.min(3,hint+1);announce(story.hints[hint-1]);return}
  if(k==='KeyR'&&(!won||lab)){pos=w.map(()=>0);sel=0;won=false;out=null;undo=[];roll=.065;pitch=.76;grab=exam=-1;announce(summary());return}
  if(k==='KeyZ'&&undo.length&&(!won||lab)){grab=-1;pos=undo.pop();out=null;won=false;announce(summary());return}
  if(k==='KeyF'){popup='data';return}
  if(k==='Escape'){grab=exam=-1;return}
  if(k==='BracketLeft'||k==='BracketRight'){if(lab)change(0,k==='BracketLeft'?-25:25);else roll+=k==='BracketLeft'?-.21:.21;return}
  if(/^Digit[1-4]$/.test(k)&&+k.slice(-1)<=w.length){sel=+k.slice(-1)-1;announce(summary());return}
  if(k==='ArrowUp'||k==='ArrowDown'){sel=Golden.mod(sel+(k==='ArrowUp'?-1:1),w.length);return}
  if(k==='ArrowLeft'||k==='ArrowRight'){
    const d=k==='ArrowLeft'?-1:1;change(sel,d)
  }
 }
 addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;e.preventDefault();press(e.code,e.repeat)});
 function at(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*1600/b.width,(e.clientY-b.top)*900/b.height]}
 function hit(x,y){return btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
 canvas.onpointerdown=e=>{
  if(e.button!==0||Link14.paused)return;
  canvas.focus();sound();const [x,y]=at(e),b=hit(x,y);
  if(b){b.action();return}
  if(!popup&&Math.hypot(x-1174,y-368)<295){drag=[x,y,roll,pitch];canvas.setPointerCapture(e.pointerId)}
 };
 canvas.onpointermove=e=>{
  const [x,y]=at(e);
  if(drag){roll=drag[2]+(x-drag[0])*.008;pitch=Math.max(-1.57,Math.min(1.57,drag[3]+(y-drag[1])*.008));return}
  hot=hit(x,y)?.key||'';canvas.style.cursor=hot?'pointer':Math.hypot(x-1174,y-368)<295?'grab':'default'
 };
 canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
 function text(s,x,y,size=22,color=white,font=sans,align='left',width=1460){
  c.font=size+'px '+(/[−×↔←→±]/.test(s)?'Gauge':font)+',sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(s,x,y,width)
 }
 function para(s,x,y,width,size=24,color=white,gap=1.38){
  let t='';c.font=size+'px Gauge,sans-serif';
  for(const part of s.split(' ')){
   const v=(t?t+' ':'')+part;
   if(c.measureText(v).width>width&&t){text(t,x,y,size,color,'Gauge');t=part;y+=size*gap}else t=v
  }
  if(t)text(t,x,y,size,color,'Gauge');return y
 }
 function register(x,y,width,height,key,fn){btns.push({x,y,w:width,h:height,key,action:typeof fn==='function'?fn:()=>press(fn)})}
 function button(x,y,width,height,label,action,fill=false,size=20){
  let hover=hot===label;
  plate(x,y,width,height,fill?h(x,y,x,y+height,[hover?'#faffe6':'#b8fff0','#58cfcc']):hover?'#224358':'#07182bf5',fill?white:hover?gold:'#77a6b4aa',8,1.4);
  text(label,x+width/2,y+height/2+1,size,fill?ink:hover?gold:white,sans,'center',width-14);register(x,y,width,height,label,action)
 }
 function ribbon(x,y,width){
  ln([x,y],[x+width,y],'#759caf65',1);for(let i=0;i<3;i++)cir(x+i*8,y,1.8,mint)
 }
 const lit=a=>a.filter(Boolean).length,tag=s=>s.map(i=>tags[i]).join('   ');
 const flame='#ffab86',brine='#84ebe1',dim='#aac9d9',accent='#ffcd77',night='#051226';
 function selectStar(i){
  if(won&&!lab)return;const e=get();exam=i;
  if(!id)change(0,i-pos[0]);
  if(id===3&&Golden.free.includes(i)){change(sel,Golden.free.indexOf(i)-pos[sel]);sel=1-sel}
  if(id===4&&Golden.stops.includes(i))change(0,Golden.stops.indexOf(i)-pos[0]);
  if(id===5&&[3,4].includes(i%6)){const j=+(i%6===3);change(j,+(i>=6)-pos[j])}
  if(id===6){
   if(e.S.includes(i))grab=grab===i?-1:i;
   else if(grab>=0){const q=e.S.map(j=>j===grab?i:j);change(0,Golden.order.get(Golden.key(q))-pos[0])}
   else change(1,i-pos[1])
  }
 }
 function planet(e){
  const x=1174,y=368,R=261,rot=roll+.025*Math.sin(clock*.45),sp=pitch+.024*Math.sin(clock*.58);
  const pt=Golden.coords.map(([a,b,z],i)=>{
   let X=a*Math.cos(rot)+z*Math.sin(rot),Z=z*Math.cos(rot)-a*Math.sin(rot),Y=b*Math.cos(sp)-Z*Math.sin(sp),D=Z*Math.cos(sp)+b*Math.sin(sp),scale=127+4*D;
   return [x+X*scale,y-Y*scale,D,i]
  });
  const cut=Golden.edges[e.cut-1],flow=new Set();
  if(lab){
   const dist=Golden.roads[e.cut][e.dest];
   for(let a of e.S)while(a!==e.dest){
    const b=V.find(b=>Golden.A[a][b]&&dist[b]<dist[a]&&!(cut?.includes(a)&&cut.includes(b)));
    flow.add(a*12+b);a=b
   }
  }
  glow(x,y,342,'#0edacb',.13);cir(x,y,R, '#06152494','#ceb17880',1.4);
  el(x,y,R+9,R+9,'#ffd2765e',1.2);el(x,y,R+16,R+16,'#f5c677',2.1,null,3.62,4.48);el(x,y,R+16,R+16,'#7bf8ee',2,null,.48,1.34);
  for(let j=0;j<120;j++){
   const t=j*tau/120,s=Math.sin(t),u=Math.cos(t),r=R+(j%5===0?19:12);
   ln([x+u*(R+5),y+s*(R+5)],[x+u*r,y+s*r],j%5===0?'#ffd28baa':'#aad1cb70',j%5===0?1.75:1)
  }
  glow(x,y,124,accent,.28);star(x,y,16+2*Math.cos(clock*2),ivory);
  for(const [i,j] of Golden.edges.slice().sort(([a,b],[d,f])=>pt[a][2]+pt[b][2]-pt[d][2]-pt[f][2])){
   let start=pt[i],end=pt[j],lit=e.high.includes(i)||e.high.includes(j),muted=cut?.includes(i)&&cut.includes(j),on=lab?flow.has(i*12+j)||flow.has(j*12+i):lit;
   if(lab?flow.has(j*12+i):e.high.includes(j))[start,end]=[end,start];
   const at=t=>[start[0]+(end[0]-start[0])*t,start[1]+(end[1]-start[1])*t];
   if(muted){
    ln(start,at(.435),'#ff977c',3);ln(at(.565),end,'#ff977c',3);
    let [u,v]=at(.5);cir(u,v,13,'#421e28',flame,1.4);text('×',u,v,24,white,'Gauge','center');continue
   }
   let tone=on?(id===3&&e.x[start[3]]===22?pink:gold):mint;
   const front=(start[2]+end[2])>0;
   ln(start,end,on?'#eea24533':'#7ae9fa17',on?8:5);
   ln(start,end,tone+(on?'f0':front?'ab':'5a'),on?2.6:front?1.9:1.3);
   if(on||(!(id===0||id===1||id===3||lab)&&i%3===0)){
    let t=(.47*clock+.1*i+.23*j)%1,[a,b]=at(t);
    ln(at(Math.max(0,t-.12)),[a,b],tone+'bc',2.6);glow(a,b,14,tone,.6);cir(a,b,2.6,ivory)
   }
  }
  const sorted=pt.slice().sort((a,b)=>a[2]-b[2]);
  for(const [u,v,z,i] of sorted){
   const saved=e.high.includes(i),ring=e.pins.includes(i)||i===e.dest,focus=hot==='s'+i||grab===i;
   const color=focus?white:saved?id===3&&e.x[i]===22?pink:gold:ring||z>0?mint:blue;
   if(saved||focus){glow(u,v,53,color,.54);star(u,v,38,color+'99')}
   const radius=21+(z>0?2:0);
   if(ring||focus)el(u,v,radius+7,radius+7,focus?white:mint,2.7);
   cir(u,v,radius+2,'#020914d9','#030817',1);
   cir(u,v,radius,saved?h(u,v-26,u,v+28,[white,color,color]):h(u,v-26,u,v+28,['#174258','#071727','#061022']),color,saved?2.5:1.7);
   text(tags[i],u,v+.5,20,saved?ink:white,'Gauge','center');
   if(saved&&id===3)text(e.x[i]===22?'−1':'+1',u,v-35,17,color,'Gauge','center')
  }
  for(const [u,v,z,i] of sorted.reverse())register(u-25,v-25,50,50,'s'+i,()=>selectStar(i))
 }
 function legend(e){
   if(grab>=0)return tags[grab]+' selected    /    Choose an empty star to move this copy';
   if(id===6)return 'Tap a gold star, then an empty star to swap';
   if(exam>=0&&(id===1||id===2))return tags[exam]+'    /    Neighbors    '+tag(V.filter(j=>Golden.A[exam][j]));
   return ['Tap a star to move the beacon    ·    Drag to turn','Gold marks both senders    ·    Tap a star to inspect','Tap a star to inspect its five neighbors','Gold carries +1    ·    Violet carries −1','Tap a free star to move copy five','Tap an E or D station to choose that end'][id]
 }
 function rail(values,y,colors,x=80,width=686,labels=tags,size=23){
  let dx=width/values.length;
  values.forEach((v,i)=>{
   let cx=x+dx*(i+.5),tone=colors[i]||dim;
   if(labels)text(labels[i],cx,y-29,17,dim,'Gauge','center',dx-2);
   plate(cx-dx/2+2,y-13,dx-4,39,v?'#163342':'#081828',v?tone+'80':'#294153',5);
   text(v,cx,y+8,size,tone,'Gauge','center',dx-6)
  })
 }
 function columns(items,y,width=684){
  const dx=width/items.length;
  items.forEach(([k,v,col],i)=>{
    const x=80+i*dx;
    if(i)ln([x-8,y-7],[x-8,y+58],'#41627c',1);
    text(k,x+6,y,16,dim,mono,'left',dx-19);
    text(v,x+6,y+42,31,col||white,'Gauge','left',dx-22)
  })
 }
 const testColor=v=>v?mint:gold;
 function show(e){
  const {x,y,z,test:t,other:u,S,checks,trip:b}=e;
  const r=n=>n+' / 12',shade=n=>testColor(n===12),tone=a=>a.map(v=>v?gold:dim);
  if(!id){
   text('RECEIVER',82,351,17,dim,mono);text('TARGET',320,351,17,dim,mono);
   text('YOUR PULSE',492,351,17,dim,mono);text('MATCH',687,351,17,dim,mono);
   e.pins.forEach((j,i)=>{
    const v=388+i*55,yes=y[j]===4;
    plate(80,v-21,681,49,yes?'#123b40':'#0c2235',yes?'#4bbaaa':'#203e55',7);
    cir(106,v+3,6,yes?mint:'#4a687a');text(tags[j],135,v+4,25,ivory,'Gauge');
    text(4,352,v+4,26,white,mono,'center');text(y[j],547,v+4,26,yes?mint:gold,mono,'center');
    if(yes){ln([698,v+3],[705,v+9],mint,3);ln([705,v+9],[720,v-5],mint,3)}else ln([700,v+3],[715,v+3],dim,2)
   });
   text('Clock 7    /    Neighbors hear the full pulse. Its source hears double.',82,566,18,soft,'Gauge','left',682)
  }else if(id===1||id===3){
   text(id===1?'BEFORE THE METER':'INPUT    /    22 MEANS MINUS ONE',83,341,17,dim,mono);
   rail(id===1?y:x,400,tone(id===1?y:x));
   text(id===1?'AFTER THE METER':'OUTPUT    /    TARGET ALL ZEROS',82,457,17,dim,mono);
   rail(id===1?z:y,488,tone(id===1?z:y),80,686,null);
   columns(id===1?[['CLOCK / WEIGHT','2 / 24'],['RANK',r(t.rank),shade(t.rank)],['FITTING INPUTS',t.fits]]:[['CLOCK / WEIGHT','23 / 24'],['LIT INPUTS',lit(x)+' / 4',testColor(lit(x)===4)],['LIT OUTPUTS',lit(y)+' / 12',testColor(!lit(y))]],545)
  }else if(id===2){
   text('SIX BELLS     /     RANK TARGET 12',82,345,17,dim,mono);
   checks.forEach((n,i)=>{
    const x=83+i*114,col=shade(n);
    for(let q=0;q<12;q++)plate(x,461-q*6,99,4,q<n?col:'#465063',null,1);
    text(n,x+50,377,22,col,mono,'center');text('p '+Golden.clocks[i],x+50,486,18,white,mono,'center')
   });
   columns([['SEVENTH CLOCK',e.p],['RANK',r(t.rank),testColor(t.rank<12)],['FITTING INPUTS',t.fits.toLocaleString('en-US'),gold]],535)
  }else{
   text('SAVED ORIGINALS',83,345,17,dim,mono);text(tag(S),760,345,23,gold,'Gauge','right',480);
   if(id===4)columns([['CLOCK 23  /  WT 24',r(u.rank),shade(u.rank)],['CLOCK 5  /  WT 0',r(t.rank),shade(t.rank)],['PEAK',b.peak+' hops',testColor(b.peak<=9)]],401);
   else if(id===5)columns([['BINARY RANK',r(t.rank),shade(t.rank)],['FITTING INPUTS',t.fits,testColor(t.fits===1)],['PEAK',b.peak+' hops',testColor(b.peak<=10)]],401);
   else columns([['UNIVERSAL',u.rank===12?'Yes':'No',shade(u.rank)],['INTACT PEAK',b.peak+' hops',testColor(b.peak===10)],['11-HOP CASES',b.eleven+' / 360',testColor(b.eleven===6)]],401);
   if(lab){
    columns([['CURRENT RANK',r(t.rank),shade(t.rank)],['THIS TRIP',b.grid[e.cut][e.dest]+' hops'],['LINKS DOWN',e.cut?1:0]],510);
    text('Use [  ] to jump 25 layouts. F shows the delivery costs.',83,599,18,soft,'Gauge')
   }else{
    text('INTACT HOPS TO EACH RECEIVER',83,491,16,dim,mono);
    rail(b.grid[0],549,b.grid[0].map(n=>n===b.peak?gold:white),80,686,tags,21);
    text(id===4?'After one cut     /     '+b.ten+' of 360 cases reach 10 hops.':t.rank===12?'Decoded     /     '+e.archive.message:'Two possible senders per packet. Inspect with F.',82,600,20,id===4?gold:soft,'Gauge')
   }
  }
 }
 function detail(){
  if(id===5){
   const e=get(),pkt=e.archive.pairs[0],m=pkt.matches,uncertain=m.length>1;
   text('Aster    /    Packet 01 of 06',300,287,43,ivory,title);
   text('POST-UPDATE   '+pkt.bits+'       SAVED   '+pkt.values.join(''),302,339,21,soft,mono);
   const rows=uncertain?m:[m[0],m[0].map((x,i)=>e.S.includes(i)?x:'·')];
   for(let j=0;j<2;j++){
    const hint=uncertain?'POSSIBLE ORIGINAL '+(j+1):j?'COPIES USED IN THE REPAIR':'ONLY ORIGINAL';
    text(hint,302,387+115*j,17,dim,mono);
    rail(rows[j],437+115*j,V.map(i=>uncertain&&m[0][i]!==m[1][i]?gold:e.S.includes(i)?mint:soft),300,991,tags,22)
   }
   text(uncertain?'Gold marks where two senders differ. Both give the same report and the same six copies.':'Read each group of six bits as a number. 1 is A, 26 is Z, 0 is a space and 27 is a period.',302,613,21,white,'Gauge','left',981);
   text(uncertain?'Two matches for each packet':'Recovered    /    '+e.archive.message,302,674,22,mint,mono);
   return
  }
  const e=get(),isTrip=id>=4,hidden=e.test.rank<12,shown=id===1||id===3||!id||!isTrip||(id===5||id===4)&&hidden;
  text(shown?(id===3?'Compare with silence':id>=2?(hidden?'One hidden message':'No hidden message'):'Trace the pulse'):'Delivery manifest',300,291,43,ivory,title);
  const entries=shown?[e.x,e.y]:[e.trip.grid[0],e.trip.grid[lab?e.cut:e.trip.grid.findIndex((r,i)=>i&&Math.max(...r)===e.trip.worst)]];
  for(let j=0;j<2;j++){
    let label=shown?j?'NETWORK OUTPUT':'INPUT':j?(lab?(e.cut?'AFTER THE CUT':'CURRENT DELIVERY'):'ONE WORST CUT    /    '+tag(Golden.edges[e.trip.grid.findIndex((r,i)=>i&&Math.max(...r)===e.trip.worst)-1])):'INTACT DELIVERY';
    if(!j&&shown)label+='     /     CLOCK '+e.p+'     WEIGHT '+e.c;
    text(label,302,348+126*j,17,dim,mono);
    rail(entries[j],409+126*j,entries[j].map(v=>v?gold:mint),300,991,tags,24)
  }
  const line=shown?(id===3?'Silence gives twelve zeros. Can your four lights produce those same outputs?':id===1?'The meter pairs opposite stations. Sum & right keeps one end of each pair.':id===0?'Each lit neighbor receives the strength once. The beacon hears twice the strength.':hidden?'This input and all zeros agree at every output'+(id===5?' and all six copies.':id===4?' and all five copies.':'.'):'Only the zero input produces all zeros on this clock.'):'Each copy travels separately by a shortest route. All twelve destinations are shown.';
  text(line,303,604,21,white,'Gauge','left',988);
  text(shown?'Zero input  →  all outputs zero':'Worst single cut    /    '+e.trip.worst+' hops',303,674,20,mint,'Gauge')
 }
 function stage(){
  const e=get();c.fillStyle=night;c.fillRect(0,0,1600,900);c.drawImage(sky,0,0,1600,900);
  c.fillStyle=h(0,0,1520,0,['#010b19f7','#071526ed','#04162756','#0312274f']);c.fillRect(0,0,1600,900);
  c.fillStyle=h(0,400,0,900,['#04122100','#04132375','#020916ff']);c.fillRect(0,400,1600,500);
  for(let j=0;j<72;j++){
   let x=820+j*3571%771,y=85+(j*713)%554;
   let shine=.5+.4*Math.sin(clock*1.2+j*3.7);cir(x,y,shine+.32,ivory)
  }
  text('M E R I D I A N    /    G O L D E N   N E T W O R K',72,55,17,mint,mono);
  for(let i=0;i<7;i++){const u=650+i*22;path([[u-6,55],[u,49],[u+6,55],[u,61]],i<=id?gold:'#113040',i===id?white:i<id?gold:'#688493',1)}
  text('R14    /    '+(lab?'STUDIO ':'BAY ')+'0'+(id+1),76,106,19,gold,mono);
  text(label,70,164,65,ivory,title);para(story.task,76,226,710,24,white,1.25);
  button(848,29,138,47,'Guide   G','KeyG');button(999,29,126,47,'Hint   T','KeyT');button(1138,29,143,47,'Inspect   F','KeyF');button(1294,29,100,47,'Log  C','KeyC');button(1407,29,122,47,'Audio  O','KeyO');
  plate(60,317,726,307,'#031425d1','#6688a668',15,1.4);show(e);
  planet(e);text(legend(e),1174,671,19,white,'Gauge','center',716);
  if(out)text(out.report,77,660,23,out.ok?mint:gold,'Gauge','left',696);
  else text(['Match all three readings, then transmit.','Each plus station pairs with its minus partner.','Higher bars preserve more information.','Select a dial, then choose its station.','Keep four fixed copies. Move the fifth.','Six copies protect the sky. Test both sockets.','Change any dial. The atlas stays open after a win.'][id],77,660,20,brine,'Gauge','left',702);
  ribbon(61,700,1477);
  const dx=1146/w.length;
  for(let i=0;i<w.length;i++){
   const x=62+dx*i,width=dx-15,y=725,match=sel===i,box=match?mint:'#6588a8';
   plate(x,y,width,100,match?'#11303e':'#091a2d',box,11,match?2:1.3);
   text('0'+(i+1)+'   /   '+w[i][0].toUpperCase(),x+width/2,y+25,16,match?mint:dim,mono,'center',width-32);
   text(w[i][1][pos[i]],x+width/2,y+67,32,white,'Gauge','center',width-92);
   for(const d of [-1,1]){
    const u=x+(d<0?30:width-30),name='dial'+i+d,clr=hot===name?gold:box;
    path([[u+6*d,778],[u-4*d,768],[u-4*d,788]],clr);
    register(d===1?x+width/2:x,y,width/2,100,name,()=>change(i,d))
   }
  }
  button(1210,725,327,100,won&&!lab?'Walk onward':lab?'Test layout    Enter':!id?'Transmit    Enter':'Run test    Enter','Enter',true,24);
  text('1–'+w.length+'  Dial      ← / →  Change      Z  Undo      R  Reset      Space  Motion      N  Track      U  Mute      Y  Gallery',800,864,18,soft,'Gauge','center',1475)
 }
 function overlay(){
  btns=[];c.fillStyle='#010714c9';c.fillRect(0,0,1600,900);
  plate(245,143,1110,609,'#05182afc','#efcb8d',22,2);
  text(flow,302,207,19,mint,mono);ribbon(302,240,995);
  const head={mix:'Sound desk',win:lab?'Atlas print earned':id===5?'Aster restored':label+' restored',log:'Transmission log',guide:'Field guide',hint:'Hint '+hint+' of 3',data:'Signal inspector'}[popup];
  if(popup==='win'){
    const age=Math.min(1,(clock-flare)*.6);
    const t=motion?age:1;
    const jewels=V.map(i=>{const a=i*tau/12-.5*Math.PI;return [1177+Math.cos(a)*68,252+Math.sin(a)*68]});
    jewels.forEach(([u,v],i)=>{ln([u,v],jewels[(i+5)%12],i%2?'#ffeead83':'#76f0f16a',1.2)});
    for(const [i,[u,v]] of jewels.entries())cir(u,v,3,i/12<=t?mint:gold);
    glow(1177,252,106,accent,.38+.35*Math.sin(t*Math.PI));star(1177,252,24+13*Math.sin(t*Math.PI),ivory);
    for(let i=0;i<22;i++){const a=i*tau/22+.3*t,r=39+(i%5)*8+45*t;cir(1177+Math.cos(a)*r,252+Math.sin(a)*r,1.1+.9*Math.sin(i),gold)}
  }
  if(popup==='data'){detail();button(942,641,350,65,won?'Back to result    F':'Resume     F',()=>{popup=won?'win':''},true,22);return}
  text(head,300,306,51,ivory,title,'left',764);
  if(popup==='mix'){
   text(tracks[musicIndex].replace(/_/g,' ')+(quiet?'   /   Muted':''),301,383,29,mint);
   button(955,357,181,49,'Next track  N','KeyN');button(1150,357,145,49,quiet?'Unmute  U':'Mute  U','KeyU');
   for(const [i,v] of [volume,fx].entries()){
    let y=470+82*i;text(i?'Effects':'Music',301,y,23,mix===i?mint:white);
    ln([557,y],[1050,y],'#426378',10);ln([557,y],[557+493*v,y],mint,10);cir(557+493*v,y,10,white);
    text(Math.round(v*100)+'%',1130,y,23,white,mono);
    for(let k of [0,1])button(464+596*k,y-26,62,52,k?'+':'−',()=>{mix=i;press(k?'ArrowRight':'ArrowLeft')})
   }
   text('↑ / ↓  Channel      ← / →  Level',301,661,20,soft,'Gauge')
  }else if(popup==='log'){
   if(!past.length)text('Run the instrument to record an attempt.',303,398,24,white);
   past.forEach(([l,v],j)=>{text(l,303,368+j*44,17,soft,mono,'left',484);text(v,809,368+j*44,18,white,sans,'left',481)})
  }else{
   const data=popup==='guide'?story.guide:popup==='hint'?story.hints[hint-1]:story.why;
   if(popup==='win'&&id===5){
    text('“'+get().archive.message+'”',303,398,46,gold,mono);
    para(data,302,464,986,24,white,1.34)
   }else para(data,302,387,988,27,white,1.43);
   if(popup==='hint'&&hint<3)button(300,638,254,59,'Next hint   T','KeyT');
   if(popup==='win')button(301,634,253,64,'Inspect   F','KeyF');
   if(popup==='win')text(lab?'Bonus print':'Recovered  /  '+Golden.parts[id],595,669,19,mint,sans,'left',302)
  }
  if(popup==='win'&&!lab)button(913,630,385,72,'Walk onward     Enter','Enter',true,24);
  else button(940,636,353,65,lab&&popup==='win'?'Keep exploring   Esc':'Resume    Esc','Escape',true,23)
 }
 function paint(now){
  let dt=Math.min(.1,(now-last)*.001);last=now;
  if(!Link14.paused){
   if(motion)clock+=dt;
   btns=[];stage();if(popup)overlay()
  }
  requestAnimationFrame(paint)
 }
 try{
  await Promise.all([sky.decode(),...['SerifAT','MonoAT','SansAT','Gauge'].map(n=>document.fonts.load('24px '+n))]);
  canvas.focus();$('load').hidden=true;
  Link14.attach(()=>record()+(out?' / '+out.report:''),on=>{active=on;sound()});
  announce(label+'. '+story.task);paint(0)
 }catch(e){$('load').textContent='Unable to load the archive. Check the extracted artwork and fonts.';console.error(e)}
})();
