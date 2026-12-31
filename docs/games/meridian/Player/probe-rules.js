'use strict';
// All scored decisions use settings, never rounded display text or a client-provided score.
const Probe=(A=>{
 const row=(name,opts)=>({name,opts});
 const ns=(a,n)=>Array.from({length:n},(_,i)=>i+a);
 const primes=A.primes(17),first=ns(0,9).map(i=>(14.115+.005*i).toFixed(3)),second=ns(0,10).map(i=>(21.014+.001*i).toFixed(3));
 const levels=ns(2,17).map(i=>(i*.05).toFixed(2));
 const regions=[0,5,10,12,13,14,14.1,14.13,14.134,14.1347,14.134725,14.135,14.2,15,16,18,20,21,21.01,21.02,21.022,21.02204,21.023,21.1,22,23,24,25];
 const windows=[
   [row('Lens A',primes),row('Lens B',primes),row('Lens C',primes),row('First gap',[7,2,5,3,11,13])],
   [row('Exposure N',ns(4,12)),row('Left edge',ns(158,12).map(x=>(x/100).toFixed(2))),row('N − 1 misses',['neither','right','both','left'])],
   [row('Period q',[3,4]),row('Offset',[0,1,2,3]),row('Flipped n',ns(1,8)),row('Next n = 10',['+1','0','−1'])],
   [row('Real part',[.46,.48,.5,.52,.54]),row('Height t',first),row('24 to 64',['same','rises','falls'])],
   [row('24 terms',second),row('64 terms',second),row('Evidence',['exact zero','near zero','pole'])],
   [row('Order r',[1,2,3,4,5]),row('Leading c',[-5,-4,-3,-2,-1,1,2,3,4,5]),row('Limit ratio',['1/4','1/2','1/16','1/8','2','4'])],
   [row('Real part',levels),row('Height t',regions),row('Depth',[24,32,48,64])]
 ];
 const jobs=[
 ['Missing Lines','Pass 44, 55 and 128 through three prime lenses. Predict the first missing integer.','Prism filter',
  'Each prime lens can be used any number of times. With 2 and 3, you get 1, 2, 3, 4, 6, 8, 9 and more. You miss 5. Fit three distinct primes in increasing order. First gap means the smallest positive integer they cannot make.',
  'Find the shared factor of 44 and 55. Which prime alone can make 128?',
  'Your three lenses admit all products of powers of 2, 5 and 11. That includes 44, 55 and 128. They cannot create 3. This is how expanding a finite Euler product selects its integers.'],
 ['Faint Return','Fit the entire return into a 0.01 window with the shortest exposure.','Tail gauge',
  'The sensor adds the first N inverse squares. All remaining light lies between 1/(N+1) and 1/N. Add those to the reading for the two limits. Pick the first N that fits a single window, then predict which edges the previous exposure crossed.',
  'Test a window around 1.645. A reading rounded to two places is only an estimate.',
  'At N = 10 the enclosing interval runs from about 1.64068 to 1.64977. At nine it crosses both edges. The intervals are nested, so shorter exposures cannot fit either. It is the whole interval that earns the lock.'],
 ['Phase Thief','A single nonzero sample has reversed sign. Repair the stream and predict pulse 10.','Phase comb',
  'The transmitted pulse at n is the character of n + offset. Read the keys starting at residue 0. Wrap at the end. Compare the predicted signs with the eight received pulses. One nonzero sign was flipped. Choose a canonical offset less than q.',
  'A sign reversal cannot create or remove a zero. Use the zero spacing first.',
  'With period four and an offset of one, the even positions alternate minus and plus. The sixth pulse was inverted. The tenth should be negative. These repeating weights are the building blocks of a Dirichlet L-series.'],
 ['Quiet Meridian','Find a depth-64 magnitude below 0.00030. Predict the change from depth 24.','Fine receiver',
  'Move through the complex plane with the real part and height. The needle is a scaled complex zeta value. Near its center, both real and imaginary components must be small. Two depths are shown. Compare their distances from the center at the same location.',
  'Start near the middle of the real scale. Sweep height before adjusting sideways.',
  'At 0.5 + 14.135i the approximation gets smaller as depth increases from 24 to 64. The sample is close to zero. Neither the decimal reading nor the difference between depths proves an exact zero.'],
 ['False Minimum','Compare two surveys. Find each lowest sample and classify the evidence.','Depth comparator',
  'The two traces measure zeta magnitude at real part 0.5. Both sample the same ten heights. Pick the lowest point of each trace separately. The scale is numerical. Finite precision and the gap between samples both matter.',
  'Each line has its own low point. A low reading alone cannot certify an exact zero.',
  'The shallow scan prefers 21.015. The deeper scan prefers 21.022. More terms can change which signal looks quietest. This is evidence of a near zero on the sampled grid. It does not settle any hypothesis about every zero.'],
 ['Order of Silence','Combine two waves. Recover the first surviving power, its coefficient and the limiting ratio.','Order lens',
  'Add matching powers of h. The smallest exponent with a nonzero coefficient is the order r. Its coefficient is c. As h approaches zero, F(h/2) divided by F(h) approaches one half raised to r. The detector measures a toy polynomial near h = 0.',
  'Check the linear terms first. Is their sum zero? Work up one power at a time.',
  'The sum is 4h³ + 3h⁴. Halving a sufficiently small h gives about one eighth the signal. Order and leading coefficient capture different information. This polynomial illustrates a distinction in the BSD research question. It is not an L-function calculation.'],
 ['Echo Atlas','Explore the strip. Find a depth-64 sample below 0.000001 for a bonus print.','Atlas print',
  'This is a numerical studio. Trace the curve across seventeen real parts at a fixed height. The central reticle shows your sample. Try the closely spaced heights around the two quiet returns. Depth comparison estimates sensitivity. It gives no certified error bound.',
  'Inspect the most finely specified heights near the earlier quiet returns.',
  'A very small value is still a sample. Try another height or depth to see which features of the measurement survive.']
 ].map(([name,goal,part,guide,tip,why],id)=>({id,name,goal,part,guide,tip,why}));
 function valid(id,p){return Number.isInteger(id)&&id>=0&&id<jobs.length&&Array.isArray(p)&&p.length===windows[id].length&&windows[id].every((a,j)=>Number.isInteger(p[j])&&p[j]>=0&&p[j]<a.opts.length)}
 const settings=(id,p)=>windows[id].map((a,i)=>a.opts[p[i]]);
 function passes(n,ps){for(const prime of ps)while(n%prime===0)n/=prime;return n===1}
 function edges(n,x){
  const m=A.zetaSum(2,n),l=m.lower<x,r=m.upper>x+.01;
  return l?(r?'both':'left'):r?'right':'neither'
 }
 const received=[0,-1,0,1,0,1,0,1];
 const probeCache=new Map();
 function ray(x,t,depth){
  const k=[x,t,depth].join('/');
  if(!probeCache.has(k)){const value=A.complexZeta(+x,+t,+depth);probeCache.set(k,{value,magnitude:Math.hypot(...value)})}
  return probeCache.get(k);
 }
 const survey=[24,64].map(d=>second.map(t=>ray(.5,t,d).magnitude));
 const lowest=survey.map(a=>a.indexOf(Math.min(...a)));
 const spectrum=[[2,5,7,-1],[-2,-5,-3,4]];
 function trial(id,p){
  const fail=note=>({ok:false,note,charge:''}),pass=(charge,note=charge)=>({ok:true,note,charge});
  if(!valid(id,p))return fail('Check the dial settings.');
  const [a,b,c,d]=settings(id,p);
  if(id===0){
   if(!(a<b&&b<c))return fail('Use three different primes, from smallest to largest.');
   const ps=[a,b,c],lost=[44,55,128].filter(n=>!passes(n,ps));
   if(lost.length)return fail('Missing from the return  ·  '+lost.join('   /   ')+'. Check which prime factors are absent.');
   if(d!==ns(1,20).find(i=>!passes(i,ps)))return fail('The packets arrived. Your predicted gap is off. Count upward from 1.');
   return pass('Primes 2 · 5 · 11','All three lines recovered.');
  }
  if(id===1){
   const miss=edges(a,+b);
   if(miss!=='neither')return fail('Current interval crosses '+(miss==='both'?'both edges.':'the '+miss+' edge.'));
   if(ns(1,a-1).some(n=>windows[1][1].opts.some(x=>edges(n,+x)==='neither')))return fail('The interval fits. A shorter exposure also works.');
   return edges(a-1,+b)===c?pass('Bound at N = '+a):fail('Your exposure fits. Check both limits for N minus one.');
  }
  if(id===2){
   if(b>=a)return fail('Use an offset smaller than the period.');
   const guess=n=>A.character(a,n+b);
   const wrong=received.filter((v,i)=>v!==guess(i+1)*(c===i+1?-1:1)).length;
   if(wrong||guess(c)===0)return fail(wrong+' samples still disagree. A silent pulse cannot flip.');
   return guess(10)===[1,0,-1][p[3]]?pass('Pulse 10 is negative'):fail('Signal restored. Check the extrapolated pulse.');
  }
  if(id===3){
   const m=ray(a,+b,64).magnitude,q=ray(a,+b,24).magnitude;
   if(m>=.00030)return fail('Deep magnitude '+m.toFixed(7)+' exceeds the limit. Move closer to the reticle center.');
   return c===(q>m?'falls':q<m?'rises':'same')?pass('First sweep · '+b):fail('Close enough. Compare both depths again.');
  }
  if(id===4){
   if(lowest[0]!==p[0]||lowest[1]!==p[1])return fail('At least one trace dips lower elsewhere on this grid.');
   return p[2]===1?pass('Deep minimum · '+b):fail('Both grid minima found. How much can two finite scans establish?');
  }
  if(id===5){
   const poly=spectrum[0].map((x,i)=>x+spectrum[1][i]),r=1+poly.findIndex(x=>x!==0);
   if(a!==r||b!==poly[r-1])return fail('Your leading term disagrees with the sum. Add one column at a time.');
   return [1/4,1/2,1/16,1/8,2,4][p[2]]===2**-r?pass('Order '+a+' · coefficient '+b):fail('Leading term identified. Check the scaling as h tends to zero.');
  }
  const m=ray(+a,b,c).magnitude;
  return c===64&&m<1e-6?pass('Echo Atlas','Atlas print earned. Keep tuning or press Y to leave.'):fail('Magnitude '+m.toPrecision(6)+' at depth '+c+'. A quiet sample can move with the depth.');
 }
 const keys=[[0,2,4,3],[6,6,2],[1,1,5,2],[2,4,2],[1,8,1],[2,8,3],[8,10,3]];
 function hint(id,p,n){
  if(n===1)return jobs[id].tip;
  if(n===2)return [
    'Divide 44 by 4 and 55 by 5. Use that shared prime with the two small factors.',
    'Shorten N until the interval no longer fits. Then step forward once.',
    'Compare pulse 2 with pulse 6. Pulse 10 should repeat the corrected sign.',
    'Set the real part to 0.50. Seek a deep minimum between 14.130 and 14.140.',
    'Read the amber minimum first, near the left. The blue dip lies farther to the right.',
    'Only the last two powers survive. The lower one determines the ratio.',
    'Try the central real part at the deepest setting, near 14.1347.'
  ][id];
  if(trial(id,p).ok)return 'Your prediction is ready. Press Enter to record the observation.';
  const j=keys[id].findIndex((x,i)=>x!==p[i]),q=windows[id][j];
  return 'Next adjustment   /   '+q.name+'  →  '+q.opts[keys[id][j]]+'. Press T again when ready.';
 }
 return {jobs,wheels:id=>windows[id],trial,receipt:(id,p)=>trial(id,p).charge||null,hint,settings,ray,received,survey,spectrum,levels,first,second};
})(typeof module==='object'&&module.exports?require('../../../assets/js/atg11.js'):ATG11);
if(typeof module==='object')module.exports=Probe;
