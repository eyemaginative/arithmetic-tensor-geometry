/* ATG-05 exact rational and quadratic-field operations; no dependencies. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.ATG05=api;
})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const D=[2,3,5,7], P=[2,3,5,7,11,13,17,19];
  const abs=n=>n<0n?-n:n;
  function gcd(a,b){a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function integer(n){if(typeof n==='bigint')return n;if(!Number.isSafeInteger(n))throw new TypeError('exact integer required');return BigInt(n);}
  function q(n,d=1){n=integer(n);d=integer(d);if(!d)throw new RangeError('zero denominator');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return Object.freeze([n/g,d/g]);}
  const add=(a,b)=>q(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
  const neg=a=>q(-a[0],a[1]), sub=(a,b)=>add(a,neg(b));
  const mul=(a,b)=>q(a[0]*b[0],a[1]*b[1]);
  const div=(a,b)=>q(a[0]*b[1],a[1]*b[0]);
  const str=a=>a[1]===1n?String(a[0]):a[0]+'/'+a[1];
  const approx=a=>Number(a[0])/Number(a[1]);
  function validate(d){if(!D.includes(d))throw new RangeError('unsupported radicand');}
  function z(d,a,b){validate(d);return Object.freeze({d,a:q(...a),b:q(...b)});}
  function same(a,b){if(a.d!==b.d)throw new RangeError('different fields');}
  function sum(a,b){same(a,b);return z(a.d,add(a.a,b.a),add(a.b,b.b));}
  function difference(a,b){same(a,b);return z(a.d,sub(a.a,b.a),sub(a.b,b.b));}
  function product(a,b){same(a,b);return z(a.d,add(mul(a.a,b.a),mul(q(a.d),mul(a.b,b.b))),add(mul(a.a,b.b),mul(a.b,b.a)));}
  const conjugate=a=>z(a.d,a.a,neg(a.b));
  const trace=a=>mul(q(2),a.a);
  const norm=a=>sub(mul(a.a,a.a),mul(q(a.d),mul(a.b,a.b)));
  function inverse(a){const n=norm(a);if(!n[0])throw new RangeError('zero has no inverse');return z(a.d,div(a.a,n),div(neg(a.b),n));}
  function quotient(a,b){same(a,b);return product(a,inverse(b));}
  const polynomial=a=>a.b[0]?[q(1),neg(trace(a)),norm(a)]:[q(1),neg(a.a)];
  function format(a){const b=a.b, radical='√'+a.d;if(!b[0])return str(a.a);let c=q(abs(b[0]),b[1]);let part=(c[0]===c[1]?'':str(c)+'·')+radical;return a.a[0]?str(a.a)+(b[0]<0n?' − ':' + ')+part:(b[0]<0n?'−':'')+part;}
  function conic(d,t){validate(d);const k=mul(q(d),mul(t,t)),den=sub(q(1),k);return z(d,div(add(q(1),k),den),div(mul(q(2),t),den));}
  function residues(d,p){validate(d);if(!P.includes(p))throw new RangeError('unsupported prime');const roots=[],points=[];for(let x=0;x<p;x++){if((x*x-d)%p===0)roots.push(x);for(let y=0;y<p;y++)if((x*x-d*y*y-1)%p===0)points.push([x,y]);}return {roots,points};}
  return Object.freeze({q,add,sub,mul,div,neg,str,approx,z,sum,difference,product,conjugate,trace,norm,inverse,quotient,polynomial,format,conic,residues});
});
