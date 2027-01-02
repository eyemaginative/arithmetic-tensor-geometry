// Meridian • engraved geometric editions. Build the sculpture and the plate from stable room IDs.
'use strict';
const Prints=(()=>{
 const tau=2*Math.PI,{sin,cos}=Math;
 const ramps=[null,['#5cfff0','#79b9ff'],['#ffbb5e','#ffe0a4'],['#ff816c','#a2eafa'],['#66e6ff','#ffad4d'],['#db92ff','#65effd'],['#6ffdd1','#cf9afe'],['#67e7f7','#ffa951'],['#6cbfff','#ffb65a'],['#fc9855','#77fbea'],['#83eaff','#ffa06b'],['#71ffe1','#f691d8'],['#ff9758','#6dfff8'],['#65fff2','#df97ff'],['#ffc763','#45fcdc']];
 const family=['','Shared diagonals','Shadow prism','Relay lattice','Conjugate orbits','Branch fan','Triple measure','Tension prism','Index wheel','Product circuit','Deep sky survey','Recovery array','Star switchyard','Antipode relay','Golden network'];
 const rareSet=new Set('1-3 2-5 3-3 3-7 3-14 3-20 4-2 4-4 4-9 4-12 5-6 5-11 5-14 6-6 6-10 6-14 7-2 7-3 8-1 8-4 9-3 9-5 9-6 10-4 10-5 10-6 11-3 11-5 11-6 12-3 12-5 12-6 13-0 13-4 13-5 13-6 14-3 14-5 14-6'.split(' '));
 function catalog(world){
   return world.groups.flat().filter(r=>r.list!=='Studio'||r.key==='7-3'||r.key==='9-6'||r.key==='10-6'||r.key==='11-6'||r.key==='12-6'||r.key==='13-6'||r.key==='14-6').map((r,i)=>({...r,edition:i+1,rare:rareSet.has(r.key),name:r.key==='7-3'?'Balance the Prism':r.name,kind:r.key==='9-6'?'Spherical octant':family[r.wing]}))
 }
 function geometry(w,k){
  const V=[],E=[],F=[],put=(x,y,z=0,sz=.049,c=0)=>V.push([x,y,z,sz,c])-1;
  const v=(a,r,z=0,s=.05,c=0)=>put(cos(a)*r,sin(a)*r,z,s,c);
  const edge=(i,j,m=0,size=1)=>E.push([i,j,m,size]);
  function band(n,r,z=0,a=0,jewel=.05,c=0){
   return Array.from({length:n},(_,j)=>v(j*tau/n+a,r,z,jewel,c))
  }
  const loop=(a,c=0,s=1)=>a.forEach((i,j)=>edge(i,a[(j+1)%a.length],c,s));
  const star=put(0,0,0,.113,1),off=k*.28;
  if(w===1){
    for(let i=0;i<8;i++)put((i&1?.54:-.54),(i&2?.54:-.54),(i&4?.54:-.54),i===0||i===7?.09:.05,i===0||i===7?1:0);
    for(let i=0;i<8;i++)for(const b of [1,2,4])if(!(i&b))edge(i+1,i+b+1,2,1.4);
    edge(1,8,0,2.2);
    let a=band(4,.49,0,0,.058,0);loop(a,1);for(let s of [-1,1]){let p=put(0,0,.5*s);a.forEach((j,i)=>{edge(j,p);F.push([j,a[(i+1)%4],p,i%2])})}
    if(k>0)edge(1+k,8-k,1,2);
  }else if(w===2){
    const l=band(3,.78,-.46,-tau/4,.071,0),r=band(3,.78,.46,-tau/4,.074,1);loop(l,0,1.7);loop(r,1,1.7);
    l.forEach((a,i)=>{edge(a,r[i],2,2);F.push([a,l[(i+1)%3],r[(i+1)%3],i%2])});
    for(let i=-2;i<3;i++)edge(put(-.9,i*.16,.15,0),put(.9,i*.16,.15,0),1,.54);
    for(let i=0;i<(k===3?2:1);i++)edge(v(off+i*tau/4,.97),v(off+i*tau/4+Math.PI,.97),0,1.6)
  }else if(w===3){
    const a=band(5,.77,.38,.33+off,.058),b=band(5,.77,-.38,.33+off+tau/10,.051,1);
    const u=put(0,0,.92,.08,1),d=put(0,0,-.92,.08,1);loop(a,2);loop(b,2);
    a.forEach((p,j)=>{edge(p,b[j],0,1.2);edge(p,b[(j+4)%5]);edge(u,p,1);edge(d,b[j],1);F.push([u,p,a[(j+1)%5],j%2])});
    const links=band(3,.49,.55,-tau/4,.09,1);loop(links,1,1.9);
    links.forEach((p,j)=>{edge(p,a[(j+k)%5],0,2.2);if(k>>j&1)edge(p,b[(j*2+k)%5],2,1.8)});
  }else if(w===4){
    for(let j of [0,1]){
     const p=.54*(j?1:-1),a=[put(p,p,p,.083,j),put(-p,-p,p,.083,j),put(p,-p,-p,.083,j),put(-p,p,-p,.083,j)];
     for(let i=0;i<4;i++){for(let h=i+1;h<4;h++)edge(a[i],a[h],j,1.75);F.push([...a.filter((_,l)=>l!==i),j])}
     const b=band(28,.32,p*.35,0,0,j);b.forEach(i=>V[i][0]+=p);loop(b,j,.68);
     edge(put(p,0,.25,.12,j),v(off+j*Math.PI,.75,.45),j,1.35)
    }
  }else if(w===5){
    const n=[3,3,2,2,7,2,2,5,3,5,3,5,3,2,7,3,2,3][k];
    for(let i=0;i<n;i++){
      const a=i*tau/n-.6+k*.063,b=v(a,.41,.18,.064,1);edge(star,b,2,2.5);
      for(let j=0;j<n;j++){
       const t=(j-(n-1)/2)/(n-1),dir=a+t*3.95/n;
       const q=v(dir,.79+t*t*.36,-.12+.32*t,n>4?.038:.057,(i+j+k)%2?1:0);edge(b,q,0,1.6);
       if((k+i+j)%n===0)edge(q,v(dir+.075,.94,.09,.039,1),2)
      }
    }
  }else if(w===6){
    for(let i=0;i<3;i++){
     const n=[8,9,12][i],a=[];
     for(let j=0;j<n;j++){
      const t=tau*j/n+off,r=.77+i*.05,u=r*Math.cos(t),v=r*Math.sin(t);
      const p=put(i===0?0:u,i===2?0:v,i===0?u:i===2?v:0,j===k%n?.089:.042,i%2);
      a.push(p);if(!(j%3))edge(star,p,i%2,.7);
     }loop(a,i,1.52)
    }
  }else if(w===7){
   let a=band(3,.72,-.53,0,.096),b=band(3,.72,.53,tau*5/12,.096,1);
   loop(a,0,1.34);loop(b,0,1.34);
   a.forEach((u,i)=>{edge(u,b[i],2,4.1);edge(u,b[(i+2)%3],0,1.5)});
   if(k===0){loop(band(7,.31,0,.15,.027,0),0,.7)}
   if(k===1){loop(band(7,.88,0,.15,.046,1),1,1.3)}
   if(k===2){for(const h of [-1,1])loop(band(18,.83,h*.24,.25*h,.018,h===1?1:0),2,1.1)}
   if(k===3){let loop1=band(40,.86,-.53,0,0);loop(loop1,1,.7)}
  }else if(w===8){
   const a=band(18,.76,0,off,.024);loop(a,2,1.75);loop(band(36,.54,.02,0,0),0);
   a.forEach((u,i)=>{
    if(i||k)edge(u,v(i*tau/18+off,.895,0,i%2===0?.055:.03,i%2),2,3.25);
    if(!(i%2))edge(u,v(i*tau/18+.4+off,.23,.14),1,1.2)
   });
   if(k===1){let a=put(-.51,-.83,.24,.03);for(let [x,y] of [[-.08,-.39],[-.24,-.13],[.18,.14],[.04,.34],[.44,.77]]){let b=put(x,y,.24,.03);edge(a,b,0,2.5);a=b}}
   loop(band(8,.25,.14,0,.035),0,1.4);
  }else if(w===14){
   // A common golden scaffold. Each bay engraves another layer of the circuit.
   const p=(1+Math.sqrt(5))/2,a=[[0,1,p],[0,-1,p],[1,p,0],[-1,p,0],[p,0,1],[p,0,-1]];
   const q=a.concat(a.map(u=>u.map(x=>-x))),r=(k===3?.29:k===2?.24:.39),spots=k===4?[0,1,2,5,10]:k===5?[0,1,2,5,10,9]:k===6?[0,1,2,5,6,10]:k===3?[0,4,6,10]:k===0?[7]:[0,6];
   const tips=q.map(([x,y,z],i)=>put(x*r,y*r,z*r,spots.includes(i)?.115:.047,spots.includes(i)?0:1));
   q.forEach(([x,y,z],i)=>{
    for(let j=0;j<i;j++)if(Math.abs(Math.hypot(x-q[j][0],y-q[j][1],z-q[j][2])-2)<.0001)edge(tips[i],tips[j],spots.includes(i)&&spots.includes(j)?0:2,1.8);
    if(spots.includes(i))edge(tips[i],star,0,2.6);
   });
   if(k===0){for(let j=1;j<=4;j++)loop(band(32,j*.123,-.44+j*.19,.3*j,.016,j%2),j%2,1.6)}
   if(k===1){for(let d of [-1,1]){let pts=band(20,.64,d*.46,off,.035,d>0?1:0);loop(pts,0,2);pts.forEach(i=>edge(i,tips[d>0?0:6],1))}}
   if(k===2){for(let i=0;i<6;i++){let ang=tau*i/6,b=[];for(let j=0;j<28;j++){let t=tau*j/28;b.push(put(.68*cos(ang)+.19*cos(t),.68*sin(ang)+.19*sin(t),.28*sin(2*t),.022,i%2))}loop(b,i%2,1.9);edge(b[0],tips[i],i%2,2)}}
   if(k===3){for(let j=0;j<2;j++){const l=Array.from({length:144},(_,i)=>{let t=i*tau/144;return v(2*t,.74+.17*cos(5*t),.26*sin(5*t+j*.4),.015,j)});loop(l,j,2.4)}}
   if(k===4){let l=band(25,.95,-.12,0,.03,1);l.forEach((s,j)=>{edge(s,l[(j+10)%25],j%2,1.6);if(j%5===0)edge(s,star,0,3)})}
   if(k===5){for(let i=0;i<6;i++){let u=put(...q[spots[i]].map(x=>.52*x),.06,0);for(let j=0;j<12;j++)if(spots.includes(j)&&j!==spots[i])edge(u,tips[j],1,1.4)}}
   if(k===6||k<0){for(let d of [-1,0,1]){let u=Array.from({length:120},(_,i)=>{let t=i*tau/120;return put(.93*cos(t),.85*sin(t)*cos(d),.85*sin(t)*sin(d)+.12*sin(6*t),i%10===0?.044:.01,d?0:1)});loop(u,d?0:1,1.8)}}
  }else if(w===13){
   // A spherical cage and a second motif particular to each instrument.
   const pole=put(0,0,.88,.09,1),south=put(0,0,-.88,.09,0),n=5+k;
   const lat=(z,n,a,c)=>{let r=band(n,Math.sqrt(.77-z*z),z,a,.035,c);loop(r,c,1.4);return r};
   const a=lat(.41,n,off,0),b=lat(-.41,n,off+tau/(2*n),1);
   for(let j=0;j<n;j++){
     edge(pole,a[j],2);edge(south,b[j],2);edge(a[j],b[j],0);edge(a[(j+1)%n],b[j],1)
   }
   if(!k){
    for(let m of [0,1]){
     let track=[];
     for(let j=0;j<84;j++){
      let u=j*tau/84,t=3*u+m*Math.PI;
      track.push(v(u, .91+.07*cos(t),.29*sin(t),j===42*m?.107:.01,m))
     }
     loop(track,m,2.3);
     // Receiver dishes at opposite ends of the braid.
     const hoop=Array.from({length:12},(_,j)=>put(.74*(m*2-1),.23*sin(j*tau/12),.23*cos(j*tau/12),.024,m));
     loop(hoop,m);for(const p of hoop)edge(p,track[m?0:42],m,1.3)
    }
   }else if(k===1){for(let s of [-1,1]){let ring=band(36,.58,s*.18,0,.014,1);loop(ring,1,2);ring.forEach((p,j)=>{if(j%4===0)edge(p,s>0?pole:south,0)})}}
   else if(k===2){for(let j=0;j<n;j++)edge(a[j],b[(j+3)%n],1,2.5)}
   else if(k===3){for(let j=0;j<3;j++){let q=Array.from({length:40},(_,i)=>put(.96*cos(i*tau/40)*cos(j*tau/3),.96*cos(i*tau/40)*sin(j*tau/3),.96*sin(i*tau/40),.017,j%2));loop(q,j%2,2)}}
   else if(k===4){const points=[put(.95,0,0,.08,1),put(0,.95,0,.08,1),pole];for(let p of points)edge(p,star,1,4);loop(points,1,3)}
   else if(k===5){let t=band(20,.99,0,.3,.041,0);t.forEach((p,i)=>edge(p,t[(i+9)%20],i%2,1.65))}
   else{for(let d=0;d<3;d++){let t=Array.from({length:96},(_,i)=>v(i*tau/96,.82+.1*cos(i*tau/24+d*tau/3),.35*sin(i*tau/24+d*tau/3),.014,d));loop(t,d,2.5)}}
  }else if(w===12){
    // Two paths on a torus. The knots, crossing points, gates and clock rings encode the mission.
    const braid=(turns,folds,rad,height,count,c,phase=0)=>{
      const q=[];
      for(let i=0;i<count;i++){
       const a=tau*i/count,b=a*folds+phase;
       q.push(v(a*turns+off,rad+.16*cos(b),height*sin(b),i%(count/6)===0?.069:.012,c))
      }
      loop(q,c,1.9);return q
    };
    if(k===0||k===1){
      for(let i=0;i<2;i++){
       const strand=braid(1,i===1&&k===1?-2:2,.61,.35,48,i,i*Math.PI);
       for(let j=i*6;j<48;j+=12)edge(strand[j],star,i,1.4);
      }
      loop(band(k===0?5:7,.9,-.04,.2,.058,1),2,1.4)
    }else if(k===2){
     for(let i=0;i<3;i++)braid(1,3,.6,.4,54,i,2*Math.PI*i/3);
     loop(band(7,.28,.12,0,.032),0)
    }else if(k===3){
     const grid=Array.from({length:25},(_,i)=>put((i%5-2)*.285,(Math.floor(i/5)-2)*.285,.3*cos(tau*i/5),.048,i%2));
     grid.forEach((a,i)=>{if(i%5!==4)edge(a,grid[i+1],1);if(i<20)edge(a,grid[i+5]);if(i%5===2)edge(a,star,2)});
     loop(band(5,.91,-.24,tau/4,.07),2,1.5)
    }else if(k===4){
      const a=band(5,.75,.29,0,.085),b=band(9,.73,-.34,0,.034,1);
      loop(a,0,2.3);loop(b,1);b.forEach((p,i)=>{edge(p,a[Math.round(5*i/9)%5],2);edge(p,star,1)});
      a.forEach((p,i)=>edge(p,a[(i+2)%5],0,1.5))
    }else if(k===5){
      const a=band(5,.53,.48,0,.073),b=band(7,.74,-.33,0,.062,1);
      loop(a,0,1.7);loop(b,1,1.7);a.forEach((p,i)=>edge(p,star));b.forEach((p,i)=>edge(p,a[(i*3)%5],1));
      braid(1,5,.73,.12,60,0)
    }else{
      const a=band(12,.85,0,.13,.044,0);a.forEach((p,i)=>{edge(p,a[(i+5)%12],2);if(i%2===0)edge(p,star)});
      braid(2,3,.52,.51,96,1);braid(2,3,.52,.51,96,0,Math.PI)
    }
  }else if(w===11){
    // The design evolves from crossed filters to a reconstruction grid.
    const rim=band(48,.87,0,-.12,0);loop(rim,2,1.2);
    const antenna=(n,z,t,sz=1)=>{
     const r=band(n,.78*sz,z,t,.044),m=band(n,.45*sz,z-.24,t,.026,1);
     loop(r,0,1.65);loop(m,2,1.25);
     r.forEach((e,i)=>{edge(e,m[i],2,1.85);edge(m[i],star,1,1.25);edge(m[i],r[(i+1)%n],0,.85)})
    };
    if(k===-1){antenna(6,.2,.1);loop(band(6,.54,-.3,.63,.04,1),1,1.7)}
    if(k===0){antenna(5,.27,-.35);loop(band(3,.61,-.46,-.73,.084,1),1,3);edge(rim[0],rim[24],0,2.2)}
    if(k===1){for(let s of [-1,1]){const a=band(4,.73,.29*s,.38*s,.075,s>0?1:0);loop(a,s>0?1:0,2);a.forEach(j=>edge(star,j,2,1.9))}}
    if(k===2){for(let i=0;i<4;i++){let a=band(3,.84-.14*i,-.41+i*.26,.35*i,.061,i%2);loop(a,i%2,2.2);a.forEach(j=>edge(star,j,2,1.4))}}
    if(k===3){antenna(6,.31,0);antenna(4,-.3,.76,.85)}
    if(k>=4){
      const n=k===4?4:k===5?5:6,grid=[];
      for(let y=0;y<n;y++)for(let x=0;x<n;x++){
        const a=x/(n-1)-.5,b=y/(n-1)-.5,u=k===5?(y%2?1:-1):1;
        const j=put(1.24*a*u,1.24*b,(a*a+b*b)*1.28-.27,.042,(x+y)%2);
        if(x)edge(j,grid[grid.length-1],0,1.51);
        if(y)edge(j,grid[grid.length-n],1,1.51);
        if(x===y||x+y===n-1)edge(j,rim[Math.round((Math.atan2(b,a)/tau+1)*48)%48],2,1.55);
        grid.push(j)
      }
      if(k===6)loop(band(8,.76,-.36,.37,.064,0),2,2.3)
    }
  }else if(w===10){
    function curve(n,pt,color,sz=1.5){
     let prev=null;for(let i=0;i<n;i++){let p=put(...pt(i));if(i)edge(prev,p,color,sz);prev=p}
    }
    if(k===-1){
     // Hall and locked prints use the wing's seal. Do not reveal an observation.
     [2,3,5,7].forEach((n,j)=>{
      const a=j*.68,r=.31+j*.209;
      const nodes=Array.from({length:56},(_,i)=>{
       const q=tau*i/56,z=.49*sin(q),u=r*cos(q),v=r*sin(q)*.68;
       return put(cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,z,0,j%2)
      });loop(nodes,2,1.55);
      for(let i=0;i<n;i++){
       const q=tau*i/n,z=.49*sin(q),u=r*cos(q),v=r*sin(q)*.68;
       put(cos(a)*u-sin(a)*v,sin(a)*u+cos(a)*v,z,.054,j%2);
      }
     })
    }else if(k===0){
     let last=[star];for(const [n,r,z] of [[2,.29,.57],[5,.57,.18],[11,.9,-.35]]){
      let a=band(n,r,z,n*.27,.066,n%2);loop(a,2,1.9);
      a.forEach((u,i)=>{edge(u,last[i%last.length],0,1.8);if(n>2)edge(u,a[(i+2)%n],1,1.2)});last=a
     }
    }else if(k===1){
     for(let j of [-1,1])curve(56,i=>{let q=i*.24,r=.23+i*.012;return [cos(q)*r,sin(q)*r,j*.56/(1+i*.075),i%5?0:.046,j>0?0:1]},j>0?0:1,2);
     for(let i=0;i<56;i+=5)edge(i+1,i+57,2,1.5)
    }else if(k===2){
     let a=band(8,.85,0,.24,.052);loop(a,2,1.6);a.forEach((u,i)=>{let p=v(tau*i/8+.24,.53,[0,-.6,0,.6,0,.6,0,.6][i],i===5?.122:.067,i===5?1:0);edge(p,u,1,1.5);edge(p,star,0,2)});
     loop(band(4,.45,-.2,.24,.05,1),1,2);
    }else if(k===3){
     for(let j of [-1,1])curve(47,i=>{const q=tau*i/46;return [.91*sin(q),j*.63*sin(2*q),.45*cos(q),i%5?0:.041,j>0?1:0]},j>0?1:0,2.4);
     loop(band(24,.76,-.06,.2,.018),2,1.6)
    }else if(k===4){
     const m=[[.0016006,.0012668,.0018022,.002737,.0037858,.0048757,.005984,.007102,.008226,.009354],[.009144,.008006,.006868,.005731,.004593,.003456,.002319,.001182,.000045,.001092]];
     for(let j=0;j<2;j++)curve(10,i=>[(i-4.5)*.165,.45-m[j][i]*97,.25-j*.5,.052,j],j,2.5);
     for(let i=1;i<=10;i++)edge(i,i+10,2,1.35);
     loop(band(10,.87,0,.17,.024),2,1.2)
    }else if(k===5){
     let a=band(3,.79,.38,.6,.088),b=band(4,.8,-.3,.3,.068,1);loop(a,0,2);loop(b,1,2);
     a.forEach(t=>b.forEach(p=>edge(t,p,2,1.4)));loop(band(21,.47,0,0,.021),1)
    }else{
     const a=band(17,.78,-.3,0,.037),b=band(17,.78,.30,.3,.037,1);
     loop(a,0,1.6);loop(b,1,1.6);a.forEach((p,i)=>{edge(p,b[i],2,1.5);edge(p,b[(i+5)%17],0,1.1)});loop(band(9,.37,.15,.1,.042),2,1.1)
    }
  }else if(k===6){
   for(let i=0;i<3;i++){let a=[];for(let j=0;j<48;j++){
    const x=.87*cos(tau*j/48),y=.87*sin(tau*j/48);
    a.push(put(i===0?0:x,i===2?0:y,i===0?x:i===2?y:0,j%12?.0:.088,i%2))
   }loop(a,i,1.5);for(let j=0;j<12;j++)edge(a[j],a[j+1],1,3)}
  }else{
   const n=k===4?7:k===5?8:4,a=band(n,.87,-.15,off,.071),b=band(n,.49,.3,off+Math.PI/n,.064,1);
   loop(a,2,1.4);loop(b,1,1.2);
   b.forEach((u,i)=>{edge(u,a[i],0,1.76);edge(u,a[(i+1)%n],0,1.4);edge(u,star,2);if(k>=2)edge(u,a[(i+3)%n],1);F.push([a[i],u,a[(i+1)%n],i%2])})
  }
  return {V,E,F}
 }
 const cache=new Map();
 const seal=r=>r.wing>=10?{...r,sealed:true,key:r.wing+'-seal'}:r;
 function solid(c,room,x,y,r,yaw=0,pitch=0){
   let model=cache.get(room.key);if(!model)cache.set(room.key,model=geometry(room.wing,room.sealed?-1:room.id));
   const [m,n]=ramps[room.wing],pal=[m,n,'#edb768'],{V,E,F}=model;
   const pts=V.map(([a,b,z,s,col])=>{
    const u=cos(yaw)*a+sin(yaw)*z,v=cos(yaw)*z-sin(yaw)*a;
    const d=sin(pitch)*b+cos(pitch)*v,scale=r*4.5/(4.5-d);
    return [x+u*scale,y+(cos(pitch)*b-sin(pitch)*v)*scale,d,s*scale,col]
   });
   const width=Math.max(.55,r/147);
   function line(q,v,color,sz){c.strokeStyle=color;c.lineWidth=sz;c.beginPath();c.moveTo(...q.slice(0,2));c.lineTo(...v.slice(0,2));c.stroke()}
   c.save();c.lineJoin=c.lineCap='round';
   const seq=E.map(([i,j,p,s])=>[(pts[i][2]+pts[j][2])/2,i,j,p,s]).sort((a,b)=>a[0]-b[0]);
   for(let [i,j,k,p] of F){c.beginPath();for(let l of [i,j,k])c.lineTo(pts[l][0],pts[l][1]);c.closePath();c.fillStyle=pal[p]+'23';c.fill()}
   for(let [z,i,j,p,s] of seq){
    const a=pts[i],b=pts[j],ink=pal[p];c.globalAlpha=.78+.2*z;
    line(a,b,'#05122e',width*(s*2.5+1));line(a,b,ink,width*s*2);line(a,b,'#fff9e6',width*s*.48)
   }
   c.globalAlpha=1;
   for(const [u,v,d,s,f] of pts.sort((a,b)=>a[2]-b[2])){
    if(!s)continue;
    const color=pal[f],g=c.createRadialGradient(u,v,0,u,v,3.6*s);g.addColorStop(0,color);g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(u-s*4,v-s*4,s*8,s*8);
    for(let j=0;j<6;j++){
     c.beginPath();c.moveTo(u-s*.24,v-s*.24);
     for(let k=0;k<2;k++){const a=tau*(j+k)/6;c.lineTo(u+s*cos(a),v+s*1.18*sin(a))}
     c.closePath();c.fillStyle=['#1b2e48',color,'#fff3cb','#ffffff',color,'#45758d'][j];c.fill()
    }
   }c.restore()
 }
 function draw(c,room){
   const id=room.wing*101+room.id,ra=room.rare,main=ramps[room.wing][0],gold=ra?'#ffdf8a':'#9ec4d6';
   let state=43911*id;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
   const text=(s,x,y,sz,color,face='Mono',width=515,align='center')=>{c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=sz+'px '+face+',serif';c.fillText(String(s),x,y,width)};
   const ring=(r,col,l=1)=>{c.beginPath();c.arc(300,361,r,0,tau);c.strokeStyle=col;c.lineWidth=l;c.stroke()};
   const plate=(d,r,col,l)=>{c.lineWidth=l;c.strokeStyle=col;c.beginPath();let w=600-d,h=850-d;for(const [a,b]of[[d+r,d],[w-r,d],[w,d+r],[w,h-r],[w-r,h],[d+r,h],[d,h-r],[d,d+r]])c.lineTo(a,b);c.closePath();c.stroke()};
   const glow=(x,y,r,b,v)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,b+v);g.addColorStop(1,b+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
   c.save();c.scale(c.canvas.width/600,c.canvas.height/850);
   c.fillStyle='#040f20';c.fillRect(0,0,600,850);
   glow(300,360,378,main,'34');glow(110,147,300,ra?'#fd9a54':main,'30');glow(496,635,328,ramps[room.wing][1],'29');
   const gild=c.createLinearGradient(0,40,550,790);
   (ra?['#fff4a3','#a06031','#ffeead','#ba7b43','#ffde90']:['#96eafd','#527897','#bfcfef','#50647f','#a9eeee']).forEach((col,i)=>gild.addColorStop(i/4,col));
   for(let i=0;i<390;i++){let x=rand()*560+20,y=rand()*808+20;c.fillStyle=i%4?main+'45':'#fff6e392';c.fillRect(x,y,1+i%3,1+i%3);if(!(i%32))glow(x,y,14,gold,'5a')}
   for(const [d,r,l] of [[5,28,6],[15,26,1.5],[24,27,1],[32,24,.7]])plate(d,r,gild,l);
   for(let side of [-1,1]){c.save();c.translate(300,361);c.scale(side,1);
    for(let k=0;k<7;k++){
     c.lineWidth=.96;c.strokeStyle=k%2?main+'67':gold+'74';c.beginPath();c.moveTo(260,229+k*3);c.bezierCurveTo(130,225+k*3,175,116+k*8,265,112+k*9);c.stroke()
    }c.restore()}
   const pt=(i,r)=>[300+r*cos(i),361+r*sin(i)];
   for(let r of [206,215,230,239,243])ring(r,r===230?gild:gold+'ad',r===230?4:1.25);
   for(let i=0;i<144;i++){
     const a=i*tau/144;c.beginPath();c.moveTo(...pt(a,228));c.lineTo(...pt(a,i%6?222:211));c.strokeStyle=gild;c.lineWidth=i%6?1:3;c.stroke()
   }
   c.save();c.translate(300,361);c.rotate(id*.536);
   for(let i=0;i<6+room.id%8;i++){c.rotate(Math.PI/(6+room.id%8));c.beginPath();c.ellipse(0,0,208,68+room.id%7*12,0,0,tau);c.strokeStyle=main+'42';c.lineWidth=1.15;c.stroke()}
   c.restore();glow(300,361,189,'#040a20','fc');
   solid(c,room,300,361,197,.36+.76*sin(id*5),-.24+.57*cos(id*4));
   for(let i=0;i<4;i++){let [x,y]=pt(i*tau/4,235);glow(x,y,34,gold,'6b');c.beginPath();for(let j=0;j<8;j++){let r=j%2?5:20;c.lineTo(x+r*cos(tau*j/8),y+r*sin(tau*j/8))}c.closePath();c.fillStyle=gild;c.fill()}
   text('M E R I D I A N',58,68,18,gold,'Mono',229,'left');text('WING  '+String(room.wing).padStart(2,'0'),541,68,18,main,'Mono',200,'right');
   text(room.name,300,667,49,'#fff0d4','Title',486);text((room.kind+'  /  '+String(room.id+1).padStart(2,'0')).toUpperCase(),300,717,18,main);
   c.fillStyle=gild;c.fillRect(68,752,464,1.5);
   text(ra?'RARE':'COMMON',66,788,18,gold,'Mono',269,'left');text('ATG   '+room.wing+'.'+String(room.id+1).padStart(2,'0'),530,788,18,ivoryColor(),'Mono',190,'right');
   c.restore()
 }
 function ivoryColor(){return '#ffefca'}
 return {catalog,solid,draw,family,seal}
})();
if(typeof module==='object')module.exports=Prints;
