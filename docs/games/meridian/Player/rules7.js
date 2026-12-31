'use strict';
// Integer energy loads. One block consists of 2 amber, 1 ice and 1 orchid.
const Gate=(()=>{
 const mod=(x,p)=>((x%p)+p)%p;
 function make(n,a=[n,Math.ceil(n/2),Math.floor(n/2)]){
   return [a.slice(),[2*n-a[0],n-a[1],n-a[2]]];
 }
 function valid(w){
   if(!Array.isArray(w)||w.length!==2||!w.every(a=>Array.isArray(a)&&a.length===3&&a.every(x=>Number.isInteger(x)&&x>0)))return false;
   const [a,b]=w,n=a[1]+b[1];
   return a[0]+b[0]===2*n&&a[2]+b[2]===n&&a.reduce((x,y)=>x+y,0)===2*n;
 }
 function exchange(w,i,j){
   if(!valid(w)||i===j||![i,j].every(x=>[0,1,2].includes(x))||w[0][i]<2||w[1][j]<2)return null;
   const v=w.map(r=>r.slice()); v[0][i]--;v[0][j]++;v[1][j]--;v[1][i]++;
   return v;
 }
 function read(w,p){
   const rows=w.map(r=>r.map(x=>mod(x,p))),[a,b]=rows;
   const minors=[[0,1],[0,2],[1,2]].map(([i,j])=>mod(a[i]*b[j]-a[j]*b[i],p));
   const rank=minors.some(Boolean)?2:rows.flat().some(Boolean)?1:0;
   return {rows,minors,rank};
 }
 function options(n){
   const arr=[];
   for(let i=1;i<n;i++)for(let j=1;j<n;j++)arr.push(make(n,[2*n-i-j,i,j]));
   return arr;
 }
 const all=options(7);
 const law=(k)=>Number.isInteger(k)&&k>=0&&k<7&&all.every(([a,b])=>b.every((x,i)=>mod(x-k*a[i],7)===0));
 const sumA=waves=>[0,1,2].map(i=>waves.reduce((s,w)=>s+w[0][i],0));
 function check(s,waves,goal){
   const p=s===0?3:7, readings=waves.map(w=>read(w,p));
   const balanced=waves.length===(s===2?2:1)&&waves.every(valid)&&waves.flat(2).reduce((a,b)=>a+b,0)===28;
   const independent=readings.every(r=>r.rank===2);
   const match=s===0?readings[0].rows[0].every((x,i)=>x===[0,1,1][i])&&waves[0].flat().every(x=>x>=2):
     s===2?sumA(waves).every((v,i)=>v===goal[i]):true;
   return {p,readings,balanced,independent,match,success:balanced&&independent&&match};
 }
 // The station derives rewards from the submitted constructions, independent of the room UI.
 function cargo(text){
   if(typeof text!=='string'||!/^A [0-9]+ · [0-9]+ · [0-9]+$/.test(text))return null;
   const a=text.substring(2).split(' · ').map(Number);
   return a.every(v=>v<=14)&&check(0,[make(7,a)],null).success?a:null;
 }
 function receipt(id,proof,first){
   if(![0,1,2].includes(id)||!proof||!Array.isArray(proof.waves))return null;
   const w=proof.waves;
   if(w.length!==(id===2?2:1)||!Array.from(w).every(m=>valid(m)&&m.flat().length===6&&m.flat().every(v=>v<=14)))return null;
   const a=cargo(first);
   if(id&&!a)return null;
   const result=check(id,w,a);
   if(!result.balanced)return null;
   if(id===0&&result.success)return 'A '+w[0][0].join(' · ');
   if(id===1&&proof.observed===true&&result.readings[0].rank===1&&law(proof.k))return 'B = '+proof.k+' × A mod 7';
   if(id===2&&result.success)return w.map(m=>m.flat().reduce((x,y)=>x+y)).join(' + ')+' cells';
   return null;
 }
 // Basis Loft: act on a column over a prime field. The inverse uses the adjugate.
 function lens(entries,p){
   if(![2,3,5,7].includes(p)||!Array.isArray(entries)||entries.length!==4||!Array.from(entries).every(v=>Number.isInteger(v)&&Math.abs(v)<=100))throw Error('Unsupported matrix or field.');
   const [a,b,c,d]=entries.map(v=>mod(v,p)), det=mod(a*d-b*c,p);
   const rank=det?2:a||b||c||d?1:0;
   let inv=1;
   if(det)while(mod(inv*det,p)!==1)inv++;
   const inverse=det?[d,-b,-c,a].map(v=>mod(inv*v,p)):null;
   const send=([x,y])=>[mod(a*x+b*y,p),mod(c*x+d*y,p)];
   const stars=Array.from({length:p*p},(_,j)=>[j%p,Math.floor(j/p)]);
   const land=stars.map(send),count=new Set(land.map(String)).size;
   return {det,rank,inverse,send,stars,land,count};
 }
 // A static force-density model. Unit radius, equal rings. Axes x, y, z with y vertical.
 // Signed force density means axial force divided by current link length.
 function balance(angle,scale){
   if(!Number.isInteger(angle)||angle<105||angle>175||angle%5||
      !Number.isInteger(scale)||scale<6||scale>14)throw Error('Invalid seal setting');
   const nodes=[],members=[],residual=[];
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
     const a=(120*i+angle*j)*Math.PI/180;
     nodes.push([Math.cos(a),(j?1:-1)*121/161,Math.sin(a)]);residual.push([0,0,0])
   }
   function link(i,j,q){
     members.push([i,j,q]);
     for(let k=0;k<3;k++){
       const component=q*(nodes[j][k]-nodes[i][k]);
       residual[i][k]+=component;residual[j][k]-=component;
     }
   }
   for(let i=0;i<3;i++){
     link(i,i+3,-1);
     link(i,3+(i+2)%3,1);
     for(const start of [0,3])link(start+i,start+(i+1)%3,scale/(10*Math.sqrt(3)));
   }
   const peak=Math.max(...residual.map(v=>Math.hypot(...v)));
   return {nodes,members,residual,peak,balanced:peak<1e-10};
 }
 return {balance,receipt,cargo,lens,make,valid,exchange,read,options,law,sumA,check,all};
})();
if(typeof module!=='undefined')module.exports=Gate;
