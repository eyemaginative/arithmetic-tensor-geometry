// Antipode Relay. Parent and room both evaluate a proof before awarding a print.
'use strict';
const Relay=(()=>{
 const yard=typeof module==='object'?require('./switch-rules.js'):Yard;
 const axis=a=>(a<0?'−':'+')+' XYZ'[Math.abs(a)];
 const mod=(n,p=7)=>((n%p)+p)%p;
 const ops={A:[2,-1],B:[3,-1],C:[2,3,1],D:[3,2,1],E:[2,3,-1]};
 // Signed axis numbers model unit vectors. The quarter turn from a to b
 // sends a to b and b to -a. It fixes the perpendicular direction.
 function flight(word){
  let a=1,h=2,states=[{a,h,gate:0}],ends=[0],gate=0;
  for(const k of word){
   const start=a;gate++;
   for(const relay of ops[k]){
    const b=relay*start;
    if(Math.abs(b)===Math.abs(h))h=-a*(h/b);
    a=b;states.push({a,h,gate});
   }
   ends.push(states.length-1)
  }
  return {a,h,states,ends,legs:states.length-1,word}
 }
 const sw='0ABabS',headings=[2,-2,3,-3];
 const numbers=[0,1,2,3,4,5,6];
 const names=['The Lost Convoy','Mirror Chorus','Blind Frequency','Same Address','Borrowed North','False Home','Sky Loom'];
 const parts=['Echo prism','Difference dial','Spare feed','Side marker','Compass','Flight record','Loom print'];
 const head=cs=>cs.map(x=>axis(x));
 const gate=s=>[...s].map(x=>x+'  ·  '+ops[x].length+' legs');
 const wheels=[
  [['Switch 1',[...sw].map(k=>yard.labels[k])],['Switch 2',[...sw].map(k=>yard.labels[k])],['Switch 3',[...sw].map(k=>yard.labels[k])]],
  [['Left ship',numbers],['Right ship',numbers]],
  [['Spare feed',['X − Y','2 × X','Y only','2 × Y']],['Old readouts',[4,3,2,1]]],
  [['Route',['C C','A B','A D','B A']],['Trips home',[1,2,3,4]]],
  [['After C',head(headings)],['Return gate',gate('ABCD')]],
  [['First gate',gate('CBDE')],['Second gate',gate('ACE')],['Last gate',gate('DACB')]],
  [['First gate',gate('ABCDE')],['Second gate',gate('ABCDE')],['Last gate',gate('ABCDE')],['After gate 2',head(headings)]]
 ];
 const rescue=[['Missing X',numbers],['Missing Y',numbers]];
 const stories=[
  {task:'Send both ships to their ports on clock 7. Every switch acts on both ships.',
   guide:'A switch changes only the letter named first. X + Y replaces X with the sum. Y − X replaces Y with the difference. Swap trades X and Y. Coast leaves both alone. Wrap all readings into 0 through 6. Read the three switches from left to right. The second ship uses the signal you recovered in Wing 11.',
   hints:['Amber needs two more units of X. Its Y can stay at 1.','Changing Y by subtracting X does nothing to Amber at launch. Try that on Blue before moving X twice.','Use Y − X, then X + Y, then X + Y. Blue passes through (1, 4) and (5, 4).'],
   why:'Eight routes dock Amber. Three dock Blue. Just one does both. Amber hides the first switch because its X starts at zero. The second ship makes that switch visible.'},
  {task:'Two opposite relays blend their signals. Recover the original left and right readings.',
   guide:'On clock 7 the left relay sends X and the right sends Y. The wide beam reads X + Y. The narrow beam reads X − Y. Both wrap into 0 through 6. Adding the beams cancels Y. To halve a number on this clock, multiply it by 4, since 2 × 4 wraps to 1.',
   hints:['Add the two received numbers. The right signal cancels.','Twice X is 8, which reads 1. Which number doubles to 1 on clock 7?','X is 4 and Y is 6. Then 4 + 6 wraps to 3 and 4 − 6 wraps to 5.'],
   why:'The sum and difference recover both signals on clock 7. The measurement matrix has determinant −2. Watch what happens to that number when the clock changes.'},
  {task:'Keep the sum. Replace the difference to tell all four ships apart. Count the distinct OLD readouts.',
   guide:'Each address has two bits, X and Y. Both readings wrap on clock 2. For the old array, list (X + Y, X − Y) at all four addresses. Count different pairs, including (0, 0). The spare feed must distinguish every pair that the sum alone confuses.',
   hints:['On clock 2 subtraction and addition agree. Count the two identical columns together.','Doubling a bit always returns zero. Try a feed that measures just one bit instead.','Use Y only. The old readouts were (0, 0) and (1, 1), so enter 2.'],
   why:'On clock 2 the original determinant vanishes. The spare Y still distinguishes 01 from 10. Subtracting that Y from the sum gives X for every address.'},
  {task:'Reach the other X dock. Predict how many complete trips first bring the ship back to +X.',
   guide:'The map calls both +X and −X “X”. Start at +X. Each gate ends at X, but A, B and E swap sides. C and D preserve the side. Two swaps cancel. Repeat the whole route from wherever the previous trip ended. Inspect the dotted back arcs by dragging the globe.',
   hints:['Count side changes. You want an odd number.','Only one plan has one crossing and one closed triangle. Repeat its crossing to get back.','Pick A D. The first trip ends at −X, the second at +X. Enter 2 trips.'],
   why:'The map address closed after one trip. The actual ship came home after two. Pairing opposite directions makes this the two-valued endpoint test for a loop in the real projective plane.'},
  {task:'Fly C from +X. Predict the compass after C, then choose one gate that restores the dock and compass.',
   guide:'The compass starts along +Y. For a quarter arc from P to Q, a pointer along Q turns to −P. A pointer along −Q turns to P. A pointer perpendicular to both stays fixed. Gate C visits +Y, +Z, +X in that order. The compass travels tangent to the sphere. The trace follows it one leg at a time.',
   hints:['Along the first arc the +Y pointer becomes −X. It stays −X on the second arc.','On the last arc the pointer turns to +Z. Undo C by walking its triangle in reverse.','Predict +Z and choose gate D. The reversed triangle restores +Y.'],
   why:'The triangle encloses one eighth of the unit sphere. Parallel transport turns the compass through 90 degrees despite returning to +X. Reversing the loop cancels that turn.'},
  {task:'Deliver the probe to −X with the needle pointing −Y. Spend at most six quarter arcs.',
   guide:'Every route starts from +X with the compass along +Y. A goes through Y to the opposite X. It flips the Y component of the pointer and keeps Z. B goes through Z and flips Z instead. Each gate costs its arc count. You must use three gates. Track the side and compass separately.',
   hints:['You can afford only two arcs per gate. Eliminate every triangular route.','The middle gate must be A. An odd number of A gates will reverse Y.','Use B, A, B. The side changes three times and only the middle crossing reverses Y.'],
   why:'A and B both change sides, yet they transport the pointer differently. Several routes reach the target. Only one of the available routes meets the fuel limit.'},
  {task:'Return to +X with the needle reversed. Predict the heading just after gate two. Any valid weave wins.',
   guide:'Try any three gates. A and B cross through Y and Z respectively. C goes around the triangle X, Y, Z, X and D reverses it. E visits Y, Z and the opposite X. From −X reverse every waypoint sign for that gate. All arcs are quarter turns. Inspect the trace to find the heading at the end of gate two. Reset to explore another solution.',
   hints:['An even number of side changes is necessary. You can combine two crossings with a triangle.','Try starting with C and following with E. Look at the needle after those two gates.','Choose C, E, B. Predict −Y after gate two. The final B returns you to +X with that heading.'],
   why:'Different itineraries can finish with identical position and orientation. Twelve of the 125 possible triples work. Your prediction distinguishes what happens along the way.'}
 ];
 const recoverStory={task:'Blue lost its navigation channel. Recover X and Y from the two surviving dishes on clock 7.',
  guide:'The dishes hear X + Y = 6 and X + 2Y = 4. They wrap at 7. Subtracting the first reading from the second cancels X. A negative reading wraps by adding 7. Restore the pair, then carry it to Star Switchyard.',
  hints:['The second receiver hears exactly one extra Y.','Subtract 6 from 4. Add 7 to bring that difference onto the clock.','Y is 5 and X is 1. Check that 1 + 2 × 5 wraps to 4.'],
  why:'Subtracting two independent readings isolates Y. The sum then gives X. Take the recovered launch pair to Star Switchyard.'};
 function legal(v,w){return Array.isArray(v)&&v.length===w.length&&w.every((d,i)=>Number.isInteger(v[i])&&v[i]>=0&&v[i]<d[1].length)}
 function recover(v){return legal(v,rescue)&&mod(v[0]+v[1])===6&&mod(v[0]+2*v[1])===4}
 function trial(id,v){
  if(!Number.isInteger(id)||!wheels[id]||!legal(v,wheels[id]))return null;
  let [x,y,z,f]=v,ok=false,report='',charge='',route=null,rows=[],marks=[];
  if(id===0){
   const word=v.map(i=>sw[i]).join('');rows=[[0,1],[1,5]].map(u=>yard.trace(u,word,7));
   marks=rows.map((q,j)=>String(q.at(-1))===['2,1','2,4'][j]);ok=marks.every(Boolean);
   report=marks.map((b,j)=>['Amber','Blue'][j]+' '+yard.pair(rows[j].at(-1))+(b?' docked':' off course')).join('   /   ');
   charge='Blue (1, 5)   /   '+word+'   /   Both ships home';
  }else if(id===1){
   rows=[mod(x+y),mod(x-y)];ok=rows[0]===3&&rows[1]===5;report='Sum '+rows[0]+'   /   Difference '+rows[1];charge='Two beams   /   (4, 6)';
  }else if(id===2){
   const addr=[[0,0],[0,1],[1,0],[1,1]],old=addr.map(([a,b])=>[mod(a+b,2),mod(a-b,2)]);
   rows=addr.map(([a,b])=>[mod(a+b,2),mod([a-b,2*a,b,2*b][x],2)]);
   const n=new Set(rows.map(String)).size,m=new Set(old.map(String)).size;
   ok=n===4&&m===wheels[2][1][1][y];report=n+' / 4 distinct now. '+(n===4&&!ok?'Recount the original pairs.':'Compare the rows.');charge='Clock 2   /   4 distinct addresses';
  }else{
   const word=id===3?['CC','AB','AD','BA'][x]:id===4?'C'+'ABCD'[y]:id===5?'CBDE'[x]+'ACE'[y]+'DACB'[z]:v.slice(0,3).map(i=>'ABCDE'[i]).join('');
   route=flight(word);const {a,h,legs,states,ends}=route,dir=j=>states[ends[j]].h;
   report='Dock '+axis(a)+'   /   Needle '+axis(h)+'   /   '+legs+' legs';
   if(id===3){ok=a===-1&&y+1===(a===-1?2:1);if(a===-1&&!ok)report='Opposite dock reached. Check the repeat count.'}
   if(id===4){ok=a===1&&h===2&&headings[x]===dir(1);if(a===1&&h===2&&!ok)report='Dock restored. Check the heading after C.'}
   if(id===5){ok=a===-1&&h===-2&&legs<=6;if(legs>6)report+='   /   Over budget'}
   if(id===6){ok=a===1&&h===-2&&headings[f]===dir(2);if(a===1&&h===-2&&!ok)report='Route works. Read the heading after gate two.'}
   charge=word+'   /   '+axis(a)+'   /   '+axis(h);
  }
  return {ok,report,charge,rows,marks,route}
 }
 function receipt(id,proof){
  if(id===0){
   if(!Array.isArray(proof)||proof.length!==5||!recover(proof.slice(0,2)))return null;
   proof=proof.slice(2)
  }
  const r=trial(id,proof);return r?.ok?r.charge:null
 }
 return {axis,flight,mod,ops,names,parts,wheels,stories,rescue,recoverStory,recover,trial,receipt}
})();
if(typeof module==='object')module.exports=Relay;
