/* ATG-03: bounded floating-point planar geometry; no dependencies. */
(function(root){
'use strict';
function points(p){
  if(!Array.isArray(p)||!p.length||p.some(q=>!Array.isArray(q)||q.length!==2||q.some(v=>!Number.isFinite(v))))throw new RangeError('finite nonempty planar points required');
  return p;
}
function finite(...v){if(v.some(x=>!Number.isFinite(x)))throw new RangeError('finite parameters required');}
function projections(p,t){
  points(p);finite(t);
  let c=Math.cos(t),s=Math.sin(t);return p.map(([x,y])=>x*c+y*s);
}
function support(p,t){return Math.max(...projections(p,t));}
function width(p,t){let a=projections(p,t);return Math.max(...a)-Math.min(...a);}
function hull(p){
  let a=points(p).map(q=>q.slice()).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).filter((q,i,b)=>!i||q[0]!==b[i-1][0]||q[1]!==b[i-1][1]);
  if(a.length<2)return a;
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function chain(a){let r=[];for(let p of a){while(r.length>1&&cross(r[r.length-2],r[r.length-1],p)<=0)r.pop();r.push(p);}return r;}
  return chain(a).slice(0,-1).concat(chain(a.slice().reverse()).slice(0,-1));
}
function perimeter(p){let h=hull(p);return h.reduce((s,a,i)=>s+Math.hypot(a[0]-h[(i+1)%h.length][0],a[1]-h[(i+1)%h.length][1]),0);}
function mean(p){return perimeter(p)/Math.PI;}
function normalized(p){return perimeter(p)/2;}
function sampled(p,n){
  points(p);if(!Number.isSafeInteger(n)||n<1)throw new RangeError('positive integer samples required');
  return Array.from({length:n},(_,i)=>width(p,(i+.5)*Math.PI/n)).reduce((a,b)=>a+b,0)/n;
}
function transform(p,s=1,t=0,tx=0,ty=0){
  points(p);finite(s,t,tx,ty);if(s<0)throw new RangeError('nonnegative scale required');
  let c=Math.cos(t),q=Math.sin(t);return p.map(([x,y])=>[s*(x*c-y*q)+tx,s*(x*q+y*c)+ty]);
}
function price(p,d,n=1){
  if(!Number.isSafeInteger(d)||d<1||!Number.isSafeInteger(n)||n<1)throw new RangeError('positive integer dimension and copies required');
  return n*normalized(p)*Math.log2(d);
}
const api={projections,support,width,hull,perimeter,mean,normalized,sampled,transform,price};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ATG03=api;
})(typeof globalThis!=='undefined'?globalThis:this);
