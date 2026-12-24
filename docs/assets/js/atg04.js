/* ATG-04: exact bounded-dimension cut profiles and BigInt copy comparisons. */
(function(root){
'use strict';
function positive(...v){if(v.some(x=>!Number.isSafeInteger(x)||x<1))throw new RangeError('positive integer dimensions and counts required');}
function dims(v){if(!Array.isArray(v)||v.length!==4)throw new RangeError('four wire dimensions required');positive(...v);return v;}
function diagonal(a,b,n=1){positive(a,b,n);return [BigInt(a)+BigInt(b),BigInt(a)*BigInt(b),BigInt(a)**BigInt(n)];}
function profile(v){let[a,b,c,g]=dims(v).map(BigInt);return[a*b*g,a*c*g,b*c*g];}
function bounds(v){
  let[a,b,c,g]=dims(v).map(BigInt),r=profile(v);
  return {rank:[r.reduce((x,y)=>x>y?x:y),a*b*c*g],subrank:[g,r.reduce((x,y)=>x<y?x:y)]};
}
function sumProfile(a,b){let p=profile(a),q=profile(b);return p.map((v,i)=>v+q[i]);}
function productProfile(a,b){let p=profile(a),q=profile(b);return p.map((v,i)=>v*q[i]);}
function compare(a,b,m=1,n=1){positive(m,n);let p=profile(a),q=profile(b);return p.map((v,i)=>{let x=v**BigInt(m),y=q[i]**BigInt(n);return[x,y,x>=y];});}
function rate(a,b){let p=profile(a),q=profile(b);return Math.min(...q.map((v,i)=>v===1n?Infinity:Math.log2(Number(p[i]))/Math.log2(Number(v))));}
function explicitProfile(v){
 const[a,b,c,g]=dims(v),supports=Array.from({length:3},()=>new Map());
 for(let i=0;i<a;i++)for(let j=0;j<b;j++)for(let k=0;k<c;k++)for(let l=0;l<g;l++){
  const row=[[i,j,l],[i,k,l],[j,k,l]];
  for(let cut=0;cut<3;cut++){
   const key=JSON.stringify(row[cut]),col=JSON.stringify(row.filter((_,i)=>i!==cut));
   if(!supports[cut].has(key))supports[cut].set(key,new Set());
   supports[cut].get(key).add(col);
  }
 }
 return supports.map(rows=>{let seen=new Set();for(const s of rows.values())for(const c of s){if(seen.has(c))throw Error('non-disjoint row supports');seen.add(c);}return BigInt(rows.size);});
}
let api={diagonal,profile,bounds,sumProfile,productProfile,compare,rate,explicitProfile};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ATG04=api;
})(typeof globalThis!=='undefined'?globalThis:this);
