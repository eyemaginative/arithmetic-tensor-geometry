// Independent standard-library check. Run node tests/test_reconstruction_chamber.js from the repository root.
// Each channel carries one element of a prime field. Test erasures, never guessed data.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),check=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const html=read('../docs/labs/reconstruction-chamber/index.html'),js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const lab=vm.runInNewContext(js+'\n;({A,equipment,analyze,solve,primes,pairs,certificate,sender,standard,pairDet})',{}, {timeout:3000});
const seq=n=>Array.from({length:n},(_,i)=>i),I=seq(12),half=seq(6),rem=(a,p)=>((a%p)+p)%p;
const compare=(u,v)=>check.equal(JSON.stringify(u),JSON.stringify(v));
const clocks=seq(1020).filter(n=>n>1&&!seq(n-2).some(i=>n%(i+2)===0));
compare(clocks,lab.primes);
const x=[3,1,4,1,5,9,2,6,5,3,5,8];compare(x,lab.sender);
// Each coordinate a+b*phi is encoded by (a,b). An edge has squared length 4.
const z=[0,0],o=[1,0],g=[0,1],m=[-1,0];
const six=[[z,o,g],[z,m,g],[o,g,z],[m,g,z],[g,z,o],[g,z,m]];
const vertices=six.concat(six.map(row=>row.map(([a,b])=>[-a,-b])));
function adjacent(u,v){
 let l=0,h=0;
 for(let j=0;j<3;j++){
  const a=u[j][0]-v[j][0],b=u[j][1]-v[j][1];
  l+=a*a+b*b;h+=2*a*b+b*b;
 }
 return Number(l===4&&h===0);
}
const G=vertices.map(r=>vertices.map(s=>adjacent(r,s)));
compare(G,lab.A);check.equal(G.flat().filter(Boolean).length,60);
const id=I.map(i=>I.map(j=>Number(i===j))),plus=(u,v)=>u.map((x,i)=>x+v[i]);
const dot=(u,v)=>u.reduce((r,z,k)=>r+z*v[k],0);
const net=(c,u=-1,v=-1)=>I.map(i=>I.map(j=>G[i][j]+(i===j?c+Number(i===u||i===v):0)));
const K=rows=>half.map(i=>plus(rows[i],rows[i+6])).concat(rows.slice(6));
const total=rows=>rows.concat([rows.reduce(plus)]);
const A=K(net(24)),B=K(net(25)),C=K(net(2,0,5));
const configs=[
 ['base',6,A],['parity',6,total(A)],['taps',5,A.concat(id.slice(6,11))],['taps',6,A.concat(id.slice(6))],
 ['mixed',6,C],['coded',6,total(C)],['twice',6,A.concat(B)]
];
compare(configs.map(q=>q.slice(0,2)),lab.standard.map(q=>q.slice(0,2)));
// Integer determinant by Euclidean row operations independent of the page's Bareiss routine.
function det(M){
 const t=M.map(row=>row.map(BigInt));let d=1n;
 for(let i=0;i<t.length;i++){
  for(let j=i+1;j<t.length;j++){
   while(t[j][i]!==0n){
    const q=t[i][i]/t[j][i];
    for(let k=i;k<t.length;k++)t[i][k]-=q*t[j][k];
    [t[i],t[j]]=[t[j],t[i]];d=-d;
   }
  }
  d*=t[i][i];if(!d)return 0n;
 }
 return d;
}
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a<0n?-a:a};
const minor=(M,indices)=>M.filter((_,i)=>!indices.includes(i)).map(row=>row.filter((_,j)=>!indices.includes(j)));
const indexLabel=i=>'ABCDEF'[i%6]+(i<6?'plus':'minus');
const bare=net(2);check.equal(det(bare),-7n);
const counts=[0,0,0],pairs=['heavy_1,heavy_2,graph_distance,remaining_principal_minor,determinant,exceptional_primes'];
const catalog=lab.pairs();check.equal(catalog.length,66);
for(let i=0;i<12;i++){
 check.equal(det(minor(bare,[i])),4n);
 for(let j=i+1;j<12;j++){
  const distance=G[i][j]?1:dot(G[i],G[j])?2:3;
  const small=det(minor(bare,[i,j])),m=net(2,i,j),d=det(m),record=catalog.find(q=>q.a===i&&q.b===j);
  check.equal(small,[-1n,0n,12n][distance-1]);
  check.equal(d,1n+small);check.equal(d,lab.pairDet(i,j));check.equal(d,record.det);
  check.equal(d,det(K(m)));compare(total(K(m)),lab.equipment('coded',i,j,6).rows);
  counts[distance-1]++;pairs.push([indexLabel(i),indexLabel(j),distance,small,d,d===0n?'all':d===1n?'none':'13'].join(','));
 }
}
compare(counts,[30,30,6]);
const proofs=['lost_channel,selected_surviving_rows_1,determinant_1,selected_surviving_rows_2,determinant_2,gcd'];
const full=configs[3][2];
for(let omit=0;omit<18;omit++){
 const result=lab.certificate(omit),line=[omit+1];let common=0n;
 for(const a of result.minors){
  const ids=Array.from(a.subset);check.equal(ids.length,12);check.equal(new Set(ids).size,12);
  check.ok(ids.every(i=>Number.isInteger(i)&&i>=0&&i<18&&i!==omit));
  const d=det(ids.map(i=>full[i]));check.equal(d,a.det);common=gcd(common,d);
  line.push(ids.map(i=>i+1).join(' '),d);
 }
 check.equal(common,1n);check.equal(result.gcd,common);
 if(line.length===3)line.push('','');
 proofs.push(line.concat(common).join(','));
}
// Independent rank test by column elimination without modular division.
function rank(rows,p){
 const piv=[];let n=0;
 for(let i=0;i<12;i++){
  const v=rows.map(row=>rem(row[i],p));
  for(let j=0;j<v.length;j++){
   if(!v[j])continue;
   const t=piv[j];if(!t){piv[j]=v;n++;break}
   const scale=v[j];for(let k=j;k<v.length;k++)v[k]=rem(t[j]*v[k]-scale*t[k],p);
  }
 }
 return n;
}
const present=(rows,v,p)=>rows.map(r=>rem(dot(r,v),p));
const csv=['clock,design,channels,lost_channel,rank_intact,rank_surviving,possible_inputs,reading_recoverable,unique_message,original_reading'];
let number=0,trials=0,variants=0;const safe=Array(7).fill(0);
const titles=['original','original_total','five_taps','six_taps','new_weights','new_weights_total','two_rounds'];
for(const p of clocks){
 const sender=x.map(t=>t%p);
 for(let w=0;w<=32;w++){
  const one=K(net(w)),two=K(net(w+1));
  const diff=two.map((r,i)=>r.map((v,j)=>rem(v-one[i][j],p)));compare(diff,K(id));
  trials++;
 }
 for(const [j,[mode,n,rows]]of configs.entries()){
  const cfg=lab.equipment(mode,0,5,n);compare(cfg.rows,rows);
  const all=present(rows,sender,p),intact=rank(rows,p);
  for(let k=-1;k<rows.length;k++){
   const kept=rows.filter((_,h)=>h!==k),seen=all.filter((_,h)=>h!==k);
   const r=rank(kept,p),d=lab.analyze(cfg,p,sender,k);
   check.equal(d.rank,r);check.equal(d.count,BigInt(p)**BigInt(12-r));
   compare(present(kept,d.x,p),seen);
   check.equal(d.determined,k>=0&&intact===r);
   check.equal(d.value,d.determined?all[k]:null);
   if(r===12){compare(d.x,sender);if(k>=0)safe[j]++}
   else{
    check.ok(d.x.some((v,i)=>v!==d.alternative[i]));compare(present(kept,d.alternative,p),seen);
    for(const v of d.basis)check.ok(present(kept,v,p).every(y=>!y));
   }
   const other=I.map(i=>rem((i+7)*(k+2)*17+3*j,p)),obs=present(rows,other,p);
   if(k>=0)obs[k]=null;
   const e=lab.solve(rows,obs,p);
   compare(present(kept,e.x,p),present(kept,other,p));if(r===12)compare(other,e.x);variants++;
   if(k<0)continue;
   number++;
   csv.push([p,titles[j],rows.length,k+1,intact,r,d.count,d.determined?'yes':'no',r===12?'yes':'no',all[k]].join(','));
  }
 }
}
check.equal(number,18639);compare(safe,[0,2184,2895,3078,0,2223,4104]);
check.equal(trials,5643);check.equal(variants,19836);
const expected={
  "Weight_placements.csv": "b9545f8d9e1e9214d8828365b09f87c1437b1c8e4421e16d9a266546ac18aed3",
  "Direct_tap_proofs.csv": "1644e792c20301d41430f5bec31f35dc410391762b9707e2710d6dff04a58d09",
  "Channel_outages.csv": "f64b2448f58768b8f2c7935daaf7ca51951f4c35f2566872132c9c7c51d63c10"
};
const table=(file,rows)=>{
 const text=rows.join('\r\n')+'\r\n';
 check.equal(require('node:crypto').createHash('sha256').update(text).digest('hex'),expected[file],file);
};
table('Channel_outages.csv',csv);table('Weight_placements.csv',pairs);table('Direct_tap_proofs.csv',proofs);
console.log('PASS | 30 edges | 66 placements | 18 outage certificates | '+number+' outages | '+safe.reduce((a,b)=>a+b)+' unique | '+trials+' two-round identities | '+variants+' second messages | 3 verified reference tables');
