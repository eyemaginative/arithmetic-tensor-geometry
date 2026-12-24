'use strict';
const assert=require('node:assert/strict'), G=require('../docs/assets/js/atg03.js');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<t, `${a} != ${b}`);
const tri=[[0,0],[1,0],[.5,Math.sqrt(3)/2]], square=[[0,0],[1,0],[1,1],[0,1]], segment=[[0,0],[2,0]];
const cases=[[tri,3],[square,4],[segment,4],[[[3,4]],0],[square.concat([[.5,.5],[0,0]]),4],[[[0,0],[1,0],[2,0]],4]];
let count=0;
for(const [p,P] of cases){
  near(G.perimeter(p),P);near(G.mean(p),P/Math.PI);near(G.normalized(p),P/2);near(G.sampled(p,512),P/Math.PI,3e-5);
  for(let k=0;k<36;k++){
    const t=k*Math.PI/18;
    near(G.width(p,t),G.support(p,t)+G.support(p,t+Math.PI));
    near(G.width(G.transform(p,1,0,3,-2),t),G.width(p,t));
    near(G.width(G.transform(p,1,.41),t),G.width(p,t-.41));
    for(const s of [0,.25,1,3]){
      const q=G.transform(p,s,.41,2,-4);
      near(G.normalized(q),s*P/2);
      near(G.price(q,8,2),s*P*3);
      count++;
    }
  }
}
assert.equal(G.hull(square.concat([[.5,.5],[0,0]])).length,4);
assert.equal(G.hull(segment.concat([[1,0]])).length,2);
assert.equal(G.hull([[3,4],[3,4]]).length,1);
for(const [x,y] of [[.5,Math.sqrt(3)/2],[0,0],[2,0],[-1,0],[.3,-.8]]){
  const p=[[0,0],[1,0],[x,y]], delta=(1+Math.hypot(x,y)+Math.hypot(1-x,y))/2;
  for(const d of [1,2,8,17])near(G.price(p,d,3),3*delta*Math.log2(d));
}
near(G.price(square,8,2),12);near(G.price(square,6),G.price(square,2)+G.price(square,3));assert.equal(G.price(square,1,3),0);
for(const f of [()=>G.hull([]),()=>G.width(square,NaN),()=>G.sampled(square,0),()=>G.transform(square,-1),()=>G.price(square,0),()=>G.price(square,2,1.5)])assert.throws(f,RangeError);
console.log(`PASS: ${cases.length} shape cases; ${count} scale/rotation/translation cases; support identities, quadrature, ATG-01 agreement, price and validation`);
