'use strict';
const assert = require('node:assert/strict');
const F = require('../docs/assets/js/atg02.js');
const a=[[1,2],[3,4]],b=[[2,0],[1,3]],expected=[[4,6],[10,12]];
assert.deepEqual(F.mul(a,b),expected);
assert.equal(F.det(expected),F.det(a)*F.det(b));
let gauges=0, maps=0;
for(let s=-5;s<=5;s++){
 assert.deepEqual(F.mul(F.mul(a,[[1,s],[0,1]]),F.mul([[1,-s],[0,1]],b)),expected);gauges++;
}
assert.deepEqual(F.flatten(F.d2(),0),[[1,0,0,0],[0,0,0,1]]);
assert.deepEqual(F.ranks(F.d2()),[2,2,2]);
const M=F.maps;
assert.deepEqual(F.transform(F.d2(),M.P,M.I,M.I),[1,0,0,0,0,0,0,0]);
assert.deepEqual(F.ranks(F.transform(F.d2(),M.P,M.I,M.I)),[1,1,1]);
assert.deepEqual(F.ranks(F.transform(F.d2(),M.Z,M.I,M.I)),[0,0,0]);
for(const x of Object.values(M))for(const y of Object.values(M))for(const z of Object.values(M)){
 const t=F.transform(F.d2(),x,y,z);
 const direct=Array.from({length:8},(_,n)=>[0,1].reduce((s,l)=>s+x[n>>2][l]*y[(n>>1)&1][l]*z[n&1][l],0));
 assert.deepEqual(t,direct);
 if([x,y,z].every(m=>F.det(m)!==0))assert.deepEqual(F.ranks(t),[2,2,2]);
 if([x,y,z].some(m=>F.rank2(m)===0))assert.deepEqual(t,Array(8).fill(0));
 assert.ok(F.ranks(t).every((r,i)=>r<=F.rank2([x,y,z][i])));maps++;
}
console.log(`PASS — matrix product, determinant, flattenings, projection, zero, ${gauges} shear cases and ${maps} map combinations`);
