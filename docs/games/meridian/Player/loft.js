'use strict';
(async()=>{
 const el=id=>document.getElementById(id),board=el('board'),ctx=board.getContext('2d'),music=el('music'),sky=el('sky');
 const ratio=Math.min(1.6,Math.max(1,devicePixelRatio*innerWidth/1600));
 board.width=Math.round(1600*ratio);board.height=Math.round(900*ratio);ctx.scale(board.width/1600,board.height/900);
 const {h,brass,ln,path,plate,cir,glow,txt,star,gem,backdrop,prism,platform,mint,ivory,gold,colors}=Art(ctx,sky);
 const white='#eef9ff',blue='#a8cce7',dark='#051426',mono='MonoAT',serif='SerifAT',sans='SansAT',TAU=Math.PI*2;
 const primes=[2,3,5,7],tracks=['Parallax','Stillwater'];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let m=[1,0,0,2],p=2,sel=3,step=0,shown=0,from=0,motion=0,lens=Gate.lens(m,p),focus=1,guide=false;
 let buttons=[],mx=-1,my=-1,muted=Link7.quiet,track=0,audio=null;
 let message='Send the four stars. Can you bring all four back with a single reversal?';
 const say=s=>{message=s;el('say').textContent=s};
 music.volume=.4;
 function sound(on){
   if(!on||muted||Link7.paused){music.pause();if(audio)audio.suspend().catch(()=>{});return}
   if(music.paused)music.play().catch(()=>{});
   if(audio?.state==='suspended')audio.resume().catch(()=>{});
 }
 function ping(n){
   if(muted||Link7.paused)return;
   try{
     if(!audio)audio=new AudioContext();sound(true);
     const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
     o.frequency.value=260*Math.pow(2,n/12);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.055,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.26);
     o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.28)
   }catch{}
 }
 function update(){
   lens=Gate.lens(m,p);shown=0;step=0;focus=Math.min(focus,p*p-1);
   say('The chart is ready. Send the stars, then try to return them to their exact starting positions.')
 }
 function transmit(back){
   if(back&&step!==1){say('Send the stars first.');return}
   if(back&&!lens.inverse){say('Some stars landed together. The receiver cannot tell their starting positions apart.');ping(-5);return}
   from=shown;motion=performance.now();step=back?2:1;shown=back?0:1;
   if(back){
     const recovered=lens.land.map(Gate.lens(lens.inverse,p).send);
     if(recovered.some((v,i)=>String(v)!==String(lens.stars[i])))throw Error('Invalid inverse');
     say('Recovered all '+p*p+' stars. The inverse sent each one home. Try a new prime or a different matrix.');ping(12)
   }else{
     say(lens.inverse?'All positions are distinct. Reverse with X to return every star.':'Only '+lens.count+' of '+p*p+' positions received light. Keep the matrix and try a different prime.');ping(lens.rank*5)
   }
 }
 function change(d){m[sel]=((m[sel]+d+9)%19+19)%19-9;update()}
 let seal=false,twist=120,tension=13,test=null,spin=!reduced,angle=.5,last=0;
 const sealState=()=>twist+' degrees   /   loop '+(tension/10).toFixed(1)+(test?'   /   residual '+test.peak.toFixed(3):'');
 function sealAction(code){
   if(code==='Escape'||code==='KeyB'){seal=false;return}
   if(code==='Space'){spin=!spin;return}
   if(code==='Enter'){test=Gate.balance(twist,tension);if(test.balanced)Link7.send('bonus','',[twist,tension]);ping(test.balanced?12:-4);el('say').textContent=test.balanced?'All six joints balance.':'Largest residual '+test.peak.toFixed(3);return}
   if(!['KeyR','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code))return;
   if(code==='KeyR'){twist=120;tension=13;angle=.5}
   twist=Math.max(105,Math.min(175,twist+(code==='ArrowRight'?5:code==='ArrowLeft'?-5:0)));
   tension=Math.max(6,Math.min(14,tension+(code==='ArrowUp'?1:code==='ArrowDown'?-1:0)));
   test=null;ping(3)
 }
 function sealFrame(t){
   if(spin)angle+=Math.max(0,Math.min(.035,(t-last)*.00033));last=t;
   platform(t*.001,!!test?.balanced);
   prism(angle,.08,reduced?0:t*.001,[[3,3,3],[3,3,3]],[-1,-1],0,twist*Math.PI/180);
   ctx.fillStyle=h(0,0,0,187,['#020c1dfc','#061224b5','#01061508']);ctx.fillRect(0,0,1600,187);
   ctx.fillStyle=h(0,616,0,900,['#03102300','#031025ef','#031025']);ctx.fillRect(0,616,1600,284);
   txt('MERIDIAN     /     TENSEGRITY SEAL',800,37,18,mint,mono);txt('Balance the prism',800,91,55,ivory,serif);
   txt('Three struts push. Nine cables pull. Can all six joints balance at once?',800,141,22,white);
   button(45,34,206,52,'Basis Loft    B',()=>run('KeyB'));button(1334,34,220,52,spin?'Pause    Space':'Spin    Space',()=>run('Space'));
   for(const x of [58,1137]){plate(x,206,405,392,h(0,206,0,598,['#112942f9','#07162cfb']),gold,19,1.5);plate(x+6,212,393,380,null,'#dabb7f65',16)}
   txt('Adjust the seal',260,254,34,ivory,serif);
   txt('UPPER TRIANGLE',260,314,16,mint,mono);
   txt('LOOP PULL',260,442,16,mint,mono);
   for(let i=0;i<2;i++){
     const y=342+128*i;
     button(94,y,69,62,'−',()=>run(i?'ArrowDown':'ArrowLeft'),0,30);
     button(357,y,69,62,'+',()=>run(i?'ArrowUp':'ArrowRight'),0,30);
     txt(i?(tension/10).toFixed(1)+' ×':twist+'°',260,y+32,34,i?mint:gold,mono)
   }
   txt('Each test is a static model.',260,565,17,blue);
   txt('Joint 01',1340,250,35,ivory,serif);txt('TOP VIEW    /    NET FORCE',1340,291,16,mint,mono);
   const x=1339,y=414;for(const r of [97,68,38])cir(x,y,r,null,'#7198b363',1.1);
   ln([x-133,y],[x+133,y],'#759ebb80');ln([x,y-100],[x,y+100],'#759ebb80');
   if(test){
     const [u,,v]=test.residual[0],q=Math.atan2(-v,u);
     const l=Math.min(91,Math.hypot(u,v)*51);
     if(test.balanced){glow(x,y,86,mint,.65);star(x,y,20,mint)}
     else{
       const at=(r,d=0)=>[x+r*Math.cos(q)-d*Math.sin(q),y+r*Math.sin(q)+d*Math.cos(q)];
       ln([x,y],at(l),gold,3);path([at(l+6),at(l-4,5),at(l-4,-5)],gold)
     }
   }else txt('?',x,y,41,blue,serif);
   cir(x,y,3,white);
   txt(test?'Peak residual   '+test.peak.toFixed(3):'Awaiting test',x,554,19,test?.balanced?mint:gold,mono);
   const note=!test?'Aim for zero residual. Send a test to see the push or pull left at the first joint.':
     test.balanced?'The forces cancel at every joint. Three separate struts float inside a continuous web of cables.':
     Math.abs(test.residual[0][2])>.00001?'A sideways force remains. Change the twist until the arrow points along the horizontal axis.':
     'The sideways force is gone. Adjust the loop pull to bring the arrow back to the center.';
   txt(note,800,671,21,test?.balanced?mint:white);
   txt('Each triangle shares one pull setting. The three connecting cables keep the same setting throughout.',800,711,18,blue);
   button(261,755,230,64,'Reset    R',()=>run('KeyR'));
   button(555,748,485,78,'Test all joints    Enter',()=>run('Enter'),2,23);
   button(1101,755,242,64,'Basis Loft    B',()=>run('KeyB'));
   txt('Left / Right   Twist        Up / Down   Loop pull        I   Compare        Space   Spin        Y   Gallery',800,864,16,blue,mono)
 }
 function run(k){
   if(k==='KeyU'){muted=!muted;Link7.send('mute',muted?'1':'0');sound(true);return}
   sound(true);
   if(seal){sealAction(k);return}
   if(k==='KeyB'&&!guide){seal=true;last=performance.now();ping(7);return}
   if(k==='KeyG'||k==='Escape'){guide=k==='KeyG'?!guide:false;return}
   if(guide){if(k==='Enter')guide=false;return}
   if(k==='KeyN'){track=1-track;music.src='Music/'+tracks[track]+'.mp3';sound(true);return}
   if(k==='Enter'){transmit(false);return}
   if(k==='KeyX'){transmit(true);return}
   if(k==='KeyR'){p=2;m=[1,0,0,2];sel=3;update()}
   if(k==='KeyP'){p=primes[(primes.indexOf(p)+1)%4];update()}
   if(k.startsWith('Digit'))sel=Number(k.slice(-1))-1;
   if(k==='ArrowRight'||k==='ArrowUp')change(1);
   if(k==='ArrowLeft'||k==='ArrowDown')change(-1);
   if(k==='Space')focus=(focus+1)%(p*p);
   ping(sel*2)
 }
 const hot=(x,y,w,b)=>mx>=x&&my>=y&&mx<x+w&&my<y+b;
 function button(x,y,w,b,text,fn,state=0,sz=19){
   buttons.push([x,y,w,b,fn]);const hover=hot(x,y,w,b);
   const col=state===1?gold:mint;
   plate(x,y,w,b,state?h(x,y,x,y+b,[state===1?'#fff3c5':'#dbfff7',col,state===1?'#d88a39':'#31c4ba']):hover?'#193953':'#0b1d32ef',state||hover?ivory:'#577189',10,1.5);
   if(state)plate(x+4,y+4,w-8,b-8,null,'#0716275c',7);
   txt(text,x+w/2,y+b/2+1,sz,state?dark:white)
 }
 const pos=([a,b],x)=>[x+((a/(p-1))-.5)*241,408+(.5-b/(p-1))*241];
 function dial(x,label,col){
   glow(x,407,301,col,.20);
   cir(x,408,225,'#061328f5',brass(x-229,200,x+229,620),11);cir(x,408,213,null,col,1.8);
   cir(x,408,195,h(0,218,0,589,['#14334c','#091829','#071324']),gold,1.4);
   for(let i=0;i<120;i++){
    const s=i*TAU/120,at=r=>[x+r*Math.cos(s),408+r*Math.sin(s)];
    ln(at(i%5?204:197),at(211),i%5?'#afae98':gold,i%5?1:2.4)
   }
   for(let k=0;k<p;k++){
     ln(pos([k,0],x),pos([k,p-1],x),'#8fc3e846',1.5);ln(pos([0,k],x),pos([p-1,k],x),'#8fc3e846',1.5);
     const [u,v]=pos([k,k],x);txt(k,u,552,16,blue,mono);txt(k,x-143,v,16,blue,mono)
   }
   for(const point of lens.stars)cir(...pos(point,x),4,'#0a172b',blue,.8);
   plate(x-121,167,242,42,'#08172e',col,11);
   txt(label,x,189,17,col,mono);star(x,633,13,ivory);
 }
 function plot(t){
   dial(327,'SOURCE   /   '+(p*p)+' STARS',gold);
   dial(1273,step===2?'RESTORED':step?'RECEIVER':'PREVIEW',mint);
   const smooth=(reduced||!step)?1:Math.max(0,Math.min((t-motion)/740,1));
   const d=from+(shown-from)*smooth*smooth*(3-2*smooth);
   const freq={};lens.land.forEach(v=>freq[v]=(freq[v]||0)+1);
   lens.stars.forEach((v,i)=>{
     const [x,y]=pos(v,327),o=pos(v,1273),b=pos(lens.land[i],1273),u=o[0]+(b[0]-o[0])*d,w=o[1]+(b[1]-o[1])*d;
     const color=i===focus?gold:colors[(v[0]+2*v[1])%3];
     glow(x,y,20,color);star(x,y,p>=5?6:9,color);
     if(i===focus){cir(x,y,16,null,ivory,1.4);cir(u,w,16,null,ivory,1.4)}
     buttons.push([x-16,y-16,32,32,()=>{focus=i;ping(i%12)}]);
     if(smooth<1)ln(o,b,color+'66',1.4);
     if(step===1&&smooth===1&&freq[lens.land[i]]>1){
       if(lens.land.findIndex(b=>String(lens.land[i])===String(b))===i){
         glow(u,w,32,colors[2]);cir(u,w,13,'#46285b',colors[2],1.4);txt(freq[lens.land[i]],u,w+1,15,white,mono)
       }
     }else{glow(u,w,20,color);star(u,w,p>=5?6:9,color)}
   });
   txt('('+lens.stars[focus].join(', ')+')',327,665,23,gold,mono);
   txt(step?'('+((step===1?lens.land:lens.stars)[focus]).join(', ')+')':'Awaiting pulse',1273,665,23,mint,mono)
 }
 function frame(t){
   requestAnimationFrame(frame);
   if(Link7.paused)return;
   buttons=[];backdrop(reduced?0:t*.001);
   if(seal){sealFrame(t);board.style.cursor=buttons.some(b=>hot(...b.slice(0,4)))?'pointer':'default';return}
   ctx.fillStyle=h(0,0,0,205,['#020c1dfc','#061224b5','#01061508']);ctx.fillRect(0,0,1600,205);
   ctx.fillStyle=h(0,625,0,900,['#03102300','#031025ee','#031025']);ctx.fillRect(0,625,1600,275);
   gem(63,60,24,1);button(108,32,298,54,'Balance your seal    B',()=>run('KeyB'),1,19);
   txt('PRACTICE     /     ATG-08',800,38,18,mint,mono);txt('Basis Loft',800,88,60,ivory,serif);
   txt('Change the prime. Keep the stars distinct.',800,143,22,white);
   button(1146,33,125,46,'Guide  G',()=>run('KeyG'));button(1280,33,150,46,tracks[track]+'  N',()=>run('KeyN'),0,17);
   button(1439,33,123,46,muted?'Muted  U':'Audio  U',()=>run('KeyU'),0,17);
   plot(t);
   plate(593,204,414,418,h(0,204,0,622,['#0e273d','#050e21','#0f2136']),gold,21,1.7);plate(600,211,400,404,null,'#ffdd975c',18);
   txt('TRANSFORMATION',800,244,17,mint,mono);
   for(let i=0;i<4;i++){
     const x=692+111*(i%2),y=273+81*Math.floor(i/2);
     button(x,y,104,74,m[i],()=>run('Digit'+(i+1)),sel===i?1:0,32);txt(i+1,x+14,y+15,13,sel===i?dark:blue,mono)
   }
   for(let side of [-1,1]){
     const x=800+side*125;
     ln([x,271],[x,431],gold,3);for(let y of [271,431])ln([x,y],[x-side*11,y],gold,3)
   }
   button(634,451,60,48,'−',()=>run('ArrowLeft'),0,29);button(906,451,60,48,'+',()=>run('ArrowRight'),0,29);
   button(705,451,190,48,'Prime   '+p+'    P',()=>run('KeyP'),0,19);
   ln([628,523],[972,523],'#f8cd825a');
   txt(step?'det = '+lens.det+' mod '+p+'    /    rank '+lens.rank:'Select an entry to edit',800,553,18,ivory,mono);
   txt(step?(lens.inverse?'Inverse   ['+lens.inverse.slice(0,2).join(' ')+'] ['+lens.inverse.slice(2).join(' ')+']':'No inverse at this prime'):'Send to measure the rank',800,588,16,blue,mono);
   txt(message,800,712,21,white);ln([65,742],[1535,742],'#ffdb8999');
   button(108,765,190,60,'Reset   R',()=>run('KeyR'));
   button(342,765,222,60,'Track star   Space',()=>run('Space'));
   button(607,759,380,70,'Send stars   Enter',()=>run('Enter'),2,23);
   button(1031,765,200,60,'Reverse   X',()=>run('KeyX'),step===1&&lens.inverse?1:0);
   button(1273,765,219,60,'Gallery   Y',()=>Link7.send('leave'));
   txt('1–4   Select entry      Left / Right   Adjust      P   Prime      I   Compare      M   Station map',800,862,17,blue,mono);
   if(guide){
     buttons=[];ctx.fillStyle='#010917df';ctx.fillRect(0,0,1600,900);
     plate(293,144,1014,619,'#08192dfc',gold,21,2);star(800,146,22,ivory);
     txt('The reversible sky',800,227,51,ivory,serif);
     ['Each star is a pair (x, y). Choose a star on the left to follow it.',
     'A matrix with rows (a, b) and (c, d) sends it to (ax + by, cx + dy).',
     'Keep the remainders at prime p. A numbered star means several arrived together.',
     'If ad − bc is nonzero modulo p, the map has an inverse. Try X.',
     'The reversible 2 × 2 matrices here form the group GL(2, Fp).',
     'Try making one row twice the other. Can changing only p rescue it?',
     'Then try a matrix that swaps two axes. Apply its inverse to bring the stars home.']
     .forEach((row,i)=>txt(row,800,305+i*47,21,i===4?mint:white));
     button(658,656,284,62,'Resume    Enter',()=>run('KeyG'),1)
   }
   board.style.cursor=buttons.some(b=>hot(...b.slice(0,4)))?'pointer':'default'
 }
 function at(e){const r=board.getBoundingClientRect();mx=1600*(e.clientX-r.left)/r.width;my=900*(e.clientY-r.top)/r.height}
 board.onpointermove=at;
 board.onpointerdown=e=>{if(e.button||Link7.paused)return;at(e);board.focus();sound(true);buttons.find(b=>hot(...b.slice(0,4)))?.[4]()};
 window.addEventListener('keydown',e=>{
   if(Link7.paused||e.altKey||e.ctrlKey||e.metaKey||!/^(Enter|Escape|Space|Arrow(Left|Right|Up|Down)|Digit[1-4]|Key[BGPRXUN])$/.test(e.code))return;
   e.preventDefault();if(!e.repeat)run(e.code)
 });
 await Promise.allSettled([sky.decode(),...['SansAT','MonoAT','SerifAT'].map(n=>document.fonts.load('22px '+n))]);
 el('load').hidden=true;Link7.attach(()=>seal?sealState():'['+m.slice(0,2).join(' ')+'] ['+m.slice(2).join(' ')+'] mod '+p+(step?'    rank '+lens.rank+'    '+lens.count+' destinations':'    pending'),sound);
 requestAnimationFrame(frame)
})()
