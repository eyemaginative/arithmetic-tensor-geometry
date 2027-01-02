// Arithmetic Tensor Geometry | Companion Laboratories | Exact certificates
// Run node tests/test_companion_conclusions.js from the repository root.
// This implementation works directly from the twelve golden coordinates.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const range=n=>Array.from({length:n},(_,i)=>i),V=range(12),plus=x=>x.reduce((n,v)=>n+v,0);
const names=V.map(i=>'ABCDEF'[i%6]+(i<6?'+':'-')),tag=t=>t.map(i=>names[i]).join(' ');
const pieces=t=>new Set(t.map(i=>i%6)).size,anti=i=>(i+6)%12;
function choices(k,offset=0){
 if(!k)return [[]];
 return range(13-k-offset).flatMap(j=>choices(k-1,j+offset+1).map(q=>[j+offset,...q]));
}
const Z=[0,0],E=[1,0],F=[0,1],N=[-1,0];
const first=[[Z,E,F],[Z,N,F],[E,F,Z],[N,F,Z],[F,Z,E],[F,Z,N]];
const vertex=first.concat(first.map(t=>t.map(([a,b])=>[-a,-b])));
const matrix=fn=>V.map(i=>V.map(j=>fn(i,j)));
const A=matrix((i,j)=>{
 let a=0,b=0;
 for(let l=0;l<3;l++){
  const u=vertex[i][l][0]-vertex[j][l][0],v=vertex[i][l][1]-vertex[j][l][1];
  a+=u*u+v*v;b+=v*v+2*u*v;
 }
 return +(a===4&&b===0);
});
const I=matrix((i,j)=>+(i===j)),network=c=>matrix((i,j)=>A[i][j]+c*I[i][j]);
const edges=choices(2).filter(([a,b])=>A[a][b]);assert.equal(edges.length,30);
const mod=(n,p)=>((n%p)+p)%p;
// Division-free elimination on the columns still unknown after making the copies.
function rank(c,p,t){
 const unknown=V.filter(j=>!t.includes(j)),w=network(c).map(row=>unknown.map(i=>mod(row[i],p)));
 let r=0;
 for(let i=0;i<unknown.length;i++){
  let k=r;while(k<12&&!w[k][i])k++;
  if(k===12)continue;
  [w[k],w[r]]=[w[r],w[k]];
  for(let j=r+1;j<12;j++)if(w[j][i]){
   const d=w[j][i];
   for(let v=i;v<unknown.length;v++)w[j][v]=mod(w[j][v]*w[r][i]-d*w[r][v],p);
  }
  r++;
 }
 return t.length+r;
}
// Fraction-free exact integer elimination. No floating point determinants.
function det(arr){
 const t=arr.map(r=>r.map(BigInt)),k=t.length;
 let prev=1n,sign=1n;
 for(let i=0;i<k-1;i++){
  if(t[i][i]===0n){
   let j=i+1;while(j<k&&t[j][i]===0n)j++;if(j===k)return 0n;
   [t[i],t[j]]=[t[j],t[i]];sign=-sign;
  }
  const p=t[i][i];
  for(let u=i+1;u<k;u++)for(let v=i+1;v<k;v++){
   const num=t[u][v]*p-t[u][i]*t[i][v];assert.equal(num%prev,0n);t[u][v]=num/prev;
  }
  prev=p;
 }
 return sign*t[k-1][k-1];
}
function primes(n){
 let q=[],v=n;
 for(let k=2;k*k<=v;k++){if(v%k)continue;q.push(k);while(!(v%k))v/=k}
 if(v>1)q.push(v);return q;
}
// Equality at 13 distinct integer arguments proves equality for degree at most 12.
const polynomial=c=>(c+5n)*(c-1n)**5n*(c*c-5n)**3n;
for(const c of range(13))assert.equal(det(network(c)),polynomial(BigInt(c)));
const clocks=[24,32].map(c=>[...new Set([c+5,c-1,c*c-5].flatMap(primes))].sort((a,b)=>a-b));
assert.deepEqual(clocks,[[23,29,571],[31,37,1019]]);
assert.deepEqual(clocks[0].map(p=>rank(24,p,[])),[7,11,9]);
assert.deepEqual([2,3,5,7,11,13].map(p=>rank(24,p,[])),Array(6).fill(12));
const double=network(1);
assert.equal(rank(1,2,[]),6);
// A^2 = 3I + 2J - 2P. Verify all pair-count identities used in the geometric proof.
for(const i of V)for(const j of V){
 assert.equal(plus(V.map(k=>A[i][k]*A[k][j])),3*I[i][j]+2-2*Number(i===anti(j)));
 assert.equal(double[i][j]+double[i][anti(j)],1);
}
assert.deepEqual(double.map(row=>plus(row.slice(0,6))),[5,3,5,3,5,3,1,3,1,3,1,3]);
assert.equal(rank(0,2,[]),12);
assert(matrix((i,j)=>plus(V.map(u=>double[i][u]*double[u][j]))%2).flat().every(x=>x===0));
// Recompute shortest distances by queue search, including every single link cut.
function distances(h,ban){
 const d=V.map(()=>Infinity),q=[h];d[h]=0;
 for(const i of q)for(const j of V){
  if(!A[i][j]||(ban&&ban.includes(i)&&ban.includes(j))||isFinite(d[j]))continue;
  d[j]=d[i]+1;q.push(j);
 }
 assert(d.every(Number.isFinite));return d;
}
const D=V.map(h=>distances(h)),cut=V.map(h=>edges.map(e=>distances(h,e)));
for(let h of V)for(let i of V)assert.equal(D[h][i]+D[anti(h)][i],3);
const cost=(t,d)=>plus(t.map(i=>d[i])),costs=t=>D.map(d=>cost(t,d));
for(const [i,j] of choices(2)){
 const M=network(2);M[i][i]++;M[j][j]++;
 assert.equal(det(M),[null,0n,1n,13n][D[i][j]]);
}
const placements=choices(5),six=choices(6),cross=t=>t.map(i=>V.filter(v=>!t.includes(v)).map(j=>A[i][j]));
const histogram=(a,keys)=>keys.map(key=>a.filter(v=>v===key).length);
assert.equal(placements.length,792);assert.equal(six.length,924);
const testFive=['copies,pairs,rank24p23,rank24p29,rank24p571,rank32p31,rank32p37,rank32p1019,rank0p5,all_odd_primes_all_uniform_weights'];
const goodFive=[];
for(const t of placements){
 const a=clocks.flatMap((ps,j)=>ps.map(p=>rank([24,32][j],p,t)));
 assert.deepEqual(a,[7+pieces(t),12,12,7+pieces(t),12,12]);
 if(a[0]===12)goodFive.push(t);
 const mod5=rank(0,5,t);
 const ring=V.some(i=>t.every(j=>A[i][j]));
 if(pieces(t)===5)assert.equal(mod5,ring?11:12);
 if(ring){
  const z=V.map(i=>t.includes(i)?0:t.includes(anti(i))?1:3);
  assert(A.every(row=>plus(V.map(i=>row[i]*z[i]))%5===0));
 }
 testFive.push([tag(t),pieces(t),...a,mod5,pieces(t)===5&&!ring?'yes':'no'].join(','));
}
assert.deepEqual(histogram(placements.map(pieces),[3,4,5]),[120,480,192]);
assert.equal(goodFive.length,192);
assert.equal(goodFive.filter(t=>rank(0,5,t)===12).length,180);
assert.equal(goodFive.filter(t=>rank(1,2,t)===12).length,0);
const allSix=['copies,pairs,minus_ends,abs_cross_det,rank_p2_c1,all_odd_primes_all_uniform_weights,all_primes_all_uniform_weights,peak_hops,'+names.join(',')];
const modFive=['copies,c_mod_5,observation_rank'],cert=[],winner=new Set(),worstSix=[];
for(const t of six){
 const m=Math.abs(Number(det(cross(t)))),b=rank(1,2,t),neg=t.filter(i=>i>=6).length;
 cert.push(m);
 if(m===5)for(const c of range(5)){
  const r=rank(c,5,t);assert.equal(r,12);modFive.push([tag(t),c,r].join(','));
 }
 assert.equal(b===12,m===1||m===5);
 assert.equal(b===12,pieces(t)===5||(pieces(t)===6&&neg%2===0));
 const y=costs(t),max=Math.max(...y);
 if(b===12){winner.add(tag(t));worstSix.push(max)}
 allSix.push([tag(t),pieces(t),neg,m,b,pieces(t)>=5?'yes':'no',b===12?'yes':'no',max,...y].join(','));
}
assert.deepEqual(histogram(cert,[0,1,4,5]),[392,500,20,12]);assert.equal(modFive.length,61);
assert.equal(six.filter(t=>pieces(t)>=5).length,544);
for(const t of six){
 assert.equal(rank(0,5,t),12);
 assert.equal(rank(1,3,t)===12,pieces(t)>=5);
}
assert.equal(winner.size,512);assert.deepEqual(histogram(worstSix,[10,11,12]),[72,240,200]);
const demo=[0,1,2,5,10],m1=[...demo,3],m2=[...demo,9];
assert.equal(rank(1,2,m1),11);assert.equal(rank(1,2,m2),12);
const witness=[4,6,7,8,9,11];
assert(double.every(r=>cost(witness,r)%2===0)&&m1.every(i=>!witness.includes(i))&&m2.includes(9));
const opts=['sc6_layout,original_copies,added_copy,all_primes_all_uniform_weights,peak_hops'];
const loss=['sc6_layout,copies,family,normal_peak,one_link_out_peak,extra_hop_cases,cases_at_10,cases_at_11,cost_sum_over_360_cases'];
const classes=['Unbroken ring','One flip','Two adjacent flips','Two separated flips'];
const sig=['22222','11233','22334','01122'],group=[],w0=[],w1=[];
const details=[];
for(const [id,t] of goodFive.entries()){
 const type=sig.indexOf(t.map(j=>cost(t,A[j])).sort().join(''));assert(type>=0);group.push(type);
 let n=0;
 for(const j of V.filter(k=>!t.includes(k))){
  const u=t.concat(j).sort((a,b)=>a-b),pass=winner.has(tag(u));n+=+pass;
  opts.push([id+1,tag(t),names[j],pass?'yes':'no',Math.max(...costs(u))].join(','));
 }
 assert.equal(n,6);
 const y=costs(t),bills=[];let affected=0;
 for(const h of V)for(const [j,e] of edges.entries()){
  const v=cost(t,cut[h][j]);bills.push(v);
  assert.equal(v-y[h],+(e.includes(h)&&t.includes(e[0]+e[1]-h)));affected+=v-y[h];
 }
 const p=Math.max(...y),q=Math.max(...bills);
 assert.equal(rank(0,5,t),type===0?11:12);
 assert.equal(affected,25);assert.equal(plus(y),90);assert.equal(plus(bills),2725);
 assert.equal(p,[10,10,11,9][type]);assert.equal(q,[10,11,11,10][type]);
 const [ten,eleven]=histogram(bills,[10,11]);
 assert.equal(ten,[40,61,62,4][type]);assert.equal(eleven,[0,2,32,0][type]);
 w0.push(p);w1.push(q);details.push({id:id+1,t,type,p,q,ten,eleven});
 loss.push([id+1,tag(t),classes[type],p,q,affected,ten,eleven,plus(bills)].join(','));
}
assert.deepEqual(histogram(group,[0,1,2,3]),[12,60,60,60]);
assert.deepEqual(histogram(w0,[9,10,11]),[60,72,60]);assert.deepEqual(histogram(w1,[10,11]),[72,120]);
assert.equal(tag(goodFive[8]),tag(demo));assert.equal(opts.length,1345);
const output={'five_copies.csv':testFive,'six_copies.csv':allSix,'mod_five.csv':modFive,'sixth_choices.csv':opts,'one_link_out.csv':loss};
const tableDigests={
  "five_copies.csv": "717be24f21cc387bab2cc959e43129aa40a6f18c373960811695b0b39738dc8e",
  "mod_five.csv": "048d598d1c25131b5bbaef8d88dc3f1b8e7188b8d6d454cbe022ee738fafd76c",
  "one_link_out.csv": "cb6da805e433a26b37ab2b9a1d9a99f523b01da4d12155647b6d80b3498b8081",
  "six_copies.csv": "5b1e767d6b7ae14f8c45b31d2c978cbd8493a24d22b246958dc95e54d6d09687",
  "sixth_choices.csv": "ac7cfc45266b2813007ebc6654f527636c18fe729da2dc8348ca7fd060a1d4b3"
};
// The body of the independent verifier precedes this test in the repository.
const vm=require('node:vm');
const page=fs.readFileSync(path.join(__dirname,'../docs/labs/conclusions/index.html'),'utf8');
const browser=vm.runInNewContext(page.split('<script>')[1].split('</script>')[0]+';({audit,examine,A,five,bill,rank,ringView})',{},{timeout:5000});
assert(browser.audit().startsWith('PASS'));
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
same(browser.A,A);same(browser.five,goodFive);
for(const [i,t] of six.entries()){
 const z=browser.examine(t);assert.equal(z.full,winner.has(tag(t)));assert.equal(z.d,cert[i]);assert.equal(z.r,rank(1,2,t));
 same(browser.bill(t),costs(t));
}
const binary=network(1),subsets=range(4096).map(m=>V.filter(i=>(m>>i)&1));
const invisible=subsets.filter(t=>binary.every(row=>cost(t,row)%2===0));assert.equal(invisible.length,64);
for(const t of six)assert.equal(invisible.filter(q=>!q.some(i=>t.includes(i))).length===1,winner.has(tag(t)));
for(const t of goodFive){
 const rejected=V.filter(i=>!t.includes(i)&&!browser.examine(t.concat(i)).full);
 assert.equal(rejected.length,1);
 const candidate=t.concat(rejected);
 assert.equal(pieces(candidate),6);
 const complement=V.filter(i=>!candidate.includes(i));
 assert(binary.every(row=>cost(complement,row)%2===0));
 assert(browser.examine(t.concat(anti(rejected[0]))).full);
}
const flat=six.filter(t=>costs(t).every(c=>c===9));
assert.equal(flat.length,20);assert(flat.every(t=>pieces(t)===3&&!winner.has(tag(t))));
assert.equal(Math.max(...costs(m1)),11);assert.equal(Math.max(...costs(m2)),10);
const sc6=fs.readFileSync(path.join(__dirname,'../docs/labs/the-geometric-engine/index.html'),'utf8').split('<script>')[1].split('</script>')[0];
const libSC6=vm.runInNewContext(sc6+';({catalogue})',{},{timeout:5000});
for(const [i,s] of details.entries()){
 const r=libSC6.catalogue[i];
 const view=browser.ringView(s.t);
 assert.equal(view.hits,s.ten+s.eleven);assert.equal(view.peak,s.p);assert.equal(view.count,s.type===0?5:1);
 same(r.m,s.t);assert.equal(r.type,s.type);assert.equal(r.peak,s.p);
}
const crypto=require('node:crypto'),digest=x=>crypto.createHash('sha256').update(x).digest('hex');
for(const name of Object.keys(output))assert.equal(digest(output[name].join('\r\n')+'\r\n'),tableDigests[name]);
for(const needle of ['512','924','180','544','008','009','1,344','69,120','25 of those 360','2,725','40 / 360','4 / 360','six saved','every prime'])assert(page.includes(needle),needle);
console.log('PASS | 924 exact determinants | 512 universal layouts | 60 mod-5 checks | 4,096 binary senders | 192 hidden witnesses | 69,120 link cases | 5 CSV digests');
