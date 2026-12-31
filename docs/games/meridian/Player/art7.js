'use strict';
function Art(c,sky){
 const W=1600,H=900,PI=Math.PI,tau=2*PI;
 const mint='#72f7de',ivory='#fff1cd',gold='#ffce84',colors=['#ffbd5f','#71e5ff','#deacff'];
 const h=(x,y,u,v,stops)=>{const g=c.createLinearGradient(x,y,u,v);stops.forEach((a,i)=>g.addColorStop(i/(stops.length-1),a));return g};
 const brass=(x,y,u,v)=>h(x,y,u,v,['#4d2717','#ad6b3b','#ffdc8c','#fff8d8','#d1954d','#78412b','#392137','#d99551','#ffdb94']);
 function ln(a,b,col,w=1){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function path(arr,fill,line,w=1){c.beginPath();arr.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()} if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke()}}
 function plate(x,y,w,h,f,b,r=12,bw=1){path([[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],[x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]],f,b,bw)}
 function el(x,y,a,b,col,w,fill,t=0,e=tau){c.beginPath();c.ellipse(x,y,a,b,0,t,e);if(fill){c.fillStyle=fill;c.fill()}if(col){c.lineWidth=w;c.strokeStyle=col;c.stroke()}}
 function cir(x,y,r,color,edge,w=1){el(x,y,r,r,edge,w,color)}
 function glow(x,y,r,col,amt=.45){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=amt;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(.33,col+'67');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()}
 function txt(t,x,y,size=22,color=ivory,face='SansAT',align='center'){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font=size+'px '+face+','+(face==='SerifAT'?'Georgia,serif':face==='MonoAT'?'monospace':'sans-serif');c.fillText(String(t),x,y);
 }
 function star(x,y,r,color){const a=[];for(let i=0;i<8;i++){const s=i%2?r*.24:r;a.push([x+Math.cos(i*PI/4)*s*.82,y+Math.sin(i*PI/4)*s])}path(a,color)}
 function gem(x,y,r,k){
    const sides=[4,6,3][k],col=colors[k],q=[];
    for(let i=0;i<sides;i++){const t=-PI/2+i*tau/sides;q.push([x+Math.cos(t)*r,y+Math.sin(t)*r*1.13])}
    glow(x,y,r*2.5,col,.23);
    for(let i=0;i<sides;i++)path([q[i],q[(i+1)%sides],[x-r*.20,y-r*.19]],h(x-r,y-r,x+r,y+r,['#ffffff',col,i%2?'#27204a':'#55678b']),col,.5);
    path(q,null,'#fff5d0',.8);path(q.map(([u,v])=>[(x+u)*.5,(y+v)*.5]),'#ffffff36','#ffffff8a',.9)
 }
 function backdrop(t){
    c.fillStyle='#041127';c.fillRect(0,0,W,H);c.drawImage(sky,0,0,W,690);
    c.fillStyle=h(0,0,0,700,['#020918f9','#06112495','#04112050','#02091a2f','#04102dd0','#070e20']);c.fillRect(0,0,W,700);
    for(let i=1;i<=102;i++) {const x=(Math.sin(i*102.111)*.5+.5)*1550+25,y=((i*1153)%517)+75;const s=Math.max(.25,.9+Math.sin(i+t*1.1)*.55);
      cir(x,y,s,'#fff6c7ae'); if(i%16===0){glow(x,y,24,'#a7defb',.23);star(x,y,s*6,ivory)}}
    for(let d of [-1,1]){
      c.save();c.translate(800,0);c.scale(d,1);
      for(let [r,b,w] of [[842,'#071224',66],[809,gold,1],[815,'#a17a54',2],[828,brass(320,0,780,370),9],[846,'#638196',1],[860,'#d89d6b',2]]){
        el(0,555,r,760,b,w,null,-1.35,.06)}
      for(let dx of [0,15,25,29,50])ln([765+dx,108],[765+dx,623],dx===15?brass(774,0,786,0):'#bd874f',dx===15?13:1.2);
      c.restore()
    }
    c.fillStyle=h(0,532,0,785,['#08152600','#0e233c','#081326','#020916']);c.fillRect(0,532,W,368);
    for(let i=-14;i<=14;i++)ln([800+i*44,554],[800+i*227,890],'#78bfce25');
    for(let i=0;i<=8;i++)ln([0,554+i*i*4],[1600,554+i*i*4],'#78bfce27');
    for(let r of [358,375,381,430,571,844])el(800,602,r,r*.128,'#d8a3694d',r===375?3:1);
    c.fillStyle=h(0,612,0,777,['#05132400','#031020d4','#020c1a']);c.fillRect(0,612,W,290)
 }
 function platform(t,on){
    const goldBand=brass(521,0,1079,0);
    glow(800,600,332,on?mint:'#428cdd',.25);
    for(let i=0;i<3;i++){
      const w=295-i*35,y=616-i*13;
      el(800,y,w,35,'#fde6b2',1,goldBand);
      el(800,y-4,w,35,'#261929',5,'#081629');
      el(800,y-5,w-7,31,on?mint:'#bd8a52',2);
    }
    for(let r of [92,101,163,191])el(800,581,r,r*.154,r<106?mint:'#e8c086',1.6);
    for(let i=0;i<104;i++){let a=i*tau/104+t*.055;const p=r=>[800+Math.cos(a)*r,581+Math.sin(a)*r*.154];ln(p(i%4?170:162),p(185),gold,1)}
    glow(800,578,92,mint,.58);
 }
 function rod(a,b,r,col){
    c.save();c.translate(a[0],a[1]);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));
    let d=Math.hypot(b[1]-a[1],b[0]-a[0]); if(d<4){c.restore();return}
    c.fillStyle='#141c28';c.fillRect(0,-r-1,d,2*r+2);
    c.fillStyle=brass(0,-r,0,r);c.fillRect(0,-r,d,2*r);
    c.fillStyle=h(0,-r*.59,0,r*.59,['#07152a','#1b3850','#10253b','#030a18']);c.fillRect(0,-r*.59,d,1.18*r);
    c.fillStyle=col;c.fillRect(0,-1,d,1.7);
    for(let j of [.055,.09,.13,.47,.5,.53,.87,.91,.945]){
      const sw=j===.5?11:5;
      c.fillStyle=brass(0,-r-2,0,r+2);c.fillRect(j*d-sw/2,-r-2,sw,r*2+4);
      c.fillStyle='#fff1cc9a';c.fillRect(j*d-1,-r-1,1,r*2+2)
    }c.restore();
 }
 function prism(yaw,tilt,t,w,pick,progress,twist=PI*5/6){
    const x0=800,y0=390;
    c.save();c.globalAlpha=1-progress;
    glow(x0,390,300,'#175ebc',.28);
    for(let j of [213,217,236,241])cir(800,390,j,null,j===217?'#ffd28990':'#80daca52',j===217?2:1);
    for(let i=0;i<144;i++){
      const a=i*tau/144+t*.018,p=r=>[x0+r*Math.cos(a),y0+r*Math.sin(a)];
      ln(p(i%6===0?219:227),p(233),i%6?'#ffd58c66':gold,i%6?1:2);
      if(i%18===0)star(...p(239),7,ivory)
    }
    // A symmetric three-strut prism. Rigid bars join i to i on rings offset by 150 degrees at balance.
    // The tensile web joins each triangle and connects i below to i-1 above.
    const pitch=.26+tilt,cs=Math.cos(pitch),sn=Math.sin(pitch);
    function project(i,layer){
       const a=yaw+i*tau/3+layer*twist,r=161;
       const x=r*Math.cos(a), y=layer?121:-121, z=r*Math.sin(a),Z=z*cs+y*sn,k=1120/(1120-Z);
       return [x0+x*k,y0-(y*cs-z*sn)*k,Z,k];
    }
    const bot=[0,1,2].map(i=>project(i,0)),top=[0,1,2].map(i=>project(i,1)),jobs=[];
    function link(a,b,i,bar,amount){
      const color=colors[i];
      jobs.push([(a[2]+b[2])/2,()=>{
        if(bar){rod(a,b,7.8*(a[3]+b[3])*.5,color);return}
        ln(a,b,color+'25',6+amount*.48);ln(a,b,color,1.4+amount*.17);ln(a,b,'#ffffffb5',.7);
        const u=(.27*t+i*.32+amount*.06)%1,x=a[0]*(1-u)+u*b[0],y=a[1]*(1-u)+u*b[1];
        glow(x,y,16,color,.57);cir(x,y,2.1,'#ffffff');
      }])
    }
    for(let i=0;i<3;i++){
       link(bot[i],top[i],i,true,0);link(bot[i],top[(i+2)%3],i,false,2);
       for(let side of [0,1]){
         const ar=side?bot:top,a=ar[i],k=a[3],n=w[side][i];
         link(a,ar[(i+1)%3],i,false,n);
         jobs.push([a[2]+1,()=>{
           const [x,y]=a,S=colors[i],r=(14.1+n*.42)*k;
           glow(x,y,3.5*r,S,pick[side]===i?.87:.35);
           cir(x,y,r,'#0e2335','#151322',4);cir(x,y,r,brass(x-r,y-r,x+r,y+r),'#ffe9b4',1.2);
           cir(x,y,r*.78,'#09112a',S,2);gem(x,y,r*.58,i);
           if(pick[side]===i)cir(x,y,r*1.41,null,mint,1.5)
         }]);
       }
    }
    jobs.sort((a,b)=>a[0]-b[0]);for(let [,f] of jobs)f();
    c.restore()
 }
 function bridge(t,ratio){
   c.save();c.globalAlpha=ratio;
   let y=276;
   for(let [r,l,b] of [[107,brass(690,180,910,380),9],[96,mint,2],[82,gold,1],[62,'#69edff',2]])cir(800,y,r,'#1130462d',l,b);
   glow(800,y,145,mint,.83);star(800,y,44,ivory);
   const f=(z,x)=>[800+(30+255*z*z)*x,327+z*z*275];
   for(let i=0;i<14;i++){
     const a=i/14,d=a+1/14,g=.004;
     path([f(a+g,-1),f(a+g,1),f(d,1),f(d,-1)],h(800,335,800,606,['#6ce2e6bb','#122f4e','#0d1a33']),gold,1);
     for(let side of [-1,1]){let pt=f(d,side);const high=[pt[0],pt[1]-10-d*d*60];ln(pt,high,gold,2+4*d);cir(...high,2+4*d,mint);glow(...high,10+23*d,mint,.43)}
   }
   for(let side of [-1,1])ln(f(0,side),f(1,side),mint,3);
   let v=(1-t*.25%1);for(let i=0;i<16;i++){let z=v+i*.016;if(z<=1)glow(...f(z,0),13,mint,.82-i*.04)}
   c.restore()
 }
 return {h,brass,ln,path,plate,el,cir,glow,txt,star,gem,backdrop,platform,prism,bridge,mint,ivory,gold,colors}
}
