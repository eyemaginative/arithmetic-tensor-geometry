/* ATG-08: exact finite experiments, reusing the accepted rational core. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./atg07.js'):root.ATG07);if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG08=api;})(typeof globalThis==='object'?globalThis:this,function(A){
'use strict';
const {q,str,mul,mag,profile,pnorm,mod}=A,abs=x=>x<0n?-x:x;
function int(x){if(typeof x==='bigint')return x;if(!Number.isSafeInteger(x))throw Error('Integer required');return BigInt(x);}
function prime(p){p=int(p);if(p<2n||A.factors(p).get(p)!==1)throw Error('Prime required');return p;}
function gcd(a,b){a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;}
function inv(a,p){let v=1n;for(let n=p-2n;n;){if(n%2n)v=v*a%p;a=a*a%p;n/=2n;}return v;}
function residue(x,p){p=prime(p);x=q(...x);if(x[1]%p===0n)throw Error('Coefficient not p-integral');return mod(mod(x[0],p)*inv(mod(x[1],p),p),p);}
function rank2(rows,p=null){const [a,b]=rows;if(p!==null)p=prime(p);const nz=x=>p===null?x!==0n:mod(x,p)!==0n;if(![...a,...b].some(nz))return 0;for(let j=0;j<a.length;j++)for(let k=j+1;k<a.length;k++)if(nz(a[j]*b[k]-a[k]*b[j]))return 2;return 1;}
function matrix(xs,d,p){if(xs.length!==4)throw Error('Four coefficients required');xs=xs.map(int);d=int(d);p=prime(p);if(d<=0n)throw Error('Positive denominator required');const cells=xs.map(x=>q(x,d)),det=q(xs[0]*xs[3]-xs[1]*xs[2],d*d),rank=rank2([xs.slice(0,2),xs.slice(2)]),integral=cells.every(x=>x[1]%p!==0n),reduced=integral?cells.map(x=>residue(x,p)):null;return {cells,det,rank,integral,reduced,localRank:integral?rank2([reduced.slice(0,2),reduced.slice(2)],p):null,detNorm:pnorm(det,p)};}
function flattenings(xs){if(xs.length!==8)throw Error('Eight coefficients required');xs=xs.map(int);return [0,1,2].map(axis=>[0,1].map(r=>xs.filter((v,i)=>((i>>(2-axis))&1)===r)));}
function cuts(xs,p){p=prime(p);const f=flattenings(xs);return {ranks:f.map(x=>rank2(x)),localRanks:f.map(x=>rank2(x,p)),reduced:xs.map(x=>mod(int(x),p)),flattenings:f};}
function height(xs,s){if(!xs.length)throw Error('Nonempty coefficient vector required');xs=xs.map(int);s=q(...s);if(!s[0]||!xs.some(x=>x!==0n))return null;const g=xs.reduce(gcd,0n),primitive=xs.map(x=>x/g),content=mul(s,q(g)),real=mul(mag(s),q(xs.map(abs).reduce((a,b)=>a>b?a:b))),places=profile(content),finite=places.reduce((v,r)=>mul(v,r.norm),q(1)),height=mul(real,finite);return {content,primitive,real,places,finite,height};}
function errors(m,e,p,k,tol=q(1,10)){m=int(m);e=int(e);p=prime(p);k=int(k);tol=q(...tol);if(m<=0n||k<1n||tol[0]<0n)throw Error('Positive scale and precision; nonnegative tolerance required');const relativeSquared=q(e*e,2n*m*m),localNorm=pnorm(q(e),p),modulus=p**k,realOK=e*e*tol[1]**2n<=2n*m*m*tol[0]**2n,localOK=e%modulus===0n;return {relativeSquared,localNorm,modulus,realOK,localOK,both:realOK&&localOK};}
return Object.freeze({q,str,residue,matrix,flattenings,cuts,height,errors});
});
