/* ATG-06: exact integer/rational calculations with BigInt. */
(function(root,factory){
 const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG06=api;
})(typeof globalThis==='object'?globalThis:this,function(){
 'use strict';
 const P=[2,3,5,7],D=[1,2,3,5,7];
 const abs=n=>n<0n?-n:n;
 function prime(p){if(!P.includes(p))throw new RangeError('unsupported prime');return BigInt(p);}
 function depth(k){if(!Number.isSafeInteger(k)||k<1||k>6)throw new RangeError('precision must be 1 to 6');}
 function integer(n){if(typeof n==='bigint')return n;if(!Number.isSafeInteger(n))throw new TypeError('integer required');return BigInt(n);}
 function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;}
 function q(n,d=1n){n=integer(n);d=integer(d);if(!d)throw new RangeError('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return Object.freeze([n/g,d/g]);}
 const str=a=>a[1]===1n?String(a[0]):a[0]+'/'+a[1];
 const mod=(n,m)=>((n%m)+m)%m;
 function valuation(n,p){const b=prime(p);n=abs(integer(n));if(!n)return null;let v=0;while(n%b===0n){n/=b;v++;}return v;}
 function rationalVal(a,p){prime(p);a=q(...a);return a[0]===0n?null:valuation(a[0],p)-valuation(a[1],p);}
 function norm(a,p){const b=prime(p),v=rationalVal(a,p);return v===null?q(0):v>=0?q(1n,b**BigInt(v)):q(b**BigInt(-v));}
 const sub=(a,b)=>q(a[0]*b[1]-b[0]*a[1],a[1]*b[1]);
 const distance=(a,b,p)=>norm(sub(a,b),p);
 function digits(a,p,k){const b=prime(p);depth(k);a=q(...a);if(a[1]%b===0n)throw new RangeError('negative valuation: not a p-adic integer');
  let r=0n,place=1n;const result=[];
  for(let level=1;level<=k;level++){const m=place*b;let digit=0n;while(digit<b&&mod(a[1]*(r+digit*place)-a[0],m)!==0n)digit++;if(digit===b)throw new Error('no digit');r+=digit*place;result.push({level,modulus:m,residue:r,digit});place=m;}
  return result;
 }
 function groups(x,y,z,p,k){const b=prime(p);depth(k);const vals=[x,y,z].map(integer),rows=[];for(let level=0;level<=k;level++){
  const m=b**BigInt(level),g=new Map();vals.forEach((v,i)=>{const r=mod(v,m);if(!g.has(r))g.set(r,[]);g.get(r).push('XYZ'[i]);});rows.push([...g].sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0).map(([residue,names])=>({residue,names})));
 }return rows;}
 function lifts(d,p,k){const b=prime(p);depth(k);if(!D.includes(d))throw new RangeError('unsupported radicand');let roots=[0n],place=1n;const rows=[];
  for(let level=1;level<=k;level++){const m=place*b,next=[];for(const r of roots)for(let j=0n;j<b;j++){const t=r+j*place;if(mod(t*t-BigInt(d),m)===0n)next.push(t);}next.sort((a,b)=>a<b?-1:a>b?1:0);rows.push({level,modulus:m,roots:next});roots=next;place=m;}
  return rows;
 }
 return Object.freeze({q,str,mod,valuation,rationalVal,norm,distance,digits,groups,lifts});
});
