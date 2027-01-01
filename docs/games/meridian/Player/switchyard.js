'use strict';
(async()=>{
 const $=id=>document.getElementById(id),c=$('board'),ctx=c.getContext('2d'),music=$('music'),sky=$('sky'),load=$('load');
 const dpr=Math.min(1.7,Math.max(1,devicePixelRatio*innerWidth/1600));
 c.width=Math.round(1600*dpr);c.height=Math.round(900*dpr);ctx.scale(c.width/1600,c.height/900);
 const {h,brass,ln,path,plate,el,cir,glow,txt:drawText,star,gem,backdrop,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#effaff',light='#b1cfe5',ice='#8ee6ff',ink='#041020',mono='MonoAT',serif='SerifAT',sans='SansAT',tau=Math.PI*2;
 const faceFor=(s,face)=>/[√ʳ²³⁴−×₀-₉ₚᵏδ→←↵✓]/.test(String(s))?'Gauge':face;
 const txt=(s,x,y,sz,col,face=sans,align='center')=>drawText(s,x,y,sz,col,faceFor(s,face),align);
 const id=Link12.id,lab=id===6,job=Yard.jobs[id],w=Yard.wheels(id),tracks=['Phase_Runner','Afterglow'];
 const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=w.map(a=>0),sel=0,review='',hint=0,undo=[],log=[],buttons=[],mx=-1,my=-1,drag=null;
 let won=false,spinning=!reduced,beat=0,elapsed=0,spin=0,kick=0,since=0;
 let muted=Link12.quiet,track=0,ac=null,fx=.7,vol=.4,channel=0;
 let observed=null;
 const read=()=>pos.slice();
 const brief=()=>w.map((a,i)=>a.name+' '+a.opts[pos[i]]).join('   ·   ');
 const start=lab?'Dispatch any route. Inspect its laps, then solve the orbit challenge for a print.':'Choose a switch and press ← or → to change it. Try Amber first. G explains the rules.';
 let msg=Link12.route&&!lab?'Installed '+Yard.jobs[id-1]?.part+'    /    '+Link12.route+'    ·    G opens the field guide.':start;
 const status=s=>{msg=s;$('say').textContent=s};
 const sayChoice=()=>{$('say').textContent=brief()};
 const audible=on=>{
   music.volume=vol;
   if(!on||Link12.paused||muted){music.pause();if(ac)ac.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(ac?.state==='suspended')ac.resume().catch(()=>{});
 };
 function tick(n=0){
   if(muted||Link12.paused||!fx)return;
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
   if(code==='KeyU'){muted=!muted;Link12.send('mute',String(+muted));audible(true);return true}
   if(code==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';audible(true);return true}
   return false;
 };
 function test(){
   if(won&&!lab){Link12.send('leave');return}
   const r=Yard.trial(id,pos);
   observed=r;preview=lab?1:job.slots.length;beat=1;won=r.ok;
   log.unshift([brief(),r.note]);if(log.length>12)log.pop();
   status(r.note);
   since=elapsed;
   if(won&&lab)status('Orbit print earned. Trace the return lap by lap, or change a switch to experiment.');
   if(won){Link12.send(lab?'bonus':'cleared',r.charge,read());tick(11);if(!lab)review='done'}
   else tick(-6);
 }
 function turn(i,delta){
   if((won&&!lab)||review||i<0||i>=w.length)return;
   sel=i;if(!delta){sayChoice();return}if(lab)won=false;
   const n=w[i].opts.length;
   undo.push([pos.slice(),sel]);if(undo.length>120)undo.shift();
   pos[i]=(pos[i]+delta%n+n)%n;kick+=delta*.10;beat=.34;
   observed=null;status('Switch set. Dispatch to test the route. T gives a hint.');sayChoice();tick(i);
 }
 function changeLevel(d){
   const level=v=>Math.round(10*Math.max(0,Math.min(1,v+d/10)))/10;
   if(channel)fx=level(fx);else vol=level(vol);
   audible(true);tick()
 }
 function key(code,repeat=false){
   if(Link12.paused)return;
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
   if(won&&!lab&&code==='KeyF'){
     review=review==='done'?'':'done';preview=0;
     status('Trace the trip with ← and →. F returns to the result. Enter walks onward.');return
   }
   if(code==='KeyR'){
     pos=w.map(a=>0);won=false;sel=hint=0;undo=[];observed=null;review='';status(start);tick();return
   }
   if(code==='Enter'||code==='NumpadEnter'){if(!won||elapsed-since>.38)test();return}
   if(won&&!lab){
     if(['BracketLeft','ArrowLeft'].includes(code))inspect(-1);
     if(['BracketRight','ArrowRight'].includes(code))inspect(1);
     if(code==='Space')spinning=!spinning;
     return
   }
   if(code==='KeyT'){status(Yard.hint(id,pos,++hint));tick();return}
   if(code==='KeyZ'&&undo.length){won=false;[pos,sel]=undo.pop();observed=null;status('Last adjustment undone.');sayChoice();tick();return}
   if(code==='BracketLeft'||code==='BracketRight'){inspect(code==='BracketLeft'?-1:1);return}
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
   if(e.button!==0||Link12.paused)return;
   c.focus();audible(true);[mx,my]=xy(e);
   const b=hot();if(b){b[4]();if(!b[5]||won&&!lab)return}
   if(review)return;
   if(Math.hypot(mx-800,my-370)<235){drag={i:sel,a:Math.atan2(my-370,mx-800)};c.setPointerCapture(e.pointerId)}
 };
 c.onpointermove=e=>{
   [mx,my]=xy(e);c.style.cursor=hot()?'pointer':review?'default':Math.hypot(mx-800,my-370)<230?'grab':'default';
   if(!drag||review||Link12.paused)return;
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
 let preview=0;
 const hues=['#ffad63','#70e9ff','#e5a1ff'],names=['Amber','Blue','Violet'];
 function pane(x,arrival){
   const left=!arrival,rows=job.runs.length,sz=rows===3?89:134;
   const y=201,edge=left?gold:mint;
   strip(x,y,304,370,edge);
   let title=left?'Departure':'Destination';
   if(left&&observed)title=lab?'Lap '+preview:preview?'Switch '+preview:'Departure';
   txt(title,x+152,y+43,34,ivory,serif);
   ln([x+25,y+75],[x+279,y+75],edge+'82');
   job.runs.forEach(([a,b,u,v,p],i)=>{
     const yy=y+88+sz*i+sz/2;
     const pair=left?(observed?(lab?observed.cycle[preview][i]:observed.tracks[i][preview]):[a,b]):[u,v];
     const yy0=yy-(rows===2?29:23);
     gem(x+38,yy0,9,i);txt(names[i],x+58,yy0,19,hues[i],sans,'left');
     txt('mod '+(p||job.p),x+274,yy0,17,light,mono,'right');
     fit(Yard.pair(pair),x+152,yy+18,rows===2?37:32,240,white,mono);
     if(i+1<rows)ln([x+30,yy+sz/2-4],[x+274,yy+sz/2-4],'#53748c80')
   })
 }
 function inspect(delta){
   if(!observed||review)return;
   const n=lab?observed.cycle.length:job.slots.length+1;
   preview=(preview+delta+n)%n;tick(2)
 }
 function panels(){
   pane(49,false);pane(1247,true);
   let notes=['Each pair is (X, Y). Wrap after every switch.','Outbound   /   X + Y    ·    X + Y    ·    Y + X','Silent courier   /   (1, 2)    ·    Predict its final Y',
    'Return gauge   /   25 addresses required','Fuel   /   '+Yard.fuel(Yard.pathOf(job,pos))+' of 5 cells','Amber   /   mod 5       Blue and Violet   /   mod 7','Lap counter   /   Find the first shared return'];
   if(observed)notes[id]=lab?(won?'Orbit print earned    ·    ':'')+'Inspect lap '+preview+' of '+observed.count:'Trace   /   '+(preview?'after switch '+preview:'departure')+'    ·    See left panel';
   const field=notes[id],fieldCol=observed?mint:gold;
   plate(538,584,524,52,'#041326f6',fieldCol,12,1.7);
   fit(field,800,610,18,observed?396:488,fieldCol,mono);
   if(observed){
     button(546,591,44,38,'‹',()=>inspect(-1),false,white,28);
     button(1010,591,44,38,'›',()=>inspect(1),false,white,28);
   }
   const at=observed&&!lab&&preview&&won?preview-1:sel;
   const slot=job.slots[at],s=slot?.[pos[at]];
   let info=s?{'0':'Coast keeps both numbers.',A:'Replace X with X + Y. Keep Y.',B:'Replace Y with Y + X. Keep X.',a:'Replace X with X − Y. Keep Y.',b:'Replace Y with Y − X. Keep X.',N:'Replace X with −X. Keep Y.',S:'Swap X and Y.',D:'Double X. Keep Y.',T:'Multiply X by five. Keep Y.'}[s]:lab?'Predict the first joint return.':'Predict the silent courier’s Y.';
   if(id===4)info+='    /    '+Yard.fuel(s)+' fuel';
   if(!lab&&observed&&won&&!preview)info='Launch readings before the first switch.';
   plate(506,134,588,41,'#021328df','#537885',11);
   fit(info,800,154,19,556,mint);
 }
 function survey(t){
  const count=job.slots.length,gap=[0,0,353,258,203][count],radius=[0,0,111,91,72][count];
  const cx=i=>800+gap*(i-(count-1)/2),cy=368;
  const curve=(u,i)=>cy+(job.runs.length===3?i-1:i*2-1)*(57*Math.cos(u*2*Math.PI+.27)+9)+11*Math.sin(4*Math.PI*u);
  const steps=108;
  function rail(i){
   const q=h(374,cy,1226,cy,[hues[i]+'5c',hues[i],ivory,hues[i],hues[i]+'5c']);
   for(const [offset,s,c] of [[0,16,hues[i]+'0c'],[0,8,hues[i]+'26'],[-6,1,hues[i]+'99'],[6,1,hues[i]+'99'],[0,2.7,q]]){
    ctx.beginPath();for(let k=0;k<=steps;k++){
     const u=k/steps;ctx.lineTo(350+900*u,curve(u,i)+offset)
    }ctx.strokeStyle=c;ctx.lineWidth=s;ctx.stroke()
   }
   for(let k=0;k<15;k++){
    const u=(k/15+t*.11)%1;
    cir(350+900*u,curve(u,i),1.6,ivory);
   }
  }
  function courier(i){
    const u=(.31+.43*i+t*.102)%1,x=350+u*900,y=curve(u,i);
    const c=hues[i],turn=Math.atan2(curve(u+.003,i)-curve(u-.003,i),5.4);
    ctx.save();ctx.translate(x,y);ctx.rotate(turn);
    glow(-26,0,72,c,.38);
    const body=brass(-15,-19,0,17);
    for(const k of [-1,1]){
     ctx.save();ctx.scale(1,k);
     path([[-24,5],[-75,13],[-24,14]],h(-75,0,-20,0,[c+'00',c,ivory]));
     path([[28,0],[-32,26],[-23,6],[-39,2],[-17,0]],body,'#251724',1.5);
     path([[12,2],[-26,19],[-18,8]],'#122842',c,1);
     ln([-30,13],[-8,7],ivory,1.4);glow(-26,10,10,c,.9);
     ctx.restore();
    }
    path([[-30,0],[-14,-10],[43,0],[-14,10]],brass(-4,-10,0,10),ivory);
    path([[-18,0],[-5,-7],[24,0],[-5,7]],h(-9,-5,10,7,[c,'#0b2335',c]),'#172932',1);
    glow(-5,0,17,c,.6);gem(-4,0,5,i);ctx.restore()
  }
  function port(i,front){
   const x=cx(i),y=cy,r=radius,ry=147,focus=observed&&won&&!lab?preview===i+1:sel===i,code=job.slots[i][pos[i]],col=focus?mint:gold;
   const metal=brass(x-r*.6,y-153,x+r*.65,y+153);
   const a0=front?-tau/4:tau/4,a1=a0+tau/2;
   const orbit=(offset,color,s,dx=0)=>el(x+dx,y,r+offset,ry+offset,color,s,null,a0,a1);
   if(!front){
     glow(x,y,205,focus?mint:'#2f99cb',focus?.21:.16);
     el(x,y,r-8,ry-8,null,0,h(x-r,y,x+r,y,['#102742a6','#152c4b38','#06213191']));
     el(x,y+166,r*.84,17,'#b89568',1.2,metal);el(x,y+163,r*.83,16,'#1e1927',2,'#0b1525');
     el(x,y+162,r*.74,12,col,1.6);
     path([[x-39,y+165],[x-27,y+127],[x+27,y+127],[x+39,y+165]],brass(x-38,y,x+38,y),'#351c27');
     for(let j=-1;j<2;j++)ln([x+j*19,y+161],[x+j*15,y+140],j?ivory:col,2.4);
   }
   for(const [offset,s,b,d] of [[2,22,'#081425',-9],[2,19,metal,-7],[2,12,'#2e2130',-7],[2,1.7,col,-8],[1,18,metal,0],[1,12,'#382130',0],[1,9,'#092137',0],[8,1,ivory,0],[-8,2,col,0],[-15,1,'#deb67694',0],[15,1.2,'#e1b167',0]])orbit(offset,b,s,d);
   for(let k=0;k<60;k++){
    let a=a0+((k+.25+(focus?.45:.17)*t+Math.abs(kick))%60)/60*Math.PI;
    const pt=d=>[x+(r+d)*Math.cos(a),y+(ry+d)*Math.sin(a)];
    ln(pt(-3),pt(k%5===0?5:1),k%5===0?col:'#d3a669',k%5===0?2:1);
    if(k%15===0){
      let [u,v]=pt(0);cir(u,v,10,'#071a29',gold,1.5);gem(u,v,6,focus?1:0)
    }
   }
   if(front){
    glow(x,y-ry-5,36,col,.5);
    cir(x,y-ry,19,ink,metal,3);cir(x,y-ry,15,'#0c2536',col,1.1);
    txt(i+1,x,y-ry+1,19,ivory,mono);
    const labelY=541;
    plate(x-77,labelY,154,39,'#061526fa',col,9,focus?2:1);
    fit(Yard.labels[code],x,labelY+19,20,141,focus?mint:ivory,mono);
    buttons.push([x-r-10,194,r*2+20,389,()=>turn(i,0),true]);
   }
  }
  for(let i=0;i<count;i++)port(i,false);
  for(let i=0;i<job.runs.length;i++){rail(i);courier(i)}
  for(let i=0;i<count;i++)port(i,true);
  if(!reduced&&beat>0)glow(cx(Math.min(sel,count-1)),cy,210,mint,beat*.32)
 }
 function controls(){
  ctx.fillStyle='#030d1eee';ctx.fillRect(0,656,1600,244);ln([0,656],[1600,656],'#b18d57');
  fit(msg,800,689,22,1492,won?mint:ivory);
  if(won&&!lab){
    button(147,728,215,92,'Replay   R','KeyR');
    button(381,728,226,92,'‹   Previous','BracketLeft');
    button(626,728,206,92,'Next   ›','BracketRight');
    button(851,728,226,92,'Result   F','KeyF');
    button(1096,728,350,92,'Walk onward   Enter','Enter',true,ink,23);
    txt('TRACE    /    '+preview+' OF '+job.slots.length+' SWITCHES',800,860,17,mint,mono);return
  }
  const width=Math.min(360,1040/w.length),left=674-w.length*width/2;
  w.forEach((a,i)=>{
   const x=left+i*width;
   plate(x,728,width-12,98,i===sel?'#163550':'#081a2e',i===sel?mint:'#52748a',13,1.7);
   buttons.push([x,728,width-12,98,()=>turn(i,0)]);
   fit(a.name.startsWith('SWITCH') ? a.name : (i+1)+'   '+a.name,x+width/2-6,750,16,width-94,i===sel?mint:light,mono);
   fit(value(i),x+width/2-6,791,28,width-118,ivory,mono);
   for(const side of [-1,1])button(side<0?x+8:x+width-67,743,47,68,side<0?'−':'+',()=>turn(i,side),false,i===sel?mint:gold,26)
  });
  button(32,730,108,42,'Undo   Z','KeyZ',false,white,16);button(32,782,108,42,'Reset   R','KeyR',false,white,16);
  button(1215,728,221,98,lab?'Run orbit':won?'Return':'Dispatch','Enter',true,ink,24);
  button(1452,730,116,42,'Hint   T','KeyT',false,gold,17);button(1452,782,116,42,'Log   C','KeyC',false,white,17);
  fit('1–'+w.length+'   Select     ← / →   Change     Enter   Dispatch     [ ]   Trace     Space   Motion     N   Music     U   Mute     Y   Gallery',800,865,17,1450,light,mono);
 }
 function overlay(){
  const win=review==='done',audio=review==='audio',logs=review==='log';
  ctx.fillStyle='#01091ace';ctx.fillRect(0,0,1600,900);strip(345,150,910,590,gold);
  txt(win?'CONVOY DOCKED':audio?'SOUND':logs?'LAST FOUR TESTS':'FIELD GUIDE',800,203,19,mint,mono);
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
   wrap(win||lab&&won?job.why:job.guide,428,329,746,24,white,34);
   fit(win||lab&&won?'Card earned   /   Press C in the hallway to see your print':job.tip,800,563,20,751,gold)
  }
  if(win){
   button(412,621,190,64,'Replay   R','KeyR');
   button(622,621,230,64,'Trace trip   F','KeyF');
  }
  button(win?872:620,621,win?316:360,64,win?'Walk onward    Enter':'Resume    Esc',win?'Enter':'Escape',true)
 }
 function frame(ms){
  const dt=Math.min(.07,Math.max(0,ms/1000-elapsed));elapsed=ms/1000;
  if(!Link12.paused){
   beat=Math.max(0,beat-dt*2);kick*=Math.max(0,1-8*dt);
   if(spinning&&!review)spin+=dt;
   buttons=[];backdrop(spin);platform(spin,won);survey(spin);
   ctx.fillStyle=h(0,0,420,0,['#040f25f9','#061029d0','#02112700']);ctx.fillRect(0,0,420,102);
   txt('ATG   /   MERIDIAN     12',48,36,16,mint,mono,'left');txt('Star Switchyard',48,74,35,ivory,serif,'left');
   txt(lab?'STUDIO    /    07':'ROUTE   '+pad(id+1)+'    /    06',800,26,17,mint,mono);
   txt(job.name,800,69,53,ivory,serif);fit(job.goal,800,108,22,968,white);
   button(1240,24,150,49,'Guide   G','KeyG',false,ivory,19);
   button(1400,24,157,49,muted?'Muted   U':'Audio   O',muted?'KeyU':'KeyO',false,mint,19);
   panels();controls();if(review){buttons=[];overlay()}
  }
  requestAnimationFrame(frame)
 }
 try{
  await Promise.all([sky.decode(),document.fonts.load('20px SerifAT'),document.fonts.load('20px MonoAT'),document.fonts.load('20px Gauge'),document.fonts.load('20px SansAT')]);
  load.hidden=true;Link12.attach(brief,audible);c.focus();requestAnimationFrame(frame)
 }catch(e){load.textContent='Star Switchyard could not start. Check the full extraction. '+e.message}
})();
