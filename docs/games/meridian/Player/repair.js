'use strict';
(async()=>{
 const $=id=>document.getElementById(id),c=$('board'),ctx=c.getContext('2d'),music=$('music'),sky=$('sky'),load=$('load');
 const dpr=Math.min(1.7,Math.max(1,devicePixelRatio*innerWidth/1600));
 c.width=Math.round(1600*dpr);c.height=Math.round(900*dpr);ctx.scale(c.width/1600,c.height/900);
 const {h,brass,ln,path,plate,el,cir,glow,txt:drawText,star,gem,backdrop,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#effaff',light='#b1cfe5',ice='#8ee6ff',ink='#041020',mono='MonoAT',serif='SerifAT',sans='SansAT',tau=Math.PI*2;
 const faceFor=(s,face)=>/[₀-₉ₚᵏδ→←↵✓]/.test(String(s))?'Gauge':face;
 const txt=(s,x,y,sz,col,face=sans,align='center')=>drawText(s,x,y,sz,col,faceFor(s,face),align);
 const id=Link8.id,lab=id===5,job=Repair.jobs[id],w=job.wheels,tracks=['Flywheel','Stillwater'];
 const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=w.map(a=>a.start),sel=0,review='',hint=0,undo=[],log=[],buttons=[],mx=-1,my=-1,drag=null;
 let tests=0,won=false,spinning=!reduced,beat=0,elapsed=0,spin=0,kick=0,phase=0,moves=0,since=0,freeze=0;
 let muted=Link8.quiet,track=0,ac=null,fx=.7,vol=.4,channel=0;
 const read=()=>pos.map((j,i)=>w[i].values[j]);
 const brief=()=>read().map((s,i)=>w[i].name+' '+s).join('   ·   ');
 const start=lab?'Turn any dial to run five cycles. Press Enter to log a reading.':'Set the dials, then test the repair. Press T for a hint.';
 let msg=start;
 const status=s=>{msg=s;$('say').textContent=s};
 const sayChoice=()=>{$('say').textContent=brief()};
 const audible=on=>{
   music.volume=vol;
   if(!on||Link8.paused||muted){music.pause();if(ac)ac.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(ac?.state==='suspended')ac.resume().catch(()=>{});
 };
 function tick(n=0){
   if(muted||Link8.paused||!fx)return;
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
   if(code==='KeyU'){muted=!muted;Link8.send('mute',String(+muted));audible(true);return true}
   if(code==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';audible(true);return true}
   return false;
 };
 function test(){
   if(won){Link8.send('leave');return}
   const proof=read(),r=Repair.test(id,proof);
   beat=1;freeze=.36;won=r.ok;
   status(won?r.charge:r.text);
   tests++;log.unshift([brief(),msg]);if(log.length>12)log.pop();
   if(won){Link8.send('cleared',r.charge,proof);tick(11);review='done';since=elapsed}
   else tick(lab?3:-9)
 }
 function turn(i,delta){
   if(won||review||i<0||i>=w.length)return;
   sel=i;if(!delta){sayChoice();return}
   const n=w[i].values.length;
   undo.push([pos.slice(),sel]);if(undo.length>120)undo.shift();
   pos[i]=(pos[i]+delta%n+n)%n;moves++;kick+=delta*.10;beat=.34;
   status(lab?Repair.test(id,read()).text:'Setting changed. Run a test to take a reading.');sayChoice();tick(i);
 }
 function changeLevel(d){
   const level=v=>Math.round(10*Math.max(0,Math.min(1,v+d/10)))/10;
   if(channel)fx=level(fx);else vol=level(vol);
   audible(true);tick()
 }
 function key(code,repeat=false){
   if(Link8.paused)return;
   audible(true);
   if(repeat&&!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(code))return;
   if(audioKey(code))return;
   if(code==='KeyO'||code==='KeyG'||code==='KeyC'){
     const which=({KeyO:'audio',KeyG:'guide',KeyC:'log'})[code];
     review=review===which?(won?'done':''):which;tick();return
   }
   if(code==='Escape'){review=won?'done':'';return}
   if(review==='audio'){
     if(['ArrowUp','ArrowDown'].includes(code))channel=1-channel;
     if(['ArrowLeft','ArrowRight'].includes(code))changeLevel(code==='ArrowRight'?1:-1);
     return;
   }
   if(review&&review!=='done')return;
   if(code==='KeyR'){
     pos=w.map(a=>a.start);won=false;sel=moves=hint=0;undo=[];review='';status(start);tick();return
   }
   if(code==='Enter'||code==='NumpadEnter'){if(!won||elapsed-since>.38)test();return}
   if(won)return;
   if(code==='KeyT'){status(job.hints[Math.min(hint++,2)]);tick();return}
   if(code==='KeyZ'&&undo.length){[pos,sel]=undo.pop();status('Last adjustment undone.');sayChoice();tick();return}
   if(code==='Space'){spinning=!spinning;return}
   if(/^Digit[123]$/.test(code)){turn(Number(code.at(-1))-1,0);return}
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
   if(e.button!==0||Link8.paused)return;
   c.focus();audible(true);[mx,my]=xy(e);
   const b=hot();if(b){b[4]();return}
   if(review)return;
   const r=Math.hypot(mx-800,my-376);
   if(r<234){
    const i=r<62?sel:r>=167?0:r>=116?1:w.length-1;
    turn(i,0);drag={i,a:Math.atan2(my-376,mx-800)};c.setPointerCapture(e.pointerId)
   }
 };
 c.onpointermove=e=>{
   [mx,my]=xy(e);c.style.cursor=hot()?'pointer':review?'default':Math.hypot(mx-800,my-376)<230?'grab':'default';
   if(!drag||review||Link8.paused)return;
   const a=Math.atan2(my-376,mx-800),d=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));
   const step=Math.min(.28,tau/w[drag.i].values.length);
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
 function wheel(t){
   const rings=w.length,cs=[gold,ice,'#d2b5ff'];
   const sym=[3,4,2,5,6,7][id];
   ctx.save();ctx.translate(800,376);ctx.scale(.962,.962);
   const p=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
   const poly=(r,R,a,b,m,e,v=1)=>path([p(r,a),p(R,a),p(R,b),p(r,b)],m,e,v);
   glow(0,0,315,won?mint:'#2ef9fc',.33);
   const metal=brass(-195,-158,194,212);
   for(let d of [-1,1]){
     let a=d<0?2.22:.922;
     for(let u of [0,1,2]){
       let off=(u-1)*.061;
       path([p(205,a+off-.065),p(298,a+off-.067),p(298,a+off+.044),p(215,a+off+.035)],u===1?'#081b2c':metal,gold,1);
       ln(p(221,a+off),p(295,a+off),u===1?ice:ivory,1.3)
     }
     const [x,y]=p(235,a);cir(x,y,18,'#091529',gold,3);gem(x,y,10,1)
   }
   el(0,0,240,240,metal,5);el(0,0,234,234,ice,1);
   ctx.save();ctx.rotate(.045*spin);
   for(let i=0;i<108;i++)ln(p(i%9===0?230:237,tau*i/108),p(245,tau*i/108),i%9===0?ivory:gold,i%9===0?2.6:.9);
   ctx.restore();
   for(let i=0;i<18;i++){
     const a=tau*i/18+spin*.081+kick,tip=222+4*Math.sin(phase+i);
     if(!id&&i===15&&!won){
       glow(...p(214,a),34,'#ff8043',.4);ctx.save();ctx.setLineDash([3,5]);
       path([p(192,a-.126),p(205,a-.126),p(tip,a-.08),p(tip,a+.08),p(205,a+.126),p(192,a+.126)],'#812e1e3b','#ffc88b',1.7);ctx.restore();continue;
     }
     path([p(192,a-.126),p(205,a-.126),p(tip,a-.08),p(tip,a+.08),p(205,a+.126),p(192,a+.126)],metal,'#482a22',1.2);
     poly(195,tip-4,a-.061,a+.061,'#071928',gold);
     if(i%2===0){const [x,y]=p(tip-13,a);gem(x,y,7,1)}
   }
   cir(0,0,196,'#030d1ae6',metal,9);
   const layers=rings===3?[178,130,83]:[178,120];
   for(let i=0;i<rings;i++){
     const r=layers[i],N=w[i].values.length,theta=tau*pos[i]/N-Math.PI/2,col=cs[i];
     const sat=sel===i?1:.67;
     ctx.save();ctx.globalAlpha=sat;
     el(0,0,r,r,'#22415a',24);el(0,0,r+15,r+15,metal,4);el(0,0,r-15,r-15,col,1.2);
     for(let j=0;j<N;j++){
       const a=tau*j/N-Math.PI/2;
       poly(r-10,r+10,a-Math.min(.08,2.62/N),a+Math.min(.08,2.62/N),j===pos[i]?col:'#081831','#3e6174');
       ln(p(r-8,a),p(r+(j%3?1:6),a),col,1.6);
     }
     const [x,y]=p(r,theta);
     ln(p(43,theta),p(r,theta),ink,7);ln(p(48,theta),p(r,theta),col,2.8);
     cir(x,y,18,ink,ivory,2);glow(x,y,50,col,.5);gem(x,y,13,i);ctx.restore()
   }
   for(let k=0;k<sym;k++){
     ctx.save();ctx.rotate(spin*.19+k*tau/sym);const rr=rings===3?72:96;
     if(id===0||lab)el(0,0,rr,.42*rr,cs[k%3],1.6);
     else if(id===2){el(0,0,rr,.44*rr,cs[k],1.2);el(0,0,.44*rr,rr,cs[1],1.2)}
     else {
       const petal=Array.from({length:23},(_,j)=>p(rr-19*Math.sin(j*Math.PI/22),j*tau/(22*sym)));
       for(let j=1;j<petal.length;j++)ln(petal[j-1],petal[j],cs[k%3],1.65);
       ln(p(rr,0),p(rr,tau/sym),gold,1);
     }
     let [x,y]=p(rr,0);cir(x,y,3,ivory);ctx.restore();
   }
   glow(0,0,125,mint,.35+beat*.26);
   cir(0,0,48,ink,metal,7);cir(0,0,40,'#0a3446',cs[sel],2);
   fit(won?'✓':read()[sel],0,0,34,67,won?mint:ivory,mono);
   for(let i=0;i<3;i++){const a=tau*i/3-Math.PI/2;const [x,y]=p(241,a);
    cir(x,y,10,'#091322',gold,2);star(x,y,7,ivory)}
   if(beat>.01&&!reduced){ctx.globalAlpha=beat;el(0,0,246+(1-beat)*24,246+(1-beat)*24,won?mint:ice,1.6)}
   ctx.restore()
 }
 function panels(){
   const L=58,R=1158,width=384;
   strip(L,205,width,325,gold);strip(R,205,width,325,ice);
   txt(lab?'FLIGHT RECORDER':'WORK ORDER',L+192,238,18,gold,mono);
   txt(lab?'MEASUREMENTS':'REPAIR NOTES',R+192,238,18,ice,mono);
   for(let x of [L,R])ln([x+24,260],[x+360,260],'#6994a666');
   if(lab){
    const [c,d,p]=read(),a=Repair.test(id,read()).rows,r=a.at(-1);
    txt('n       e       |e|ₚ',L+192,284,19,light,mono);
    a.forEach((row,i)=>{
     const y=317+i*35;
     txt(row.j,L+69,y,21,gold,mono);
     txt(row.e,L+190,y,21,white,mono);txt(ATG09.str(row.local),L+306,y,20,mint,mono)
    });
    [['Recurrence','e → '+c+'e '+(d<0?'− '+(-d):'+ '+d)],['Real bound',String(r.realBound)],['Local bound · p = '+p,ATG09.str(r.localBound)]].forEach(([a,b],i)=>{
      txt(a,R+192,289+i*81,19,light);txt(b,R+192,324+i*81,25,white,mono)
    })
   }else{
    for(let i=0;i<3;i++){
      txt(job.datum[2*i],L+192,285+i*80,18,light);
      fit(job.datum[2*i+1],L+192,321+i*80,27,340,ivory,mono)
    }
    job.task.forEach((v,i)=>fit(v,R+26,297+32*i,21,334,white,sans,'left'));
    ln([R+24,426],[R+360,426],'#619aae66');
    txt('RECOVER',R+192,452,16,ice,mono);
    fit(job.part,R+192,484,25,325,ivory,serif)
   }
 }
 function controls(){
   ctx.fillStyle=h(0,642,0,900,['#01101b00','#051325f6','#03111f']);ctx.fillRect(0,630,1600,270);
   fit(msg,800,677,21,1490,white);ln([36,706],[1564,706],'#9ea3a282',1.3);
   const x0=183,total=963,b=(total-12*(w.length-1))/w.length;
   button(36,733,130,40,'Undo   Z','KeyZ',false,light,18);
   button(36,784,130,40,'Reset   R','KeyR',false,light,18);
   w.forEach((m,i)=>{
    const x=x0+(b+12)*i,col=[gold,ice,'#dcbdff'][i],active=sel===i;
    plate(x,733,b,91,active?'#153148':'#061629',active?col:'#385975',13,active?2:1);
    buttons.push([x,733,b,91,()=>turn(i,0)]);
    fit((i+1)+'  '+m.name,x+b/2,758,18,b-130,col,mono);
    txt(read()[i],x+b/2,797,32,ivory,mono);
    button(x+10,745,52,67,'−',()=>turn(i,-1),false,col,31);button(x+b-62,745,52,67,'+',()=>turn(i,1),false,col,30)
   });
   button(1164,733,255,91,lab?'Log run   Enter':'Test repair   Enter','Enter',true,ink,22);
   button(1435,733,129,40,'Hint   T','KeyT',false,gold,18);button(1435,784,129,40,'Log   C','KeyC',false,light,18);
   txt('1–'+w.length+'   Select       Left / Right   Adjust       Drag a ring       Space   Spin       N   Music       U   Mute       Y   Gallery',800,864,17,light,mono)
 }
 function overlay(){
   buttons=[];ctx.fillStyle='#010817ac';ctx.fillRect(0,0,1600,900);
   const done=review==='done',page=review==='log',sound=review==='audio';
   strip(282,154,1036,584,done?mint:gold);
   star(800,159,24,ivory);
   txt(done?'REPAIR VERIFIED   /   '+pad(id+1)+' OF 05':page?'MOST RECENT RUNS':sound?'MERIDIAN   /   SOUND':'ATG-09   /   FIELD GUIDE',800,211,19,mint,mono);
   txt(done?job.part+' recovered':page?'Flight log':sound?'Audio mixer':job.name,800,266,45,ivory,serif);
   if(done){
    txt(msg,800,333,25,ice,mono);
    wrap(job.explain,392,397,818,26,white,39);
    txt('Next door   /   '+Repair.jobs[id+1].name,800,573,24,gold);
    button(411,627,220,64,'Replay    R','KeyR');button(651,627,535,64,'Walk onward    Enter',()=>Link8.send('leave'),true,ink,23)
   }else{
    if(page){
     if(!log.length)txt('Your first test will appear here.',800,402,25,light);
     log.slice(0,4).forEach(([a,b],i)=>{fit(a,800,326+i*72,20,910,gold,mono);fit(b,800,355+i*72,18,915,white)})
    }else if(sound){
     button(432,315,468,67,'N     '+tracks[track]+'   /   '+(track?'Drift':'Pulse'),'KeyN',false,gold,22);
     button(914,315,245,67,muted?'U   Muted':'U   Audio on','KeyU',false,mint);
     [vol,fx].forEach((v,i)=>{
      const y=418+92*i;button(450,y,188,62,i?'Effects':'Music',()=>channel=i,false,i===channel?mint:white);
      button(660,y,64,62,'−',()=>{channel=i;changeLevel(-1)});button(1061,y,64,62,'+',()=>{channel=i;changeLevel(1)});
      for(let k=0;k<10;k++)plate(744+k*29,y+9,21,41,k<v*10?mint:'#2d4259',null,3);
     })
    }else{
     job.guide.forEach((line,i)=>fit(line,800,356+i*54,23,940,white));
     txt('T   Get a hint     ·     C   Read your last four tests',800,589,18,gold,mono)
    }
    button(650,630,300,60,'Return    Esc','Escape',true)
   }
 }
 function frame(ms){
   const dt=Math.min(.05,Math.max(0,ms/1000-elapsed));elapsed=ms/1000;
   if(!Link8.paused){
    beat=Math.max(0,beat-1.9*dt);kick*=Math.max(0,1-9*dt);freeze-=dt;
    if(spinning&&freeze<=0&&!review){spin+=dt;phase+=dt*1.4}
    buttons=[];backdrop(spin);platform(spin,won);wheel(spin);
    ctx.fillStyle=h(0,0,382,0,['#020d1efb','#021127f0','#02112700']);ctx.fillRect(0,0,382,108);
    txt('ATG    /    MERIDIAN    08',46,35,16,mint,mono,'left');txt('Repair Bay',46,74,34,ivory,serif,'left');
    txt(lab?'PRACTICE   /   06':'REPAIR    '+pad(id+1)+'   /   05',800,25,17,mint,mono);
    txt(job.name,800,64,45,ivory,serif);
    fit(job.goal,800,102,21,975,white);
    button(1240,24,150,49,'Guide   G','KeyG',false,ivory,19);
    button(1402,24,156,49,muted?'Muted   U':'Audio   O',muted?'KeyU':'KeyO',false,mint,19);
    panels();
    fit(Link8.route||job.input,250,565,18,346,gold,mono);
    txt('Turns   '+moves+'     /     Tests   '+tests,1350,565,17,light,mono);
    controls();if(review)overlay()
   }
   requestAnimationFrame(frame)
 }
 try{
  await Promise.all([sky.decode(),document.fonts.load('20px SerifAT'),document.fonts.load('20px MonoAT'),document.fonts.load('20px Gauge'),document.fonts.load('20px SansAT')]);
  load.hidden=true;Link8.attach(brief,audible);c.focus();requestAnimationFrame(frame)
 }catch(e){load.textContent='Repair Bay could not start. Check the full extraction. '+e.message}
})();
