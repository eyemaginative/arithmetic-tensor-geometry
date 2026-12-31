'use strict';
const Forge=(A=>{
 const uv=[[1,0],[0,1],[1,1],[1,-1],[2,1],[1,2]];
 const forms=['A','B','A+B','A−B','2A+B','A+2B'],right=forms.map(x=>x.replaceAll('A','X').replaceAll('B','Y'));
 const jobs=[
  ['Shared Spark','Build four paths using a single multiplier.',[1,1,1,1],'Split bus','Each dial feeds a sum into one side of the multiplier. Connect both rows and both columns.','One shared product supplied all four routes. A full panel can have rank one.'],
  ['Countercurrent','Use the split bus to flip only the second column.',[2,-2,1,-1],'Polarity fork','Read down the first column. Which input contributes twice as much? A difference on the right changes the sign.','A subtraction upstream reversed an entire column without a second multiplier.'],
  ['Twin Fires','Run two coils together. One route must reverse.',[1,1,1,-1],'Twin coupler','The two rows differ. Route A through the first product and B through the second, then choose the column signs.','The rows are independent. One product cannot make this pattern, but two can.'],
  ['Dark Port','Keep both furnaces active. Leave the B·X port dark.',[3,-1,0,-2],'Cancellation ring','The dark port can carry two opposite flows. Try pairing a doubled A with a plain B on the upper coil.','The silent port was carrying opposite signals. Cancellation let two coils produce the full pattern.'],
  ['Sevenfold','Recover the upper-left output using four of seven shared products.',null,'Recursion lens','Expand U first. Cancel A·H with W, then cancel D·E with V. The final product restores B·G.','Four signed terms recovered A·E + B·G. All four outputs can share seven products at the cost of extra additions.'],
  ['Change of Scale','Find the first size where seven-way recursion costs less.',null,'Transport compass','A saved product pays 8 units. Subtract the extra additions. Look for the first positive result and record both margins.','A smaller multiplication count alone did not decide the cost. The threshold depends on scale and on the chosen prices.'],
  ['Loop Observatory','Predict where the arrow will point after a closed trip.',null,'Octant print','A tangent slides along each great circle. Its angle with that path stays fixed. Reverse the route to reverse the turn.','The arrow came home a quarter turn away. A spherical triangle with three right angles turns a transported tangent by 90 degrees.']
 ].map(([name,goal,target,part,tip,why],i)=>({name,goal,target,part,tip,why,id:i}));
 const tabs=[1,2,3,4].map(i=>{
  const a=A.counts(i),products=Number(a.cm-a.sm),extras=Number(a.sa-a.ca);
  return {n:Number(a.n),products,extras,margin:products*8-extras};
 });
 const outer=([a,b],[x,y])=>[a*x,a*y,b*x,b*y];
 const sum=(a,b)=>a.map((v,i)=>v+b[i]),same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const basis=Array.from({length:4},(_,i)=>[0,1,2,3].map(j=>+(i===j)));
 const probes=basis.flatMap(l=>basis.map(r=>A.multiply(l,r)));
 // Transport on the unit sphere. Consecutive vertices are orthogonal.
 const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
 function path(sense){
  const N=[0,0,1],X=[1,0,0],Y=[0,1,0],way=sense?[N,Y,X,N]:[N,X,Y,N],arrow=[X];
  for(let i=0;i<3;i++){
   const u=way[i],v=way[i+1],a=cross(u,v),p=arrow[i],d=p.reduce((s,b,j)=>s+b*a[j],0);
   arrow.push(sum(cross(a,p),a.map(b=>b*d)));
  }
  return {way,arrow,turn:arrow[3][1]*90}
 }
 const wheels=(i)=>{
   if(i<4)return Array.from({length:i<2?2:4},(_,j)=>({name:(j<2?'I':'II')+(j%2?'   RIGHT':'   LEFT'),opts:j%2?right:forms}));
   if(i===4)return ['U','V','W','K'].map(name=>({name,opts:['off','+1','−1']}));
   if(i===5)return [{name:'FIRST SIZE',opts:[2,4,8,16]},{name:'BEFORE',opts:[-150,-126,-30,-14,-6,6,15,30]},{name:'AFTER',opts:[6,14,30,122,126,150,169,4530]}];
   return [{name:'ROUTE',opts:['N → X → Y → N','N → Y → X → N']},{name:'FINAL TURN',opts:['0°','+90°','180°','−90°']}];
 };
 function trial(i,q){
  if(!Number.isInteger(i)||!jobs[i])return null;
  const w=wheels(i);if(!Array.isArray(q)||q.length!==w.length||!w.every((m,j)=>Number.isInteger(q[j])&&q[j]>=0&&q[j]<m.opts.length))return null;
  const job=jobs[i];
  if(i<4){
   const m=outer(uv[q[0]],uv[q[1]]),out=q.length===4?sum(m,outer(uv[q[2]],uv[q[3]])):m;
   const rank=A.bilinear(job.target,[1,0],[0,1]).rank,ok=same(out,job.target)&&rank===q.length/2;
   const bad=out.findIndex((v,k)=>v!==job.target[k]);
   return {out,ok,charge:rank+' product'+(rank===1?'':'s')+' verified',note:ok?job.why:['AX','AY','BX','BY'][bad]+' received '+out[bad]+'. Its target is '+job.target[bad]+'. Check both feeds.'};
  }
  if(i===4){
   const signs=q.map(a=>[0n,1n,-1n][a]);
   const bad=probes.findIndex(a=>[0,3,4,6].reduce((u,k,j)=>u+a.products[k]*signs[j],0n)!==a.ordinary[0]);
   return {ok:bad<0,charge:'7 shared products',note:bad<0?job.why:'Mismatch on '+ 'ABCD'[bad>>2]+' · '+'EFGH'[bad%4]+'. Expand the terms containing that pair.'};
  }
  if(i===5){
   const j=tabs.findIndex(a=>a.margin>0),a=q.map((v,k)=>w[k].opts[v]),ok=same(a,[tabs[j].n,tabs[j-1].margin,tabs[j].margin]);
   return {ok,charge:'Crossover at '+tabs[j].n,note:ok?job.why:'Measure the signed savings at two consecutive sizes. The first must be nonpositive and the next positive.'};
  }
  const {turn}=path(q[0]),ok=[0,90,180,-90][q[1]]===turn;
  return {ok,charge:'Octant '+turn+'°',note:ok?job.why:'Trace the gold arrow at each corner. Turn is measured from +X toward +Y at the north pole.'};
 }
 function hint(i,q,n){
  if(n===1)return jobs[i].tip;
  if(n===2)return ['Use both letters on each side. Avoid subtraction.','The left factor sets the row ratio. The right sets the column ratio.','A sees X and Y. B sees X and the opposite of Y.','Feed A−B to the second left socket. Make the X terms involving B cancel.','Two terms add to U and one must be subtracted.','At size 4 you save 15 multiplications but spend 150 additions. What is the net gain?','Look down the Z axis. Positive is the turn from X to Y.'][i];
  const sol=[[2,2],[4,3],[0,2,1,3],[4,3,3,2],[1,1,2,1],[2,2,4],[q[0],q[0]?3:1]][i];
  const w=wheels(i),j=q.findIndex((a,k)=>a!==sol[k]);
  if(trial(i,q).ok)return 'Your settings pass. Run the circuit to verify.';
  return 'Try '+w[j].name+'   →   '+w[j].opts[sol[j]]+'. Test it or ask for another step.';
 }
 return {jobs,wheels,trial,hint,path,tabs,receipt:(i,q)=>{let r=trial(i,q);return r?.ok?r.charge:null}};
})(typeof module==='object'&&module.exports?require('../../../assets/js/atg10.js'):ATG10);
if(typeof module==='object')module.exports=Forge;
