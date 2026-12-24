'use strict';
const A=require('../docs/assets/js/atg06.js'),assert=require('node:assert/strict');
const q=A.q,ps=[2,3,5,7],ds=[1,2,3,5,7],cmp=(a,b)=>a[0]*b[1]>b[0]*a[1]?1:a[0]*b[1]<b[0]*a[1]?-1:0;
assert.equal(A.valuation(1000,2),3);assert.equal(A.valuation(-1000,2),3);assert.equal(A.valuation(0,2),null);
assert.deepEqual(A.norm(q(3,8),2),q(8));assert.deepEqual(A.distance(q(1),q(1001),2),q(1,8));assert.deepEqual(A.distance(q(3),q(3),7),q(0));
assert.deepEqual(A.digits(q(-1),2,5).map(r=>r.digit),[1n,1n,1n,1n,1n]);assert.equal(A.digits(q(1,3),2,5).at(-1).residue,11n);
assert.throws(()=>A.digits(q(1,2),2,5));assert.throws(()=>A.valuation(1,4));assert.throws(()=>A.digits(q(1),2,7));assert.throws(()=>A.lifts(4,2,6));assert.throws(()=>A.q(1,0));assert.throws(()=>A.q(1.2));
assert.deepEqual(A.lifts(2,7,3).map(r=>r.roots),[[3n,4n],[10n,39n],[108n,235n]]);
assert.deepEqual(A.lifts(5,5,3).map(r=>r.roots),[[0n],[],[]]);assert.deepEqual(A.lifts(1,2,3).at(-1).roots,[1n,3n,5n,7n]);
let products=0,triples=0,rationals=0,lifts=0,brute=0;
for(const p of ps){
 for(let a=-10;a<=10;a++)for(let b=-10;b<=10;b++){const x=A.norm(q(a),p),y=A.norm(q(b),p);assert.deepEqual(A.norm(q(a*b),p),q(x[0]*y[0],x[1]*y[1]));products++;}
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)for(let z=-4;z<=4;z++){const a=A.distance(q(x),q(y),p),b=A.distance(q(y),q(z),p),c=A.distance(q(x),q(z),p);assert.ok(cmp(c,cmp(a,b)>0?a:b)<=0);const sorted=[a,b,c].sort(cmp);assert.equal(cmp(sorted[1],sorted[2]),0);triples++;}
 for(let n=-10;n<=10;n++)for(let d=1;d<=9;d++){const a=q(n,d);if(a[1]%BigInt(p)===0n){assert.throws(()=>A.digits(a,p,5));}else{let prev=0n;for(const r of A.digits(a,p,5)){assert.equal(r.residue,prev+r.digit*(r.modulus/BigInt(p)));assert.ok(r.residue>=0n&&r.residue<r.modulus);assert.ok(r.digit>=0n&&r.digit<BigInt(p));assert.equal(A.mod(a[1]*r.residue-a[0],r.modulus),0n);prev=r.residue;}}rationals++;}
 for(const d of ds)for(const r of A.lifts(d,p,6)){const expected=[];for(let x=0n;x<r.modulus;x++){if((x*x-BigInt(d))%r.modulus===0n)expected.push(x);brute++;}assert.deepEqual(r.roots,expected);lifts++;}
 for(const [x,y,z] of [[0,8,12],[-1,7,15],[1,1,1],[-10,-11,-12]]){const rows=A.groups(x,y,z,p,6);for(let k=1;k<rows.length;k++)for(const g of rows[k]){const parent=rows[k-1].find(r=>r.residue===g.residue%(BigInt(p)**BigInt(k-1)));assert.ok(g.names.every(n=>parent.names.includes(n)));}}
}
console.log('PASS: '+products+' multiplicative norm cases, '+triples+' ultrametric triples, '+rationals+' rational digit cases, '+lifts+' root-lifting levels compared with '+brute+' independently enumerated residues');
