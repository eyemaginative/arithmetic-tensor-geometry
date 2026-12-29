'use strict';
const assert=require('node:assert/strict');
const C=require('../docs/assets/js/atg12.js'), N=require('../docs/assets/js/atg02.js');
const Z=require('../docs/assets/js/atg11.js');
for(const d of [2,3,5,7]) for(let a=-10;a<=10;a++) for(let b=-10;b<=10;b++)
  assert.equal(C.normSeed(a,b,d),a*a-d*b*b);
function gcd(a,b) {while(b) [a,b]=[b,a%b];return a;}
for(const p of C.primes) {
  for(let m=-60;m<=60;m++){
    const f=C.family(m,p);
    assert.deepEqual(f.entries,N.transform(N.d2(),[[1,1],[0,m]],N.maps.I,N.maps.I));
    assert.deepEqual(f.localRanks,[m%p?2:1,2,2]);
    assert.deepEqual(f.ranks,N.ranks(f.entries));
    assert.equal(f.height,Math.max(1,Math.abs(m)));
    for(const k of [1,2,6]) for(const h of [-99,-3,0,1,99]){
      const s=C.perturb(m,p,k,h);
      assert.equal(s.next,m+h*p**k);
      assert.equal(s.guaranteed,!!(m%(p**k)));
      assert.equal(s.residue,((s.next%p)+p)%p);
      assert.equal(s.cut,f.localRanks[0]);
      assert.ok(!s.guaranteed || s.stable);
    }
  }
  for(let n=1;n<=120;n++){
    const s=C.pairSurvey(n,p),a=C.search(n,p),f=Math.floor(n/p);
    assert.equal(a.pairs,f*(n-f));assert.deepEqual(a.witness,f?[1,p]:null);
    let count=0;
    s.codes.forEach((c,i)=>{
      const g=gcd(1+Math.floor(i/n),1+i%n);
      assert.equal(c,s.primes.find(q=>g%q===0)||0);
      if(gcd(g,s.period)===1)count++;
    });
    const alt=C.redesign(s);
    assert.equal(alt.count,n*n-Math.floor(n/2)**2);
    assert.equal(alt.count-count,alt.rescued);
    alt.codes.forEach((v,i)=>assert.equal(v,((1+Math.floor(i/n))%2||(1+i%n)%2)?0:2));
    assert.equal(s.count,count);
    assert.equal(s.count,s.check);
    assert.ok(Math.abs(Number(s.density[0])/Number(s.density[1])-1/Z.primeProduct(2,p).product)<1e-14);
    if(s.complete)assert.equal(C.str(s.gap),'0');
    assert.equal([...s.totals.values()].reduce((a,b)=>a+b),s.total);
  }
}
assert.equal(C.str(C.pairSurvey(5,5).gap),'3/25');
assert.equal(C.str(C.pairSurvey(30,7).gap),'37/44100');
assert.deepEqual([...C.pairSurvey(30,5).totals.values()],[576,225,75,24]);
assert.equal(C.perturb(6,2,1,-3).after,null);
for(const run of [()=>C.family(2,6),()=>C.family(1000,3),()=>C.perturb(1,3,-1,4),
  ()=>C.perturb(1,3,1,100),()=>C.search(121,2),()=>C.pairSurvey(1.2,5),
  ()=>C.pairSurvey(0,5),()=>C.pairSurvey(10,17),()=>C.normSeed(1,3,4)])assert.throws(run);
console.log('PASS ATG-12 · 720 windows, all cells, 720 searches, shifts, norms and boundary cases');
