// Run node tests/test_the_geometric_engine.js from the repository root. Node 18+ with no dependencies.
// The reference path below constructs the graph over Z[phi], eliminates without
// division, and compares the HTML's maps against a separate implementation.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const code=read('../docs/labs/the-geometric-engine/index.html').split('<script>')[1].split('</script>')[0];
const eq=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const seq=n=>Array.from({length:n},(_,i)=>i),V=seq(12);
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
const G=matrix(edge),I=matrix((i,j)=>+(i===j)),zero=V.map(()=>0);
const send=(A,x,p)=>A.map(row=>mod(row.reduce((v,z,i)=>v+z*x[i],0),p));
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
const lib=vm.runInNewContext(code+';({A,B,allFive,working,catalogue,decode,plans,edges,faces,projection,arcLength,steps,field,altField,outages,costs,classes})',{}, {timeout:5000});
const B=matrix((i,j)=>G[i][j]+24*I[i][j]);
const sum=a=>a.reduce((s,t)=>s+t,0);
const filterMask=n=>V.filter(i=>n&(1<<i));
const indices=m=>sum(m.map(i=>1<<i));
const label=i=>'ABCDEF'[i%6]+(i<6?'plus':'minus');
const letters=k=>k.map(label).join(' ');
eq(G,lib.A);eq(B,lib.B);assert.equal(rank(B,23),7);
const edges=V.flatMap(i=>V.filter(j=>j>i&&G[i][j]).map(j=>[i,j]));
eq(edges,lib.edges);assert.equal(edges.length,30);assert.equal(lib.faces.length,20);
for(let i=0;i<20;i++){
 const u=lib.projection(i);
 for(let a of V)for(let b of V)if(a<b)assert(Math.hypot(u[a][0]-u[b][0],u[a][1]-u[b][1])>70);
}
for(let r=1;r<=100;r++){
 const phi=(1+Math.sqrt(5))/2,ratio=1/Math.hypot(1,phi);
 assert(Math.abs(lib.arcLength(r,false)-2*ratio*r)<1e-10);
 assert(Math.abs(lib.arcLength(r,true)-2*Math.asin(ratio)*r)<1e-10);
}
// Independent search using every induced subgraph and all-pairs distance closure.
function closure(mask,omission){
 const used=filterMask(mask);
 const d=matrix((i,j)=>i===j?0:G[i][j]&&(omission===undefined||Math.min(i,j)!==omission[0]||Math.max(i,j)!==omission[1])?1:Infinity);
 for(const k of used)for(const i of used)for(const j of used)if(d[i][k]+d[k][j]<d[i][j])d[i][j]=d[i][k]+d[k][j];
 return d;
}
const complete=closure(4095),cuts=edges.map(e=>closure(4095,e)),allGraphs=[];
for(let m=1;m<=4095;m++){
 const t=filterMask(m);if(t.length<5)continue;
 const d=closure(m);
 if(t.every(v=>isFinite(d[t[0]][v])))allGraphs.push({m,d,b:t.length-1});
}
for(const h of V){
 eq(complete[h],lib.field[h].d);
 for(const [j,d] of cuts.entries())eq(d[h],lib.altField[h][j].d);
}
const traffic=(t,d,h)=>sum(t.map(i=>d[h][i]));
function frontier(m,h){
 const min=Array(12).fill(Infinity),req=indices(m)|(1<<h);
 for(const graph of allGraphs)if((graph.m&req)===req)min[graph.b]=Math.min(min[graph.b],traffic(m,graph.d,h));
 return min.flatMap((v,i)=>v<Math.min(...min.slice(0,i))?[[i,v]]:[]);
}
const starts=[[3,1,4,1,5,9,2,6,5,3,5,8],zero,V.map(i=>22-i),...I];
const five=[...Array(4096).keys()].map(filterMask).filter(t=>t.length===5).sort((a,b)=>lettersOf(a).localeCompare(lettersOf(b)));
function lettersOf(t){return t.map(i=>String.fromCharCode(65+i)).join('')}
eq(five,lib.allFive);assert.equal(five.length,792);
const winners=[],hist=[0,0,0];
for(const t of five){
 const M=B.concat(t.map(i=>I[i])),r=rank(M,23),types=new Set(t.map(i=>i%6)).size;
 assert.equal(r,7+types);hist[types-3]++;
 if(r===12)winners.push(t);
 for(const x of starts){
  const d=lib.decode(t,x),read=send(M,x,23);
  assert.equal(d.rank,r);assert.equal(d.count,23n**BigInt(12-r));eq(d.received,read);eq(send(M,d.x,23),read);
  if(r===12)eq(d.x,x);
  else{eq(send(M,d.alt,23),read);assert(d.x.some((v,i)=>v!==d.alt[i]))}
 }
}
eq(hist,[120,480,192]);eq(winners,lib.working);assert.equal(lib.catalogue.length,192);
const configs=[['layout','copied_stations','family','least_hops','worst_hops','mean_hops',...V.map(label)].join(',')];
const plans=['layout,receiver,minimum_hops,minimum_installed_links,efficient_pairs_links_then_hops'];
const failures=['layout,receiver,baseline_hops,'+edges.map(e=>e.map(label).join('_')).join(',')];
const patterns=['22222','11233','22334','01122'];
const distribution=[0,0,0,0],sizes=[0,0,0],worst=[],local=V.map(()=>[0,0,0]);
let n=0,routes=0,increases=0,options=0,outages=0;
for(const [index,t] of winners.entries()){
 const id=index+1,stats=lib.catalogue[index],degree=t.map(i=>sum(t.map(j=>G[i][j]))),type=patterns.indexOf(degree.sort().join(''));
 const y=V.map(h=>traffic(t,complete,h)),peak=Math.max(...y),least=Math.min(...y);
 assert.equal(stats.id,index);eq(t,stats.m);assert(type>=0);assert.equal(type,stats.type);assert.equal(peak,[10,10,11,9][type]);assert.equal(stats.peak,peak);assert.equal(stats.low,least);
 assert.equal(sum(y),90);eq(y,stats.y);eq(y,lib.costs(t));distribution[type]++;worst.push(peak);
 configs.push([id,letters(t),lib.classes[type],least,peak,sum(y)/12,...y].join(','));
 for(const h of V){
  assert.equal(y[h]+y[(h+6)%12],15);
  if(y[h]===4)local[h][0]++;
  if(!t.includes(h)&&y[h]===5)local[h][1]++;
  if(y[h]===6&&peak===9)local[h][2]++;
  const q=frontier(t,h),rows=lib.plans(t,h);
  eq(q,rows.map(o=>[o.build,o.hops]));sizes[rows.length-1]++;
  for(const row of rows){
   const load={},distinct=new Set();let used=0;
   assert.equal(row.routes.length,5);options++;
   for(const [k,path] of row.routes.entries()){
    assert.equal(path[0],t[k]);assert.equal(path.at(-1),h);assert.equal(path.length,new Set(path).size);routes++;
    for(let i=0;i<path.length-1;i++){
     const [a,b]=[path[i],path[i+1]].sort((p,q)=>p-q);assert.equal(G[a][b],1);
     const code=12*a+b;load[code]=(load[code]||0)+1;distinct.add(code);used++;
    }
   }
   assert.equal(distinct.size,row.build);assert.equal(used,row.hops);eq(load,Object.fromEntries(row.links));
  }
  assert.equal(q.at(-1)[1],y[h]);n++;
  plans.push([id,label(h),y[h],q[0][0],q.map(ab=>ab[0]+"L"+ab[1]+"H").join(" ")].join(','));
  const losses=cuts.map(d=>traffic(t,d,h));eq(losses,lib.outages(t,h));
  for(const [j,total] of losses.entries()){
   const e=edges[j],critical=e.includes(h)&&t.includes(e[0]+e[1]-h);
   assert.equal(total,y[h]+Number(critical));outages++;increases+=Number(critical);
  }
  failures.push([id,label(h),y[h],...losses].join(','));
 }
}
eq(distribution,[12,60,60,60]);eq(sizes,[1512,600,192]);
for(const v of local)eq(v,[5,1,10]);
eq([9,10,11].map(k=>worst.filter(x=>x===k).length),[60,72,60]);
eq([n,options,routes,outages,increases],[2304,3288,16440,69120,4800]);
for(const h of V){
 const price=t=>traffic(t,complete,h);
 const stats=winners.map(price);
 eq(seq(8).map(i=>stats.filter(k=>k===4+i).length),[5,21,35,35,35,35,21,5]);
 assert.equal(winners.filter(t=>!t.includes(h)).length,112);
 eq([4,5,6].map(k=>stats.filter((x,j)=>x===k&&worst[j]===15-k).length),[5,11,10]);
}
eq(lib.steps.map(s=>frontier(s[1],0)),[[[5,11],[6,10],[7,9]],[[4,4]],[[5,6]],[[5,11],[6,10],[7,9]],[[4,5]]]);
assert.equal(traffic([0,1,2,3,5],complete,0),5);
assert.equal(rank(B.concat([0,1,2,3,5].map(i=>I[i])),23),12);
const expected={
  "Layouts.csv": "7bf215ab09244d1e820f0262d6bd51a0d13b49894932015defd8bfad412a0900",
  "Link_outages.csv": "d9c820b8cbb8796674676d158c57c0bb2f6e8ec650f16aa621bf16d44b2e706e",
  "Receiver_plans.csv": "33679f9a82b89e86f36484c3baf2389224a2f71bd8cdcd8d52bd3ddfb4e05653"
};
const csv=(file,rows)=>{
 const text=rows.join('\r\n')+'\r\n';
 assert.equal(require('node:crypto').createHash('sha256').update(text).digest('hex'),expected[file],file);
};
csv('Layouts.csv',configs);csv('Receiver_plans.csv',plans);csv('Link_outages.csv',failures);
console.log('PASS | 30 edges | 20 views | 792 placements | 11,880 message trials | 192 layouts | '+n+' destinations and layouts | '+options+' plans | '+routes+' routes | '+outages+' single cuts | '+increases+' increased bills | 3 verified table digests');
