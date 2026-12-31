'use strict';
(async()=>{
 const $=id=>document.getElementById(id),c=$('board'),ctx=c.getContext('2d'),music=$('music'),sky=$('sky'),load=$('load');
 const dpr=Math.min(1.7,Math.max(1,devicePixelRatio*innerWidth/1600));
 c.width=Math.round(1600*dpr);c.height=Math.round(900*dpr);ctx.scale(c.width/1600,c.height/900);
 const {h,brass,ln,path,plate,el,cir,glow,txt:drawText,star,gem,backdrop,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#effaff',light='#b1cfe5',ice='#8ee6ff',ink='#041020',mono='MonoAT',serif='SerifAT',sans='SansAT',tau=Math.PI*2;
 const faceFor=(s,face)=>/[√ʳ²³⁴−×₀-₉ₚᵏδ→←↵✓]/.test(String(s))?'Gauge':face;
 const txt=(s,x,y,sz,col,face=sans,align='center')=>drawText(s,x,y,sz,col,faceFor(s,face),align);
 const id=Link11.id,lab=id===6,job=Recovery.jobs[id],w=Recovery.wheels(id),tracks=['Signal_Bloom','Afterglow'];
 const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=w.map(a=>0),sel=0,review='',hint=0,undo=[],log=[],buttons=[],mx=-1,my=-1,drag=null;
 let tests=0,won=false,spinning=!reduced,beat=0,elapsed=0,spin=0,kick=0,phase=0,moves=0,since=0,freeze=0;
 let muted=Link11.quiet,track=0,ac=null,fx=.7,vol=.4,channel=0;
 let observed=null;
 const read=()=>pos.slice();
 const brief=()=>w.map((a,i)=>a.name+' '+a.opts[pos[i]]).join('   ·   ');
 const start=lab?'Explore the grid. Record a forecast for a bonus print. T gives a hint.':'Choose a dial, then use the arrows or drag the dish. G opens the field guide.';
 let msg=Link11.route&&!lab?'Installed '+Recovery.jobs[id-1]?.part+'    /    '+Link11.route+'    ·    G opens the field guide.':start;
 const status=s=>{msg=s;$('say').textContent=s};
 const sayChoice=()=>{$('say').textContent=brief()};
 const audible=on=>{
   music.volume=vol;
   if(!on||Link11.paused||muted){music.pause();if(ac)ac.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(ac?.state==='suspended')ac.resume().catch(()=>{});
 };
 function tick(n=0){
   if(muted||Link11.paused||!fx)return;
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
   if(code==='KeyU'){muted=!muted;Link11.send('mute',String(+muted));audible(true);return true}
   if(code==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';audible(true);return true}
   return false;
 };
 function test(){
   if(won&&!lab){Link11.send('leave');return}
   const r=Recovery.trial(id,pos);
   observed=r;beat=1;freeze=.36;won=r.ok;tests++;
   log.unshift([brief(),r.note]);if(log.length>12)log.pop();
   status(r.note);
   since=elapsed;
   if(won){Link11.send(lab?'bonus':'cleared',r.charge,read());tick(11);if(!lab)review='done'}
   else tick(-6);
 }
 function turn(i,delta){
   if((won&&!lab)||review||i<0||i>=w.length)return;
   if(lab)won=false;sel=i;if(!delta){sayChoice();return}
   const n=w[i].opts.length;
   undo.push([pos.slice(),sel]);if(undo.length>120)undo.shift();
   pos[i]=(pos[i]+delta%n+n)%n;moves++;kick+=delta*.10;beat=.34;
   observed=null;status('Setting changed. Scan to test your prediction.');sayChoice();tick(i);
 }
 function changeLevel(d){
   const level=v=>Math.round(10*Math.max(0,Math.min(1,v+d/10)))/10;
   if(channel)fx=level(fx);else vol=level(vol);
   audible(true);tick()
 }
 function key(code,repeat=false){
   if(Link11.paused)return;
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
   if(won&&!lab)return;
   if(code==='KeyT'){status(Recovery.hint(id,pos,++hint));tick();return}
   if(code==='KeyZ'&&undo.length){won=false;[pos,sel]=undo.pop();observed=null;status('Last adjustment undone.');sayChoice();tick();return}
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
   if(e.button!==0||Link11.paused)return;
   c.focus();audible(true);[mx,my]=xy(e);
   const b=hot();if(b){b[4]();return}
   if(review)return;
   if(Math.hypot(mx-800,my-370)<235){drag={i:sel,a:Math.atan2(my-370,mx-800)};c.setPointerCapture(e.pointerId)}
 };
 c.onpointermove=e=>{
   [mx,my]=xy(e);c.style.cursor=hot()?'pointer':review?'default':Math.hypot(mx-800,my-370)<230?'grab':'default';
   if(!drag||review||Link11.paused)return;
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
 const f=(v,n=6)=>Number(v).toFixed(n);
 const pair=(x,y,a,b,co=ivory,sz=23)=>{
  fit(a,x,y,16,325,light,mono);
  fit(b,x,y+32,sz,332,co,mono)
 };
 const sign=n=>n<0?'−':n>0?'+':'0';
 function panels(){
   const [a,b,q,d]=Recovery.settings(id,pos);
   let side=lab?Recovery.survey(a,b):null;
   const live=lab?(q==='Reverse'?side.flip.count:side.raw.count):0;
   const spec=[
    ['RECEIVER LOG',[['Band 2','Rank 2'],['Band 3','Rank 1'],['Band 5','Rank 1']],'SPLIT DETECTOR',[['First row','1     0     0     1'],['Second row','0     0     0     m'],['New band 7','Gain range 1 to 30']]],
    ['MIRROR LOG',[['Combined setting','A + B = 11'],['Lost bands','2 and 7'],['Read the sign','Product below zero?']],'SPLIT LENS',[['Upper path','A + B√2'],['Lower path','A − B√2'],['Signed product','A² − 2B²']]],
    ['PROTECTED GAIN',[['Starting gain','45'],['Keep constant','Depth at 3'],['Minimum safe k','All step counts']],'NORM DIAL',[['Revised gain','45 + h × 3ᵏ'],['Smallest h','Land above 100'],['Which also drops?','5     7     11']]],
    ['DISH RACK',[['Available gains','6   10   14   15'],['Reserve gains','21   22   35   42'],['Minimum cost','m + r    /    m < r']],'DEPTH LOCK',[['Bands to cover','2   3   5   7   11'],['Coverage','At least one live'],['Count separately','Both dishes live']]],
    ['OUTAGE REPORT',[['Gains on each axis','1 to 12'],['Tested bands','2     3     5'],['Ordered pairs','12 × 12 = 144']],'TWIN FEED',[['Lost at p','p divides both gains'],['At 2 only','No other loss'],['Overlap','Two or more losses']]],
    ['POWER BUDGET',[['Gains on each axis','1 to 18'],['Tested bands','2     3     5'],['Working before','209 of 324']],'SURVEY GRID',[['First feed','[1, 1]     [0, m]'],['Second feed','[1, s]     [0, r]'],['Set sign s','Same +1   Reverse −1']]],
    ['FIELD STUDY',[['One full period','Through band 5'],['Feed to test','Reverse'],['Record','Fraction surviving']],'PHASE SWITCH',[['Live now',live+' / '+a*a],['Rescued points',lab&&q==='Reverse'?side.flip.rescued:0],['Grid legend','Mint live  /  Gold saved']]]
   ][id];
   function pane(x,head,rows,col){
     strip(x-185,211,370,363,col);
     fit(head,x,249,20,327,col,mono);
     for(let j=0;j<3;j++){
       const y=281+94*j;
       ln([x-149,y],[x+149,y],col+'52');star(x-151,y,4,col);
       fit(rows[j][0],x,y+26,17,328,light,mono);
       fit(rows[j][1],x,y+60,26,318,ivory,faceFor(rows[j][1],mono))
     }
   }
   pane(239,spec[0],spec[1],gold);pane(1361,spec[2],spec[3],mint);
   fit('ATG-12     /     '+(lab?'OPEN EXPERIMENT':'OBSERVATION  '+pad(tests+1)),239,608,16,357,gold,mono);
   fit(lab?'Pink points are offline':observed?'SCAN LOGGED    /    C':'AWAITING SCAN',1361,608,16,364,mint,mono);
 }
 function survey(t){
   const x=800,y=387,[a,b,d]=Recovery.settings(id,pos);
   const radians=(i,n)=>tau*i/n-Math.PI/2;
   const xy=(q,r)=>[x+r*Math.cos(q),y+r*Math.sin(q)];
   function orb(i,n,r,col,size=6,ph=0){
     const [u,v]=xy(radians(i,n)+ph,r);glow(u,v,size*4,col,.52);cir(u,v,size,col,ivory,1.5);return [u,v]
   }
   glow(x,y,359,'#327ddb',.3);
   // Equatorial frame and radially engraved vernier scale.
   for(const side of [-1,1]){
     const a=x+side*251,b=x+side*194;
     ln([a,y],[b,590],brass(a,y,b,590),12);ln([a,y],[b,590],gold,1);
     for(let j=0;j<3;j++)el(b,593-j*4,34-j*3,9,brass(b-38,575,b+38,602),5,'#14192a')
   }
   const metal=brass(x-226,y-211,x+227,y+191);
   for(const [r,color,edge,bw] of [[249,'#041120ef',metal,6],[241,'#071528',gold,1],[234,'#211c27',metal,9],[227,'#061527',mint,1],[204,'#020d1b','#bc995b',2],[199,'#071325','#39506c',1]])cir(x,y,r,color,edge,bw);
   glow(x,y,204,'#127b96',.2+beat*.2);
   for(let i=0;i<144;i++){
    const a=radians(i,144)+t*.017+kick*.14;
    ln(xy(a,224),xy(a,i%12===0?205:i%3===0?211:216),i%12===0?ivory:i%3===0?gold:'#77959e',i%12===0?3:1.2);
    if(i%12===0){const [u,v]=xy(a,235);cir(u,v,5,'#030d1e',gold,1.2);star(u,v,4,ice)}
   }
   for(let i=0;i<4;i++){
     const [u,v]=xy(i*tau/4,247);cir(u,v,14,'#071426',metal,4);gem(u,v,8,i%2)
   }
   for(let j=1;j<5;j++)cir(x,y,j*39,null,'#72c9e32c',1.15);
   for(let j=0;j<16;j++)ln(xy(radians(j,16),14),xy(radians(j,16),195),'#689abf29');
   const variable=kick+.65*tau*pos[sel]/w[sel].opts.length;
   if(id>=4){
     const n=lab?a:id===4?12:18,step=261/n,results=lab?Recovery.survey(a,b):null;
     ctx.save();ctx.translate(x,y);ctx.rotate(lab?0:.08*Math.sin(t*.29)+kick*.07);
     plate(-141,-141,282,282,'#031021ed','#ffd482',12,2.1);
     for(let i=0;i<=n;i++){
       let d=-130.5+i*step;
       ln([d,-130.5],[d,130.5],'#38647796',.85);ln([-130.5,d],[130.5,d],'#38647796',.85)
     }
     for(let i=0;i<n*n;i++){
       let u=(i%n+.5)*step-130.5,v=130.5-(Math.floor(i/n)+.5)*step;
       let lost=lab&&results.raw.codes[i],saved=lost&&value(2)==='Reverse'&&!results.flip.codes[i];
       let col=lab?(saved?gold:lost?'#ee74ac':mint):((i%n+Math.floor(i/n))%3===0?ice:'#83c5d3');
       ctx.globalAlpha=lab?1:.72+.24*Math.sin(i*.3+t);
       if(!lab&&id===5&&a==='Reverse'&&Math.floor(i/n)%2===1)col=violet;
       cir(u,v,step*(saved?.39:.29),col);
     }
     ctx.globalAlpha=1;
     fit(lab?'m   /   '+a+'  ×  '+a+'   /   r':'ALL PAIRS   ·   '+n*n,0,163,17,239,ivory,mono);
     fit(lab?'LIVE SURVEY':'UNTESTED GRID',0,-165,16,246,mint,mono);
     ctx.restore();
   }else{
     // Project a two-layer receiver dish. Sort mesh segments by depth.
     const wires=[],points=[],az=t*.18+variable+.13*id,slant=.57+.21*Math.sin(.37*t);
     function project(u,v,z){
       const U=u*Math.cos(az)-v*Math.sin(az),V=v*Math.cos(az)+u*Math.sin(az);
       const depth=V*Math.sin(slant)+z*Math.cos(slant),k=1/(1-depth/940);
       return [x+k*U,y+k*(V*Math.cos(slant)-z*Math.sin(slant)),depth]
     }
     const radial=(angle,r,z)=>project(r*Math.cos(angle),r*Math.sin(angle),z);
     function wire(l,r,col,w){wires.push([(l[2]+r[2])*.5,l,r,col,w])}
     const focus=project(0,0,135);
     const n=[16,8,12,12][id],sweep=(pos[sel])/w[sel].opts.length;
     for(let j=0;j<n;j++){
       let theta=tau*j/n;
       let col=[mint,violet,ice,gold][(j+id)%4],prev=project(0,0,-83);
       for(let i=1;i<=5;i++){
         const r=i*31,q=-83+3.62*i*i;
         const v=radial(theta,r,q),u=radial(theta+tau/n,r,q);
         wire(v,u,i===5?gold:col+(i%2?'ab':'8a'),i===5?3:1.1);
         wire(v,prev,i===1||j%3===0?gold:ice,i===1?2.4:1.3);
         if(i===4)wire(prev,u,'#76bbcd7d',.9);
         if(i===5||i===3&&j%2===0)points.push([v,i===5?8:4,j%3]);
         prev=v
       }
       if(j%3===0){wire(prev,focus,'#ffe5af',2);let phase=(t*.41+j*.16)%1;
         let pulse=prev.map((v,i)=>v*(1-phase)+focus[i]*phase);
         points.push([pulse,3.6,1])
       }
     }
     if(id===1||id===3)for(let i=0;i<2;i++){
       const v=radial(i*Math.PI+(id===1?.3:.9),88,71);
       points.push([v,13,i]);wire(v,focus,i?mint:gold,2.5)
     }
     const rim=xy(tau*sweep-Math.PI/2,191);
     ln(rim,focus,'#afe9ff5c',1.5);
     wires.sort((l,r)=>l[0]-r[0]);for(const [d,u,v,col,z] of wires)ln(u,v,col,z*(1+d/470));
     for(const [v,z,k] of points.sort(([u],[v])=>u[2]-v[2]))gem(v[0],v[1],z*(1+v[2]/510),k);
     glow(focus[0],focus[1],70,mint,.76);gem(focus[0],focus[1],21,1);star(focus[0],focus[1],13,ivory);
     glow(...rim,30,gold,.48);gem(...rim,9,0);
     plate(673,528,254,47,'#041223ef','#c2af87',16,1.4);
     fit(w[sel].name+'    '+value(sel),800,552,20,219,ivory,mono);
   }
   for(let side of [-1,1]){
     const u=800+side*271;
     const taper=brass(u-34,y,u+34,y+12);
     plate(u-23,335,46,103,taper,ivory,10);
     cir(u,y,28,'#151c34',metal,6);gem(u,y,17,side===1?1:0);
     for(let v of [352,425])ln([u-20,v],[u+20,v],gold,2)
   }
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
  button(1215,728,221,98,lab?'Record':won?'Return':'Scan','Enter',true,ink,24);
  button(1452,730,116,42,'Hint   T','KeyT',false,gold,17);button(1452,782,116,42,'Log   C','KeyC',false,white,17);
  fit('1–4   Select      ← / →   Tune       Enter   Test      Space   Motion       N   Music       U   Mute       Y   Gallery',800,865,17,1450,light,mono);
 }
 function overlay(){
  const win=review==='done',audio=review==='audio',logs=review==='log';
  ctx.fillStyle='#01091ace';ctx.fillRect(0,0,1600,900);strip(345,150,910,590,gold);
  txt(win?'SIGNAL LOCKED':audio?'SOUND':logs?'LAST FOUR TESTS':'FIELD GUIDE',800,203,19,mint,mono);
  fit(win?job.part+' recovered':audio?tracks[track].replace('_',' '):logs?'Test record':job.name,800,264,47,775,ivory,serif);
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
   wrap(win?job.why:job.guide,428,340,746,25,white,37);
   fit(win?'Card earned   /   Press C in the hallway to see your print':job.tip,800,563,20,751,gold)
  }
  if(win)button(447,621,187,64,'Replay   R','KeyR');
  button(win?674:620,621,win?462:360,64,win?'Walk onward    Enter':'Resume    Esc',win?'Enter':'Escape',true)
 }
 function frame(ms){
  const dt=Math.min(.07,Math.max(0,ms/1000-elapsed));elapsed=ms/1000;
  if(!Link11.paused){
   beat=Math.max(0,beat-dt*2);kick*=Math.max(0,1-8*dt);
   if(spinning&&!review)spin+=dt;
   buttons=[];backdrop(spin);platform(spin,won);survey(spin);
   ctx.fillStyle=h(0,0,420,0,['#040f25f9','#061029d0','#02112700']);ctx.fillRect(0,0,420,102);
   txt('ATG   /   MERIDIAN     11',48,36,16,mint,mono,'left');txt('Recovery Array',48,74,35,ivory,serif,'left');
   txt(lab?'STUDIO    /    07':'ARRAY   '+pad(id+1)+'    /    06',800,26,17,mint,mono);
   txt(job.name,800,69,53,ivory,serif);fit(job.goal,800,108,22,968,white);
   button(1240,24,150,49,'Guide   G','KeyG',false,ivory,19);
   button(1400,24,157,49,muted?'Muted   U':'Audio   O',muted?'KeyU':'KeyO',false,mint,19);
   panels();controls();if(review){buttons=[];overlay()}
  }
  requestAnimationFrame(frame)
 }
 try{
  await Promise.all([sky.decode(),document.fonts.load('20px SerifAT'),document.fonts.load('20px MonoAT'),document.fonts.load('20px Gauge'),document.fonts.load('20px SansAT')]);
  load.hidden=true;Link11.attach(brief,audible);c.focus();requestAnimationFrame(frame)
 }catch(e){load.textContent='Recovery Array could not start. Check the full extraction. '+e.message}
})();
