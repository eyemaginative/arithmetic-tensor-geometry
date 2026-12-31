'use strict';
(async()=>{
 const $=id=>document.getElementById(id),c=$('board'),ctx=c.getContext('2d'),music=$('music'),sky=$('sky'),load=$('load');
 const dpr=Math.min(1.7,Math.max(1,devicePixelRatio*innerWidth/1600));
 c.width=Math.round(1600*dpr);c.height=Math.round(900*dpr);ctx.scale(c.width/1600,c.height/900);
 const {h,brass,ln,path,plate,el,cir,glow,txt:drawText,star,gem,backdrop,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#effaff',light='#b1cfe5',ice='#8ee6ff',ink='#041020',mono='MonoAT',serif='SerifAT',sans='SansAT',tau=Math.PI*2;
 const faceFor=(s,face)=>/[₀-₉ₚᵏδ→←↵✓]/.test(String(s))?'Gauge':face;
 const txt=(s,x,y,sz,col,face=sans,align='center')=>drawText(s,x,y,sz,col,faceFor(s,face),align);
 const id=Link9.id,lab=id===6,job=Forge.jobs[id],w=Forge.wheels(id),tracks=['Counterflow','Afterglow'];
 const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=w.map(a=>0),sel=0,review='',hint=0,undo=[],log=[],buttons=[],mx=-1,my=-1,drag=null;
 let tests=0,won=false,spinning=!reduced,beat=0,elapsed=0,spin=0,kick=0,phase=0,moves=0,since=0,freeze=0;
 let muted=Link9.quiet,track=0,ac=null,fx=.7,vol=.4,channel=0;
 let observed=null;
 const read=()=>pos.slice();
 const brief=()=>w.map((a,i)=>a.name+' '+a.opts[pos[i]]).join('   ·   ');
 const start=lab?'Choose a route and predict the return turn. Run to trace the journey.':'Choose a dial below. Change its setting, then fire the circuit. T gives a hint.';
 let msg=start;
 const status=s=>{msg=s;$('say').textContent=s};
 const sayChoice=()=>{$('say').textContent=brief()};
 const audible=on=>{
   music.volume=vol;
   if(!on||Link9.paused||muted){music.pause();if(ac)ac.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(ac?.state==='suspended')ac.resume().catch(()=>{});
 };
 function tick(n=0){
   if(muted||Link9.paused||!fx)return;
   try{
     ac||=new AudioContext();
     const at=ac.currentTime,g=ac.createGain(),o=ac.createOscillator();
     o.type='sine';o.frequency.setValueAtTime(500*2**(n/12),at);
     o.frequency.exponentialRampToValueAtTime(390*2**(n/12),at+.075);
     g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.09*fx,at+.006);g.gain.exponentialRampToValueAtTime(.0001,at+(n>6?.52:.13));
     o.connect(g);g.connect(ac.destination);o.start(at);o.stop(at+.55);
   }catch{}
 }
 const audioKey=code=>{
   if(code==='KeyU'){muted=!muted;Link9.send('mute',String(+muted));audible(true);return true}
   if(code==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';audible(true);return true}
   return false;
 };
 function test(){
   if(won){Link9.send('leave');return}
   const r=Forge.trial(id,pos);
   observed=r;beat=1;freeze=.36;won=r.ok;tests++;
   log.unshift([brief(),r.note]);if(log.length>12)log.pop();
   status(r.note);
   since=elapsed;
   if(won){Link9.send(lab?'bonus':'cleared',r.charge,read());tick(11);if(!lab)review='done'}
   else tick(-6);
 }
 function turn(i,delta){
   if(won||review||i<0||i>=w.length)return;
   sel=i;if(!delta){sayChoice();return}
   const n=w[i].opts.length;
   undo.push([pos.slice(),sel]);if(undo.length>120)undo.shift();
   pos[i]=(pos[i]+delta%n+n)%n;moves++;kick+=delta*.10;beat=.34;
   observed=null;status('Circuit changed. Fire again to measure it.');sayChoice();tick(i);
 }
 function changeLevel(d){
   const level=v=>Math.round(10*Math.max(0,Math.min(1,v+d/10)))/10;
   if(channel)fx=level(fx);else vol=level(vol);
   audible(true);tick()
 }
 function key(code,repeat=false){
   if(Link9.paused)return;
   audible(true);
   if(repeat&&!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(code))return;
   if(audioKey(code))return;
   if(code==='KeyO'||code==='KeyG'||code==='KeyC'){
     const which=({KeyO:'audio',KeyG:'guide',KeyC:'log'})[code];
     review=review===which?(won&&!lab?'done':''):which;tick();return
   }
   if(code==='Escape'){review=won&&!lab?'done':'';return}
   if(review==='audio'){
     if(['ArrowUp','ArrowDown'].includes(code))channel=1-channel;
     if(['ArrowLeft','ArrowRight'].includes(code))changeLevel(code==='ArrowRight'?1:-1);
     return;
   }
   if(review&&review!=='done')return;
   if(code==='KeyR'){
     pos=w.map(a=>0);won=false;sel=moves=hint=0;undo=[];observed=null;review='';status(start);tick();return
   }
   if(code==='Enter'||code==='NumpadEnter'){if(!won||elapsed-since>.38)test();return}
   if(won)return;
   if(code==='KeyT'){status(Forge.hint(id,pos,++hint));tick();return}
   if(code==='KeyZ'&&undo.length){[pos,sel]=undo.pop();observed=null;status('Last adjustment undone.');sayChoice();tick();return}
   if(code==='Space'){spinning=!spinning;return}
   if(/^Digit[1234]$/.test(code)){turn(Number(code.at(-1))-1,0);return}
   if(code==='ArrowUp'||code==='ArrowDown')return turn((sel+w.length+(code==='ArrowDown'?1:-1))%w.length,0);
   if(code==='ArrowLeft'||code==='ArrowRight')turn(sel,code==='ArrowRight'?1:-1)
 }
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.code==='Tab')return;
   e.preventDefault();key(e.code,e.repeat);
 });
 const xy=e=>{let r=c.getBoundingClientRect();return [(e.clientX-r.left)*1600/r.width,(e.clientY-r.top)*900/r.height]};
 const over=(x,y,w,h)=>mx>=x&&mx<=x+w&&my>=y&&my<=y+h;
 const hot=()=>buttons.slice().reverse().find(([x,y,w,h])=>over(x,y,w,h));
 c.onpointerdown=e=>{
   if(e.button!==0||Link9.paused)return;
   c.focus();audible(true);[mx,my]=xy(e);
   const b=hot();if(b){b[4]();return}
   if(review)return;
   if(Math.hypot(mx-800,my-370)<235&&!lab){drag={i:sel,a:Math.atan2(my-370,mx-800)};c.setPointerCapture(e.pointerId)}
 };
 c.onpointermove=e=>{
   [mx,my]=xy(e);c.style.cursor=hot()?'pointer':review?'default':Math.hypot(mx-800,my-370)<230?'grab':'default';
   if(!drag||review||Link9.paused)return;
   const a=Math.atan2(my-370,mx-800),d=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));
   const step=Math.min(.28,tau/w[drag.i].opts.length);
   const count=Math.trunc(d/step);
   if(count){turn(drag.i,count);drag.a+=step*count}
 };
 c.onpointerup=c.onlostpointercapture=c.onpointercancel=()=>{drag=null};
 c.onpointerleave=()=>{mx=my=-1};
 const fit=(s,x,y,sz,width,col=white,face=sans,align='center')=>{
   ctx.font=sz+'px '+faceFor(s,face)+',sans-serif';let n=Math.min(1,width/Math.max(ctx.measureText(s).width,1));txt(s,x,y,sz*n,col,face,align)
 };
 function wrap(s,x,y,width,sz,col,step){
   ctx.font=sz+'px '+sans+',sans-serif';let row='';
   for(const word of s.split(' ')){
     if(row&&ctx.measureText(row+' '+word).width>width){txt(row,x,y,sz,col,sans,'left');row='';y+=step}
     row+= (row?' ':'')+word
   }
   if(row)txt(row,x,y,sz,col,sans,'left');return y+step
 }
 function button(x,y,b,d,label,action,main=false,col=gold,sz=20){
   const hover=over(x,y,b,d);
   const call=typeof action==='function'?action:()=>key(action);
   buttons.push([x,y,b,d,call]);
   const fill=main?h(0,y,0,y+d,[hover?'#fffce2':'#d6fff4','#7af7dc','#44d6cf']):hover?'#214663':'#07172af2';
   plate(x,y,b,d,fill,main||hover?ivory:'#60809a',10,main?2:1.25);
   if(main)plate(x+5,y+5,b-10,d-10,null,'#227a80',7);
   fit(label,x+b/2,y+d/2,sz,b-15,main?ink:col,sans)
 }
 function strip(x,y,width,height,edge){
   plate(x,y,width,height,h(x,y,x+width,y+height,['#0a2338f0','#031126f8','#061627f2']),edge,16,1.5);
   plate(x+5,y+5,width-10,height-10,null,edge+'42',13,1);
   ln([x+width*.3,y],[x+width*.7,y],edge,3);
   glow(x+width/2,y,26,edge,.32);star(x+width/2,y,10,ivory)
 }
 const value=i=>w[i].opts[pos[i]],violet='#dda4ff',copper='#ffaf66';
 function dial(x,y,r,time,col,pips){
  const b=brass(x-r,y-r,x+r,y+r);
  cir(x,y,r+4,'#020f21',b,5);cir(x,y,r-4,'#102035',col,1.5);
  cir(x,y,r-13,'#031523','#a77145',3);glow(x,y,r,col,.29);
  for(let i=0;i<pips;i++){
   const a=time*.19+tau*i/pips,pt=d=>[x+d*Math.cos(a),y+d*Math.sin(a)];
   ln(pt(r-15),pt(r-(i%4?10:4)),i%4?'#7b96a8':gold,i%4?1:2);
   if(i%(pips/8)===0){let [u,v]=pt(r-1);cir(u,v,4,'#061624',gold,1.6);cir(u,v,2,col)}
  }
 }
 function plasma(t){
  const o=800,u=370;
  for(let side of [-1,1])for(let i=-1;i<2;i++){
   const trace=a=>[o+side*(207+187*a),u+i*64+Math.sin(Math.PI*a)*i*44];
   for(let [stroke,thick] of [['#081523',10],['#aa794b',6],['#18283b',4],[side<0?ice:gold,1.5]]){
    ctx.beginPath();ctx.moveTo(...trace(0));for(let k=1;k<=30;k++)ctx.lineTo(...trace(k/30));ctx.strokeStyle=stroke;ctx.lineWidth=thick;ctx.stroke()
   }
   let [x,y]=trace((t*.4+.75+.2*i)%1);glow(x,y,29,side<0?ice:gold,.62);star(x,y,6,ivory)
  }
  glow(o,u,310,ice,.36);dial(o,u,217,t,ice,112);
  for(let j=0;j<3;j++){
   ctx.save();ctx.translate(o,u);ctx.rotate(.45+tau*j/3+Math.sin(t*.3)*.12);
   el(0,0,181,72,brass(-155,-50,155,58),3,null);
   let a=t*.53+j*2;gem(181*Math.cos(a),72*Math.sin(a),8,j);ctx.restore()
  }
  if(lab){sphere(t);return}
  const count=id===4?7:id===5?8:6;
  for(let i=0;i<count;i++){
   let a=t*.095+kick+i*tau/count,point=(k,r)=>[800+r*Math.cos(k),370+r*Math.sin(k)],q=point(a,168);
   ln(q,point(a+2*tau/count,168),'#a9d5d857',2);
   for(let j of [-1,1])ln(point(a+.07*j,155),point(a,199),gold,1.4);
   glow(...q,32,i%2?gold:mint,.48);gem(...q,11,(i+id)%3);
  }
  dial(800,370,116,-t,gold,56);
  const chosen=pos.map((_,i)=>value(i));
  if(id<4){
   for(let i=0;i<w.length/2;i++){
    const y=w.length===2?370:343+i*54;
    fit('('+chosen[i*2]+') × ('+chosen[i*2+1]+')',800,y,22,181,i===0?mint:gold,mono);
    if(i===1)txt('+',800,369,18,white);
   }
  }else if(id===4){fit(w.map((s,i)=>pos[i]?((pos[i]===2?'−':'+')+s.name):'').join(' ')||'0',800,370,22,179,mint,mono)}
  else{txt('n = '+chosen[0],800,355,36,ivory,serif);txt('M × 8   A × 1',800,394,18,mint,mono)}
  if(beat>0)glow(800,370,240,ice,beat*.32);
 }
 function sphere(t){
   const P=([x,y,z])=>[800+124*(x-y),370+70*(x+y)-145*z];
   const {way,arrow}=Forge.path(pos[0]);
   const blend=(a,b,r)=>a.map((x,i)=>x*Math.cos(r)+b[i]*Math.sin(r));
   const travel=observed?(reduced?3:Math.min((elapsed-since)*.9,3)):0;
   for(let j=0;j<3;j++){
    for(let k=1;k<=36;k++){
     const p=n=>P(blend(way[j],way[j+1],n*Math.PI/72));
     ln(p(k-1),p(k),j+k/36<=travel?mint:gold,3.8)
    }
    const [x,y]=P(way[j]);gem(x,y,10,j);txt(j?(pos[0]?['','Y','X'][j]:['','X','Y'][j]):'N',x,y+(j?24:-22),19,white,mono)
   }
   const i=Math.min(2,Math.floor(travel)),a=(travel-i)*Math.PI/2;
   const start=blend(way[i],way[i+1],a);
   // A component parallel to the travel plane rotates, its normal component stays fixed.
   const d=arrow[i].reduce((s,x,l)=>s+x*way[i+1][l],0);
   const end=start.map((x,j)=>x+.41*(arrow[i][j]+d*((Math.cos(a)-1)*way[i+1][j]-Math.sin(a)*way[i][j])));
   const from=P(start),to=P(end);ln(from,to,ivory,5);
   const r=Math.atan2(to[1]-from[1],to[0]-from[0]);
   for(let s of [-1,1])ln(to,[to[0]-15*Math.cos(r+s*.48),to[1]-15*Math.sin(r+s*.48)],ivory,4);
   glow(...from,35,gold,.63);star(...from,8,white);
 }
 const guides=[
  'A and B are the two rows. X and Y are the columns. Multiply a row sum by a column sum. For example, A × (X+Y) sends 1 to AX and AY, leaving BX and BY silent. The target must work for every input.',
  'The two left coefficients set the row strengths. The right coefficients set the columns. A minus reverses a pulse. Compose the target with one multiplication of two sums.',
  'The machine adds the outputs of two independent products. Work on one row at a time or look for cancellations. A single product produces proportional rows.',
  'Each pair of dials creates a four-port pattern. Add those patterns entry by entry. A dark port means zero total flow. Opposite signals can cancel.',
  'Place A B above C D in the first matrix and E F above G H in the second. Expand the four listed products and choose their signs. All terms except AE and BG must cancel. The detector checks every pair of basis inputs.',
  'Classical multiplication uses eight products per two by two block. The seven-product method adds more often. The table lists products saved and additional sums at each size. Compute savings as 8 times saved products minus extra sums. These prices are a model, independent of hardware speed.',
  'On a unit sphere travel from the north pole along a meridian to the equator, a quarter turn around the equator and back. Carry a tangent arrow without twisting it along the surface. It starts along X. A positive turn at the pole points from X toward Y. This change after a loop is called holonomy.'
 ];
 function board(arr,x,y,col){
  for(let i=0;i<2;i++){txt('XY'[i],x+i*105,y-61,18,col,mono);txt('AB'[i],x-75,y+i*82,18,col,mono)}
  for(let k=0;k<4;k++){
   const u=x+k%2*105,v=y+Math.floor(k/2)*82;
   plate(u-46,v-34,92,68,'#041120','#42647c',11);
   txt(arr?arr[k]:'·',u,v,32,arr?col:light,mono)
  }
 }
 function panels(){
  for(const [x,col] of [[54,gold],[1166,mint]])strip(x,175,380,380,col);
  const label=(t,x,y,col=gold)=>txt(t,x,y,19,col,mono);
  if(id<4){
   label('TARGET   /   PORTS',244,216);
   label(observed?'LAST TEST':'RECEIVER',1356,216,mint);
   board(job.target,211,319,ivory);board(observed?.out,1324,319,mint);
   fit('Budget   /   '+w.length/2+(w.length===2?' product':' products'),244,496,21,311,gold,mono);
   fit(observed?'Reading held until edit':'Fire to reveal the output',1356,496,19,335,mint);
  }else if(id===4){
   label('AVAILABLE PRODUCTS',244,216);
   ['U = (A+D)(E+H)','V = D(G−E)','W = (A+B)H','K = (B−D)(G+H)'].forEach((s,i)=>txt(s,100,285+i*57,23,ivory,mono,'left'));
   label('UPPER LEFT',1356,216,mint);
   txt('AE + BG',1356,314,40,white,serif);
   wrap('Set each sign to add or subtract the product. Leave no other terms in the output.',1207,387,302,21,light,30)
  }else if(id===5){
   label('n     SAVED ×     EXTRA +',244,216);
   Forge.tabs.forEach((a,i)=>[a.n,a.products,a.extras].forEach((n,j)=>txt(n,[111,233,362][j],284+i*59,22,white,mono)));
   label('SAVINGS',1356,216,mint);
   wrap('One multiply costs 8. Each sum costs 1. Choose the first size with a positive saving.',1208,274,303,22,white,32);
   wrap('Before and after are the signed savings at the previous size and your chosen size.',1208,421,303,19,light,27)
  }else{
   label('PARALLEL TRANSPORT',244,216);
   wrap('The arrow starts at N pointing toward X. Take three great-circle arcs without twisting it.',96,282,296,23,white,34);
   label('RETURN BEARING',1356,216,mint);
   wrap('Looking down from the north, measure a positive turn from X toward Y.',1207,282,300,23,white,34);
   fit(won?'Loop complete. R to replay.':'The gold arrow travels on test.',1356,486,19,309,mint)
  }
  fit(Link9.route||'ATG-10   /   Orbital machine shop',244,588,17,370,ice,mono);
  fit('Turns  '+moves+'     /     Tests  '+tests,1356,588,17,360,light,mono)
 }
 function controls(){
  ctx.fillStyle='#030d1eee';ctx.fillRect(0,656,1600,244);ln([0,656],[1600,656],'#b18d57');
  fit(msg,800,689,22,1492,won?mint:ivory);
  const width=Math.min(360,1040/w.length),left=674-w.length*width/2;
  w.forEach((a,i)=>{
   const x=left+i*width;
   plate(x,728,width-12,98,i===sel?'#163550':'#081a2e',i===sel?mint:'#52748a',13,1.7);
   buttons.push([x,728,width-12,98,()=>turn(i,0)]);
   fit(i+1+'   '+a.name,x+width/2-6,750,16,width-94,i===sel?mint:light,mono);
   fit(value(i),x+width/2-6,791,28,width-118,ivory,mono);
   for(const side of [-1,1])button(side<0?x+8:x+width-67,743,47,68,side<0?'−':'+',()=>turn(i,side),false,i===sel?mint:gold,26)
  });
  button(32,730,108,42,'Undo   Z','KeyZ',false,white,16);button(32,782,108,42,'Reset   R','KeyR',false,white,16);
  button(1215,728,221,98,won?'Return':lab?'Travel':'Fire circuit','Enter',true,ink,24);
  button(1452,730,116,42,'Hint   T','KeyT',false,gold,17);button(1452,782,116,42,'Log   C','KeyC',false,white,17);
  fit('1–4   Select      ← / →   Tune       Enter   Test      Space   Motion       N   Music       U   Mute       Y   Gallery',800,865,17,1450,light,mono);
 }
 function overlay(){
  const win=review==='done',audio=review==='audio',logs=review==='log';
  ctx.fillStyle='#01091ace';ctx.fillRect(0,0,1600,900);strip(345,150,910,590,gold);
  txt(win?'CIRCUIT STABLE':audio?'SOUND':logs?'LAST FOUR TESTS':'FIELD GUIDE',800,203,19,mint,mono);
  fit(win?job.part+' recovered':audio?tracks[track]:logs?'Test record':job.name,800,264,47,775,ivory,serif);
  if(audio){
   ['Music','Effects'].forEach((s,i)=>{
    const v=i?fx:vol;button(503,343+i*80,60,53,'−',()=>{channel=i;changeLevel(-1)});
    button(1035,343+i*80,60,53,'+',()=>{channel=i;changeLevel(1)});
    txt(s+'     '+Math.round(v*100)+'%',800,370+i*80,24,i===channel?mint:light,mono)
   });button(550,524,236,55,'Change music   N','KeyN');button(812,524,236,55,muted?'Unmute   U':'Mute   U','KeyU')
  }else if(logs){
   if(!log.length)txt('Use Enter to run a test.',800,422,25,white);
   log.slice(0,4).forEach(([a,b],i)=>{fit(a,800,336+72*i,18,788,mint,mono);fit(b,800,366+72*i,19,800,white)})
  }else{
   wrap(win?job.why:guides[id],428,340,746,25,white,37);
   fit(win?'Card earned   /   Press C in the hallway to see your print':job.tip,800,563,20,751,gold)
  }
  if(win)button(447,621,187,64,'Replay   R','KeyR');
  button(win?674:620,621,win?462:360,64,win?'Walk onward    Enter':'Resume    Esc',win?'Enter':'Escape',true)
 }
 function frame(ms){
  const dt=Math.min(.07,Math.max(0,ms/1000-elapsed));elapsed=ms/1000;
  if(!Link9.paused){
   beat=Math.max(0,beat-dt*2);kick*=Math.max(0,1-8*dt);
   if(spinning&&!review)spin+=dt;
   buttons=[];backdrop(spin);platform(spin,won);plasma(spin);
   ctx.fillStyle=h(0,0,420,0,['#040f25f9','#061029d0','#02112700']);ctx.fillRect(0,0,420,102);
   txt('ATG   /   MERIDIAN     09',48,36,16,mint,mono,'left');txt('Circuit Forge',48,74,35,ivory,serif,'left');
   txt(lab?'STUDIO    /    07':'FORGE   '+pad(id+1)+'    /    06',800,26,17,mint,mono);
   txt(job.name,800,69,53,ivory,serif);fit(job.goal,800,116,22,968,white);
   button(1240,24,150,49,'Guide   G','KeyG',false,ivory,19);
   button(1400,24,157,49,muted?'Muted   U':'Audio   O',muted?'KeyU':'KeyO',false,mint,19);
   panels();controls();if(review)overlay()
  }
  requestAnimationFrame(frame)
 }
 try{
  await Promise.all([sky.decode(),document.fonts.load('20px SerifAT'),document.fonts.load('20px MonoAT'),document.fonts.load('20px Gauge'),document.fonts.load('20px SansAT')]);
  load.hidden=true;Link9.attach(brief,audible);c.focus();requestAnimationFrame(frame)
 }catch(e){load.textContent='Circuit Forge could not start. Check the full extraction. '+e.message}
})();
