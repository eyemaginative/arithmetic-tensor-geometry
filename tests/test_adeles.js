'use strict';
const assert=require('node:assert/strict'),A=require('../docs/assets/js/atg07.js'),{q,str}=A;
let products=0,crts=0,approximations=0;
for(let n=-50;n<=50;n++)if(n)for(let d=1;d<=30;d++){assert.equal(str(A.product(q(n,d))),'1');products++;}
assert.deepEqual(A.profile(q(-12,35)).map(x=>[Number(x.p),x.v,str(x.norm)]),[[2,2,'1/4'],[3,1,'1/3'],[5,-1,'5'],[7,-1,'7']]);
assert.equal(str(A.pnorm(q(101,997),101)),'1/101');assert.equal(str(A.pnorm(q(101,997),997)),'997');
assert.throws(()=>A.product(q(0)));assert.throws(()=>A.pnorm(q(1),9));assert.equal(str(A.pnorm(q(0),3)),'0');
const t=A.tuple(q(2),q(1,4),q(1,3),1);assert.deepEqual(t.nonintegral,[2,3]);assert.equal(t.idele,true);assert.equal(str(t.normProduct),'24');
assert.equal(A.tuple(q(2),q(1,4),q(1,3),0).idele,false);assert.equal(A.tuple(q(0),q(0),q(0),0).diagonal,true);assert.equal(A.tuple(q(1),q(1),q(1),1).diagonal,true);
const nd=A.tuple(q(12),q(12),q(12),1);assert.equal(str(nd.normProduct),'1');assert.equal(nd.diagonal,false);assert.equal(A.tuple(q(1),q(0),q(1),1).idele,false);
for(const [m,n] of [[2,3],[4,9],[8,9],[5,7],[25,8]])for(let a=0;a<m;a++)for(let b=0;b<n;b++){const c=A.crt(a,m,b,n),r=Number(c.r);const brute=Array.from({length:m*n},(_,i)=>i).find(x=>x%m===a&&x%n===b);assert.equal(r,brute);assert.equal(Number(c.M),m*n);crts++;}
assert.equal(A.crt(-3,8,-5,9).r,13n);assert.throws(()=>A.crt(1,4,2,8));
for(let n=-7;n<=7;n++)for(let d=1;d<=7;d++)for(const k of [0,1,10,100,1000])for(const [a,b] of [[5,4],[0,0],[-1,-1]]){
 const t=A.approximation(q(n,d),k,a,b);assert.equal(t.d,1n+72n*BigInt(k));assert.equal((t.n%8n+8n)%8n,BigInt((a+8)%8));assert.equal((t.n%9n+9n)%9n,BigInt((b+9)%9));
 const err=t.n*BigInt(d)-BigInt(n)*t.d;assert.ok((err<0n?-err:err)<=36n*BigInt(d));assert.ok(t.error[0]*t.bound[1]<=t.bound[0]*t.error[1]);approximations++;
}
const v=A.approximation(q(1,2),10);assert.equal(str(v.value),'373/721');assert.equal(str(v.error),'25/1442');assert.equal(str(v.bound),'36/721');
console.log('PASS: '+products+' rational products; '+crts+' CRT cases independently brute-forced; '+approximations+' local/real approximation cases; tuple, zero, prime and invalid cases.');
