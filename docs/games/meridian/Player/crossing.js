'use strict';
(async()=>{
 const get=id=>document.getElementById(id),board=get('board'),c=board.getContext('2d'),music=get('music'),sky=get('sky');
 let observed=false;
 const scale=Math.min(1.5,Math.max(1,devicePixelRatio*innerWidth/1600));board.width=Math.round(1600*scale);board.height=Math.round(900*scale);c.scale(board.width/1600,board.height/900);
 c.lineJoin='round';
 const {h,brass,ln,path,plate,el,cir,glow,txt,star,gem,backdrop,platform,prism,bridge,mint,ivory,gold,colors}=Art(c,sky);
 const blue='#a8cbe2',white='#effaff',faint='#88a7c3',dark='#061228',navy='#0c2035',sans='SansAT',serif='SerifAT',mono='MonoAT';
 const titles=['Crossed signals','The seventh gate','The suspended crossing'];
 const names=['Amber','Ice','Orchid'],labels=['Signal lens','Pulse splitter','Tensegrity seal'];
 const instructions=['Give A remainders 0 · 1 · 1 after division by 3. Leave at least two of each color on both routes.',
   'Test a pulse. If the routes echo, find a multiplier that explains every load.',
   'Send 28 cells in two waves of rank two. Together they must restore the original Route A.'];
 const tips=[
  ['A receiver keeps the remainder. At gate 3, a load of 7 reads as 1.','Choose Amber on A and Orchid on B. Then test which remainders still need work.','Aim for A = 6 · 4 · 4. Pick a surplus color on A and a missing one on B.'],
  ['Every exchange preserves the two routes’ combined cargo. Look at the totals.','14, 7 and 7 all leave zero at gate 7. If one route reads 2, the other must read 5.','B is the negative of A. At gate 7 that is 6 times A. Set the lens to 6 and check the law.'],
  ['An 8-cell wave has only one legal load. Both routes get exactly the same signal.','Try 12 and 16. Read the combined A numbers below the instrument after each swap.','For 12 cells, give A = 3 · 2 · 1. For 16 cells, give A = 3 · 2 · 3. Send both waves.']
 ];
 let s=0,waves=[],tab=0,selected=[-1,-1],trace=[],undo=[],k=1,goal=Link7.route||[6,4,4],moves=0,tests=0,hint=0,note='',noteColor=white,overlay='',now=0,previous=0;
 let mouseX=-1,mouseY=-1,drag=null,buttons=[],yaw=1.03,tilt=0,open=0,winning=false,spin=!matchMedia('(prefers-reduced-motion: reduce)').matches,muted=Link7.quiet,track=0,audio=null,started=false,trackError=false;
 const tracks=['Parallax','Stillwater'];
 const num=a=>a.join(' · '),size=w=>2*w[0].reduce((x,y)=>x+y,0);
 music.volume=.4;music.muted=muted;
 function sound(){
   if(muted||Link7.paused)return;
   if(!audio)try{audio=new (window.AudioContext||window.webkitAudioContext)()}catch{}
   if(audio?.state==='suspended')audio.resume().catch(()=>{});
   if(music.paused)music.play().then(()=>{started=true;trackError=false}).catch(()=>{trackError=!muted});
 }
 function fx(type){
   if(!audio||muted)return;
   const at=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();
   const [from,to,hold]=({tap:[440,720,.052],move:[610,930,.095],test:[295,148,.21],clear:[430,1300,.38],lock:[125,62,.20]})[type]||[312,450,.06];
   osc.frequency.setValueAtTime(from,at);osc.frequency.exponentialRampToValueAtTime(to,at+hold);
   gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.09,at+.006);gain.gain.exponentialRampToValueAtTime(.0001,at+hold);
   osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+hold+.01)
 }
 function mute(){muted=!muted;Link7.send("mute",muted?"1":"0");music.muted=muted;if(muted)music.pause();else sound()}
 function nextTrack(){track=1-track;music.src='Music/'+tracks[track]+'.mp3';started=false;sound()}
 function say(msg,color=white){note=msg;noteColor=color;get('say').textContent=msg}
 function deselect(){selected=[-1,-1]}
 function intro(){say(s===0?'Pick a color on A and a different color on B to swap one cell each way.':s===1?'Send a pulse first. Use its readings to test a rule across all 36 loads.':'Change wave size with the arrows. Switch waves to edit both routes in each.')}
 function load(i){
   s=i;observed=false;tab=0;hint=0;undo=[];trace=[];k=1;tests=0;moves=0;overlay='';winning=false;open=0;deselect();
   waves=i===0?[Gate.make(7,[7,5,2])]:i===1?[Gate.make(7,goal)]:[Gate.make(2),Gate.make(5)];intro()
 }
 function save(){undo.push(JSON.stringify({waves,tab,k,moves}));if(undo.length>160)undo.shift()}
 function rewind(){
   if(selected.some(x=>x!==-1)){deselect();intro();return}
   if(!undo.length){say('No earlier load in this chamber.',gold);return}
   const v=JSON.parse(undo.pop());waves=v.waves;tab=v.tab;k=v.k;moves=v.moves;deselect();intro();fx('tap')
 }
 function choose(side,i){
   selected[side]=selected[side]===i?-1:i;fx('tap');
   const [a,b]=selected;
   if(a<0&&b<0){intro();return}
   if(a<0||b<0){say(names[Math.max(a,b)]+' selected. Choose a different color on route '+(a<0?'A':'B')+'.',mint);return}
   const v=Gate.exchange(waves[tab],a,b);deselect();
   if(!v){say(a===b?'Swapping identical colors leaves the routes unchanged.':'Each route needs at least one cell of every color. Try another pair or wave size.',gold);return}
   save();waves[tab]=v;moves++;fx('move');
   say('Swapped one '+names[a].toLowerCase()+' cell for one '+names[b].toLowerCase()+' cell. The total of each color stays fixed.',white)
 }
 function tune(d){
   if(!s)return;
   save();deselect();moves++;fx('move');
   if(s===1){k=(k+d+7)%7;say('Proposed law    B = '+k+' × A    after reduction at 7. Check it against all 36 loads.')}
   if(s===2){let n=2+((size(waves[0])/4-2+d+4)%4);waves=[Gate.make(n),Gate.make(7-n)];tab=0;say('New split. Both waves are reset. Undo restores the previous loads.')}
 }
 function swapTab(){if(s===2){tab=1-tab;deselect();fx('tap');say('Editing wave '+(tab+1)+'. The other wave is held in memory.')}}
 function record(line){trace.unshift(line);if(trace.length>5)trace.pop()}
 function done(){
    fx('clear');deselect();if(s===0)goal=waves[0][0].slice();
    Link7.send('cleared','',{waves,k,observed});
    if(s<2)overlay='win';
    else {winning=true;open=.001;say('The crossing is stable. Both waves reached Meridian.',mint)}
 }
 function submit(prove=false){
   deselect();
   if(prove&&!observed){say('Send a test pulse with Enter first. Use the two readings to choose a multiplier.',gold);fx('lock');return}
   tests++;if(s===1&&!prove)observed=true;
   if(s===1&&prove){
     record('Lens    B = '+k+' × A    mod 7    /    '+(Gate.law(k)?'36 of 36 agree':'counterexample found'));
     if(Gate.law(k)){done();return}
     const fail=Gate.all.find(([a,b])=>b.some((v,i)=>(v-k*a[i])%7!==0));
     say('Counterexample    A = '+num(fail[0])+'    B = '+num(fail[1])+'    breaks the proposed law.',gold);fx('lock');return
   }
   const test=Gate.check(s,waves,goal),r=test.readings[0];
   for(const [n,v] of test.readings.entries()) record((s===2?'Wave '+(n+1)+'    ':'')+'A  '+num(v.rows[0])+'     B  '+num(v.rows[1])+'     rank '+v.rank+'    mod '+test.p);
   if(test.success){done();return}
   fx('test');
   if(s===0){
     const low=waves[0].flat().some(x=>x<2);
     say('A reads '+num(r.rows[0])+'    /    '+(low?'One color has fewer than two cells.':!test.independent?'The signals overlap. Try a different remainder on A.':'Aim for 0 · 1 · 1, in color order.'),gold)
   }else if(s===1)say('Echo    A reads '+num(r.rows[0])+'    B reads '+num(r.rows[1])+'    /    What happens when you add them?',gold);
   else if(!test.independent){
      const bad=test.readings.findIndex(v=>v.rank<2);
      say('Wave '+(bad+1)+' lost a signal. '+(size(waves[bad])===8?'Can you make two different routes with just 8 cells?':'Try a different exchange. Press C to inspect the readings.'),gold)
   }else say('Both waves pass, but route A delivered '+num(Gate.sumA(waves))+'. Restore '+num(goal)+' across both waves.',gold)
 }
 function help(){
   let tip=tips[s][Math.min(2,hint++)];
   if(s===0&&hint===2&&!waves[0][0].every((v,i)=>v===[7,5,2][i]))tip='Count what is left over after making groups of three on Route A.';
   say(tip,gold)
 }
 function toggle(v){if(overlay==='win')return;overlay=overlay===v?'':v;deselect();fx('tap')}
 function proceed(){Link7.send('leave')}
 function key(code){
   if(code==='KeyU'){mute();return}if(code==='KeyN'){nextTrack();return}
   if(overlay==='win'){if(code==='Enter'||code==='Escape')proceed();return}
   if(winning)return;
   if(code==='KeyG'){toggle('guide');return}
   if(code==='KeyC'){toggle('log');return}
   if(overlay){if(code==='Escape'||code==='Enter')overlay='';return}
   if(winning)return;
   if(code==='KeyR'){load(s);return}
   if(open===1)return;
   if(code==='Space'){spin=!spin;return}
   if(code==='Escape'){deselect();intro();return}
   if(code==='ArrowLeft')tune(-1);if(code==='ArrowRight')tune(1);
   if(code==='KeyX')swapTab();if(code==='KeyT')help();if(code==='KeyZ')rewind();
   if(code==='Enter')submit();if(code==='KeyB'&&s===1)submit(true);
   for(let i=0;i<3;i++){if(code==='Digit'+(i+1))choose(0,i);if(code==='Digit'+(i+7))choose(1,i)}
 }
 const hit=(x,y,w,h)=>mouseX>=x&&mouseX<x+w&&mouseY>=y&&mouseY<y+h;
 function rect(x,y,w,h,fn,label){buttons.push({x,y,w,h,fn,label});return hit(x,y,w,h)}
 function btn(x,y,w,b,caption,fn,style=0,key='',size=20){
    const over=rect(x,y,w,b,fn,caption);
    const color=style===1?gold:style===2?mint:blue;
    const fill=style?h(x,y,x,y+b,style===1?['#fff4c1','#ffd68c','#eca55b']:['#d1fff5','#75f9e6','#39c9ba']):over?'#1d3851':'#0b1d31ec';
    if(style&&over)glow(x+w/2,y+b/2,w*.54,color,.26);
    plate(x,y,w,b,fill,over?white:style?ivory:'#50677c',10,over?2:1.25);
    if(style)plate(x+4,y+4,w-8,b-8,null,over?'#fffdeb':'#16192546',7,1);
    const ink=style?dark:ivory;
    txt(caption,x+w/2-(key?key.length>1?29:16:0),y+b/2+1,size,ink);
    if(key){
      const kw=key.length>1?54:25;plate(x+w-kw-12,y+b/2-12,kw,24,style?'#00000012':'#9dc7ff12',style?'#0d354476':'#50677c',4);txt(key,x+w-kw/2-12,y+b/2+1,14,style?ink:blue,mono)
    }
 }
 function line(x,y,end,cl=gold){ln([x,y],[end,y],cl+'65');star((x+end)/2,y,5,cl)}
 function panel(i){
    const x=i?1173:62,y=239,w=365,arr=waves[tab][i],color=i?'#7ee9ff':gold;
    plate(x,y,w,368,h(x,y,x+w,y+368,['#0b1c31f5','#061424f7','#0a1c31f5']),color,21,1.6);
    plate(x+6,y+6,w-12,356,null,color+'62',17);
    star(x+29,y+33,10,color);
    txt('Route '+(i?'B':'A'),x+49,y+36,33,ivory,serif,'left');txt(size(waves[tab])/2+' CELLS',x+w-23,y+34,16,color,mono,'right');
    ln([x+23,y+66],[x+w-23,y+66],color+'80');
    for(let j=0;j<3;j++){
       const yy=y+83+j*82,cc=colors[j],sel=selected[i]===j;
       const active=open===0&&rect(x+20,yy,w-40,70,()=>choose(i,j),(i?'B':'A')+j);
       plate(x+20,yy,w-40,70,sel?cc+'31':active?'#263950':'#102239d8',sel?cc:active?white:'#334961',10,sel?2:1);
       gem(x+52,yy+34,13,j);txt(names[j],x+79,yy+27,21,cc,sans,'left');
       for(let n=0;n<14;n++)ln([x+79+n*10,yy+48],[x+85+n*10,yy+48],n<arr[j]?cc:'#283e56',4);
       txt(arr[j],x+w-88,yy+36,32,white,mono);
       plate(x+w-59,yy+23,25,24,sel?cc:'#071424',sel?white:'#567089',4);
       txt(j+(i?7:1),x+w-46.5,yy+36,15,sel?navy:blue,mono)
    }
    txt(open?'Delivered':selected[i]!==-1?names[selected[i]]+' ready to exchange':'Select one cell',x+w/2,y+341,16,selected[i]!==-1?mint:faint,mono)
 }
 function overlayPanel(){
   c.fillStyle='#010917c9';c.fillRect(0,0,1600,900);buttons=[];
   const win=overlay==='win',log=overlay==='log';
   plate(325,153,950,594,h(325,153,1275,748,['#102236','#061326','#0c2133']),gold,25,1.7);
   plate(332,160,936,580,null,'#fee3a755',21);
   glow(800,159,90,gold,.65);star(800,159,26,ivory);
   txt(win?'MERIDIAN    /    DEVICE RESTORED':log?'SIGNAL LENS    /    TEST HISTORY':'ATG-08    /    FIELD NOTES',800,217,19,mint,mono);
   txt(win?labels[s]:log?'Last five readings':'The rules of the crossing',800,275,52,ivory,serif);
   line(445,319,1155);
   let body;
   if(win)body=[
     ['The first lock opens. You kept 14 amber, 7 ice and 7 orchid cells.','At gate 3, A reads 0 · 1 · 1 and B reads 2 · 0 · 0.','Each route carries a signal the other cannot reproduce.','Your new lens can test a rule against every legal load.'],
     ['The two routes always add up to 14 · 7 · 7.','At gate 7, all three totals vanish. B must equal −A, or 6 × A.','No 28-cell pulse with these totals carries two independent signals.','Use your new splitter to send smaller waves.'],
     ['Two smaller transmissions restore both routes at gate 7.','Each wave preserves the 2 : 1 : 1 mix and has rank two.','Together they deliver the exact cargo you loaded at gate 3.','Your seal opens the bridge. Walk across to the Basis Loft.']
   ][s];
   else if(log)body=trace.length?trace:['Send a test pulse to record a reading.'];
   else body=[
    'Pick one color on each side. One cell travels each way.',
    'A prime gate keeps remainders. At gate 3, 7 becomes 1.',
    'Independent rows carry two different signals through a gate.',
    'A zero row or a multiple of the other row loses one signal.',
    'Find a pair of columns whose determinant is nonzero at this prime.',
    'The three colors always keep their combined ratio of 2 : 1 : 1.'
   ];
   body.forEach((row,j)=>txt(row,800,363+j*(win?54:43),log?18:22,win&&j===3?mint:white,log?mono:sans));
   if(win)txt(moves+' moves     /     '+tests+' tests',800,588,17,gold,mono);
   if(log)txt('Each entry shows the remainders after a test.',800,588,18,gold,mono);
   btn(620,643,360,65,win?(s<2?'Walk onward':'Cross the bridge'):'Resume',()=>{if(win)proceed();else overlay=''},win?1:2,'Enter',22)
 }
 function frame(ms){
   if(Link7.paused){previous=ms*.001;requestAnimationFrame(frame);return}
   now=ms*.001;let dt=Math.max(0,Math.min(.06,now-previous));previous=now;
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(spin&&!overlay&&!drag)yaw+=dt*.18;
   if(winning){open=Math.min(1,open+(reduced?1:dt*.6));if(open===1){winning=false;overlay='win'}}
   buttons=[];const t=reduced?0:now;
   backdrop(t);
   platform(t,open>0);
   if(open<1)prism(yaw,tilt,t,waves[tab],selected,open);
   if(open>0)bridge(t,open);
   c.fillStyle=h(0,0,0,203,['#030d1ff9','#050f20ca','#040d1b05']);c.fillRect(0,0,1600,203);
   c.save();c.translate(60,53);for(let i=0;i<3;i++){c.rotate(Math.PI/3);el(0,0,33,15,gold,1.4)}star(0,0,16,mint);c.restore();
   txt('ATG    /    MERIDIAN',111,34,16,mint,mono,'left');txt('Tensegrity',110,70,38,ivory,serif,'left');
   btn(1137,23,121,48,'Guide',()=>toggle('guide'),0,'G',18);
   btn(1267,23,156,48,tracks[track],nextTrack,0,'N',18);
   btn(1432,23,143,48,muted?'Muted':trackError?'Retry':'Audio on',()=>{if(trackError&&!muted)sound();else mute()},0,'U',18);
   txt('CROSSING   0'+(s+1)+' / 03    ·    PRIME '+(s===0?3:7),800,34,18,mint,mono);
   txt(open===1?'Passage restored':titles[s],800,84,53,ivory,serif);
   txt(open===1?'You restored the same cargo with a different route through time.':instructions[s],800,137,21,white);
   panel(0);panel(1);
   if(open===0){
      const cur=waves[tab];
      const label=s===2?'A across waves    '+num(Gate.sumA(waves))+'    /    need '+num(goal):'A + B     '+num(cur[0].map((v,i)=>v+cur[1][i]))+'     /     28 cells';
      const w=s===2?590:439;
      plate(800-w/2,604,w,45,'#06172bf6','#c99d6a',10);txt(label,800,628,18,s===2?mint:ivory,mono)
   }
   txt(note,800,681,21,noteColor);
   ln([42,710],[1558,710],'#c492528c',1.2);
   for(let x of [42,1558])star(x,710,6,gold);
   const locked=winning||open===1;
   if(!locked){
      btn(53,747,151,57,'Undo',rewind,0,'Z');btn(216,747,151,57,'Reset',()=>load(s),0,'R');
      btn(1233,747,151,57,'Log',()=>toggle('log'),0,'C');btn(1396,747,151,57,'Hint',help,0,'T');
      if(s===0){
        plate(446,738,322,74,'#06172b','#5b7693',12);
        txt('A   /   TARGET',472,776,16,blue,mono,'left');
        [0,1,1].forEach((v,j)=>{gem(621+j*49,774,7,j);txt(v,641+j*49,776,24,colors[j],mono)});
        btn(793,737,361,76,'Send both routes',()=>submit(),2,'Enter',23)
      }else{
        btn(389,747,55,57,'−',()=>tune(-1),0,'',26);
        plate(453,742,206,67,'#0b1e32','#52677c',9);
        txt(s===1?'LENS    /    MOD 7':'CELLS PER WAVE',556,760,15,blue,mono);
        txt(s===1?'B = '+k+' × A':size(waves[0])+' + '+size(waves[1]),556,788,24,ivory,mono);
        btn(668,747,55,57,'+',()=>tune(1),0,'',26);
        if(s===1)btn(747,742,210,67,'Check law',()=>submit(true),1,'B',21);
        else btn(747,742,211,67,'Edit wave '+(tab===0?'2':'1'),swapTab,1,'X',21);
        btn(977,742,231,67,s===1?'Transmit':'Send waves',()=>submit(),2,'Enter',21)
      }
   }
   const stat=s===0?'28 cells':s===1?'Signal lens':open===1?'Seal earned':'Wave '+(tab+1)+' of 2';
   txt(stat,60,856,17,mint,mono,'left');
   txt(open===1?'TENSEGRITY     /     ATG-08     ·     MERIDIAN':s===0?'1–3   Route A      7–9   Route B      Drag   Rotate      Space   Spin      G   Rules':s===1?'1–3   A      7–9   B      Left / Right   Set lens      B   Check law      Space   Spin':'1–3   A      7–9   B      Left / Right   Split      X   Switch wave      Space   Spin',800,856,17,blue,mono);
   txt(moves+' moves',1540,856,17,gold,mono,'right');
   if(overlay)overlayPanel();else if(winning)buttons=[];
   board.style.cursor=buttons.some(b=>hit(b.x,b.y,b.w,b.h))?'pointer':drag?'grabbing':(!overlay&&hit(505,171,590,429)&&open===0)?'grab':'default';
   requestAnimationFrame(frame)
 }
 function at(e){const r=board.getBoundingClientRect();mouseX=(e.clientX-r.left)*1600/r.width;mouseY=(e.clientY-r.top)*900/r.height}
 board.onpointerdown=e=>{
   if(Link7.paused||e.button!==0||drag)return;at(e);board.focus();sound();
   if(winning)return;
   const b=buttons.find(b=>hit(b.x,b.y,b.w,b.h));
   if(b){buttons=[];b.fn();return}
   if(!overlay&&!open&&hit(505,170,590,431)){drag={x:mouseX,y:mouseY,id:e.pointerId};board.setPointerCapture(e.pointerId)}
 };
 board.onpointermove=e=>{at(e);if(drag&&drag.id===e.pointerId&&!overlay){yaw+=(mouseX-drag.x)*.008;tilt=Math.max(-.9,Math.min(.83,tilt+(mouseY-drag.y)*.006));drag.x=mouseX;drag.y=mouseY}};
 board.onpointerup=board.onlostpointercapture=board.onpointercancel=()=>{drag=null};
 board.onpointerleave=()=>{mouseX=-1;mouseY=-1};window.onblur=()=>{drag=null};
 window.addEventListener('keydown',e=>{
   if(Link7.paused||e.ctrlKey||e.metaKey||e.altKey)return;
   if(!/^(Key[UGNCBRTZX]|Enter|Space|Escape|ArrowLeft|ArrowRight|Digit[123789])$/.test(e.code))return;
   e.preventDefault();if(e.repeat)return;if(e.code!=='KeyU')sound();key(e.code)
 });
 try{await Promise.allSettled([sky.decode()]);if(!sky.naturalWidth)throw Error()}catch{if(!sky.naturalWidth){get('load').textContent='Extract the entire ZIP and open START_HERE.html again.';return}}
 await Promise.allSettled(['SerifAT','SansAT','MonoAT'].map(n=>document.fonts.load('22px '+n)));
 if(Link7.id>2||(Link7.id&&!Link7.route)){get('load').textContent='Enter through the Tensegrity wing to load your signal lens.';return}
 load(Link7.id);get('load').hidden=true;
 Link7.attach(()=>waves.map((w,j)=>(s===2?'Wave '+(j+1)+'   ':'')+'A = '+num(w[0])+'   /   B = '+num(w[1])).join('    •    ')+(s===1?'    Lens × '+k:''),
 on=>{if(on)sound();else{drag=null;music.pause();if(audio)audio.suspend().catch(()=>{})}});
 requestAnimationFrame(frame)
})()
