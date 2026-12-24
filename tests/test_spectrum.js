'use strict';
const assert=require('node:assert/strict'),S=require('../docs/assets/js/atg04.js');
assert.deepEqual(S.diagonal(2,3,4),[5n,6n,16n]);
assert.deepEqual(S.profile([1,1,1,8]),[8n,8n,8n]);
assert.deepEqual(S.bounds([2,2,2,1]),{rank:[4n,8n],subrank:[1n,4n]});
assert.deepEqual(S.sumProfile([2,1,1,1],[1,2,1,1]),[4n,3n,3n]);
assert.deepEqual(S.productProfile([2,1,1,1],[1,2,1,1]),[4n,2n,2n]);
assert.deepEqual(S.compare([2,1,1,1],[1,1,1,2]),[[2n,2n,true],[2n,2n,true],[1n,2n,false]]);
assert.equal(S.rate([1,1,1,2],[1,1,1,4]),.5);
assert.equal(S.rate([2,1,1,1],[1,1,1,2]),0);
assert.equal(S.rate([2,1,1,1],[1,1,1,1]),Infinity);
let profiles=0,comparisons=0;
for(let a=1;a<=3;a++)for(let b=1;b<=3;b++)for(let c=1;c<=3;c++)for(let g=1;g<=3;g++){
 let v=[a,b,c,g];assert.deepEqual(S.profile(v),S.explicitProfile(v));profiles++;
 let q=S.bounds(v);assert.ok(q.subrank[0]<=q.subrank[1]&&q.subrank[1]<=q.rank[0]&&q.rank[0]<=q.rank[1]);
 for(let m=1;m<=5;m++)for(let n=1;n<=5;n++){
  const target=[g,c,b,a],p=S.profile(v),t=S.explicitProfile(target);
  assert.deepEqual(S.compare(v,target,m,n),p.map((r,i)=>[r**BigInt(m),t[i]**BigInt(n),r**BigInt(m)>=t[i]**BigInt(n)]));comparisons++;
 }
}
assert.deepEqual(S.compare([1,1,1,8],[1,1,1,4],12,18),Array(3).fill([68719476736n,68719476736n,true]));
for(let f of [()=>S.profile([1,2,3]),()=>S.profile([1,2,3,0]),()=>S.diagonal(1.5,1),()=>S.compare([1,1,1,1],[1,1,1,1],0,1)])assert.throws(f,RangeError);
console.log(`PASS: ${profiles} explicit row-support profiles, ${comparisons} exact power comparisons, rank/subrank bounds, spectrum operations and validation`);
