'use strict';
// The light of Aster • Meridian R14. Standalone one-step model, shared by the bay and award desk.
const Golden=(()=>{
 const range=n=>Array.from({length:n},(_,i)=>i),V=range(12),mod=(x,p)=>(x%p+p)%p,anti=i=>(i+6)%12;
 const names=['Wake Signal','Split Light','Six Bells','Ghost Pair','Broken Halo','Last Lantern','Star Atlas'];
 const parts=['Star fix','Split meter','Clock key','Null print','Fifth copy','Aster core','Atlas print'];
 const tags=V.map(i=>'ABCDEF'[i%6]+(i<6?'+':'−')),P=(1+Math.sqrt(5))/2;
 // Encoded coordinates ±2 mean ±phi. phi² = phi+1. Compare squared distance with 4 exactly.
 const basis=[[0,1,2],[0,-1,2],[1,2,0],[-1,2,0],[2,0,1],[2,0,-1]];
 const vec=basis.concat(basis.map(row=>row.map(x=>-x))),part=x=>Math.abs(x)===2?[0,x/2]:[x,0];
 const coords=vec.map(row=>row.map(x=>part(x)[0]+P*part(x)[1]));
 const A=vec.map(v=>vec.map(w=>{
  let a=0,b=0;
  v.forEach((u,i)=>{const [e,f]=part(u),[g,h]=part(w[i]),x=e-g,y=f-h;a+=x*x+y*y;b+=2*x*y+y*y});
  return +(a===4&&b===0)
 }));
 const edges=V.flatMap(i=>V.filter(j=>j>i&&A[i][j]).map(j=>[i,j]));
 const add=a=>a.reduce((s,x)=>s+x,0),cnt=a=>a.filter(Boolean).length;
 function all(k,i=0){if(!k)return [[]];if(i+k>12)return [];return all(k-1,i+1).map(t=>[i,...t]).concat(all(k,i+1))}
 const layouts=all(6),key=a=>a.slice().sort((x,y)=>x-y).join(','),order=new Map(layouts.map((a,i)=>[key(a),i]));
 const row=(i,c)=>V.map(j=>A[i][j]+(i===j?c:0)),combine=(x,y,s,p)=>x.map((a,i)=>mod(a+s*y[i],p));
 const network=c=>V.map(i=>row(i,c)),eye=i=>V.map(j=>+(i===j)),read=(m,x,p)=>m.map(r=>mod(add(r.map((a,i)=>a*x[i])),p));
 function meter(m,k,p){return range(6).flatMap(i=>{
  let a=m[i],b=m[i+6],s=combine(a,b,1,p);
  return k===0?[s,combine(a,b,-1,p)]:k===1?[s]:[s,b]
 })}
 function analyse(matrix,p){
  const m=matrix.map(r=>r.map(x=>mod(x,p))),pivot=[];
  for(const j of V){
   const n=pivot.length,r=m.findIndex((u,i)=>i>=n&&u[j]);if(r<0)continue;
   [m[n],m[r]]=[m[r],m[n]];let q=1;while(q*m[n][j]%p!==1)q++;
   m[n]=m[n].map(x=>x*q%p);
   for(let i=0;i<m.length;i++)if(i!==n&&m[i][j])m[i]=combine(m[i],m[n],-m[i][j],p);
   pivot.push(j)
  }
  const f=V.find(j=>!pivot.includes(j)),hidden=V.map(()=>0);
  if(f!==undefined){hidden[f]=1;pivot.forEach((j,i)=>hidden[j]=mod(-m[i][f],p))}
  return {rank:pivot.length,hidden,fits:p**(12-pivot.length)}
 }
 const audit=(c,p,S=[],k=2)=>analyse(meter(network(c),k,p).concat(S.map(eye)),p);
 // Recompute shortest paths on the intact graph and after each single cable failure.
 const roads=[null,...edges].map(cut=>V.map(start=>{
  const d=V.map(()=>Infinity),todo=[start];d[start]=0;
  for(const i of todo)for(const j of V){
   if(!A[i][j]||d[j]<Infinity||cut&&cut.includes(i)&&cut.includes(j))continue;
   d[j]=d[i]+1;todo.push(j)
  }return d
 }));
 function bill(S){
  const grid=roads.map(row=>row.map(d=>add(S.map(j=>d[j])))),fees=grid.slice(1).flat();
  return {grid,peak:Math.max(...grid[0]),worst:Math.max(...fees),ten:fees.filter(x=>x===10).length,eleven:fees.filter(x=>x===11).length}
 }
 const weigh=[2,4,8,12,14,16,20,24],clocks=[2,3,5,7,11,13],probe=[17,19,23,31,37],free=V.filter(i=>i!==0&&i!==10);
 const stops=[9,3,4,6,7,8,10,11],sites=s=>s.map(i=>tags[i]),endpoints=e=>sites(e).join(' / ');
 const modes=[[2,1],[5,0],[23,24],[7,2],[13,24]];
 const wheels=[
  [['Beacon',tags],['Strength',[1,2,3,4,5,6]]],
  [['Meter',['Sum & gap','Sum only','Sum & right']],['Lit before meter',[2,5,6,10,12]]],
  [['Local weight',weigh],['Silent clock',probe]],
  [['Add one',sites(free)],['Subtract one',sites(free)]],
  [['Fifth copy',sites(stops)],['10-hop cases',[40,25,12,4,0]]],
  [['E socket',sites([4,10])],['D socket',sites([3,9])]],
  [['Layout',layouts.map((_,i)=>String(i+1).padStart(3,'0'))],['Receiver',tags],['Cut link',['Intact',...edges.map(endpoints)]],['Clock / wt',modes.map(a=>a.join(' / '))]]
 ];
 const stories=[
  {task:'Aster went dark. Locate its beacon and set the pulse strength to match all three readings.',
   guide:'A station hears its five neighbors and twice its own pulse. Everything wraps at 7. A plus or minus names an end of a diameter. Use the arrows below or tap a star to move the beacon. Gold marks the beacon. The three receivers have outer rings.',
   hints:['Each target wants 4. Start with strength 4.','Trace the five bright links out of your beacon. All three ringed receivers must be neighbors.','Move to B−. Set strength to 4. Then transmit.'],
   why:'B− alone touches all three receivers. A pulse of 4 reaches each one unchanged. At B− itself the local reading is 8, which wraps to 1 on clock 7. Aster’s final signal has a second channel. Take the star fix to Split Light.'},
  {task:'A pair of lights vanished at the meter. Keep all 12 inputs recoverable and count the lit stations just before the meter.',
   guide:'Compare silence with a 1 at both ends of A. Each station adds five neighbors and 24 times its own value on clock 2. The meter pairs opposite outputs. Gap means left minus right. A rank of 12 means every input can be recovered.',
   hints:['Count the nonzero entries in the upper row. The lower row is what the meter keeps.','On clock 2, adding and subtracting give the same answer. Keep one end of every pair intact.','Choose Sum & right. Ten stations light up before the meter.'],
   why:'The two pulses light ten neighbors. Each lit pair reads 1 + 1 = 0 and 1 − 1 = 0. Saving the right side breaks the tie. Subtract it from the sum to get the left. This meter follows you into Six Bells.'},
  {task:'Tune one weight to keep all six bells clear. Then find a seventh clock where that same setting loses information.',
   guide:'The weight multiplies each station’s own value before it adds its five neighbors. Each bell shows the number of independent readings. Twelve is clear. Turn the second dial to search for a loss beyond those six clocks. F shows a hidden input on the seventh clock when there is one.',
   hints:['Change the local weight until each of the six bars reaches 12.','Keep that weight. Try each seventh clock until its reading falls below 12.','Set weight 24 and clock 23. Five independent values disappear.'],
   why:'Weight 24 clears all six bells. It becomes 1 on clock 23 and five independent differences disappear. Every attainable report now fits 23 to the fifth power, or 6,436,343 senders. Build one of those differences in Ghost Pair.'},
  {task:'Make four lights look like silence. A+ holds +1 and E− holds −1. Place the other two on distinct stations so every output reads zero.',
   guide:'On clock 23 the weight is 24, equivalent to 1. A subtraction of one is stored as 22. Each output adds the station itself to its five neighbors. Try giving the two ends of each active diameter equal values. F compares your full input with silence.',
   hints:['Keep four different stations lit. The minus sign on a station name describes its position.','Balance two whole diameters against each other. Both ends of A carry +1.','Add one at A− and subtract one at E+. The four changes cancel everywhere.'],
   why:'The two ends of A contribute one unit to every output. Both ends of E take one away. Your signal and a completely dark sky produce identical readings. A perfect meter cannot separate them. Save original values before the update.'},
  {task:'Save a fifth input. Reach rank 12 on both clocks with a peak of at most 9 hops. Count 10-hop trips after one link fails.',
   guide:'A+, B+, C+ and F+ are fixed. The two tests use clock 23 at weight 24 and clock 5 at weight 0. A receiver gathers the five saved values along shortest paths. Peak is the largest intact total. For the outage count, try each of 30 broken links at all 12 receivers. F shows a hidden signal or the intact costs.',
   hints:['First get rank 12 on both clocks. Then find a peak of 9 or less.','Move the fifth light away from D−. Copy one end from each of five different pairs. Look at the 10-hop counter.','Save E−. Four out of 360 outage cases take 10 hops.'],
   why:'Moving a single copy from D− to E− repairs clock 5. The maximum drops from 10 to 9 hops. A broken link pushes just 4 of 360 cases to 10 hops, down from 40. The five copies cover all odd primes, but a binary clock still threatens Aster.'},
  {task:'Save Aster on every prime clock. Choose the E and D ends for the last two copies. Reach rank 12 on the binary test and keep the peak at 10 hops or less.',
   guide:'A+, B+, C+ and F+ stay fixed. With six exact copies and all twelve outputs, full rank on clock 2 at weight 1 certifies every prime and every known uniform weight for this machine. That shortcut uses the geometry proved in the companion labs. F shows both possible originals for the first packet if the test fails.',
   hints:['Two choices pass the binary test. Compare their worst intact deliveries.','Keep E− from Broken Halo. D+ leaves a hidden binary message.','Save E− and D−. Confirm rank 12 and a peak of 10.'],
   why:'All six packets came through. D− separates the two possible originals when E− is saved. The longest delivery now costs 10 hops. Inspect the first packet with F or walk on to Star Atlas.'},
  {task:'Explore 924 layouts. Earn the Atlas print with universal recovery, a 10-hop intact peak and just 6 cases at 11 hops after a link fails.',
   guide:'Tap a saved star, then an empty one to swap them. Or turn Layout. Select a receiver and cut a cable to inspect a trip. The clock dial tests one example. The universal badge always uses clock 2 at weight 1. Your print depends on all 360 failures, so any receiver, cut and test clock will do.',
   hints:['A layout with six different pairs can reach 10 hops, yet still suffer 15 long trips.','Double one diameter and leave another empty. Watch the 11-hop count as you swap lights.','Try layout 053. You can reach it by tapping D+ then A−, and E+ then E− from layout 001.'],
   why:'You found one of 60 layouts with this record. Among the 72 universal layouts with a 10-hop peak, 60 limit 11-hop trips to six cases. The other 12 reach eleven in fifteen cases. Try a different receiver or cut a cable to inspect the difference.'}
 ];
 // Downlink. Each row holds the 12 post-update bits and the 8 available taps
 // in the order A+,B+,C+,F+,E+,E-,D+,D-. Only selected measurements enter the decoder.
 const taps=[0,1,2,5,4,10,3,9];
 const tape=[
  ['001001001001','01011011'],['110100001011','00000000'],
  ['101110101110','01001001'],['010000101111','00000000'],
  ['000100111011','00111011'],['001010001010','00010110']
 ];
 function decode(bits,saved,values){
  const open=V.filter(i=>!saved.includes(i)),matches=[],B=network(1);
  for(let n=0;n<64;n++){
   const x=V.map(()=>0);
   saved.forEach((j,k)=>x[j]=values[k]);open.forEach((j,k)=>x[j]=(n>>k)&1);
   if(read(B,x,2).join('')===bits)matches.push(x)
  }
  return matches
 }
 function downlink(S){
  const pairs=tape.map(([bits,raw])=>{
   const values=S.map(i=>Number(raw[taps.indexOf(i)]));
   return {bits,values,matches:decode(bits,S,values)}
  });
  const abc=' ABCDEFGHIJKLMNOPQRSTUVWXYZ.';
  const message=pairs.map(pkt=>{
   if(pkt.matches.length!==1)return '??';
   const row=pkt.matches[0].join('');
   return [0,6].map(i=>abc[parseInt(row.slice(i,i+6),2)]||'?').join('')
  }).join('');
  return {pairs,message}
 }
 function trial(id,pos){
  const w=wheels[id];if(!Number.isInteger(id)||!w||!Array.isArray(pos)||pos.length!==w.length||!w.every(([,v],i)=>Number.isInteger(pos[i])&&pos[i]>=0&&pos[i]<v.length))return null;
  const [a,b,k,l]=pos;let p=7,c=2,x=V.map(()=>0),S=[],pins=[],meterID=2,other=null,checks=[],ok=false,report='',high=[],cut=0,dest=-1;
  if(id===0){x[a]=b+1;pins=[2,3,5];high=[a]}
  if(id===1){p=2;c=24;x[0]=x[6]=1;meterID=a;high=[0,6]}
  if(id===2){p=probe[b];c=weigh[a];checks=clocks.map(q=>audit(c,q).rank)}
  if(id===3){p=23;c=24;x[0]=1;x[10]=22;x[free[a]]++;x[free[b]]=mod(x[free[b]]-1,p);high=V.filter(i=>x[i])}
  if(id>=4){
   S=id===4?[0,1,2,5,stops[a]]:id===5?[0,1,2,5,4+6*a,3+6*b]:layouts[a].slice();
   [p,c]=id===4?[5,0]:id===5?[2,1]:modes[l];
   if(id===6){cut=k;dest=b}
   other=id===4?audit(24,23,S):audit(1,2,S);high=S.slice()
  }
  const B=network(c),m=meter(B,meterID,p),test=audit(c,p,S,meterID);
  if(id===2||id>=4)x=test.hidden.slice();
  const archive=id===5?downlink(S):null;
  const y=read(B,x,p),z=read(m,x,p),trip=S.length?bill(S):null;
  if(id===0){
   const hit=pins.filter(i=>y[i]===4).length;ok=hit===3;
   report=ok?'All three receivers agree.':hit+' of 3 match. Try another '+(b===3?'station.':'strength or station.')
  }else if(id===1){
   ok=test.rank===12&&cnt(y)===w[1][1][b];report=test.rank<12?'The meter still loses information.':ok?'The receiver can identify every sender.':'Meter restored. Recount the lit stations.'
  }else if(id===2){
   const n=checks.filter(n=>n===12).length;ok=n===6&&test.rank<12;report=n<6?n+' of 6 bells clear. Adjust the weight.':ok?'The seventh clock has a blind spot.':'Six clear. Look for a lower seventh rank.'
  }else if(id===3){
   ok=cnt(x)===4&&!cnt(y);report=cnt(x)!==4?'Separate the two movable lights.':ok?'Four lights. Twelve silent outputs.':cnt(y)+' outputs still carry a signal.'
  }else if(id===4){
   ok=test.rank===12&&other.rank===12&&trip.peak<=9&&trip.ten===w[1][1][b];
   report=Math.min(test.rank,other.rank)<12?'One clock still hides a message.':trip.peak>9?'The intact route is too long.':ok?'Both clocks clear. Outage count verified.':'Check the 10-hop count after a cut.'
  }else if(id===5){
   ok=test.rank===12&&trip.peak<=10&&archive.pairs.every(t=>t.matches.length===1);report=test.rank<12?'Two senders still fit. Inspect them with F.':ok?'Aster restored. Every clock covered.':'Recovery works. Shorten the longest trip.'
  }else{
   ok=other.rank===12&&trip.peak===10&&trip.eleven===6;
   report=other.rank<12?'This layout fails the universal test.':trip.peak!==10?'Reduce the intact peak to 10.':ok?'Atlas print earned. Keep exploring.':'Find a layout with fewer 11-hop trips.'
  }
  const charge=['Beacon '+tags[a]+' at strength '+(b+1),'12 channels recovered','Clock 23 at weight 24','Four lights hidden','Peak of 9 hops','Universal recovery','Layout '+String(a+1).padStart(3,'0')][id];
  return {ok,archive,report,charge,x,y,z,high,pins,p,c,checks,test,other,S,trip,cut,dest}
 }
 function receipt(id,p){const v=trial(id,p);return v?.ok?v.charge:null}
 return {trial,receipt,wheels,stories,names,parts,mod,A,edges,coords,tags,V,layouts,key,order,audit,read,network,roads,bill,clocks,free,stops,anti};
})();
if(typeof module==='object')module.exports=Golden;
