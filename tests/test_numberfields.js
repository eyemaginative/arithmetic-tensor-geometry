'use strict';
const A=require('../docs/assets/js/atg05.js'),assert=require('node:assert/strict');
const Z=(d,a,b,m=1,n=1)=>A.z(d,A.q(a,m),A.q(b,n));
const a=Z(2,1,1),b=Z(2,1,-1);
assert.deepEqual(A.sum(a,b),Z(2,2,0));assert.deepEqual(A.difference(a,b),Z(2,0,2));
assert.deepEqual(A.product(a,b),Z(2,-1,0));assert.deepEqual(A.quotient(a,b),Z(2,-3,-2));
assert.deepEqual(A.inverse(a),Z(2,-1,1));
assert.throws(()=>A.inverse(Z(2,0,0)));assert.throws(()=>A.sum(a,Z(3,1,1)));
assert.throws(()=>A.q(1,0));assert.throws(()=>A.q(0.5));assert.throws(()=>Z(4,1,1));assert.throws(()=>A.residues(2,9));
assert.deepEqual(A.q(10,-20),A.q(-1,2));
assert.deepEqual(A.polynomial(Z(5,1,1,2,2)),[A.q(1),A.q(-1),A.q(-1)]);
assert.deepEqual(A.polynomial(Z(5,1,0,2)),[A.q(1),A.q(-1,2)]);
assert.deepEqual(A.conic(2,A.q(1,2)),Z(2,3,2));assert.deepEqual(A.conic(2,A.q(1,3)),Z(2,11,6,7,7));
let pairs=0,conics=0,fields=0;
for(const d of [2,3,5,7]){
 const vals=[];for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)vals.push(Z(d,a,b,2,3));
 for(const a of vals){
  assert.deepEqual(A.product(a,A.conjugate(a)),A.z(d,A.norm(a),A.q(0)));
  assert.deepEqual(A.sum(a,A.conjugate(a)),A.z(d,A.trace(a),A.q(0)));
  if(A.norm(a)[0])assert.deepEqual(A.product(a,A.inverse(a)),Z(d,1,0));
  for(const b of vals){assert.deepEqual(A.norm(A.product(a,b)),A.mul(A.norm(a),A.norm(b)));assert.deepEqual(A.conjugate(A.product(a,b)),A.product(A.conjugate(a),A.conjugate(b)));pairs++;}
 }
 for(let t=-8;t<=8;t++)for(let m=1;m<=8;m++){const slope=A.q(t,m),z=A.conic(d,slope);assert.deepEqual(A.norm(z),A.q(1));assert.deepEqual(z.b,A.mul(slope,A.add(z.a,A.q(1))));conics++;}
 for(const p of [2,3,5,7,11,13,17,19]){
  const r=A.residues(d,p);const roots=[],points=[];for(let x=0;x<p;x++){if((x*x-d)%p===0)roots.push(x);for(let y=0;y<p;y++)if(((x*x-d*y*y-1)%p+p)%p===0)points.push([x,y]);}
  assert.deepEqual(r,{roots,points});if(p!==2&&d%p!==0)assert.equal(points.length,roots.length?p-1:p+1);fields++;
 }
}
console.log('PASS: '+pairs+' exact field pairs, '+conics+' conic points, '+fields+' residue cases, examples and validation');
