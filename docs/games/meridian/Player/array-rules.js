'use strict';
// The ATG-12 library supplies the measurements. The bridge replays dial indices.
const Recovery=(A=>{
 const span=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
 const row=(name,opts)=>({name,opts}),gains=[6,10,14,15,21,22,35,42],bands=[2,3,5,7,11];
 const windows=[
   [row('Gain m',span(1,30)),row('Remainder at 7',span(0,6)),row('Rank at 7',[1,2])],
   [row('A',span(1,9)),row('B',span(1,9)),row('Polarity',['Positive','Negative'])],
   [row('Depth k',span(1,6)),row('Steps h',span(1,9)),row('Lost band',[2,3,5,7,11])],
   [row('Dish m',gains),row('Dish r',gains),row('Both live',span(0,5))],
   [row('At 2 only',span(24,36)),row('Overlap',span(0,12)),row('Survivors',span(84,102))],
   [row('Second feed',['Same','Reverse']),row('Rescued',span(22,39)),row('Weak band',[3,5,2,'None'])],
   [row('Grid side',[6,9,12,15,18,24,30]),row('Last band',[2,3,5,7,11,13]),row('Feed',['Same','Reverse']),row('Forecast',['Half','Two thirds','Three quarters','All'])]
 ];
 const jobs=[
  ['Ghost Channel','Recover the lost gain. Predict the remainder and rank at the silent receiver.',
   'The first cut of a signal has rows [1, 0, 0, 1] and [0, 0, 0, m]. Reduce their entries modulo a prime. When the second row vanishes, the rank drops from two to one. Match all three logs. Then divide the same gain by 7 to predict the new reading.',
   'A band disappears when its prime divides m.',
   'The two losses force a multiple of 15. The band at 2 rules out 30. The gain 15 leaves remainder 1 at 7, so the second row survives and the rank is two.',
   ['The missing bands share a multiple. Check that the survivor does not divide it.','List the multiples of 15 up to 30. Keep the odd one.','Set m to 15, remainder to 1 and rank to 2.']],
  ['Mirror Hull','Rebuild the two mirror settings. Send the signed product back to the hull.',
   'Two lenses produce A + B√2 and A − B√2. Their product is the integer A² − 2B². Your split lens sees the product vanish modulo 2 and 7. Set the two knobs to total 11. Decide which polarity the signed product will carry.',
   'A and B are positive integers from 1 through 9.',
   'With A = 6 and B = 5 the product is 36 − 50 = −14. That negative value explains both missing bands. The two irrational readings cancel each other’s cross terms.',
   ['Try the pairs that total 11. Which have an even A?','Check the signed products for A equal to 2, 4, 6 and 8.','Set A to 6, B to 5 and polarity to Negative.']],
  ['Safe Margin','Protect the depth of 45 at 3. Predict the extra band lost after correction.',
   'Depth counts how many times you can divide exactly by 3. The new gain is 45 + h × 3^k. Pick the smallest k that preserves the original depth for every integer h. Then choose the smallest positive h that raises the gain above 100. Which of 5, 7 and 11 now divides it?',
   'The change must be divisible by one more factor of 3 than the original gain.',
   '45 is 9 × 5. With k = 3 the bracket in 9 × (5 + 3h) never vanishes modulo 3. The first two steps reach 72 and 99. The third lands at 126, divisible by 7.',
   ['Divide 45 by 3 until a remainder appears.','Go one power deeper than 9. Add that step until the gain first exceeds 100.','Set k to 3, h to 3 and the lost band to 7.']],
  ['The Spare Dish','Choose the cheapest pair that covers every band. Count the bands both can hear.',
   'Use two different dishes from the rack with the lower gain first. A dish loses a band if the prime divides its gain. A pair fails only if both lose the same band. Minimize the sum of their gains. Then count how many bands both receive out of 2, 3, 5, 7 and 11.',
   'A band received by a single dish is covered, but it does not count as both live.',
   '14 loses 2 and 7. The other gain, 15, loses 3 and 5. Their only shared live band is 11. Every cheaper pair from this rack has a shared loss.',
   ['Cross out pairs that share a prime factor.','6 needs a partner divisible by neither 2 nor 3. Now compare 10 with 21 and 14 with 15.','Use 14 and 15, with 1 band live on both.']],
  ['Double Count','Reconstruct the outage ledger for 144 ordered pairs. Count each loss once.',
   'Each gain runs from 1 to 12, including equal pairs. A pair fails at p if both gains are multiples of p. Count the pairs failing only at 2, the pairs failing at two or more bands, and the pairs that survive every band. Shared losses appear in more than one square.',
   'For a pair failing at 2 and 3, both coordinates are multiples of 6.',
   'The 2, 3 and 5 squares contain 36, 16 and 4 losses. Four pairs fail at 2 and 3. One fails at 2 and 5. Thus 31 fail only at 2, and 144 − 56 + 5 = 93 survive.',
   ['A list of six multiples gives a square of 36 ordered pairs.','Both gains must be multiples of 6 or of 10 for an overlap. Subtract the repeats from the 2 square.','Enter 31 at 2 only, 5 overlaps and 93 survivors.']],
  ['Reverse Feed','Redesign a feed to save the most pairs. Identify the remaining weak band.',
   'The 18 by 18 grid has 209 survivors. The rows are [1,1], [0,m], [1,s], [0,r]. Choose s = +1 or −1. Two independent rows are enough at each of 2, 3 and 5. Inspect the determinant of the two rows beginning in 1. Which primes still divide it?',
   'Rescued means new survivors minus the original 209.',
   'The reversed rows have determinant −2. They cover all odd bands, even when both gains vanish. At 2 the signs coincide. Only 9 × 9 even pairs fail, so 243 survive and 34 are rescued.',
   ['Changing the third row changes a determinant even when both gains vanish.','Reverse gives determinant −2. Remove the even-by-even square from 324, then subtract 209.','Choose Reverse, 34 rescued, weak band 2.']],
  ['Array Lab','Map a full period through 5. Reverse the feed and forecast the surviving fraction.',
   'This is an open experiment. A dot represents an ordered pair. Gold points are rescued, pink points still fail and mint points already worked. For the bonus print, use the shortest full common period of 2, 3 and 5 on both axes. Reverse the second feed and record the exact surviving fraction.',
   'The grid shows up to 900 pairs. Try moving the last band while holding the other dials.',
   'With 30 steps the two axes complete the period for 2, 3 and 5. The reversed feed recovers every point except the 15 by 15 even square. That leaves 675 of 900.',
   ['Start with the first three primes and find the smallest number they all divide.','With the reversed feed, what fraction of the grid has two even coordinates?','Use side 30, last band 5, Reverse and Three quarters.']]
 ].map(([name,goal,guide,tip,why,hints],i)=>({name,goal,guide,tip,why,hints,part:['Split lens','Norm dial','Depth lock','Twin feed','Survey grid','Phase switch','Array print'][i]}));
 const settings=(id,p)=>windows[id].map((r,i)=>r.opts[p[i]]);
 const valid=(id,p)=>Number.isInteger(id)&&id>=0&&id<7&&Array.isArray(p)&&p.length===windows[id].length&&windows[id].every(({opts},i)=>Number.isInteger(p[i])&&p[i]>=0&&p[i]<opts.length);
 const cache=new Map();
 function survey(n,limit){
  const key=n*20+limit;
  if(!cache.has(key)){const raw=A.pairSurvey(n,limit);cache.set(key,{raw,flip:A.redesign(raw)})}
  return cache.get(key)
 }
 const spare=(a,b)=>bands.every(p=>A.stackedRank(a,b,p)===2);
 const cost=Math.min(...gains.flatMap(m=>gains.filter(r=>r>m&&spare(m,r)).map(r=>m+r)));
 function trial(id,p){
  if(!valid(id,p))return {ok:false,note:'Use the supplied dials.'};
  const [a,b,c,d]=settings(id,p);
  const pass=(charge,note)=>({ok:true,charge,note:note||jobs[id].part+' recovered.'}),fail=note=>({ok:false,note});
  if(id===0){
   const ranks=[2,3,5,7].map(q=>A.family(a,q).localRanks[0]);
   if(ranks.slice(0,3).join('')!=='211')return fail('At 2, 3 and 5 your ranks were '+ranks.slice(0,3).join(' / ')+'. Look for the missing row.');
   if(b!==a%7||ranks[3]!==c)return fail('The three logs match. Recheck the remainder at 7 and the rank it implies.');
   return pass('Gain '+a+' / 7 leaves '+b+' / rank '+c)
  }
  if(id===1){
   const m=A.normSeed(a,b,2);
   if(a+b!==11)return fail('The mirror settings total '+(a+b)+'. Keep their sum at 11.');
   if(m%2||m%7)return fail('Product '+m+' does not lose both recorded bands. Look for a multiple of both primes.');
   return c!==(m<0?'Negative':'Positive')?fail('The losses match. Compare A squared with twice B squared.'):pass('N = '+m)
  }
  if(id===2){
   const t=A.perturb(45,3,a,b);
   if(!t.guaranteed||a!==t.before+1)return fail('The original depth is '+t.before+'. Protect it for every step count with the shallowest safe change.');
   if(t.next<=100||t.next-t.step>100)return fail('You reached '+t.next+'. Find the very first step above 100.');
   if(![5,7,11].includes(c)||t.next%c)return fail('The depth held. Which of 5, 7 or 11 divides '+t.next+'?');
   return pass('v3 = '+t.after+' / m = '+t.next)
  }
  if(id===3){
   if(a>=b)return fail('Use two different gains, smaller first.');
   if(!spare(a,b))return fail('Both dishes missed '+bands.find(q=>a%q===0&&b%q===0)+'. Split that loss across different bands.');
   if(a+b!==cost)return fail('Full coverage at cost '+(a+b)+'. A cheaper pair exists.');
   if(c!==bands.filter(q=>a%q&&b%q).length)return fail('Cost and coverage are right. Count bands with neither dish silent.');
   return pass('m + r = '+(a+b)+' / both live '+c)
  }
  if(id===4){
   const s=survey(12,5).raw;let only=0,multi=0;
   for(let m=1;m<=12;m++)for(let r=1;r<=12;r++){
    const f=s.primes.filter(q=>!(m%q||r%q));only+=+(f.length===1&&f[0]===2);multi+=+(f.length>1)
   }
   if(a!==only||b!==multi)return fail('The ledger disagrees with the grid. Compare the intersections of the 2 square with the 3 and 5 squares.');
   return c!==s.count?fail('Overlap checked. Subtract the union of the three shadows from 144.'):pass(c+' of 144 / overlap '+b)
  }
  if(id===5){
   const {raw,flip}=survey(18,5);
   if(a!=='Reverse')return fail('Parallel top rows add no new information when both gains vanish.');
   if(c!==raw.primes.find(q=>A.stackedRank(6,6,q,-1)===1))return fail('Recheck the determinant of the top rows. Which prime divides it?');
   return b!==flip.rescued?fail('Weak band identified. Count the remaining failures and compare with the old 209.'):pass(flip.count+' live / '+b+' rescued')
  }
  const {raw,flip}=survey(a,b);
  if(b!==5||raw.period!==a||c!=='Reverse')return fail('Observation logged. For the print, span one period through 5 and reverse the feed.');
  const [u,v]=[[1,2],[2,3],[3,4],[1,1]][p[3]];
  return u*raw.total!==v*flip.count?fail('The grid fits. Reduce the ratio of live points to all points.'):pass('Full period / '+flip.count+' live','Array print earned. Keep experimenting or press Y to return to the gallery.')
 }
 const receipt=(id,p)=>trial(id,p).charge||null;
 return {jobs,settings,survey,trial,receipt,wheels:id=>windows[id],hint:(id,p,n)=>jobs[id].hints[Math.max(0,Math.min(n-1,2))]}
})(typeof module==='object'&&module.exports?require('../../../assets/js/atg12.js'):ATG12);
if(typeof module==='object')module.exports=Recovery;
