/* ATG-07 exact finite demonstrations; BigInt rational arithmetic. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG07=api;})(typeof globalThis==='object'?globalThis:this,function(){
'use strict';
const abs=n=>n<0n?-n:n;
function integer(n){if(typeof n==='bigint')return n;if(!Number.isSafeInteger(n))throw new TypeError('integer required');return BigInt(n);}
function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;}
function q(n,d=1n){n=integer(n);d=integer(d);if(!d)throw new RangeError('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return Object.freeze([n/g,d/g]);}
const str=a=>a[1]===1n?String(a[0]):a[0]+'/'+a[1],mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]),sub=(a,b)=>q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),mag=a=>q(abs(a[0]),a[1]),eq=(a,b)=>a[0]===b[0]&&a[1]===b[1],mod=(a,m)=>((a%m)+m)%m;
function factors(n){n=integer(n);if(n<1n)throw new RangeError('positive integer required');const r=new Map();let p=2n;while(p*p<=n){while(n%p===0n){r.set(p,(r.get(p)||0)+1);n/=p;}p=p===2n?3n:p+2n;}if(n>1n)r.set(n,1);return r;}
function profile(a){a=q(...a);if(!a[0])throw new RangeError('product formula requires nonzero rational');const n=factors(abs(a[0])),d=factors(a[1]),ps=[...new Set([...n.keys(),...d.keys()])].sort((a,b)=>a<b?-1:a>b?1:0);
return ps.map(p=>{const v=(n.get(p)||0)-(d.get(p)||0),m=p**BigInt(Math.abs(v));return {p,v,norm:v>=0?q(1n,m):q(m)};});}
function pnorm(a,p){a=q(...a);p=integer(p);if(p<2n||factors(p).get(p)!==1)throw new RangeError('prime required');if(!a[0])return q(0);return profile(a).find(r=>r.p===p)?.norm||q(1);}
function product(a){let v=mag(a);for(const row of profile(a))v=mul(v,row.norm);return v;}
function tuple(real,at2,at3,tail){real=q(...real);at2=q(...at2);at3=q(...at3);if(tail!==0&&tail!==1)throw new RangeError('tail 0 or 1');const n2=pnorm(at2,2),n3=pnorm(at3,3),idele=Boolean(tail&&real[0]&&at2[0]&&at3[0]);return {n2,n3,nonintegral:[...(n2[0]>n2[1]?[2]:[]),...(n3[0]>n3[1]?[3]:[])],idele,diagonal:[real,at2,at3].every(x=>eq(x,q(tail))),normProduct:idele?mul(mul(mag(real),n2),n3):null};}
function inverse(a,m){let r=m,s=mod(a,m),u=0n,v=1n;while(s){const j=r/s;[r,s]=[s,r-j*s];[u,v]=[v,u-j*v];}if(r!==1n)throw new RangeError('not invertible');return mod(u,m);}
function crt(a,m,b,n){[a,m,b,n]=[a,m,b,n].map(integer);if(m<2n||n<2n||gcd(m,n)!==1n)throw new RangeError('coprime moduli >=2 required');const step=mod((b-a)*inverse(m,n),n);return {r:mod(a+m*step,m*n),M:m*n,inverse:inverse(m,n),step};}
function floorDiv(a,b){let n=a/b;if(a%b<0n)n--;return n;}
function approximation(target,k,a=5,b=4){target=q(...target);k=integer(k);if(k<0n)throw new RangeError('nonnegative multiplier required');const {r,M}=crt(a,8,b,9),d=1n+M*k,numer=target[0]*d-r*target[1],denom=M*target[1],j=floorDiv(2n*numer+denom,2n*denom),n=r+M*j,value=q(n,d);return {n,d,value,error:mag(sub(value,target)),bound:q(M,2n*d),residue8:mod(n*inverse(d,8n),8n),residue9:mod(n*inverse(d,9n),9n)};}
return Object.freeze({q,str,mag,mul,eq,mod,factors,profile,pnorm,product,tuple,crt,approximation});
});
