'use strict';
const assert=require('node:assert/strict'),A=require('../docs/assets/js/atg10.js'),range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const q=A.q,add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]);
let g=0,m=0,r=0,b=0;
for(let n=1;n<=64;n++){const z=A.growth(n);for(let i=0;i<3;i++){assert.equal(z[i][0],BigInt(n**(i+1)));assert.equal(z[i][1],BigInt((2*n)**(i+1)));assert.equal(z[i][2],2n**BigInt(i+1));}g++;}
function* vectors(v,n){if(!n){yield [];return;}for(const a of v)for(const rest of vectors(v,n-1))yield [a,...rest];}
for(const flat of vectors([-1,0,1],8)){const a=flat.slice(0,4),b=flat.slice(4),z=A.multiply(a,b);const expected=[0,1,2,3].map(i=>BigInt(a[2*Math.floor(i/2)]*b[i%2]+a[2*Math.floor(i/2)+1]*b[2+i%2]));assert.deepEqual(z.ordinary,expected);assert.deepEqual(z.fast,expected);m++;}
let sm=1n,sa=0n;
for(let k=0;k<=12;k++){const z=A.counts(k);assert.equal(z.sm,sm);assert.equal(z.sa,sa);assert.equal(z.cm,z.n**3n);assert.equal(z.ca,z.n*z.n*(z.n-1n));sm*=7n;sa=sa*7n+18n*z.n*z.n;r++;}
for(const c of vectors([-2,-1,0,1,2],4))for(const [x,y] of [[[2,3],[4,5]],[[-1,2],[0,3]],[[0,0],[2,-3]]]){const z=A.bilinear(c,x,y);assert.equal(z.terms.length,z.rank);const recovery=c.map((v,i)=>z.terms.reduce((s,[u,vv])=>add(s,mul(u[Math.floor(i/2)],vv[i%2])),q(0)));assert.deepEqual(recovery,c.map(v=>q(v)));const expected=BigInt(x[0]*(c[0]*y[0]+c[1]*y[1])+x[1]*(c[2]*y[0]+c[3]*y[1]));assert.equal(z.value,expected);assert.deepEqual(z.reconstructed,q(expected));const det=c[0]*c[3]-c[1]*c[2];assert.equal(z.rank,det?2:c.some(Boolean)?1:0);b++;}
assert.deepEqual(A.multiply([1,2,3,4],[5,6,7,8]).fast,[19n,22n,43n,50n]);assert.equal(A.counts(10).st,1971035287n);
assert.throws(()=>A.growth(0));assert.throws(()=>A.multiply([1],[1]));assert.throws(()=>A.counts(-1));assert.throws(()=>A.bilinear([1,2,3,4],[1],[1,2]));
console.log('PASS: '+[g,m,r,b].join(', ')+' growth, matrix, recursive-count and bilinear cases; validation and exact reconstruction.');
