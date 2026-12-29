/* ATG-12. All parameter ranges keep integer counts exact. Fractions use BigInt. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./atg05.js'), require('./atg07.js'), require('./atg08.js'));
  } else root.ATG12 = factory(root.ATG05, root.ATG07, root.ATG08);
})(globalThis, function(F, Q, T) {
  'use strict';
  const primes = Object.freeze([2,3,5,7,11,13]);
  function integer(n, lo, hi) {
    if (!Number.isSafeInteger(n) || n < lo || n > hi)
      throw new RangeError('Enter an integer from '+lo+' to '+hi+'.');
    return n;
  }
  function prime(p) {
    if (!primes.includes(p)) throw new RangeError('Select a listed prime.');
    return p;
  }
  function normSeed(a,b,d) {
    integer(a,-10,10); integer(b,-10,10);
    return Number(F.norm(F.z(d,F.q(a),F.q(b)))[0]);
  }
  function family(m,p) {
    integer(m,-999,999); prime(p);
    const entries = [1,0,0,1,0,0,0,m];
    const result = T.cuts(entries,p);
    return {...result,entries,height:Number(T.height(entries,Q.q(1)).height[0]),minorGcd:Math.abs(m)};
  }
  function valuation(m,p) {
    if (m===0) return null;
    let v=0;
    while (m%p===0) { m/=p; v++; }
    return v;
  }
  function perturb(m,p,k,h) {
    integer(m,-999,999); prime(p); integer(k,1,6); integer(h,-99,99);
    const step=p**k, next=m+step*h, before=valuation(m,p), after=valuation(next,p);
    return {next,step,before,after,stable:before===after,guaranteed:before!==null && k>before,
            residue:((m%p)+p)%p,cut:m%p===0?1:2};
  }
  function search(bound,p) {
    integer(bound,1,120); prime(p);
    const drops=[];
    for (let m=1;m<=bound;m++) {
      if (T.cuts([1,0,0,1,0,0,0,m],p).localRanks[0]===1) drops.push(m);
    }
    return {drops,witness:drops.length?[1,drops[0]]:null,pairs:drops.length*(bound-drops.length)};
  }
  function pairSurvey(n,cutoff) {
    integer(n,1,120); prime(cutoff);
    const ps=primes.filter(p=>p<=cutoff);
    const period=ps.reduce((a,p)=>a*p,1);
    const density=ps.reduce((a,p)=>Q.mul(a,Q.q(p*p-1,p*p)),Q.q(1));
    const codes=new Uint8Array(n*n), totals=new Map([0,...ps].map(p=>[p,0]));
    // Test every ordered pair. Attribute multiple failures to the first prime only.
    for (let m=1;m<=n;m++) for (let r=1;r<=n;r++) {
      const code=ps.find(p=>m%p===0 && r%p===0)||0;
      codes[(m-1)*n+r-1]=code;
      totals.set(code,totals.get(code)+1);
    }
    // A second, independent count by inclusion-exclusion.
    function sum(i,d) {
      if (i===ps.length) return Math.floor(n/d)**2;
      return sum(i+1,d)-sum(i+1,d*ps[i]);
    }
    const count=totals.get(0), check=sum(0,1);
    if (check!==count) throw Error('Counts disagree. Check the implementation.');
    const observed=Q.q(count,n*n);
    const gap=Q.q(observed[0]*density[1]-density[0]*observed[1],observed[1]*density[1]);
    return {n,cutoff,primes:ps,period,total:n*n,count,check,observed,density,gap,complete:n%period===0,codes,totals};
  }
  function stackedRank(m,r,p,sign=1) {
    integer(m,1,120); integer(r,1,120); prime(p);
    if (sign!==1 && sign!==-1) throw Error('Choose 1 or -1.');
    const rows=[[1,1],[0,m],[1,sign],[0,r]];
    for (let i=0;i<3;i++) for (let j=i+1;j<4;j++) {
      if ((rows[i][0]*rows[j][1]-rows[i][1]*rows[j][0])%p) return 2;
    }
    return 1;
  }
  function redesign(s) {
    // One nonzero second reading is still sufficient. Recheck the other pairs by minors.
    const codes=new Uint8Array(s.total);
    let rescued=0;
    s.codes.forEach((code,i)=>{
      if (!code) return;
      const m=1+Math.floor(i/s.n), r=1+i%s.n;
      codes[i]=s.primes.find(p=>stackedRank(m,r,p,-1)<2)||0;
      if (!codes[i]) rescued++;
    });
    const count=s.count+rescued;
    if (count!==s.total-Math.floor(s.n/2)**2) throw Error('Measurement redesign check failed.');
    return {n:s.n,codes,count,rescued,fraction:Q.q(count,s.total)};
  }
  function csv(s) {
    const lines=['m,r,first_common_tested_prime_or_zero'];
    s.codes.forEach((v,i)=>lines.push([Math.floor(i/s.n)+1,i%s.n+1,v].join(',')));
    return lines.join('\n')+'\n';
  }
  return Object.freeze({primes,normSeed,family,perturb,search,pairSurvey,stackedRank,redesign,csv,str:Q.str});
});
