'use strict';
// The twelve vertices are resolved symbolically with the course's exact ATG-05 module.
// Derive adjacency from squared edge length. No approximate comparison of distances.
const A=require('../docs/assets/js/atg05.js'),assert=require('node:assert/strict');
const n=k=>A.z(5,A.q(k),A.q(0)),phi=A.z(5,A.q(1,2),A.q(1,2));
assert.deepEqual(A.product(phi,phi),A.sum(phi,n(1)));
const v=[[0,1,phi],[0,-1,phi],[1,phi,0],[-1,phi,0],[phi,0,1],[phi,0,-1]].map(p=>p.map(x=>typeof x==='number'?n(x):x));
const dots=(a,b)=>a.map((x,i)=>A.product(x,b[i])).reduce(A.sum);
const all=v.concat(v.map(p=>p.map(x=>A.product(x,n(-1)))));
const minus=(a,b)=>a.map((x,i)=>A.difference(x,b[i]));
const M=all.map(a=>all.map(b=>{let d=minus(a,b);return Number(A.format(dots(d,d))==='4')}));
const tab=(d,f)=>Array.from({length:d},(_,i)=>Array.from({length:d},(_,j)=>f(i,j)));
const I=d=>tab(d,(i,j)=>+(i===j));
const plus=(a,c)=>tab(a.length,(i,j)=>a[i][j]+(i===j?c:0));
const mul=(a,b)=>a.map(row=>b[0].map((_,j)=>row.reduce((s,x,i)=>s+x*b[i][j],0)));
const T=tab(6,(i,j)=>M[i][j]+M[i][j+6]),S=tab(6,(i,j)=>M[i][j]-M[i][j+6]);
let edges=0;
for(let i=0;i<12;i++){assert.equal(M[i].reduce((s,x)=>s+x),5);for(let j=i+1;j<12;j++)edges+=M[i][j]}
assert.equal(edges,30);
assert.deepEqual(T,tab(6,(i,j)=>Number(i!==j)));
for(let i=0;i<6;i++)for(let j=0;j<i;j++)assert.deepEqual(dots(v[i],v[j]),A.product(phi,n(S[i][j])));
assert.deepEqual(mul(S,S),plus(I(6),4));
const H=tab(12,(i,j)=>i%6!==j%6?0:i>=6&&j>=6?-1:1);
const K=tab(12,(i,j)=>i===j||i+6===j?1:0);
assert.deepEqual(mul(H,M),mul(tab(12,(i,j)=>i<6&&j<6?T[i][j]:i>=6&&j>=6?S[i-6][j-6]:0),H));
function det(a){
 // Bareiss elimination over exact integers, with row swaps.
 const d=a.length,b=a.map(r=>r.map(BigInt));let den=1n,sign=1n;
 for(let k=0;k<d-1;k++){
  if(b[k][k]===0n){let j=k+1;while(j<d&&!b[j][k])j++;if(j===d)return 0n;[b[j],b[k]]=[b[k],b[j]];sign=-sign}
  for(let i=k+1;i<d;i++)for(let j=k+1;j<d;j++){
   const x=b[i][j]*b[k][k]-b[i][k]*b[k][j];assert.equal(x%den,0n);b[i][j]=x/den
  }
  den=b[k][k];
 }
 return sign*b[d-1][d-1]
}
function rank(a,p){
 let b=a.map(row=>row.slice()),r=0,mod=x=>(x%p+p)%p;
 for(let j=0;j<a[0].length;j++){
  const pivot=b.findIndex((row,i)=>i>=r&&mod(row[j])!==0);if(pivot<0)continue;
  [b[pivot],b[r]]=[b[r],b[pivot]];
  for(let i=r+1;i<b.length;i++){let v=b[i][j];b[i]=b[i].map((x,k)=>mod(x*b[r][j]-v*b[r][k]))}r++
 }
 return r
}
assert.equal(det(T),-5n);assert.equal(det(S),-125n);assert.equal(det(M),625n);assert.equal(det(H),64n);
const primes=[2,3,5,7,11,13,17,19];
for(let c=0;c<=12;c++){
 const k=BigInt(c),m=plus(M,c);
 assert.equal(det(m),(k+5n)*(k-1n)**5n*(k*k-5n)**3n);
 for(const p of primes){
  assert.equal(rank(m,p)===12,det(m)%BigInt(p)!==0n);
  assert.equal(rank(mul(K,m),p),rank(m,p));
  if(c===0)assert.equal(rank(mul(H,m),p),p===2?6:p===5?8:12);
 }
}
const cap=require('../docs/assets/js/atg12.js');
assert.deepEqual(mul([[1,0],[1,-1]],[[1,1],[1,-1]]),[[1,1],[0,2]]);
for(const p of [2,3,5,7,11,13]){
 const f=cap.family(2,p);
 assert.deepEqual(f.ranks,[2,2,2]);assert.deepEqual(f.localRanks,[p===2?1:2,2,2]);
 assert.deepEqual(f.entries,[1,0,0,1,0,0,0,2]);
}
assert.deepEqual([2,3,5,7,11,13].map(p=>rank(mul(K,plus(M,4)),p)),[12,7,12,12,9,12]);
console.log('PASS the ATG-12 capstone at m=2, all six lesson primes and the c=4 redesign.');

