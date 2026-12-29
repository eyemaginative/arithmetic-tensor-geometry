/* ATG-10 exact operation counts; the model is not wall-clock timing. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./atg07.js'):root.ATG07);if(typeof module==='object'&&module.exports)module.exports=api;else root.ATG10=api;})(typeof globalThis==='object'?globalThis:this,function(A){
'use strict';
const {q,str,mul}=A,add=(a,b)=>q(a[0]*b[1]+a[1]*b[0],a[1]*b[1]);
function int(x){if(typeof x==='bigint')return x;if(!Number.isSafeInteger(x))throw Error('Integer required');return BigInt(x);}
function matrix(xs){if(xs.length!==4)throw Error('Four entries required');return xs.map(int);}
function growth(n){n=int(n);if(n<1n)throw Error('Positive size required');return [1n,2n,3n].map(k=>[n**k,(2n*n)**k,2n**k]);}
function multiply(a,b){const [x,y,z,w]=matrix(a),[e,f,g,h]=matrix(b),ordinary=[x*e+y*g,x*f+y*h,z*e+w*g,z*f+w*h],products=[(x+w)*(e+h),(z+w)*e,x*(f-h),w*(g-e),(x+y)*h,(z-x)*(e+f),(y-w)*(g+h)],[u,v,r,s,t,j,k]=products,fast=[u+s-t+k,r+t,v+s,u-v+r+j];return {ordinary,fast,products,classicalMuls:8,classicalAdds:4,strassenMuls:7,strassenAdds:18};}
function counts(k){k=int(k);if(k<0n)throw Error('Nonnegative recursion depth required');const n=2n**k,cm=n**3n,ca=n*n*(n-1n),sm=7n**k,sa=6n*(7n**k-4n**k);return {n,cm,ca,sm,sa,ct:cm+ca,st:sm+sa};}
function bilinear(c,x,y){c=matrix(c);if(x.length!==2||y.length!==2)throw Error('Two vector coordinates required');x=x.map(int);y=y.map(int);const [a,b,d,e]=c,det=a*e-b*d,rank=det?2:c.some(v=>v!==0n)?1:0,terms=[];
 if(rank===2)terms.push([[q(a),q(d)],[q(1),q(0)]],[[q(b),q(e)],[q(0),q(1)]]);
 if(rank===1){const i=c.findIndex(v=>v!==0n),row=Math.floor(i/2),col=i%2;terms.push([[q(c[col]),q(c[2+col])],[q(c[2*row],c[i]),q(c[2*row+1],c[i])]]);}
 const dot=(u,v)=>u.reduce((s,t,i)=>add(s,mul(t,q(v[i]))),q(0)),products=terms.map(([u,v])=>mul(dot(u,x),dot(v,y))),reconstructed=products.reduce(add,q(0)),value=c.reduce((s,t,i)=>s+t*x[Math.floor(i/2)]*y[i%2],0n);return {rank,det,nonzero:c.filter(v=>v!==0n).length,terms,products,value,reconstructed};}
return Object.freeze({q,str,growth,multiply,counts,bilinear});
});
