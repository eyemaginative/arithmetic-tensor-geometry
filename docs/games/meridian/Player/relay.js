'use strict';
(async()=>{
 const $=id=>document.getElementById(id),canvas=$('board'),sky=$('sky'),audio=$('music'),say=$('say'),c=canvas.getContext('2d');
 const ratio=Math.min(1.6,Math.max(1,devicePixelRatio*innerWidth/1600));
 canvas.width=Math.round(1600*ratio);canvas.height=Math.round(900*ratio);c.scale(canvas.width/1600,canvas.height/900);
 const {ln,plate,cir,glow,star,path,el,brass,h,backdrop,ivory,gold,mint}=Art(c,sky);
 const id=Link13.id,mode=id?'bay':Link13.route==='yard'?'yard':Link13.route==='array'?'array':'brief';
 const brief=mode==='brief',array=mode==='array',spherical=id>=3,lab=id===6;
 const story=array?Relay.recoverStory:Relay.stories[id],w=array?Relay.rescue:Relay.wheels[id];
 const mono='MonoAT',sans='SansAT',title='SerifAT',blue='#7fe4ff',soft='#c1d7e5',pink='#e9b6ff',ink='#041529',white='#f5fcff',tau=Math.PI*2;
 const label=Relay.names[id],subtitle=['R13    /    EXPEDITION  01','R13    /    BAY  02','R13    /    BAY  03','R13    /    BAY  04','R13    /    BAY  05','R13    /    BAY  06','R13    /    STUDIO  07'][id];
 const flow=brief?'DISTRESS BEACON':array?'RECOVERY ARRAY   /   11':mode==='yard'?'STAR SWITCHYARD   /   12':'ANTIPODE RELAY';
 let sel=0,pos=w.map(()=>0),undo=[],past=[],out=null,won=false,awarded=false,hint=0,popup='',trace=-1,clock=0,last=0;
 let active=true,motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,drag=null,roll=-.56,pitch=.36,btns=[],hot='',musicIndex=0,quiet=Link13.quiet,volume=.4,fx=.7,mix=0,ac=null;
 const tracks=['Twin_Wake','Afterglow','Phase_Runner'],colors=[gold,blue,pink],pair=a=>'('+a.join(', ')+')',axis=Relay.axis;
 const get=()=>array?{rows:[Relay.mod(pos[0]+pos[1]),Relay.mod(pos[0]+2*pos[1])],ok:Relay.recover(pos)}:Relay.trial(id,pos);
 const summary=()=>w.map(([n,v],i)=>n+' '+v[pos[i]]).join('   /   ');
 function announce(t){say.textContent=t}
 function sound(){
  audio.volume=volume;
  if(active&&!quiet&&!Link13.paused){if(audio.paused)audio.play().catch(()=>{});}else audio.pause()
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
 function setMusic(){musicIndex=(musicIndex+1)%tracks.length;audio.src='Music/'+tracks[musicIndex]+'.mp3';sound();announce(tracks[musicIndex].replaceAll('_',' '))}
 function change(i,d){
  if(won&&!lab)return;
  undo.push(pos.slice());if(undo.length>80)undo.shift();sel=i;pos[i]=Relay.mod(pos[i]+d,w[i][1].length);
  out=null;won=false;trace=-1;note(i);announce(summary())
 }
 function moveTrace(d){
  if(!(spherical||mode==='yard'))return;
  const len=spherical?get().route.states.length:4;
  trace=trace<0?(d<0?len-1:0):Relay.mod(trace+d,len);note(3);
  if(spherical){const s=get().route.states[trace];announce('Leg '+trace+', dock '+axis(s.a)+', needle '+axis(s.h))}
 }
 function evaluate(){
  if(brief){Link13.send('to-array');return}
  if(won&&!lab){if(array)Link13.send('to-yard','',pos.slice());else Link13.send('leave');return}
  out=get();
  if(array)out.report='Dish I   '+out.rows[0]+'     /     Dish II   '+out.rows[1];
  won=out.ok;trace=-1;
  past.unshift([summary(),out.report]);past=past.slice(0,6);
  announce(out.report+(won?'  '+story.why:'  Try again.'));
  note(won?10:0,won);
  if(won){
   if(!array&&!awarded){Link13.send(lab?'bonus':'cleared',out.charge,pos.slice());awarded=true}
   popup='win'
  }
 }
 function press(k,repeat=false){
  if(Link13.paused)return;sound();
  if(k==='KeyU'&&!repeat){quiet=!quiet;Link13.send('mute',quiet?'1':'0');sound();return}
  if(k==='KeyN'&&!repeat){setMusic();return}
  if(k==='Space'&&!repeat){motion=!motion;return}
  if(k==='KeyO'&&!repeat&&popup!=='win'){popup=popup==='mix'?'':'mix';return}
  if(popup){
   if(popup==='mix'&&/^Arrow/.test(k)){
    if(['ArrowDown','ArrowUp'].includes(k))mix=1-mix;
    else{let d=k==='ArrowRight'?.05:-.05;const v=Math.max(0,Math.min(1,(mix?fx:volume)+d));if(mix){fx=v;note(4)}else volume=v;sound()}
    return
   }
   if(k==='KeyT'&&popup==='hint'){hint=Math.min(3,hint+1);announce(story.hints[hint-1]);return}
   if(k==='Enter'&&!repeat&&popup==='win'&&!lab){popup='';evaluate();return}
   if(['Escape','Enter','KeyG','KeyC','KeyF','KeyR'].includes(k)&&!repeat){
    popup='';if(k==='KeyR'&&(!won||lab))press(k);if(k==='KeyF'&&(spherical||mode==='yard'))moveTrace(1)
   }
   return
  }
  if(k==='Enter'||k==='NumpadEnter'){if(!repeat)evaluate();return}
  if(brief)return;
  if(k==='KeyG'){popup='guide';announce(story.guide);return}
  if(k==='KeyC'){popup='log';return}
  if(k==='KeyT'&&!repeat){popup='hint';hint=Math.min(3,hint+1);announce(story.hints[hint-1]);return}
  if(k==='KeyR'&&(!won||lab)){pos=w.map(()=>0);sel=0;won=false;out=null;undo=[];trace=-1;roll=-.56;pitch=.36;announce(summary());return}
  if(k==='KeyZ'&&undo.length&&(!won||lab)){pos=undo.pop();out=null;trace=-1;won=false;announce(summary());return}
  if(k==='KeyF'&&(spherical||mode==='yard')){trace=trace>=0?-1:0;return}
  if(k==='BracketLeft'||k==='BracketRight'){moveTrace(k==='BracketLeft'?-1:1);return}
  if(k==='Escape'){trace=-1;return}
  if(/^Digit[1-4]$/.test(k)&&+k.slice(-1)<=w.length){sel=+k.slice(-1)-1;trace=-1;announce(summary());return}
  if(k==='ArrowUp'||k==='ArrowDown'){sel=Relay.mod(sel+(k==='ArrowUp'?-1:1),w.length);trace=-1;return}
  if(k==='ArrowLeft'||k==='ArrowRight'){
    const d=k==='ArrowLeft'?-1:1;if(trace>=0)moveTrace(d);else change(sel,d)
  }
 }
 addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.code==='Tab')return;e.preventDefault();press(e.code,e.repeat)});
 function at(e){const b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*1600/b.width,(e.clientY-b.top)*900/b.height]}
 function hit(x,y){return btns.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)}
 canvas.onpointerdown=e=>{
  if(e.button!==0||Link13.paused)return;
  canvas.focus();sound();const [x,y]=at(e),b=hit(x,y);
  if(b){b.action();return}
  if(spherical&&!popup&&Math.hypot(x-970,y-408)<255){drag=[x,y,roll,pitch];canvas.setPointerCapture(e.pointerId)}
 };
 canvas.onpointermove=e=>{
  const [x,y]=at(e);
  if(drag){roll=drag[2]+(x-drag[0])*.008;pitch=Math.max(-1.35,Math.min(1.35,drag[3]+(y-drag[1])*.008));return}
  hot=hit(x,y)?.key||'';canvas.style.cursor=hot?'pointer':spherical&&Math.hypot(x-970,y-408)<255?'grab':'default'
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
 function ship(x,y,dir,tint,sz){
  c.save();c.translate(x,y);c.rotate(dir);c.scale(sz,sz);
  glow(-17,0,37,tint,.66);path([[-15,-5],[-58,0],[-15,5]],tint+'80');ln([-55,0],[-12,0],white,1.4);
  for(let sign of [-1,1]){c.save();c.scale(1,sign);path([[27,0],[6,6],[-24,18],[-14,5],[-19,0]],h(0,0,0,18,[white,'#63778e','#0a233d']),tint,1.3);ln([-12,3],[-24,16],white,1.3);c.restore()}
  path([[31,0],[-7,-5],[-15,0],[-7,5]],'#fff5d8');path([[14,0],[0,-3],[-7,0],[0,3]],ink);cir(-1,0,1.7,tint);c.restore()
 }
 function intro(){
  c.fillStyle=ink;c.fillRect(0,0,1600,900);
  const dw=sky.width*900/sky.height;c.drawImage(sky,1600-dw,0,dw,900);
  c.fillStyle=h(0,0,1530,0,['#020b18f5','#031327b4','#04102b17','#040b2000']);c.fillRect(0,0,1600,900);
  c.fillStyle=h(0,540,0,900,['#00112000','#020a16ef']);c.fillRect(0,540,1600,360);
  text('M E R I D I A N      /      A N T I P O D E   R E L A Y',94,86,21,mint,mono);ribbon(96,129,555);
  text('The Lost Convoy',88,222,82,ivory,title);
  text('EXPEDITION  01     /     2 SHIPS     /     1 DISTRESS CALL',96,299,20,gold,mono);
  para('Amber is transmitting. Blue has gone dark. The two ships are tethered to the same controls. Bring them home together.',96,368,632,28,white,1.46);
  let n=0;for(const [key,msg] of [['11','Recover Blue’s launch coordinates.'],['12','Find one route for both ships.'],['13','Return with the convoy print.']]){
   const y=548+n*53;cir(118,y,18,'#082337',n===0?mint:'#6392a7');text(key,118,y,17,n?soft:mint,mono,'center');text(msg,161,y,23,n?soft:white);n++
  }
  button(94,724,514,78,'Travel to Recovery Array     Enter','Enter',true,25);
  text('Y    Gallery        M    Map        O    Mixer        U    Mute',97,849,18,soft,mono);
  button(1347,62,166,48,quiet?'Muted   U':'Audio on   U','KeyU');
  for(let j=0;j<2;j++){
   const x=962+j*227,y=477-j*164,clr=j?blue:gold;
   for(let d=0;d<3;d++){let f=(clock*.42+d/3)%1;c.globalAlpha=.84*(1-f);cir(x,y,20+56*f,null,clr,1.6)}
   c.globalAlpha=1;ship(x,y,-.49,clr,1.29);text(j?'BLUE  /  LOST':'AMBER  /  LIVE',x,y+82,17,clr,mono,'center')
  }
 }
 function readouts(x,y,rows,ww=425){
  rows.forEach(([a,b],i)=>{let yy=y+i*53;text(a,x,yy,19,soft,mono);text(String(b),x+ww,yy,25,i===0?gold:blue,'Gauge','right',ww*.65);ln([x,yy+25],[x+ww,yy+25],'#7facae40')})
 }
 function instrument(r){
  const y=394;
  // Polished twin sensing rings, rotating read heads and two tracking beams.
  for(let j=0;j<2;j++){
   const x=850+413*j,clr=j?blue:gold,reading=r.rows[j],needle=reading*tau/7-Math.PI/2;
   for(let u=0;u<2;u++)el(x,560,164-u*16,24-u*7,brass(x-165,560,x+165,560),u?2:5,u?null:'#071629');
   for(let s of [-1,1]){ln([x+s*96,487],[x+s*121,557],brass(x,480,x,557),12);cir(x+s*96,487,9,'#0d1b32',gold,2)}
   glow(x,y,205,clr,.25);cir(x,y,145,'#071429e8',brass(x-120,y-105,x+110,y+90),10);
   for(let n=0;n<49;n++){
    let a=n*tau/49-Math.PI/2;const point=d=>[x+Math.cos(a)*d,y+Math.sin(a)*d];ln(point(135),point(n%7?128:119),n%7?'#6e909d':clr,n%7?1.2:3);
    if(n%7===0)text(String(n/7),...point(102),23,n/7===reading?white:soft,mono,'center')
   }
   cir(x,y,79,'#091d32',clr,1.5);cir(x,y,70,'#030d1d','#557581');
   c.save();c.translate(x,y);c.rotate(needle);path([[123,0],[84,-8],[85,8]],clr,white,1);glow(109,0,31,clr,.58);c.restore();
   text(String(reading),x,y-3,76,clr,title,'center');text('LIVE',x,y+42,15,soft,mono,'center');
   text(j?(array?'X + 2Y':'X − Y'):'X + Y',x,182,30,clr,'Gauge','center');
   text('DISH  '+(j?'II':'I')+'     /     TARGET  '+(j?(array?'4':'5'):(array?'6':'3')),x,222,18,white,mono,'center');
   for(let i=0;i<60;i++){
    let u=(i/60+clock*.15)%1,b=x+(1057-x)*(.71+.29*u);
    cir(b,394+20*Math.sin(u*tau*(reading+1)+clock*2)*Math.sin(u*Math.PI),1.8,clr)
   }
  }
  star(1057,394,17,white);glow(1057,394,34,mint,.75)
 }
 function convoy(r){
  const st=trace<0?3:trace;
  for(let i=0;i<4;i++){
   const x=715+i*227;
   text(i?w[i-1][1][pos[i-1]]:'Launch',x,201,24,i===trace?mint:white,'Gauge','center');
   ln([x,233],[x,569],i===trace?mint+'8a':'#91d8ff39',1.2)
  }
  for(let j=0;j<2;j++){
   const y=301+j*193,col=colors[j],goal=j?'(2, 4)':'(2, 1)';
   for(let k=-1;k<=1;k++)ln([702,y+k*7],[1396,y+k*7],col+(k?'58':'bf'),k?1:2);
   for(let i=0;i<4;i++){
    const x=715+227*i;glow(x,y,54,col,.37);cir(x,y,33,'#09182a',brass(x-28,y-20,x+28,y+20),6);cir(x,y,24,ink,col,2);
    if(trace>=0?i===st:!motion&&i===0)ship(x,y,0,col,.93);else star(x,y,9,col);
    text(!i||i<=trace||out?pair(r.rows[j][i]):'· · ·',x,y+69,24,col,mono,'center')
   }
   if(trace===-1&&motion){const t=(clock*.21+j*.09)%1;ship(715+t*681,y,0,col,.72)}
   text((j?'BLUE':'AMBER')+'   →   '+goal,1060,y+36,17,col,mono,'center')
  }
 }
 function matrix(r){
  text('SHIP',730,213,18,soft,mono,'center');text('ORIGINAL PAIR',1030,213,18,gold,mono,'center');text('NEW PAIR',1330,213,18,mint,mono,'center');
  for(let j=0;j<4;j++){
   const y=281+j*81,d=(j>>1)^(j&1),freq=r.rows.filter(q=>String(q)===String(r.rows[j])).length;
   plate(630,y-32,820,64,'#08172be5','#7cacc955',10);
   text(pair([j>>1,j&1]),730,y,24,white,mono,'center');text(pair([d,d]),1030,y,24,gold,mono,'center');text(pair(r.rows[j]),1330,y,24,freq===1?mint:pink,mono,'center');
   for(let x of [860,1160]){ln([x-28,y],[x+22,y],'#89afc5',1.6);path([[x+27,y],[x+15,y-6],[x+15,y+6]],soft)}
  }
  text('Each row is one possible launch.',1040,601,20,white,sans,'center')
 }
 function globe({route}){
  const {word,states,ends,legs}=route,x0=970,y0=403,R=198;
  const P=a=>[1,2,3].map(n=>Math.abs(a)===n?Math.sign(a):0);
  const rot=roll+(motion&&trace<0?.21*Math.sin(clock*.38):0);
  const point=([x,y,z])=>{
    let a=x*Math.cos(rot)+y*Math.sin(rot),b=y*Math.cos(rot)-x*Math.sin(rot);
    return [x0+R*a,y0-R*(z*Math.cos(pitch)-b*Math.sin(pitch)),b*Math.cos(pitch)+z*Math.sin(pitch)]
  };
  const arc=(a,b,t)=>a.map((x,i)=>x*Math.cos(t*tau/4)+b[i]*Math.sin(t*tau/4));
  const at=trace>=0?trace:motion?(clock*.94)%(legs+.95):0;
  glow(x0,y0,249,'#67ffc9',.31);
  const g=c.createRadialGradient(x0-98,y0-104,3,x0,y0,R);g.addColorStop(0,'#1f5367');g.addColorStop(.5,'#083044');g.addColorStop(.94,'#021427');g.addColorStop(1,'#196070');
  cir(x0,y0,R,g,blue,1.7);cir(x0,y0,R+7,null,'#68e7ed99',1.3);cir(x0,y0,R+13,null,'#f4cb7a85',1.6);
  for(let i=0;i<96;i++){let a=i*tau/96;const tick=r=>[x0+r*Math.cos(a),y0+r*Math.sin(a)];ln(tick(207),tick(i%8?211:217),i%8?'#65b7c3':gold,i%8?1:3)}
  function ring(fn){
   let last=point(fn(0));
   for(let i=1;i<=72;i++){
    let q=point(fn(tau*i/72));if(q[2]>.005)ln(last,q,'#64dcca44',1);last=q
   }
  }
  for(let i=0;i<12;i++)ring(t=>[Math.cos(t)*Math.sin(i*tau/24),Math.cos(t)*Math.cos(i*tau/24),Math.sin(t)]);
  for(let i=1;i<12;i++){let u=i*tau/24;ring(t=>[Math.sin(u)*Math.cos(t),Math.sin(u)*Math.sin(t),Math.cos(u)])}
  const seg=[];
  for(let i=0;i<legs;i++){
   let a=P(states[i].a),b=P(states[i+1].a),clr=colors[(states[i+1].gate-1)%3];
   for(let j=0;j<44;j++)seg.push([point(arc(a,b,j/44)),point(arc(a,b,(j+1)/44)),clr,i,j])
  }
  for(const [a,b,col,i,j] of seg.sort((a,b)=>a[0][2]-b[0][2])){
   if(a[2]<0&&j%4<2)continue;
   c.globalAlpha=(a[2]<0?.5:1)*(trace<0||i===trace-1?1:.43);ln(a,b,ink,8);ln(a,b,col,4.2)
  }
  c.globalAlpha=1;
  for(let q of [-1,1,-2,2,-3,3]){
   const [x,y,z]=point(P(q)),col=Math.abs(q)===1?gold:blue;
   cir(x,y,7,z<0?ink:col,ivory,1.5);
   const top=y>y0?y+23:y-23;plate(x-23,top-13,46,26,'#030e20ed',null,5);
   text(axis(q),x,top,17,col,'Gauge','center')
  }
  const s=Math.min(legs,at),i=Math.min(Math.floor(s),legs-1),u=s-i,a=P(states[i].a),b=P(states[i+1].a),v=arc(a,b,u);
  const q=point(v);glow(...q.slice(0,2),33,white,.8);cir(...q.slice(0,2),7,white,ink,2);
  if(id>3){
   let h0=P(states[i].h),h1=P(states[i+1].h),dir=states[i].h===states[i+1].h?h0:arc(h0,h1,u);
   const dest=point(v.map((x,j)=>x+.32*dir[j])),ang=Math.atan2(dest[1]-q[1],dest[0]-q[0]);
   ln(q,dest,ink,8);ln(q,dest,mint,4);
   path([dest,...[-.48,.48].map(t=>[dest[0]-15*Math.cos(ang+t),dest[1]-15*Math.sin(ang+t)])],mint,ink,1)
  }
  const traced=trace>=0;
  text(traced?'LEG '+trace+' / '+legs:'DRAG TO TURN',x0,149,18,mint,mono,'center');
  text('ROUTE    '+[...word].join('  ·  '),x0,660,21,white,mono,'center');
  plate(1255,160,253,449,'#041224e3','#83d9dc88',12);
  text('GATE ATLAS',1280,194,19,gold,mono);
  text('From +X, visit',1280,228,19,soft);
  for(let [i,k] of Object.keys(Relay.ops).entries()){
   const y=274+46*i;text(k,1282,y,23,word.includes(k)?mint:soft,mono);
   text(Relay.ops[k].map(axis).join('  '),1331,y,20,white,'Gauge');ln([1280,y+23],[1484,y+23],'#75acc446')
  }
  para('From −X, reverse all signs in that gate.',1280,520,211,18,soft,1.42);
  if(traced){
   let s=states[trace];text((s.gate?'Gate '+s.gate:'Start')+'    '+axis(s.a)+(id===3?'':'    /    '+axis(s.h)),1382,584,19,mint,'Gauge','center',218)
  }else text(legs+' quarter arcs',1382,584,19,mint,mono,'center');
 }
 function left(r){
  plate(78,156,457,466,'#041329dc','#7caab28a',13,1.5);
  text('FLIGHT PLAN',110,195,20,mint,mono);ribbon(110,221,393);
  const bottom=para(story.task,110,263,391,24,white,1.41);
  const data=array?[['Dish I','X + Y = 6'],['Dish II','X + 2Y = 4'],['Clock','7']]:
   id===0?[['Amber','(0, 1) → (2, 1)'],['Blue','(1, 5) → (2, 4)'],['Routes','216']]:
   id===1?[['Sum','3'],['Difference','5'],['Clock','7']]:
   id===2?[['Old pair','X + Y, X − Y'],['Keep','X + Y'],['Clock','2']]:
   id===3?[['Launch','+X'],['Map address','X'],['Goal','−X']]:
   id===4?[['Launch','+X'],['Needle','+Y'],['First gate','C']]:
   id===5?[['Start','+X  /  +Y'],['Target','−X  /  −Y'],['Fuel',r.route.legs+' / 6']]:
   [['Start','+X  /  +Y'],['Target','+X  /  −Y'],['Weaves','125']];
  readouts(110,Math.max(424,bottom+47),data,393);
  text(id===3?'Two docks share an address.':spherical?'Position first. Needle second.':id===2?'Each bit wraps at 2.':'Wrap 7 to 0 and −1 to 6.',110,592,18,soft,sans,'left',390)
 }
 function stage(){
  backdrop(clock);c.fillStyle=h(0,0,0,140,['#030e20fa','#030a1844']);c.fillRect(0,0,1600,140);
  text(subtitle+'     ·     '+flow,84,51,19,mint,mono);text(label,80,105,56,ivory,title);
  const r=get();
  button(891,55,145,51,'Guide  G','KeyG');button(1048,55,142,51,'Hint  T','KeyT');
  button(1202,55,134,51,'Log  C','KeyC');button(1348,55,170,51,quiet?'Muted  O':'Mixer  O','KeyO');
  left(r);if(spherical)globe(r);else if(mode==='yard')convoy(r);else if(id===2)matrix(r);else instrument(r);
  const canTrace=spherical||mode==='yard';
  let str=out?out.report:canTrace?'F   Step through the flight':'Turn a dial to compare readings.';
  if(trace>=0)str=mode==='yard'?'Step '+trace+' / 3     '+pair(r.rows[0][trace])+'    '+pair(r.rows[1][trace]):'Leg '+trace+' / '+r.route.legs+'    '+axis(r.route.states[trace].a)+(id>3?'    Needle '+axis(r.route.states[trace].h):'');
  if(spherical)text(str,86,660,20,out?(won?mint:gold):white,'Gauge','left',627);
  else text(str,800,656,23,out?(won?mint:gold):white,'Gauge','center',1070);
  if(canTrace){button(1243,635,73,48,'[','BracketLeft');button(1323,635,111,48,trace<0?'Trace F':'Back F','KeyF');button(1441,635,73,48,']','BracketRight')}
  const step=1118/w.length;
  for(const [i,[name,choices]] of w.entries()){
   const x=82+i*step,width=step-13,y=713;
   plate(x,y,width,106,i===sel?'#0d3045f7':'#051324f5',i===sel?mint:'#7694a895',10,i===sel?2:1.3);
   text((i+1)+'    '+name.toUpperCase(),x+width/2,y+25,17,i===sel?mint:soft,mono,'center',width-24);
   text(String(choices[pos[i]]),x+width/2,y+66,29,ivory,'Gauge','center',width-88);
   for(let d of [-1,1]){
    const v=x+(d===1?width-26:26);
    path([[v+8*d,y+66],[v-4*d,y+55],[v-4*d,y+77]],i===sel?mint:soft);
    register(d===1?x+width/2:x,y,width/2,106,'dial'+i+d,()=>change(i,d))
   }
  }
  button(1204,713,311,106,won&&!lab?(array?'Travel to Wing 12':'Walk onward'):array?'Recover   Enter':lab?'Test weave   Enter':mode==='yard'?'Dispatch   Enter':'Run   Enter','Enter',true,24);
  text('1–'+w.length+'  Dial     ← / →  Change     Z  Undo     R  Reset     Space  Motion     N  Music     U  Mute     Y  Gallery',800,860,18,soft,'Gauge','center',1390)
 }
 function overlay(){
  btns=[];c.fillStyle='#010714c9';c.fillRect(0,0,1600,900);
  plate(245,143,1110,609,'#05182afc','#efcb8d',22,2);
  text(flow,302,207,19,mint,mono);ribbon(302,240,995);
  const head={mix:'Sound desk',win:array?'Signal restored':lab?'Sky Loom print earned':id?'Flight confirmed':'Both ships home',log:'Flight log',guide:'Field guide',hint:'Hint '+hint+' of 3'}[popup];
  text(head,300,306,51,ivory,title);
  if(popup==='mix'){
   text(tracks[musicIndex].replaceAll('_',' ')+(quiet?'   /   Muted':''),301,383,29,mint);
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
   para(data,302,387,988,27,white,1.43);
   if(popup==='hint'&&hint<3)button(300,638,254,59,'Next hint   T','KeyT');
   if(popup==='win'&&spherical||popup==='win'&&mode==='yard')button(301,634,253,64,'Trace trip   F','KeyF');
   if(popup==='win'&&!array)text(lab?'Bonus print':'Recovered  /  '+Relay.parts[id],608,669,19,mint,sans,'left',306)
  }
  if(popup==='win'&&!lab)button(913,630,385,72,array?'Travel to Wing 12     Enter':'Walk onward     Enter','Enter',true,24);
  else button(940,636,353,65,lab&&popup==='win'?'Keep exploring   Esc':'Resume    Esc','Escape',true,23)
 }
 function paint(now){
  let dt=Math.min(.1,(now-last)*.001);last=now;
  if(!Link13.paused){
   if(motion)clock+=dt;
   btns=[];if(brief)intro();else stage();if(popup)overlay()
  }
  requestAnimationFrame(paint)
 }
 try{
  await Promise.all([sky.decode(),...['SerifAT','MonoAT','SansAT','Gauge'].map(n=>document.fonts.load('24px '+n))]);
  canvas.focus();$('load').hidden=true;
  Link13.attach(()=>summary()+(out?' / '+out.report:''),on=>{active=on;sound()});
  announce(brief?'Two ships, one distress call. Press Enter to travel to Recovery Array.':label+'. '+story.task);paint(0)
 }catch(e){$('load').textContent='Unable to load the relay. Check the extracted artwork and fonts.';console.error(e)}
})();