// Exercise the actual one-file lesson with minimal document and drawing stubs.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../docs/labs/spherical-computer/index.html'),'utf8');
const ids=Array.from(html.matchAll(/ id="([^"]+)"/g),m=>m[1]);
assert.equal(ids.length,new Set(ids).size);
const context=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(obj,k)=>obj[k]??(()=>{})});
const makeElement=()=>({
 value:'',rows:[],setAttribute(k,v){this[k]=String(v)},getContext(){return context},
 add(){},replaceChildren(){this.rows=[]},
 insertRow(){
  const row={cells:[],insertCell(){const cell={cellIndex:this.cells.length};this.cells.push(cell);return cell}};
  this.rows.push(row);return row;
 }
});
const dom=Object.fromEntries(ids.map(k=>[k,makeElement()]));
const selectors={};
for(const k of ['path','step']){
 selectors['[data-'+k+']']=Array.from(html.matchAll(new RegExp('data-'+k+'="(.)"','g')),m=>({...makeElement(),dataset:{[k]:m[1]}}));
}
const sandbox={
 document:{getElementById:k=>dom[k],querySelectorAll:q=>selectors[q]},
 Option:class{},cancelAnimationFrame(){},window:{matchMedia:()=>({matches:false})},
 performance:{now:()=>0},requestAnimationFrame:cb=>cb(5000)
};
vm.createContext(sandbox);
const run=code=>vm.runInContext(code,sandbox,{timeout:5000});
run(html.split('<script>')[1].split('</script>')[0]);
const steps=selectors['[data-step]'];
assert.equal(steps.length,4);
for(let i=0;i<steps.length;i++){
 steps[i].onclick();
 assert.equal(dom.coverage.textContent,['49 / 49','49 / 49','2 / 4','4 / 4'][i]);
 assert.equal(dom.rank.textContent,i===2?1:2);
 assert.equal(dom.dock.textContent,i?'−X':'+X');
 assert.equal(dom.needle.textContent,i?'−Y':'+Z');
 dom.replay.onclick();
}
let rows=0;
for(const c of [0,1,2,4])for(const key of ['H','K']){
 dom.weight.value=String(c);dom.readout.value=key;dom.weight.onchange();
 const net=plus(M,c),meter=key==='H'?H:K;
 assert.equal(dom.graphRows.rows.length,6);
 const displayed=dom.graphRows.rows.map(r=>r.cells.map(cell=>Number(cell.textContent)));
 assert.deepEqual(displayed.map(r=>r[0]),[2,3,5,7,11,13]);
 for(const [p,...values] of displayed){
  assert.deepEqual(values,[net,meter,mul(meter,net)].map(m=>rank(m,p)));
  rows++;
 }
}
assert.equal(rows,48);
const state=()=>JSON.stringify(['x','y','p','feed','weight','readout','needle','coverage','plan','oneOut','twoOut','graphRows'].map(i=>[dom[i].value,dom[i].textContent,dom[i].rows]));
const before=state();
dom.validate.onclick();
assert.match(dom.checkOutput.textContent,/^PASS .*816 receiver cases.*12 single-meter losses.*30 exact edges.*48 \/ 48/);
assert.equal(state(),before);
run('adjacency[0][1]^=1');dom.validate.onclick();
assert.match(dom.checkOutput.textContent,/^CHECK FAILED .*Icosahedron/);
run('adjacency[0][1]^=1');dom.validate.onclick();
assert.equal(dom.checkOutput['data-state'],'ok');
dom.defaultGraph.onclick();assert.equal(dom.graphRows.rows[0].cells[3].textContent,6);
dom.reset.onclick();dom.swap.onclick();assert.equal(dom.one.textContent,'(0, 1)');
run('window.matchMedia=()=>({matches:true})');dom.replay.onclick();
assert.match(dom.prompt.textContent,/Reduced motion/);
console.log('PASS four presets, all 48 rank rows, non-destructive verification, edge error detection, reset, swap and reduced motion.');
