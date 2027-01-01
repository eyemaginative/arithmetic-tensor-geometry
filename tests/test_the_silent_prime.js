// Run locally with Node.js 18 or later. No packages or network connection required.
// This independent check rebuilds geometry, determinants, ranks and messages.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const html=read('../docs/labs/the-silent-prime/index.html'),program=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const lab=vm.runInNewContext(program+'\n;({A,measure,forecast,determinant,failures,design,patternFor,difference,trace,fraction,primes,weights,faces})',{}, {timeout:2000});
const seq=n=>Array.from({length:n},(_,i)=>i),ix=seq(12),half=seq(6),on=(n,p)=>(n%p+p)%p;
const wanted=seq(1020).filter(n=>n>1&&!seq(n-2).some(i=>n%(i+2)===0));
check.deepEqual(Array.from(lab.primes),wanted);
check.deepEqual(Array.from(lab.weights),seq(33));
// Exact coordinates a + b phi, using phi^2 = 1 + phi. Neighbors are distance two.
const one=[1,0],minus=[-1,0],phi=[0,1],z=[0,0];
const ends=[[z,one,phi],[z,minus,phi],[one,phi,z],[minus,phi,z],[phi,z,one],[phi,z,minus]];
const vec=ends.concat(ends.map(v=>v.map(([a,b])=>[-a,-b])));
function edge(u,v){
 let k=0,l=0;
 for(let i=0;i<3;i++){
  const a=u[i][0]-v[i][0],b=u[i][1]-v[i][1];
  k+=a*a+b*b;l+=2*a*b+b*b;
 }
 return Number(k===4&&l===0);
}
const G=vec.map(u=>vec.map(v=>edge(u,v)));
check.equal(JSON.stringify(G),JSON.stringify(lab.A),'Exact adjacency');
check.equal(G.flat().reduce((s,n)=>s+n,0),60);check.equal(lab.faces.length,20);
const identity=ix.map(i=>ix.map(j=>Number(i===j)));
const dot=(a,b)=>a.reduce((s,t,i)=>s+t*b[i],0);
function effect(x,c,m){
 const raw=ix.map(i=>c*x[i]+dot(G[i],x));
 const out=half.map(i=>raw[i]+raw[i+6]).concat(half.map(i=>m==='H'?raw[i]-raw[i+6]:raw[i+6]));
 return [raw,out];
}
// Fraction-free elimination over integers, with row pivoting.
function exactDet(a){
 const t=a.map(v=>v.map(BigInt));
 let sign=1n,last=1n;
 for(let i=0;i<11;i++){
  let j=i;while(j<12&&!t[j][i])j++;
  if(j===12)return 0n;
  if(j!==i){[t[i],t[j]]=[t[j],t[i]];sign=-sign}
  for(let h=i+1;h<12;h++)for(let k=i+1;k<12;k++){
   const v=t[h][k]*t[i][i]-t[h][i]*t[i][k];check.equal(v%last,0n);t[h][k]=v/last;
  }
  last=t[i][i];
 }
 return sign*t[11][11];
}
// Column independence by cross multiplication, without field inverses.
function rank(columns,p){
 const pivots=[];
 for(const column of columns){
  const v=Array.from(column,t=>on(t,p));
  for(let j=0;j<v.length;j++){
   if(!v[j])continue;
   const pivot=pivots[j];if(!pivot){pivots[j]=v;break}
   const s=v[j];
   for(let k=j;k<v.length;k++)v[k]=on(v[k]*pivot[j]-pivot[k]*s,p);
  }
 }
 return pivots.filter(Boolean).length;
}
const rows=['clock,weight,meter,network_rank,meter_rank,combined_rank,network_loss,additional_meter_loss,free_values,inputs_per_reachable_reading,unique,cut_A_BC,cut_B_AC,cut_C_AB,uniform_mod_p,contrast_mod_p,opposite_mod_p,changes_in,changes_network,changes_meter'];
let lossy=0,basis=0,network=0,extra=0;
for(const c of seq(33)){
 const net=identity.map(v=>effect(v,c,'K')[0]);
 const det=exactDet(net);check.equal(det,lab.determinant(c),'Determinant at '+c);
 for(const m of ['H','K']){
  const columns=identity.map(v=>effect(v,c,m)[1]),bad=[];
  for(const p of wanted){
   const nr=rank(net,p),r=rank(columns,p),mr=p===2&&m==='H'?6:12;
   const test=lab.measure(c,p,m),f=lab.forecast(c,p,m);
   check.equal(test.rank,r);check.equal(test.nr,nr);check.equal(test.free,12-r);
   check.equal(test.count,BigInt(p)**BigInt(12-r));check.equal(f.network,nr<12);
   check.equal(det%BigInt(p)===0n,nr<12);check.equal(f.pair,mr<12);check.equal(f.loss,r<12);
   if(r<12){lossy++;bad.push(p)}
   if(nr<12)network++;if(r<nr)extra++;
   for(const col of columns)check.ok(col.some(x=>x%p!==0),'Column must survive');
   check.equal(test.basis.length,12-r);check.equal(rank(test.basis,p),12-r);
   for(const h of test.basis){
    check.ok(effect(h,c,m)[1].every(x=>x%p===0));basis++;
   }
   const x=Array.from(lab.difference(c,lab.patternFor(c,p,m)));
   const [raw,y]=effect(x,c,m),values=[x,raw,y].map(v=>v.map(t=>on(t,p)));
   const counts=values.map(v=>v.filter(Boolean).length),observed=lab.trace(c,p,m,x);
   check.equal(JSON.stringify(values),JSON.stringify(observed.slots));check.deepEqual(Array.from(observed.counts),counts);
   check.ok(counts[0]>0);check.equal(counts[2]===0,r<12);
   const mods=[c+5,c-1,c*c-5].map(v=>on(v,p));check.deepEqual(Array.from(f.rem),mods);
   rows.push([p,c,m,nr,mr,r,12-nr,nr-r,12-r,String(test.count),r===12?'yes':'no',r,12,12,...mods,...counts].join(','));
  }
  const reported=lab.failures(c,m);
  if(c===1){check.equal(reported,null);check.equal(bad.length,171)}
  else check.deepEqual(Array.from(reported),bad);
 }
}
check.deepEqual([rows.length-1,lossy,network,extra,basis],[11286,559,542,33,2646]);
const clocks=[2,3,5,7,11,13];
for(const [ps,best] of [[clocks,24],[clocks.concat(23,29,571),32]]){
 check.equal(lab.design(ps,'K').findIndex(a=>!a.length),best);
 check.equal(lab.design(ps,'H').findIndex(a=>!a.length),-1);
}
let rational=0;
for(const p of [2,3,5,7,23,571,1019])for(let a=-12;a<=12;a++)for(let b=-12;b<=12;b++)if(b){
 let x=a,y=b;
 while(x%p===0&&y%p===0){x/=p;y/=p}
 const value=lab.fraction(a,b,p).value;
 if(y%p===0)check.equal(value,null);
 else{check.ok(Number.isInteger(value)&&value>=0&&value<p);check.equal(on(value*y-x,p),0)}
 rational++;
}
const table=rows.join('\r\n')+'\r\n';
const checksum=require('node:crypto').createHash('sha256').update(table).digest('hex');
check.equal(checksum,'bbcc19b87a6e6742f7f831af0863a32ded13db3525f7a05d6f89e20f746622d4','Unexpected reference data');
console.log('PASS 30 edges, 33 determinants, 11,286 settings, 559 with information loss, 2,646 basis changes, '+rational+' fractions and exact CSV digest');
