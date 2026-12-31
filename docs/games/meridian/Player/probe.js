'use strict';
(async()=>{
 const $=id=>document.getElementById(id),c=$('board'),ctx=c.getContext('2d'),music=$('music'),sky=$('sky'),load=$('load');
 const dpr=Math.min(1.7,Math.max(1,devicePixelRatio*innerWidth/1600));
 c.width=Math.round(1600*dpr);c.height=Math.round(900*dpr);ctx.scale(c.width/1600,c.height/900);
 const {h,brass,ln,path,plate,el,cir,glow,txt:drawText,star,gem,backdrop,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#effaff',light='#b1cfe5',ice='#8ee6ff',ink='#041020',mono='MonoAT',serif='SerifAT',sans='SansAT',tau=Math.PI*2;
 const faceFor=(s,face)=>/[ʳ²³⁴−×₀-₉ₚᵏδ→←↵✓]/.test(String(s))?'Gauge':face;
 const txt=(s,x,y,sz,col,face=sans,align='center')=>drawText(s,x,y,sz,col,faceFor(s,face),align);
 const id=Link10.id,lab=id===6,job=Probe.jobs[id],w=Probe.wheels(id),tracks=['Night_Parallax','Afterglow'];
 const pad=n=>String(n).padStart(2,'0'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let pos=w.map(a=>0),sel=0,review='',hint=0,undo=[],log=[],buttons=[],mx=-1,my=-1,drag=null;
 let tests=0,won=false,spinning=!reduced,beat=0,elapsed=0,spin=0,kick=0,phase=0,moves=0,since=0,freeze=0;
 let muted=Link10.quiet,track=0,ac=null,fx=.7,vol=.4,channel=0;
 let observed=null;
 const read=()=>pos.slice();
 const brief=()=>w.map((a,i)=>a.name+' '+a.opts[pos[i]]).join('   ·   ');
 const start=lab?'Sweep the spectrum. Drag the dial to turn it. T gives a hint.':'Select a dial and turn it with the arrows. Scan to test. G explains the instrument.';
 let msg=start;
 const status=s=>{msg=s;$('say').textContent=s};
 const sayChoice=()=>{$('say').textContent=brief()};
 const audible=on=>{
   music.volume=vol;
   if(!on||Link10.paused||muted){music.pause();if(ac)ac.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(ac?.state==='suspended')ac.resume().catch(()=>{});
 };
 function tick(n=0){
   if(muted||Link10.paused||!fx)return;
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
   if(code==='KeyU'){muted=!muted;Link10.send('mute',String(+muted));audible(true);return true}
   if(code==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';audible(true);return true}
   return false;
 };
 function test(){
   if(won&&!lab){Link10.send('leave');return}
   const r=Probe.trial(id,pos);
   observed=r;beat=1;freeze=.36;won=r.ok;tests++;
   log.unshift([brief(),r.note]);if(log.length>12)log.pop();
   status(r.note);
   since=elapsed;
   if(won){Link10.send(lab?'bonus':'cleared',r.charge,read());tick(11);if(!lab)review='done'}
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
   if(Link10.paused)return;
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
   if(code==='KeyT'){status(Probe.hint(id,pos,++hint));tick();return}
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
   if(e.button!==0||Link10.paused)return;
   c.focus();audible(true);[mx,my]=xy(e);
   const b=hot();if(b){b[4]();return}
   if(review)return;
   if(Math.hypot(mx-800,my-370)<235){drag={i:sel,a:Math.atan2(my-370,mx-800)};c.setPointerCapture(e.pointerId)}
 };
 c.onpointermove=e=>{
   [mx,my]=xy(e);c.style.cursor=hot()?'pointer':review?'default':Math.hypot(mx-800,my-370)<230?'grab':'default';
   if(!drag||review||Link10.paused)return;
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
   const [a,b,d,k]=Probe.settings(id,pos);
   const amber='#ffd693';
   function pane(x,tag,co){
    strip(x-185,231,370,344,co);
    fit(tag,x,267,18,337,co,mono);
    ln([x-149,292],[x+149,292],co+'52');
   }
   pane(248,['INCOMING LINES','PARTIAL SUM','INTERCEPT','COORDINATES','SHALLOW SCAN','INPUT WAVES','POSITION'][id],gold);
   pane(1352,['TRANSMISSION RULE','TAIL ESTIMATE','PHASE KEYS','DEPTH CHECK','DEEP SCAN','LIMIT TEST','PROBE READOUT'][id],ice);
   function lines(x,y,arr,col=ivory,sz=21,step=34){arr.forEach((s,j)=>fit(s,x,y+j*step,323,sz,typeof col==='string'?col[j]||ivory:col,mono))}
   if(!id){
     [44,55,128].forEach((n,i)=>{
      const y=339+i*82;
      gem(116,y,14,i);fit(n,177,y,30,92,ivory,serif);
      for(let j=0;j<34;j++){
        const h=4+Math.pow(Math.sin((j+1)*n*.347),4)*14;
        ln([231+4.8*j,y-h],[231+4.8*j,y+h],colors[i],1.7)
      }
     });
     pair(1352,342,'Prime lenses','A  <  B  <  C',ice,29);
     fit('Multiply any powers.',1352,433,22,315,white);
     fit('The number 1 always passes.',1352,465,20,320,white);
     fit('First gap = first absent integer',1352,523,17,329,mint,mono);
   }else if(id===1){
     const z=ATG11.zetaSum(2,a),prev=ATG11.zetaSum(2,a-1);
     pair(248,329,'1 + 1/4 + … + 1/N²',f(z.partial),gold,30);
     pair(248,418,'Your window',b+'   to   '+f(+b+.01,2),white);
     pair(248,498,'Previous sum   /   N = '+(a-1),f(prev.partial),light);
     pair(1352,329,'Add at least    1/(N+1)',f(z.tailLow),ice,27);
     pair(1352,418,'Add at most    1/N',f(z.tailHigh),mint,27);
     pair(1352,498,'Previous tail',f(prev.tailLow)+'  to  '+f(prev.tailHigh),light,18);
   }else if(id===2){
     pair(248,338,'Pulse number   n','1 2 3 4 5 6 7 8',light,26);
     fit(Probe.received.map(sign).join(' '),248,414,29,319,gold,mono);
     fit('One sign is reversed.',248,482,23,318,white);
     fit('Zeroes stay silent.',248,520,22,316,mint);
     pair(1352,338,'q = 3   /   residues 0, 1, 2','0    +    −',ice,27);
     pair(1352,424,'q = 4   /   residues 0, 1, 2, 3','0    +    0    −',ice,27);
     fit('Read (n + offset) mod q',1352,526,19,317,ivory,mono);
   }else if(id===3||lab){
     const depth=lab?+d:64,Q=Probe.ray(+a,+b,depth),R=Probe.ray(+a,+b,24);
     pair(248,336,'Real part  /  sigma',f(a,2),gold,30);
     pair(248,420,'Imaginary height   t',b,white,27);
     pair(248,501,'Complex amplitude',f(Q.value[0],6)+' '+(Q.value[1]<0?'−':'+')+' '+f(Math.abs(Q.value[1]),6)+'i',light,18);
     pair(1352,336,'Magnitude  /  24 terms',f(R.magnitude,8),gold);
     pair(1352,420,'Magnitude  /  '+depth+' terms',f(Q.magnitude,8),ice,26);
     fit(lab?'Compare different depths.':'Match both components.',1352,507,20,320,white);
     fit('Finite estimate only',1352,541,17,322,light,mono)
   }else if(id===4){
     for(let j=0;j<2;j++){
      const x=j===0?248:1352,col=j===0?amber:ice;
      pair(x,335,(j?'64':'24')+' terms   /   t',value(j),col,30);
      pair(x,427,'Sampled magnitude',f(Probe.survey[j][pos[j]],7),white,26);
      fit('t  from  21.014  to  21.023',x,514,18,323,col,mono);
      fit('Step 0.001',x,542,16,310,light,mono)
     }
   }else{
     pair(248,335,'Wave A','2h + 5h² + 7h³ − h⁴',gold,24);
     pair(248,424,'Wave B','−2h − 5h² − 3h³ + 4h⁴',ice,23);
     fit('Add matching powers of h.',248,530,22,312,ivory);
     pair(1352,335,'Combined return','F(h) = A(h) + B(h)',mint,22);
     pair(1352,424,'First surviving term','c  ×  hʳ',white,27);
     fit('F(h/2) / F(h) as h tends to 0',1352,519,20,328,ivory,mono)
   }
   fit(Link10.route||'ATG-11   /   Spectral survey',248,608,16,375,ice,mono);
   fit('Turns  '+moves+'    /    Scans  '+tests,1352,608,17,360,light,mono)
 }
 function survey(t){
   const x=800,y=387,[a,b,d]=Probe.settings(id,pos);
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
   if(!id){
     const eyes=[];
     for(let i=0;i<3;i++){
       const n=value(i),col=colors[i],axis=i*tau/3-Math.PI/2+kick+t*.06;
       const mid=xy(axis,93);
       eyes.push(mid);
       ctx.save();ctx.translate(...mid);ctx.rotate(axis);
       const band=brass(-73,-73,73,73);
       cir(0,0,76,'#04172afb',band,i===sel?6:3);cir(0,0,70,null,i===sel?mint:col,1.7);
       glow(0,0,71,col,.43);cir(0,0,51,null,col+'88',1);
       const step=n===2?1:(n-1)/2,pt=j=>[60*Math.cos(radians(j,n)+t*.11),60*Math.sin(radians(j,n)+t*.11)];
       for(let j=0;j<n;j++){
         ln(pt(j),pt((j+step)%n),col+'ac',1.85);
         const [u,v]=pt(j);cir(u,v,4,col,ivory,1);glow(u,v,13,col,.62)
       }ctx.restore();
       const [u,v]=mid;
       cir(u,v,32,'#09152a',col,2);txt(n,u,v,34,ivory,serif);
       buttons.push([u-54,v-54,108,108,()=>turn(i,1)]);
     }
     for(let i=0;i<3;i++){const q=xy(radians(i,3)+t*.06+kick,18);ln(xy(radians(i,3)+t*.06+kick,8),q,ivory,2)}
     glow(x,y,49,mint,.68);star(x,y,16,ivory);
   }else if(id===1){
     for(let i=1;i<=a;i++){
      let q=radians(i-1,16),r=76+98/Math.sqrt(i);
      ln(xy(q,57),xy(q,r),'#92e9fa',3);
      const [u,v]=orb(i-1,16,r,ice,6);
      txt(i,...xy(q,r-22),14,light,mono)
     }
     glow(x,y,85,ice,.4);txt('N',x,y-24,20,ice,mono);txt(a,x,y+14,44,ivory,serif)
   }else if(id===2){
     for(let j=0;j<8;j++){
       const q=radians(j,8),[u,v]=xy(q,141),hot=j+1===d;
       ln(xy(q,63),[u,v],hot?mint:'#ffcd7688',hot?4:1.5);
       cir(u,v,32,hot?'#17515a':'#041125',hot?mint:gold,2);
       txt(sign(Probe.received[j]),u,v,29,ivory,mono);txt(j+1,...xy(q,92),17,mint,mono);
       buttons.push([u-29,v-29,58,58,()=>turn(2,j-pos[2])])
     }
     txt('q = '+a,x,y-13,24,ice,mono);txt('+'+b,x,y+19,19,ivory,mono);
   }else if(id===4){
     const col=[gold,ice],x0=652;
     for(let k=0;k<8;k++)ln([x0,307+23*k],[x0+296,307+23*k],'#80bae92b');
     for(let j=0;j<2;j++){
       const data=Probe.survey[j],pts=data.map((m,k)=>[x0+k*296/9,469-148*m/.016]);
       pts.forEach((p,k)=>{
        if(k)ln(pts[k-1],p,col[j],2.25);
        if(k===pos[j]){glow(...p,32,col[j],.5);cir(...p,11,'#03192c',col[j],2)}
        cir(...p,4,col[j],ivory,.64);
        buttons.push([p[0]-11,p[1]-10,22,20,()=>turn(j,k-pos[j])])
       });
     }
     txt('Magnitude',800,272,19,ivory,mono);txt('21.014',679,493,16,light,mono);txt('21.023',920,493,16,light,mono);
     fit('Select a sample on either trace',800,531,16,246,mint,sans)
   }else if(id===5){
     for(let j=0;j<4;j++){
      const u=704+64*j;txt(['h','h²','h³','h⁴'][j],u,265,23,ivory,'Gauge');
      for(let k=0;k<2;k++){
       const v=Probe.spectrum[k][j],col=k?ice:gold;
       const top=391-(v>0?12+v*10:-12);
       ctx.fillStyle=h(u-15,0,u+14,0,[col+'72',col,col+'b9']);
       ctx.fillRect(u-19+21*k,top,16,Math.abs(v)*10);
       txt(v>0?'+'+v:v,u, k===0?295:478,16,col,mono)
      }
      ln([u-24,391],[u+24,391],mint,2)
     }txt('F  =  A  +  B',800,523,20,mint,mono)
   }else{
     for(let j=0;j<2;j++)ln(xy(j*tau/4,185),xy(Math.PI+j*tau/4,185),'#bcdce784',1.3);
     let scale=lab?+d:64,raw=Probe.ray(+a,b,scale),R=Probe.ray(+a,b,24);
     const mul=lab?130/Math.max(.000001,raw.magnitude,R.magnitude):2600;
     const graph=([u,v])=>[800+u*mul,y-v*mul];
     ctx.save();ctx.beginPath();ctx.arc(800,y,194,0,tau);ctx.clip();
     if(!lab){
      const pts=Probe.first.map(t=>graph(Probe.ray(a,t,64).value));
      pts.forEach((q,i)=>{if(i)ln(pts[i-1],q,'#ffecb699',1);cir(...q,3,'#ffe1a584')});
     }else{
      const pts=Probe.levels.map(s=>graph(Probe.ray(s,b,scale).value));
      pts.forEach((q,i)=>{if(i)ln(pts[i-1],q,'#ffecb699',1);cir(...q,3,'#ffe1a584')});
     }
     for(let [m,col] of [[R,gold],[raw,ice]]){
       const q=graph(m.value);ln([x,y],q,col,2);glow(...q,32,col,.52);cir(...q,5,col,ivory)
     }
     ctx.restore();cir(x,y,13,null,mint,1);star(x,y,5,ivory);
     fit(lab?'Auto scale  /  compare numbers':'Fixed scale   × 2600',800,526,16,254,light,mono)
   }
   if(beat>0&&!reduced){ctx.save();ctx.globalAlpha=beat;cir(x,y,190*(1-beat)+14,null,won?mint:ice,2.4);ctx.restore()}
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
  if(!Link10.paused){
   beat=Math.max(0,beat-dt*2);kick*=Math.max(0,1-8*dt);
   if(spinning&&!review)spin+=dt;
   buttons=[];backdrop(spin);platform(spin,won);survey(spin);
   ctx.fillStyle=h(0,0,420,0,['#040f25f9','#061029d0','#02112700']);ctx.fillRect(0,0,420,102);
   txt('ATG   /   MERIDIAN     10',48,36,16,mint,mono,'left');txt('Deep Sky Probe',48,74,35,ivory,serif,'left');
   txt(lab?'STUDIO    /    07':'PROBE   '+pad(id+1)+'    /    06',800,26,17,mint,mono);
   txt(job.name,800,69,53,ivory,serif);fit(job.goal,800,108,22,968,white);
   button(1240,24,150,49,'Guide   G','KeyG',false,ivory,19);
   button(1400,24,157,49,muted?'Muted   U':'Audio   O',muted?'KeyU':'KeyO',false,mint,19);
   panels();controls();if(review){buttons=[];overlay()}
  }
  requestAnimationFrame(frame)
 }
 try{
  await Promise.all([sky.decode(),document.fonts.load('20px SerifAT'),document.fonts.load('20px MonoAT'),document.fonts.load('20px Gauge'),document.fonts.load('20px SansAT')]);
  load.hidden=true;Link10.attach(brief,audible);c.focus();requestAnimationFrame(frame)
 }catch(e){load.textContent='Deep Sky Probe could not start. Check the full extraction. '+e.message}
})();
