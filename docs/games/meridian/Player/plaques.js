'use strict';
// One design for the two galleries. Node renders the same artwork into Unity resources.
const Plaques=(()=>{
 const tau=Math.PI*2,cache=new Map(),pad=n=>String(n).padStart(2,'0');
 const bronze='#cd9657',gold='#ffd995',snow='#ffefd2',jade='#80ffe1';
 const statuses={online:['ONLINE',jade],sealed:['SEALED','#d4bae9'],restored:['RESTORED',gold]};

 function make(world,r,kind,canvas,art){
   const door=kind==='door',status=statuses[kind],[W,H]=door?[1024,230]:status?[512,72]:[512,906];
   const result=canvas(W,H),c=result.getContext('2d'),ink=r.hue,bright='#effeff';
   const grad=c.createLinearGradient(0,0,W,H);
   ['#b67039','#ffe8aa','#996237','#fad995','#916239','#fcd599','#fff0c2'].forEach((v,i)=>grad.addColorStop(i/6,v));
   function frame(x,y,w,h,d,fill,stroke,l=2){
    c.beginPath();for(let [a,b]of [[x+d,y],[x+w-d,y],[x+w,y+d],[x+w,y+h-d],[x+w-d,y+h],[x+d,y+h],[x,y+h-d],[x,y+d]])c.lineTo(a,b);
    c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=l;c.strokeStyle=stroke;c.stroke()}
   }
   const line=(x,y,a,b,t,w=2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=t;c.lineWidth=w;c.stroke()};
   const text=(v,x,y,s,clr,face='Mono',max=W-64,align='center')=>{
    c.textBaseline='middle';c.textAlign=align;c.fillStyle=clr;
    c.font=s+'px '+face+',serif';c.fillText(v,x,y,max)
   };
   const disc=(x,y,r,co,sz=1,fill=false)=>{c.beginPath();c.arc(x,y,r,0,tau);c.lineWidth=sz;if(fill){c.fillStyle=co;c.fill()}else{c.strokeStyle=co;c.stroke()}};
   function diamond(x,y,r,col){
     c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle=col;c.fillRect(-r,-r,2*r,2*r);c.restore()
   }
   function star(x,y,s){
    c.save();c.translate(x,y);c.beginPath();
    for(let k=0;k<8;k++){let radius=k%2?s*.30:s;c.lineTo(radius*Math.cos(tau*k/8),radius*Math.sin(tau*k/8))}
    c.closePath();c.fillStyle=snow;c.fill();c.restore()
   }
   function seal(x,y,size){
    c.save();c.translate(x,y);c.scale(size/100,size/100);
    const n=[0,4,3,5,6,3,5,3,9,7,5,6,8,10,12][r.wing],phase=[0,1,1,2,1,3,1,2,1,1,3,2,3,4,5][r.wing];
    const uv=(i,d,offset=0)=>[Math.sin(tau*i/n+offset)*d,-Math.cos(tau*i/n+offset)*d];
    disc(0,0,95,'#051526',2,true);disc(0,0,94,gold,2);disc(0,0,89,ink,1);disc(0,0,75,'#a69576',1);
    for(let k=0;k<48;k++){const a=k*tau/48,d=k%4?84:79;line(d*Math.cos(a),d*Math.sin(a),88*Math.cos(a),88*Math.sin(a),k%4?bronze:gold,k%4?1.3:2)}
    const offset=Math.PI*phase/n;
    for(let i=0;i<n;i++){
     let p=uv(i,67),q=uv(i,46,offset);
     line(...p,...uv(i+1,67),gold,3);line(...p,...q,ink,2);
     line(...p,...uv(i+phase,67),gold,1.8);line(...q,...uv(i+1,46,offset),ink,3);
     line(...q,...uv(i+1,67),gold,1.5);
     if(r.wing>5)line(...q,0,0,ink,1.5);
    }
    for(let i=0;i<n;i++){disc(...uv(i,67),5,snow,0,true);diamond(...uv(i,46,offset),4,ink)}
    disc(0,0,21,'#0c3043',1,true);disc(0,0,21,ink,1.6);star(0,0,17);c.restore()
   }
   c.fillStyle='#09121e';c.fillRect(0,0,W,H);
   let bg=c.createLinearGradient(0,0,W*.5,H);bg.addColorStop(0,'#163951');bg.addColorStop(.55,'#061525');bg.addColorStop(1,'#0b2436');
   if(status){
     const [label,colour]=status;
     frame(3,3,W-6,H-6,26,'#071625',colour,4);
     for(const side of [-1,1]){diamond(W/2+side*168,36,10,colour);line(W/2+side*190,36,W/2+side*229,36,colour,2)}
     text(label,256,39,47,colour);return result
   }
   frame(5,5,W-10,H-10,30,bg,grad,9);frame(16,16,W-32,H-32,24,null,bronze,2);
   frame(24,24,W-48,H-48,18,null,ink+'99',1.6);
   if(door){
     seal(133,115,96);line(253,39,253,191,grad,3);diamond(253,115,7,ink);
     text('R'+pad(r.wing)+'   /   BAY '+pad(r.id+1)+'   ·   '+r.title.toUpperCase(),286,66,32,ink,'Mono',668,'left');
     text(r.name,282,143,79,snow,'Title',681,'left');
     line(285,189,944,189,bronze);star(963,189,10);return result
   }
   const card=art.catalog(world).find(q=>q.key===r.key);
   text('ATG  ART',W/2,75,54,gold,'Title');
   for(let x of [65,447])star(x,74,17);
   line(44,113,468,113,grad,2);
   if(kind==='owned'&&card){
     const panel=canvas(600,850);art.draw(panel.getContext('2d'),card);
     c.drawImage(panel,30,134,452,640);
     text(card.rare?'RARE':'COLLECTED',W/2,834,39,card.rare?gold:jade);
   }else{
     const halo=c.createRadialGradient(256,419,16,256,419,265);
     halo.addColorStop(0,ink+'60');halo.addColorStop(1,ink+'00');c.fillStyle=halo;c.fillRect(28,142,456,532);
     for(let k=0;k<8;k++){c.beginPath();c.ellipse(256,421,208,84,k*tau/16,0,tau);c.strokeStyle=ink+'62';c.lineWidth=1.2;c.stroke()}
     seal(256,421,160);
     text('R'+pad(r.wing)+'  /  '+pad(r.id+1),256,175,37,ink);
     text(r.name,256,701,51,snow,'Title',412);
     text(card?'UNCLAIMED':'STUDIO',256,832,38,ink)
   }
   line(56,794,456,794,grad);diamond(256,794,6,gold);return result
 }
 const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
 function image(world,r,kind){
   const k=statuses[kind]?kind:r.key+':'+kind;
   if(cache.has(k))return cache.get(k);
   let v=make(world,r,kind,surface,Prints);
   if(cache.size>=30)cache.delete(cache.keys().next().value);
   cache.set(k,v);return v
 }
 if(typeof document==='object'&&document.fonts?.ready)document.fonts.ready.then(()=>cache.clear());
 return {make,image}
})();
if(typeof module==='object')module.exports=Plaques;
