/* Finite calculations and numerical eta continuation; no dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG11=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function integer(x,lo,hi){if(!Number.isInteger(x)||x<lo||x>hi)throw Error('Integer required ('+lo+' to '+hi+').');return x;}
function sum(xs){let s=0,c=0;for(const x of xs){const y=x-c,t=s+y;c=(t-s)-y;s=t;}return s;}
const range=n=>Array.from({length:n},(_,i)=>i);
function zetaSum(s,n){integer(s,2,6);integer(n,1,1000);const partial=sum(range(n).map(i=>(i+1)**(-s))),low=(n+1)**(1-s)/(s-1),high=n**(1-s)/(s-1);return {partial,tailLow:low,tailHigh:high,lower:partial+low,upper:partial+high};}
function primes(limit){integer(limit,2,200);return range(limit-1).map(i=>i+2).filter(p=>{for(let d=2;d*d<=p;d++)if(p%d===0)return false;return true;});}
function primeProduct(s,limit){integer(s,2,6);const ps=primes(limit),product=ps.reduce((a,p)=>a/(1-p**(-s)),1),tail=limit**(1-s)/(s-1);return {primes:ps,product,tail,upper:product+tail,partial:zetaSum(s,limit).partial};}
function character(q,n){if(![3,4].includes(q)||!Number.isSafeInteger(n))throw Error('Modulus 3 or 4 and integer n required.');const r=((n%q)+q)%q;return (q===3?[0,1,-1]:[0,1,0,-1])[r];}
function dirichletL(q,s,blocks){character(q,0);integer(s,1,6);integer(blocks,1,200);const partial=sum(range(blocks).map(j=>(q*j+1)**(-s)-(q*j+q-1)**(-s))),bound=(q*blocks+1)**(-s);return {partial,tailBound:bound,upper:partial+bound,reference:s===1?(q===3?Math.PI/(3*Math.sqrt(3)):Math.PI/4):null,residues:range(q).map(n=>character(q,n))};}
const abs=z=>Math.hypot(...z), sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
function complexZeta(sigma,t,depth=64){if(!Number.isFinite(sigma)||!Number.isFinite(t)||sigma<.1||sigma>.9||t<0||t>25||![24,32,48,64].includes(depth))throw Error('Require sigma 0.1–0.9, t 0–25 and a supported depth.');let row=range(depth).map(i=>{const l=Math.log(i+1),a=Math.exp(-sigma*l);return [a*Math.cos(t*l),-a*Math.sin(t*l)];}),re=0,im=0;
for(let k=0;k<depth;k++){const w=2**(-k-1);re+=row[0][0]*w;im+=row[0][1]*w;row=row.slice(1).map((v,i)=>sub(row[i],v));}
const a=2**(1-sigma),d=[1-a*Math.cos(t*Math.LN2),a*Math.sin(t*Math.LN2)],den=d[0]**2+d[1]**2;return [(re*d[0]+im*d[1])/den,(im*d[0]-re*d[1])/den];}
function criticalProbe(sigma,t,depth=64){const value=complexZeta(sigma,t,depth),coarse={32:24,48:32,64:48}[depth];return {value,magnitude:abs(value),change:coarse?abs(sub(value,complexZeta(sigma,t,coarse))):null,samples:range(17).map(i=>[(i+2)/20,abs(complexZeta((i+2)/20,t,depth))])};}
return {zetaSum,primes,primeProduct,character,dirichletL,complexZeta,criticalProbe};
});
