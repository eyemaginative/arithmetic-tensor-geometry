'use strict';
const assert=require('node:assert/strict'),A=require('../docs/assets/js/atg09.js'),q=A.q,primes=[2,3,5,7];
const abs=x=>x<0n?-x:x,eq=(x,y)=>assert.deepEqual(x,y),range=(lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>lo+i);
function norm(x,p){let [n,d]=x;p=BigInt(p);if(!n)return q(0);let a=1n,b=1n;while(n%p===0n){n/=p;b*=p;}while(d%p===0n){d/=p;a*=p;}return q(a,b);}
const le=(a,b)=>a[0]*b[1]<=b[0]*a[1];
let counts=[0,0,0,0];
for(const t of range(-15,15))for(const r of range(-2,2))for(const p of primes)for(const k of range(1,3)){
 const m=p**k,z=A.nearest(t,r,p,k);let best=null,tie=false;
 for(let x=t-m;x<=t+m;x++)if((x-r)%m===0){if(best===null||Math.abs(x-t)<Math.abs(best-t)){best=x;tie=false;}else if(Math.abs(x-t)===Math.abs(best-t))tie=true;}
 assert.equal(z.nearest,BigInt(best));assert.equal(z.tie,tie);assert.equal(z.error,BigInt(Math.abs(best-t)));assert.ok(2n*z.error<=BigInt(m));counts[0]++;
}
for(const a of range(-1,1))for(const b of range(-1,1))for(const c of range(-1,1))for(const d of range(-1,1))for(const e of [[0,0,0,0],[1,0,0,-1],[0,1,-1,0],[1,1,1,1],[-1,0,1,1]])for(const p of primes)for(const k of range(1,3)){
 const z=A.determinant([a,b,c,d],e,p,k),[w,x,y,v]=z.matrix;
 assert.equal(z.detB,w*v-x*y);assert.equal(z.delta%BigInt(p**k),0n);
 const va=norm(q(z.detA),p),vb=norm(q(z.detB),p);
 assert.equal(z.stable,A.str(va)===A.str(vb));assert.equal(z.certificate,!le(va,q(1,p**k)));if(z.certificate)assert.ok(z.stable);counts[1]++;
}
for(const a of range(-5,5))for(const h of range(-5,5))for(const d of [1,2,8,32])for(const p of primes){
 const z=A.inverse(a,h,d,p);eq(z.realInput,q(Math.abs(h),d));
 if(a&&a+h){const delta=q(-h*d,a*(a+h));eq(z.realInverse,q(abs(delta[0]),delta[1]));eq(z.localInverse,norm(delta,p));}else assert.equal(z.realInverse,null);
 if(z.certificate)eq(z.normX,z.normY);counts[2]++;
}
for(const c of range(-3,3))for(const e of [-4,0,5])for(const d of [-4,0,4])for(const p of primes){
 for(const r of A.repeated(c,e,d,p,8)){
  const j=Number(r.j),pow=BigInt(c)**BigInt(j),sum=range(0,j-1).reduce((s,i)=>s+BigInt(c)**BigInt(i),0n);
  assert.equal(r.e,pow*BigInt(e)+sum*BigInt(d));eq(r.local,norm(q(r.e),p));
  assert.ok(r.real<=r.realBound);assert.ok(le(r.local,r.localBound));assert.ok(le(r.localBound,norm(q(e),p))||le(r.localBound,norm(q(d),p)));counts[3]++;
 }
}
assert.equal(A.nearest(37,1,2,3).nearest,33n);
assert.equal(A.determinant([1,0,0,4],[0,0,0,-1],2,2).valB,null);
assert.equal(A.inverse(4,-4,32,2).localInverse,null);
assert.throws(()=>A.nearest(1,0,4,2));assert.throws(()=>A.inverse(1,1,0,2));assert.throws(()=>A.repeated(1,0,1,2,-1));
console.log('PASS: '+counts.join(', ')+' nearest, determinant, inverse, and recurrence-row cases; validation and reference examples.');
