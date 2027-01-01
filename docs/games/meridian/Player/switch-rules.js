'use strict';
// Each string lists physical switches in the order in which a ship meets them.
// A coordinate update is atomic. Both coordinates are residues in 0 .. p-1.
const Yard=(()=>{
 const labels={'0':'Coast',A:'X + Y',a:'X − Y',B:'Y + X',b:'Y − X',S:'Swap',N:'Flip X',D:'2 × X',T:'5 × X'};
 const fees={'0':0,A:1,a:1,B:1,b:1,S:3,N:2,D:2,T:2};
 const jobs=[
  {name:'First Crossing',part:'Reverse lever',slots:['0ABS','0ABS'],p:5,
   runs:[[1,2,4,3],[2,1,0,3]],goal:'Deliver both ships with one pair of switches. Count from 0 to 4, then wrap.',
   guide:'The two numbers are X and Y. Read left to right. X + Y changes only X. Y + X changes only Y. Swap trades the numbers. Coast changes neither. Use the updated pair at the next switch. At clock 5, a reading of 6 wraps to 1. Try both ships before launching.',
   tip:'The first letter of a switch tells you which number changes.',
   why:'Amber changed from (1,2) to (1,3) and then (4,3). Blue reached (0,3) because 2 + 3 wraps to 0. Exchanging these same switches changes the answer. The reverse lever lets the next crew subtract.',
   hints:['Start with Amber. You need its second number to become 3.','Try changing Y first and let the new Y feed X.','Set Y + X, then X + Y. Blue wraps from 5 to 0.']},
  {name:'Return Ticket',part:'Predictor',slots:['0ABabS','0ABabS','0ABabS'],p:7,
   runs:[[3,4,1,1],[1,4,2,3]],goal:'Undo the outbound route. Bring both crews back to their launch readings.',
   guide:'The ship log lists the switches in outbound order. Start with the last action and undo it. X − Y means subtract Y from X. Y − X subtracts X from Y. Negative readings wrap around too. On clock 7 the number −1 reads 6.',
   tip:'Outbound log   /   X + Y   then   X + Y   then   Y + X',
   why:'The reverse lever undoes each addition with a subtraction. The last action must be undone first. Amber passed through (3,1) and (2,1) on the way home. You can now forecast a missing reading.',
   hints:['Undo the last thing the outbound crew did.','First undo the change to Y, then undo both changes to X.','Choose Y − X, then X − Y, then X − Y.']},
  {name:'Silent Courier',part:'Return gauge',slots:['0ABabS','0SNAa','0Bb'],p:7,forecast:[1,2],
   runs:[[2,3,2,1],[4,1,2,6]],goal:'Route two ships and predict the final Y of the silent courier leaving (1, 2).',
   guide:'The third courier cannot report back. Find a shared route for the first two ships, then use it by hand on (1,2). Flip X means replace X with its negative. On a clock of 7, flipping 3 gives 4. Dial four predicts a coordinate and never moves a switch.',
   tip:'The last gate can alter Y only. Aim for the same X on both ships by gate two.',
   why:'The two visible ships both reached X = 2. The silent courier passed through (3,2) and (4,2). Its Y came out as 2 − 4, which reads 5 on clock 7. The return gauge checks for lost information.',
   hints:['Try making X identical on both ships at the first gate.','Their common X should be 5. Flip it to 2 and then subtract it from Y.','Use X + Y, Flip X, Y − X. Predict Y = 5.']},
  {name:'One-Way Glass',part:'Fuel meter',slots:['0ABaS','TD','0ABabS'],p:5,all:true,
   runs:[[3,1,3,3],[1,2,1,1]],goal:'Dock both ships and keep all 25 possible return addresses distinct.',
   guide:'The two visible routes share a direction, so both ships might dock even if another pair of ships would collide. The return gauge tests every starting address. A lens multiplies only X. Which lens can you run backwards on a five-position clock?',
   tip:'The middle lens must leave five different values of X.',
   why:'Swap, 5 × X, X + Y can deliver both example ships, yet only five addresses survive. Doubling X permutes 0,1,2,3,4 into 0,2,4,1,3. Each input keeps a different address. The next crew can measure fuel.',
   hints:['On clock 5, what is 5 times any number?','Keep the doubler. Try Amber with a sum before the lens.','Use X + Y, 2 × X, Y − X. All 25 addresses survive.']},
  {name:'Short Line',part:'Twin clock',slots:Array(4).fill('0ABabSND'),p:7,limit:5,
   runs:[[3,1,3,5],[1,2,1,5]],goal:'Replace a costly route. Carry both ships on five fuel cells or fewer.',
   guide:'Each sum or difference costs one cell. Flip X and doubling cost two. Swap costs three. Coast is free. The old plan used Swap, 2 × X, X + Y, Swap for nine cells. Reproduce both destinations inside your budget.',
   tip:'The fuel meter is live. Docking reports arrive only after dispatch.',
   why:'The shorter bill is 1 + 1 + 2 + 1. Its four switches reproduce both readings of the original nine-cell route. The inputs form a basis on clock 7, so the two circuits agree for every ship on that clock.',
   hints:['One doubler and three sums or differences fit exactly.','Use X + Y, then Y + X. The next two switches can leave Y alone.','Use X + Y, Y + X, 2 × X, X − Y.']},
  {name:'Two Clocks',part:'Orbit counter',slots:Array(4).fill('0ABabSND'),p:7,
   runs:[[2,1,3,1,5],[2,1,5,6,7],[1,3,6,1,7]],goal:'Run one route on two clocks. The amber and blue ships leave with identical readings.',
   guide:'Each ship uses the clock on its line. Both lead ships start at (2,1), but the first counts modulo 5 and the second modulo 7. Look for a small signed pair that could give both targets. The violet ship rules out accidental matches.',
   tip:'For example, −2 reads 3 on clock 5 and 5 on clock 7.',
   why:'Before wrapping, the two lead ships both arrive at (−2,6). Their clocks display (3,1) and (5,6). The same route sends Violet from (1,3) to (−1,8), read as (6,1). Take the orbit counter to the last door.',
   hints:['Work backwards from the two lead targets as if their clocks had never wrapped.','A final Swap could follow a doubling of X. Immediately before that, aim for (3,−2).','Set X + Y, Y − X, 2 × X, Swap. Check Violet independently.']},
  {name:'Orbit Engine',part:'Orbit print',slots:Array(3).fill('0ABabS'),p:5,orbit:true,
   runs:[[1,0,0,1],[0,1,1,3]],goal:'Match the first lap and predict the first lap when both ships return home together.',
   guide:'Repeat your full route without resetting between laps. The two ships start at (1,0) and (0,1). Predict the first positive lap when both are home. Dispatch to see one full cycle of your route. Inspect any lap on the dial.',
   tip:'Every available switch is reversible. A return is guaranteed.',
   why:'Two independent markers returning means that every address returns. After six laps each coordinate has changed sign. Six more undo that sign change. The printed braid records the return.',
   hints:['First aim for the two one-lap targets. Each lap starts at the previous pair.','Try X − Y, Swap, Y − X. Find the first time both markers are home together.','Choose X − Y, Swap, Y − X and predict 12 laps.']}
 ];
 const mod=(a,p)=>((a%p)+p)%p, pair=v=>'('+v.join(', ')+')';
 function step([x,y],s,p){
  switch(s){
   case 'A':x+=y;break;case 'B':y+=x;break;case 'a':x-=y;break;case 'b':y-=x;break;
   case 'S':[x,y]=[y,x];break;case 'N':x=-x;break;case 'D':x*=2;break;case 'T':x*=5;break;
   case '0':break;default:throw Error('Unknown switch');
  }
  return [mod(x,p),mod(y,p)]
 }
 function trace(v,path,p){let out=[v];for(const s of path)out.push(step(out.at(-1),s,p));return out}
 function wheels(id){
  const j=jobs[id],all=j.slots.map((s,i)=>({name:'SWITCH '+(i+1),opts:[...s].map(k=>labels[k])}));
  if(j.forecast)all.push({name:'SILENT Y',opts:[0,1,2,3,4,5,6]});
  if(j.orbit)all.push({name:'LAPS',opts:[1,2,3,4,5,6,8,10,12,20,24]});
  return all
 }
 const pathOf=(j,v)=>j.slots.map((s,i)=>s[v[i]]).join('');
 const fuel=s=>[...s].reduce((t,k)=>t+fees[k],0);
 function trial(id,pos){
  if(!Number.isInteger(id)||id<0||id>=jobs.length||!Array.isArray(pos))return null;
  const j=jobs[id],w=wheels(id);
  if(pos.length!==w.length||!w.every((v,i)=>Number.isInteger(pos[i])&&pos[i]>=0&&pos[i]<v.opts.length))return null;
  const path=pathOf(j,pos),cost=fuel(path),tracks=j.runs.map(([x,y,a,b,p])=>trace([x,y],path,p||j.p));
  const result=tracks.map(t=>t.at(-1));
  const docked=result.every(([x,y],i)=>x===j.runs[i][2]&&y===j.runs[i][3]);
  let valid=true,count=0,cycle=[],note='Arrivals   '+result.map(pair).join('    ');
  if(j.forecast){valid=trace(j.forecast,path,j.p).at(-1)[1]===pos[3];if(docked)note+=valid?'   ·   Forecast confirmed.':'   ·   Rerun the silent courier on paper.'}
  if(j.all){
   const addresses=new Set();
   for(let x=0;x<5;x++)for(let y=0;y<5;y++)addresses.add(String(trace([x,y],path,5).at(-1)));
   count=addresses.size;valid=count===25;note+='   ·   '+count+' / 25 distinct return addresses.'
  }
  if(j.limit){valid=cost<=j.limit;note+='   ·   Fuel '+cost+' / '+j.limit}
  if(j.orbit){
   let a=[[1,0],[0,1]];cycle.push(a);
   do{a=a.map(v=>trace(v,path,5).at(-1));cycle.push(a);if(cycle.length>241)throw Error('Orbit exceeded determinant ±1 bound')}while(a.flat().join()!=='1,0,0,1');
   count=cycle.length-1;valid=count===w[3].opts[pos[3]];note+='   ·   '+count+' laps to return. Select any lap to inspect.'
  }
  const ok=docked&&valid,charge=[...path].map(k=>labels[k].replaceAll(' ','')).join(' → ')+'   /   '+(j.orbit?count+' laps':j.limit?cost+' fuel':j.all?count+' distinct':j.forecast?'Y = '+pos[3]:result.map(pair).join(' '));
  return {ok,docked,tracks,result,note,cycle,count,cost,charge}
 }
 const receipt=(id,v)=>{const r=trial(id,v);return r&&r.ok?r.charge:null};
 return {jobs,labels,step,trace,trial,receipt,wheels,fuel,pathOf,pair,hint:(id,v,n)=>jobs[id].hints[Math.min(2,n-1)]}
})();
if(typeof module==='object')module.exports=Yard;
