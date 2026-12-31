'use strict';
/* ATG-09 workshop. Values come from the exact lesson implementation in atg09.js.
   The chamber sends only a proposed setting. The station verifies it again. */
const Repair=((A)=>{
 const span=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
 const wheel=(name,values,start)=>({name,values,start:values.indexOf(start)});
 const ratios=['0','1/9','1/3','1/2','1','2','3','9'];
 const jobs=[
 {name:'The Missing Tooth',part:'Nine-tooth rack',input:'Manual drive',goal:'Seat the broken tooth as close to mark 41 as the rack allows.',
  datum:['Target mark','41','Socket pattern','1 + 9 × n','Slip dial','41 − seat'],
  task:['Turn the seat dial to the nearest','socket. Set slip to the signed','distance back to the target.','Each turn of n skips nine marks.'],
  guide:['A socket sits at 1 plus an integer number of nine-mark turns.','Positions in this family all leave remainder 1 after division by 9.','Look on both sides of the target. Compare the ordinary distances.','Slip is positive if you land below 41, negative if you land above.'],
  hints:['Start at 1. Every ninth mark is a socket.','Which two sockets straddle 41? Compare their gaps.','Check 37 and 46. Turn slip toward the missing four marks.'],
  wheels:[wheel('Seat',span(29,53),41),wheel('Slip',span(-9,9),0)],
  explain:'The sockets either side of 41 are 37 and 46. Four marks beat five. The recovered rack sets the spacing of the next bearing.'},
 {name:'Hairline Fracture',part:'Depth gauge',input:'Nine-tooth rack',goal:'Read the first two shocks. Fit the shallowest certified brace.',
  datum:['Old determinant','9','After shock k','9 − 2 × 3ᵏ','Brace rule','k > v₃(9)'],
  task:['Set the number of factors of 3','in each new determinant at','k = 1 and k = 2. Then pick the','least k that guarantees stability.'],
  guide:['v₃ counts how often a nonzero integer can be divided by 3 exactly.','Ignore a minus sign. For example, v₃(−12) = 1.','Rows (3,1) and (0,3) give determinant 9. Add 2 × 3ᵏ to the zero.','One stable reading can happen by chance. A guarantee needs k > v₃(9).'],
  hints:['Compute the two shocks before counting factors.','The first gives 3. The second crosses zero and lands on −9.','The old depth is 2. The certified brace must be strictly deeper.'],
  wheels:[wheel('Depth at 1',span(0,4),0),wheel('Depth at 2',span(0,4),0),wheel('Brace k',span(1,6),1)],
  explain:'The depths are 1 and 2. The second reading holds by chance. At k = 3 every allowed shock preserves the original depth of 2.'},
 {name:'The Inverter',part:'Return gear',input:'Depth gauge',goal:'Increase the input while protecting the inverse drive.',
  datum:['Input → output','6/5  →  (6+h)/5','Step limit','0 < h/5 ≤ 2','Safety lock','|h/6|₃ < 1'],
  task:['Pick a safe positive step. Predict','its relative size |h/6|₃ and the','ordinary size of the change','between the two reciprocals.'],
  guide:['For any nonzero a/b, |a/b|₃ = 3 raised to v₃(b) minus v₃(a).','To go below one, put more factors of 3 in h than in 6.','The original reciprocal is 5/6. The new one is 5/(6+h).','The last dial uses their ordinary absolute difference. Zero has no inverse.'],
  hints:['Find a multiple of 3 that is still divisible by 3 after one division.','Only one positive multiple of 9 fits the step limit.','After that step the new reciprocal is 1/3. Subtract it from 5/6.'],
  wheels:[wheel('Step h',span(-9,12),1),wheel('Relative',ratios,'1'),wheel('Inverse gap',ratios,'1')],
  explain:'The step 9 gives relative size 1/3. The inverse changes from 5/6 to 1/3. Its ordinary gap of 1/2 supplies a two-to-one gear.'},
 {name:'Echo Brake',part:'Phase memory',input:'Return gear',goal:'Brake a runaway rotor. Forecast both the drift and its worst case.',
  datum:['Initial error','e₀ = 5','Three turns','e → 2e + δ','Landing limits','|e₃| ≤ 30   ·   |e₃|₃ ≤ 1/9'],
  task:['Choose one brake δ for all turns.','Predict the signed final error.','For the bound, start at 5 and','apply b → 2b + |δ| three times.'],
  guide:['Only the final error has to meet both limits. Zero qualifies.','For an integer, 3-adic size at most 1/9 means a multiple of 9.','The real bound assumes every correction pushes the same way.','Write all three steps out. The first correction passes through two doublings.'],
  hints:['Double and add the same brake three times.','The last error is 40 + 7δ. Search for multiples of 9.','Try δ = −7. Use +7 instead when computing the bound.'],
  wheels:[wheel('Brake δ',span(-12,-1),-1),wheel('Error e₃',span(-30,30),0),wheel('Bound b₃',span(1,12).map(n=>40+7*n),47)],
  explain:'The errors run 5, 3, −1, −9. The bound reaches 89 while the actual error has size 9. The station stores its signed value.'},
 {name:'Black Start',part:'Flight recorder',input:'Phase memory',goal:'Restart the ring with the smallest certified patch.',
  datum:['Nearest to 26','x = 3 + 8n','Two turns from −9','e → 2e + x','Determinant','D = 3 × e₂'],
  task:['Choose the closest legal seat x.','Run two turns and enter the','signed result. Set the smallest','brace k that beats v₃(D).'],
  guide:['The new rack starts on mark 3 and skips eight at a time.','Load the signed error from Echo Brake. Use the same x on both turns.','The final determinant is three times the second error.','Count its factors of 3. A certified brace must go strictly deeper.'],
  hints:['Find the sockets just below and above 26.','Try the closer one. After two turns the error is 3x − 36.','Use x = 27. The determinant is 135. How many factors of 3 divide it?'],
  wheels:[wheel('Seat x',span(17,34),26),wheel('Error e₂',span(15,66),16),wheel('Brace k',span(1,6),1)],
  explain:'The nearest seat is 27. Starting at −9 gives 9 and then 45. The determinant 135 contains three factors of 3. A depth of four secures the drive.'},
 {name:'Spin Lab',part:'Open bench',input:'Flight recorder',goal:'Run five turns. Compare real error with its size at a prime.',
  datum:[],task:[],
  guide:['Start with e = 5. Each turn replaces e with c × e + δ.','The real bound uses absolute values before addition.','At p the bound uses the larger of |c|ₚ times the old bound and |δ|ₚ.','Try two runs with different primes. The signed sequence stays the same.'],
  hints:['Try c = 2 with a brake of −7.','Change the prime without touching either of the other dials.','Set c = 3 and δ = 0. Watch ordinary growth beside 3-adic contraction.'],
  wheels:[wheel('Gear c',span(-3,4),2),wheel('Brake δ',span(-12,12),-7),wheel('Prime p',[2,3,5,7],3)]}
 ];
 const valid=(id,row)=>Number.isInteger(id)&&jobs[id]&&Array.isArray(row)&&row.length===jobs[id].wheels.length&&jobs[id].wheels.every((w,i)=>w.values.includes(row[i]));
 const shock=k=>A.determinant([3,1,0,3],[0,0,2,0],3,k);
 function test(id,row){
  if(!valid(id,row))return {ok:false,text:'Out of range.'};
  const [x,y,k]=row;
  const res=(ok,text,charge)=>({ok,text,charge:ok?charge:''});
  if(id===0){
   const q=A.nearest(41,1,3,2),rem=x%9;
   return res(x===Number(q.nearest)&&x+y===41,'Seat remainder '+rem+'   ·   distance '+Math.abs(41-x)+'   ·   seat + slip = '+(x+y),'Pitch 9 · seat '+x);
  }
  if(id===1){
   const r=shock(k);
   return res(x===shock(1).valB&&y===shock(2).valB&&r.certificate&&k===r.valA+1,'At k = '+k+' the determinant is '+r.detB+'. '+(r.stable?'Depth held.':'Depth changed.')+' Recheck both depth predictions and the minimum brace.','Certified at k = '+k);
  }
  if(id===2){
   const q=A.inverse(6,x,5,3);
   if(!q.realInverse)return res(false,'The rotor reached zero. This input has no reciprocal.');
   return res(x>0&&x<=10&&q.certificate&&y===A.str(q.relative)&&k===A.str(q.realInverse),'Output '+A.str(q.y)+'   ·   reciprocal '+A.str(A.q(5,6+x))+'   ·   safety lock '+(q.certificate?'held':'open')+'. Check the step and both sizes.','Inverse gap '+k);
  }
  if(id===3){
   const r=A.repeated(2,5,x,3,3).at(-1);
   return res(r.real<=30n&&9n*r.local[0]<=r.local[1]&&BigInt(y)===r.e&&BigInt(k)===r.realBound,'Absolute drift '+r.real+'   ·   3-adic size '+A.str(r.local)+'   ·   predict sign and bound separately.','Stored error '+y);
  }
  if(id===4){
   const last=A.repeated(2,-9,x,3,2).at(-1),det=A.determinant([last.e,1,0,3],[0,0,1,0],3,k);
   return res(BigInt(x)===A.nearest(26,3,2,3).nearest&&last.e===BigInt(y)&&det.certificate&&k===det.valA+1,'Seat remainder '+(x%8)+'   ·   predicted D = '+(3*y)+'   ·   confirm both turns and the least safe brace.','Ring online · k = '+k);
  }
  const rows=A.repeated(x,5,y,k,5),last=rows.at(-1);
  return {ok:false,rows,text:'After five turns   ·   error '+last.e+'   ·   real bound '+last.realBound+'   ·   local size '+A.str(last.local)+'   ·   local bound '+A.str(last.localBound)};
 }
 const receipt=(id,r)=>id<5&&valid(id,r)?test(id,r).charge||null:null;
 return {jobs,test,receipt};
})(typeof module==='object'&&module.exports?require('../../../assets/js/atg09.js'):ATG09);
if(typeof module!=='undefined')module.exports=Repair;
