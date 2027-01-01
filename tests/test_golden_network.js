'use strict';
// Run with Node.js 18+ from the repository root. No packages or network needed.
// This checks the exercise code inside the HTML, including the inverse solver.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'), assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'../docs/labs/golden-network/index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const lab=vm.runInNewContext(source+'\n;({trace,solve,candidate,ordinal,matrices,profile,graph,audit})',{},{timeout:4000});
const copy=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>assert.deepEqual(copy(a),copy(b));
const range=n=>Array.from({length:n},(_,i)=>i),V=range(12),remainder=(x,p)=>(x%p+p)%p;
const phi=(1+Math.sqrt(5))/2;
const six=[[0,1,phi],[0,-1,phi],[1,phi,0],[-1,phi,0],[phi,0,1],[phi,0,-1]];
const coords=six.concat(six.map(v=>v.map(x=>-x)));
const links=coords.map(a=>coords.map(b=>Number(Math.abs(Math.hypot(...a.map((x,j)=>x-b[j]))-2)<1e-10)));
eq(links,lab.graph);
for(const r of links)assert.equal(r.reduce((x,y)=>x+y),5);
const matrix=fn=>V.map(i=>V.map(j=>fn(i,j)));
const eye=matrix((i,j)=>+(i===j));
function direct(x,p,c,m){
 const incoming=links.map((r,i)=>remainder(r.reduce((v,a,j)=>v+a*x[j],c*x[i]),p));
 const data=incoming.map((r,i)=>i<6?(r+incoming[i+6])%p:m==='K'?r:remainder(incoming[i-6]-r,p));
 return [x,incoming,data];
}
// Echelon reduction from the right, with inverses by Fermat's little theorem.
function rank(u,p){
 const a=u.map(r=>r.slice());let n=0;
 for(let j=11;j>=0;j--){
  let i=n;while(i<12&&!a[i][j])i++;
  if(i===12)continue;
  [a[i],a[n]]=[a[n],a[i]];
  let inverse=1;for(let k=0;k<p-2;k++)inverse=inverse*a[n][j]%p;
  for(i=n+1;i<12;i++){
   const scale=a[i][j]*inverse%p;
   for(let h=0;h<=j;h++)a[i][h]=remainder(a[i][h]-scale*a[n][h],p);
  }
  n++;
 }
 return n;
}
let settings=0, full=0, messages=0, enumerated=0;
const primes=[2,3,5,7,11,13,23], first=[];
for(const m of ['H','K'])for(let c=0;c<=24;c++){
 let original=0;
 for(const p of primes){
  const test=x=>direct(x,p,c,m);
  const s0=eye.map(test),network=rank(s0.map(r=>r[1]),p),both=rank(s0.map(r=>r[2]),p);
  const meter=m==='H'&&p===2?6:12;
  eq(lab.profile(p,c,m),{n:network,h:meter,b:both,count:p**(12-both)});
  if(both===12){full++;if(p!==23)original++}
  assert.equal(both===12, meter===12 && ((c+5)*(c-1)*(c*c-5))%p!==0);
  const matrix=lab.matrices(c,m).both;
  for(const [i,x] of [...eye,...range(5).map(k=>V.map(j=>(j*j+k*j+2*k+c)%p))].entries()){
   const [start,y,z]=test(x);
   eq(lab.trace(x,p,c,m),[start,y,z]);
   const s=lab.solve(matrix,z,p);
   assert.equal(s.count,p**(12-both));
   eq(lab.candidate(s,lab.ordinal(s,x,p),p),x);
   for(const k of new Set([0,s.count-1,Math.floor(s.count/2)])){
    const reconstructed=lab.candidate(s,k,p);
    eq(test(reconstructed)[2],z);
    assert.equal(lab.ordinal(s,reconstructed,p),k);
   }
   if(i===0&&s.count>1&&s.count<=1500){
    const seen=new Set();
    for(let k=0;k<s.count;k++){
     const u=lab.candidate(s,k,p);eq(test(u)[2],z);seen.add(u.join(','));enumerated++;
    }
    assert.equal(seen.size,s.count);
   }
   messages++;
  }
  settings++;
 }
 if(original===6)first.push([m,c]);
}
eq(first,[['K',24]]);
const a=Array(12).fill(0),offset=[1,22,0,0,0,0,1,22,0,0,0,0];
eq(lab.trace(a,23,24,'K')[2],lab.trace(offset,23,24,'K')[2]);
assert.equal(lab.profile(23,24,'K').count,6436343);
const inconsistent=a.slice();inconsistent[0]=1;
assert.throws(()=>lab.solve(lab.matrices(0,'H').both,inconsistent,2),/Unreachable/);
const s=lab.solve(lab.matrices(0,'H').both,a,2);
assert.throws(()=>lab.candidate(s,s.count,2),/Out of range/);
assert.throws(()=>lab.candidate(s,-1,2),/Out of range/);
eq(lab.audit(),{tested:350,unique:229,ambiguous:121,binary:4096,edges:30});
lab.graph[0][1]^=1;assert.throws(()=>lab.audit(),/Edge list/);lab.graph[0][1]^=1;
console.log('PASS 30 edges, '+settings+' settings, '+full+' full rank, '+(settings-full)+' ambiguous');
console.log('PASS '+messages+' forward and inverse tests, '+enumerated+' candidates in small ambiguous families');
console.log('PASS binary census, six-clock minimum, clock 23, out-of-range and inconsistent data, deliberate edge fault');
