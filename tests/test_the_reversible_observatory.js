// Run node tests/test_the_reversible_observatory.js from the repository root. Node 18+ with no dependencies.
// The reference path below constructs the graph over Z[phi], eliminates without
// division, and compares the HTML's maps against a separate implementation.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const code=read('../docs/labs/the-reversible-observatory/index.html').split('<script>')[1].split('</script>')[0];
const lib=vm.runInNewContext(code+';({A,clocks,designs,network,advance,back,track,reduce,observation,route,travel,retrace,group,angles,projection,twin1,twin2,vec,faces})',{}, {timeout:2000});
const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const seq=n=>Array.from({length:n},(_,i)=>i),V=seq(12),K=seq(6),N=[0,0,1],X=[1,0,0];
const mod=(a,p)=>a-p*Math.floor(a/p);
const matrix=(fn)=>V.map(i=>V.map(j=>fn(i,j)));
const Z=[0,0],O=[1,0],F=[0,1],M=[-1,0],H=[[Z,O,F],[Z,M,F],[O,F,Z],[M,F,Z],[F,Z,O],[F,Z,M]];
const vertices=H.concat(H.map(row=>row.map(([x,y])=>[-x,-y])));
function edge(i,j){
 let a=0,b=0;
 for(let k=0;k<3;k++){
  let u=vertices[i][k][0]-vertices[j][k][0],v=vertices[i][k][1]-vertices[j][k][1];
  a+=u*u+v*v;b+=2*u*v+v*v;
 }
 return +(a===4&&b===0);
}
const G=matrix(edge),I=matrix((i,j)=>+(i===j)),ZERO=matrix(()=>0),zero=V.map(()=>0);
const mul=(a,b,p)=>matrix((i,j)=>{let v=0;for(let k=0;k<12;k++)v+=a[i][k]*b[k][j];return mod(v,p)});
const send=(A,x,p)=>A.map(row=>mod(row.reduce((v,z,i)=>v+z*x[i],0),p));
const delta=(a,b,p)=>a.map((v,i)=>mod(v-b[i],p));
const plusOne=matrix((i,j)=>G[i][j]+I[i][j]);
eq(G,lib.A);assert.equal(G.flat().reduce((a,b)=>a+b),60);
eq(mul(plusOne,plusOne,1000),matrix((i,j)=>i===j?6:G[i][j]?4:(i+6)%12===j?0:2));
eq(mul(G,G,1000),matrix((i,j)=>3*I[i][j]+2-2*Number((i+6)%12===j)));
assert.equal(lib.faces.length,20);
for(let f=0;f<20;f++){
 const proj=lib.projection(f);
 for(const [i,[x,y]] of proj.entries()){
  assert(x>34&&x<614&&y>34&&y<450);
  for(let j=0;j<i;j++)assert(Math.hypot(x-proj[j][0],y-proj[j][1])>68);
 }
}
function rank(A,p){
 const a=A.map(row=>row.map(x=>mod(x,p)));let r=0;
 for(let c=11;c>=0;c--){
  let u=r;while(u<a.length&&!a[u][c])u++;if(u===a.length)continue;
  [a[r],a[u]]=[a[u],a[r]];
  for(let i=r+1;i<a.length;i++){
   if(!a[i][c])continue;
   const b=a[i][c];for(let j=c;j>=0;j--)a[i][j]=mod(a[i][j]*a[r][c]-b*a[r][j],p);
  }
  r++;
 }
 return r;
}
function det(A){
 const a=A.map(row=>row.map(BigInt));let prev=1n,sign=1n;
 for(let i=0;i<11;i++){
  let j=i;while(j<12&&a[j][i]===0n)j++;
  if(j===12)return 0n;
  if(j!==i){[a[i],a[j]]=[a[j],a[i]];sign=-sign}
  for(let h=i+1;h<12;h++)for(let k=i+1;k<12;k++){
   let n=a[h][k]*a[i][i]-a[h][i]*a[i][k];assert.equal(n%prev,0n);a[h][k]=n/prev;
  }
  prev=a[i][i];
 }
 return sign*a[11][11];
}
const network=w=>matrix((i,j)=>i!==j?G[i][j]:w==='pair'?([0,5].includes(i)?3:2):w);
assert.equal(det(network('pair')),1n);
const primes=seq(1020).filter(p=>p>1&&seq(p-2).every(j=>p%(j+2)>0)),ws=seq(33).concat('pair');
eq(primes,lib.clocks);eq(ws,lib.designs);assert.equal(primes.length,171);
const masks=seq(4096).map(mask=>V.map(j=>(mask>>j)&1));
const outputs=new Set(),ones=new Map();
for(let x of masks){
 const first=send(plusOne,x,2);const out=first.join('');ones.set(out,(ones.get(out)||0)+1);
 outputs.add(send(plusOne,first,2).join(''));
 let s=[zero,x],expected=[[x,first],[first,x],[x,zero],[zero,x]];
 for(let j=0;j<4;j++){
  const v=lib.advance(plusOne,2,s);eq(v,expected[j]);eq(lib.back(plusOne,2,v),s);s=v;
 }
}
eq([...outputs],[zero.join('')]);assert.equal(ones.size,64);assert([...ones.values()].every(n=>n===64));
const net23=network(24),tw1=[7,18,22,21,0,1,6,0,0,0,0,0],tw2=[6,19,22,21,0,1,5,1,0,0,0,0];
eq(tw1,lib.twin1);eq(tw2,lib.twin2);eq(send(net23,tw1,23),send(net23,tw2,23));
assert.equal(rank(net23,23),7);
const five=['vertices,opposite_pairs_covered,rank,compatible_starts'],hist=[0,0,0];
for(const mask of masks){
 const chosen=V.filter(j=>mask[j]);if(chosen.length!==5)continue;
 const k=K.filter(j=>mask[j]||mask[j+6]).length;
 const R=net23.concat(chosen.map(i=>I[i])),r=rank(R,23);
 const shown=lib.observation({M:net23},'saved',chosen);eq(R,shown);
 assert.equal(r,7+k);assert.equal(lib.reduce(shown,23).rank,r);hist[r-10]++;
 five.push([chosen.map(j=>'ABCDEF'[j%6]+(j<6?'plus':'minus')).join(' '),k,r,23**(12-r)].join(','));
}
eq(hist,[120,480,192]);
const compass=['turn_1_degrees,turn_2_degrees,midpoint_degrees,final_degrees,matching_routes,heading_after_retrace'];
const turns=[90,60,-60,-90],rad=Math.PI/180;
eq(lib.angles,turns);
const near=(x,y)=>assert(Math.hypot(...x.map((v,i)=>v-y[i]))<1e-9);
const point=a=>[Math.cos(a*rad),Math.sin(a*rad),0];
for(let a of turns)for(let b of turns){
 const path=lib.route([a,b]),end=mod(a+b,360);
 const target=[N,X,point(a),N,X,point(b),N];path.forEach((u,j)=>near(u,target[j]));
 const g=[];for(let i of turns)for(let j of turns)if(mod(i+j,360)===end)g.push([i,j]);
 eq(g,lib.group([a,b]));
 near(lib.travel(path,3)[1],point(a));near(lib.travel(path)[1],point(end));
 near(lib.travel(path.slice().reverse(),6,point(end))[1],X);
 for(let t=0;t<=24;t++){
  const [pos,u]=lib.travel(path,t/4),[v,w]=lib.retrace(path,t/4);
  near(pos,v);near(u,w);
  assert(Math.abs(Math.hypot(...pos)-1)<1e-9&&Math.abs(Math.hypot(...u)-1)<1e-9);
  assert(Math.abs(pos.reduce((s,k,i)=>s+k*u[i],0))<1e-9);
 }
 compass.push([a,b,mod(a,360),end,g.length,0].join(','));
}
const stats=['clock,weight,step,ordinary_rank,ordinary_starts,min_copied_values,two_row_current_rank,two_row_joint_rank'];
let n=0,ordinaryLoss=0,pairLoss=0,valid=0;
for(const w of ws){
 const B=network(w);eq(lib.network(w),B);
 for(const p of primes){
  const x=V.map(i=>(3*i*i+47*i+p+11)%p),h=V.map(i=>(11*i+7)%p);
  const v=delta(send(B,x,p),h,p);
  eq(lib.advance(B,p,[h,x]),[x,v]);eq(lib.back(B,p,[x,v]),[h,x]);
  eq(lib.advance(B,p,lib.back(B,p,[h,x])),[h,x]);
  let M=I,H=ZERO,C=I;const steps=lib.track(B,p);
  for(let t=0;t<=6;t++){
   const step=steps[t];eq(step.M,M);eq(step.H,H);eq(step.C,C);
   const r=rank(M,p),q=rank(C,p),s=rank(C.concat(H),p);
   assert.equal(s,12);if(w==='pair')assert.equal(r,12);
   const obs=send(M,x,p),d=lib.reduce(step.M,p,obs);
   assert.equal(d.rank,r);assert.equal(d.count,BigInt(p)**BigInt(12-r));eq(send(M,d.x,p),obs);
   if(r<12){ordinaryLoss++;eq(send(M,d.alt,p),obs);assert(d.x.some((v,i)=>v!==d.alt[i]))}else eq(d.x,x);
   if(q<12)pairLoss++;
   const saved=M.concat(d.free.map(i=>I[i]));
   assert.equal(saved.length,24-r);assert.equal(rank(saved,p),12);
   eq(lib.reduce(saved,p,send(saved,x,p)).x,x);
   if(t===1&&p===23&&w===24)eq(d.free,[7,8,9,10,11]);
   if(t===2&&p===2&&w===1)assert.equal(r,0);
   if(t===3&&p===2&&w===1)assert.equal(q,0);
   stats.push([p,w==='pair'?'Aplus_Fplus_3_rest_2':w,t,r,d.count.toString(),12-r,q,s].join(','));
   valid++;
   if(t<6){
    M=mul(B,M,p);const D=mul(B,C,p).map((row,j)=>delta(row,H[j],p));H=C;C=D;
   }
  }
  n++;
 }
}
assert.equal(n,5814);assert.equal(valid,40698);
const expected={
  "Register_ranks.csv": "bc4312427c07a17e4b52e08744fac59cee7e7c67d9996a9368da9d3f2ede5955",
  "Compass_routes.csv": "5561387ee6f4e223eea9e080bcc30f9ef46d98ddad9482ecb6321adcb7199e39",
  "Five_copies.csv": "c7db137993bd8eeb436d09fef514490b68f53dffd8ea8634f220900f24b1ab55"
};
const csv=(file,rows)=>{
 const text=rows.join('\r\n')+'\r\n';
 assert.equal(require('node:crypto').createHash('sha256').update(text).digest('hex'),expected[file],file);
};
csv('Register_ranks.csv',stats);csv('Five_copies.csv',five);csv('Compass_routes.csv',compass);
console.log('PASS | 30 edges | 20 projections | 4,096 binary starts | 792 five-copy sets | 192 unique | 16 compass routes | 400 transport samples | '+n+' settings | '+valid+' timed cases | '+ordinaryLoss+' ordinary ambiguities | '+pairLoss+' current-row ambiguities | every two-row record unique | 3 verified reference tables');
