/* ATG-09: exact integer and rational arithmetic. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./atg07.js'):root.ATG07);if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG09=api;})(typeof globalThis==='object'?globalThis:this,function(A){
'use strict';
const {q,str,mag,mul,mod}=A,sub=(a,b)=>q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),abs=x=>x<0n?-x:x;
function int(x){if(typeof x==='bigint')return x;if(!Number.isSafeInteger(x))throw Error('Integer required');return BigInt(x);}
function prime(p){p=int(p);if(p<2n||A.factors(p).get(p)!==1)throw Error('Prime required');return p;}
function v(n,p){if(!n)return null;let j=0;while(n%p===0n){n/=p;j++;}return j;}
function norm(x,p){x=q(...x);if(!x[0])return q(0);const k=v(x[0],p)-v(x[1],p);return k>=0?q(1,p**BigInt(k)):q(p**BigInt(-k));}
function greater(a,b){return a[0]*b[1]>b[0]*a[1];}
function max(a,b){return greater(a,b)?a:b;}
function modulus(p,k){p=prime(p);k=int(k);if(k<1n)throw Error('Positive precision required');return p**k;}
function nearest(t,r,p,k){t=int(t);r=int(r);const m=modulus(p,k),lo=t-mod(t-r,m),hi=lo+m,tie=t-lo===hi-t,x=t-lo<=hi-t?lo:hi;return {modulus:m,residue:mod(r,m),lower:lo,upper:hi,nearest:x,error:abs(x-t),tie};}
function determinant(a,e,p,k){if(a.length!==4||e.length!==4)throw Error('Two four-entry matrices required');a=a.map(int);e=e.map(int);p=prime(p);k=int(k);const m=modulus(p,k),b=a.map((x,i)=>x+m*e[i]),det=x=>x[0]*x[3]-x[1]*x[2],da=det(a),db=det(b),va=v(da,p),vb=v(db,p);return {matrix:b,detA:da,detB:db,delta:db-da,valA:va,valB:vb,certificate:va!==null&&k>BigInt(va),stable:va===vb,congruent:(db-da)%m===0n};}
function inverse(a,h,d,p){p=prime(p);a=int(a);h=int(h);d=int(d);if(d<=0n)throw Error('Positive denominator required');const x=q(a,d),y=q(a+h,d),step=q(h,d),relative=a?norm(q(h,a),p):null,certificate=relative!==null&&greater(q(1),relative),ix=a?q(d,a):null,iy=a+h?q(d,a+h):null,change=ix&&iy?sub(iy,ix):null;return {x,y,realInput:mag(step),relative,certificate,realInverse:change?mag(change):null,localInverse:change?norm(change,p):null,normX:ix?norm(ix,p):null,normY:iy?norm(iy,p):null};}
function repeated(c,e,delta,p,n){p=prime(p);c=int(c);e=int(e);delta=int(delta);n=int(n);if(n<0n)throw Error('Nonnegative step count required');let real=abs(e),local=norm(q(e),p);const nc=norm(q(c),p),nd=norm(q(delta),p),rows=[];for(let j=0n;j<=n;j++){rows.push({j,e,real:abs(e),realBound:real,local:norm(q(e),p),localBound:local});e=c*e+delta;real=abs(c)*real+abs(delta);local=max(mul(nc,local),nd);}return rows;}
return Object.freeze({q,str,nearest,determinant,inverse,repeated});
});
