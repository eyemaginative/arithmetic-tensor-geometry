'use strict';
// Project the gallery, steps, glass, rings and faceted charge crystals in metres.
function drawMeridian(g,W,H,world,focus,art,t,lens=1){
 const {sin,cos,abs,PI,min,max,hypot}=Math,TAU=2*PI;
 const gold='#ffc471',snow='#fff1c8',sea='#68f4e3',dark='#071429';
 const c=world.pose,si=sin(c.yaw),co=cos(c.yaw),f=min(W*.71,H*1.07)*lens,cx=W/2,cy=H*(.493+c.pitch),eye=2.36;
 const P=(x,z,y)=>{let a=x-c.x,b=z-c.z,d=a*si+b*co;return [(a*co-b*si),eye-y,d];};
 const proj=([x,y,d])=>[cx+f*x/d,cy+f*y/d,f/d];
 const p=(...v)=>{const a=P(...v);return a[2]>.08?proj(a):null;};
 function clip(ps){
   const out=[];let a=ps[ps.length-1];
   for(const b of ps){
     if((a[2]>.08)!==(b[2]>.08)){const u=(.08-a[2])/(b[2]-a[2]);out.push(proj([a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1]),.08]));}
     if(b[2]>.08)out.push(proj(b));a=b;
   }return out;
 }
 function draw(ps,col,edge,width=1){
   if(ps.length<2)return;
   g.beginPath();g.moveTo(...ps[0].slice(0,2));for(let i=1;i<ps.length;i++)g.lineTo(ps[i][0],ps[i][1]);
   if(col){g.closePath();g.fillStyle=col;g.fill();}if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke();}
 }
 const poly=(v,col,edge,width)=>draw(clip(v.map(a=>P(...a))),col,edge,width);
 function beam(a,b,col,width=1){
   const [x,y]=[P(...a),P(...b)];if(x[2]<=.08&&y[2]<=.08)return;
   const pair=clip([x,y]);if(pair.length>=2)draw(pair,null,col,width);
 }
 function linear(y,h,...colors){
   const l=g.createLinearGradient(0,y,0,h);colors.forEach((a,i)=>l.addColorStop(i/(colors.length-1),a));return l;
 }
 function glow(x,y,r,col,a=.6,ratio=1){
   if(!(r>0&&r<9000))return;
   g.save();g.translate(x,y);g.scale(1,ratio);const l=g.createRadialGradient(0,0,0,0,0,r);
   l.addColorStop(0,col);l.addColorStop(.33,col+'65');l.addColorStop(1,col+'00');
   g.globalAlpha=a;g.fillStyle=l;g.fillRect(-r,-r,2*r,2*r);g.restore();
 }
 function stamp(str,q,sz,col,face='Mono',limit=4){
   if(!q||q[2]>600||q[2]<14)return;
   g.font=sz*q[2]+'px '+face+',serif';g.fillStyle=col;g.textAlign='center';g.textBaseline='middle';g.fillText(str,q[0],q[1],limit*q[2]);
 }
 g.fillStyle='#030c1c';g.fillRect(0,0,W,H);
 const cur=world.closest(),img=art[cur.wing-1],sw=max(W*1.36,H*2.5),off=((c.yaw-PI*.42)*.43%2+2)%2;
 for(let i=-1;i<=3;i++){
   const start=(i-off-.5)*sw+cx;
   if(start>W||start+sw<0)continue;g.save();if(i%2){g.translate(2*start+sw,0);g.scale(-1,1)}
   g.drawImage(img,start-.4,cy-H*.5,sw+.8,H*1.04);g.restore()
 }
 g.fillStyle=linear(0,H,'#020a1d99','#101e392f','#04112283');g.fillRect(0,0,W,H);
 if(typeof Optics!=='undefined')Optics.drift(g,W,H,t,c.yaw*W*.42);
 const l=max(0,cur.at-5),r=min(world.rooms.length-1,cur.at+5),lo=world.rooms[l].z-4,hi=world.rooms[r].z+4;
 g.fillStyle=linear(cy,H,'#10243a','#19334b','#0a172a','#040f21');poly([[-4.65,lo,0],[4.65,lo,0],[4.65,hi,0],[-4.65,hi,0]],g.fillStyle);
 for(const a of [-4,-3.72,-3.56,-2.86,-1.67,-1.5,-1.46,0,1.46,1.5,1.67,2.86,3.56,3.72,4]){
   beam([a,lo,0],[a,hi,0],abs(a)===1.5?gold:abs(a)===1.46?'#7dfce7':'#afd7ff4d',abs(a)===1.5?2:1);
 }
 for(let z=lo;z<=hi;z+=.5)beam([-4.5,z,0],[4.5,z,0],z%2?'#bee6f01c':'#a1e6f559');
 for(const side of [-1,1]){
   for(const y of [.21,.32,.45,1.05,1.13,5.1,5.4,5.5,6.05])beam([4.4*side,lo,y],[4.4*side,hi,y],y===1.05||y===5.4?snow:'#cb8e50',y===.32?6:2);
   for(const a of [1.35,1.42,2.66])beam([a*side,lo,6.51],[a*side,hi,6.51],gold,2);
 }
 // A signal span links the third threshold to the studio.
 const crossing=world.by.get('7-2');
 if(crossing&&hi>=crossing.z+2&&lo<crossing.z+6){
   const a=crossing.z+1.8,b=crossing.z+6.2,powered=!!world.wins[crossing.key];
   poly([[-4.3,a,.018],[4.3,a,.018],[4.3,b,.018],[-4.3,b,.018]],'#020918',gold,1.4);
   if(powered){
     for(let j=0;j<12;j++){
       const m=a+(b-a)*j/12,n=a+(b-a)*(j+1)/12;
       poly([[-3.9,m,.037],[3.9,m,.037],[3.9,n,.037],[-3.9,n,.037]],j%2?'#0b273b':'#103249','#5b9aa1',1.3);
       for(let side of [-1,1]){
         beam([side*1.32,m,.044],[side*1.32,n,.044],sea,3);
         beam([side*3.82,m,.044],[side*3.82,n,.044],gold,4);
       }
     }
     for(let row=0;row<3;row++){
       const u=a+1.05+row*1.2;
       for(let side of [-1,1]){
         beam([side*.61,u-.24,.05],[0,u+.2,.05],sea,3.8);
         beam([side*.61,u-.32,.05],[0,u+.12,.05],gold,1.6);
       }
     }
   }else{
     for(let k=-4;k<=4;k++)beam([k-.44,a,.18],[k+.44,a,1.23],'#b38bcb',1.55);
     for(let y of [.16,1.24])beam([-4.1,a,y],[4.1,a,y],'#f1c7fe',3);
   }
   for(let side of [-1,1]){
     const x=3.92*side;
     for(let q of [a,b])beam([x,q,0],[x,q,4.45],gold,6);
     for(let i=0;i<=6;i++)beam([x,a+(b-a)*i/6,.12],[x,i<3?a:b,4.4],powered?sea:'#aa8cb3',1.5);
     if(powered)beam([x,a,1.1],[x,b,1.1],gold,4);
     for(let q of [a,b]){
       const u=p(x,q,4.44);if(u)glow(u[0],u[1],u[2]*.38,powered?sea:'#c59ffb',.64);
       beam([x,q,4.45],[0,(a+b)/2,5.65],gold,4);
       beam([x,q,4.33],[0,(a+b)/2,5.5],powered?sea:'#c59ffb',2)
     }
   }
 }
 function arch(x,z,r,y,base=0){
   const ps=[[x,z-r,base]];for(let j=0;j<=40;j++){const a=j*PI/40;ps.push([x,z-r*cos(a),y+r*sin(a)]);}
   ps.push([x,z+r,base]);return ps;
 }
 function floorRing(x,z,r,col,w=1){
   const ps=[];for(let i=0;i<=48;i++)ps.push([x+r*cos(TAU*i/48),z+r*sin(TAU*i/48),.025]);
   poly(ps,null,col,w);
 }
 function crystal(r,x,z,y,s,color,open){
   const q=p(x,z,y);if(!q||q[2]>1000)return;
   const [X,Y,F]=q;glow(X,Y,F*s*2,color,open?.46:.14);
   const pts=[];let phase=t*.64+(r.at%6)*.46;
   for(let i=0;i<6;i++){let a=phase+i*PI/3;pts.push([x+s*.53*cos(a),z+s*.53*sin(a),y]);}
   let faces=[];
   for(let i=0;i<6;i++){
    let a=pts[i],b=pts[(i+1)%6];faces.push({a,b,v:sin(phase+i*PI/3),d:hypot((a[0]+b[0])/2-c.x,(a[1]+b[1])/2-c.z)});
   }
   for(const {a,b,v} of faces.sort((a,b)=>b.d-a.d)){
     poly([a,b,[x,z,y+s]],open?v>.3?snow:v>-.5?color:'#378391':'#4b4e60',open?snow:'#808695',.9);
     poly([a,b,[x,z,y-s]],open?v>.3?color:v>-.5?'#12678a':'#1b3948':'#181f36',color,.8);
   }
   if(open)glow(X,Y,F*s*.7,snow,.46);
 }
 const all=world.rooms.slice(l,r+1).sort((a,b)=>abs(c.z-b.z)-abs(c.z-a.z));
 for(const room of all){
   const z=room.z,open=world.allowed(room),lit=world.collected?.has(room.key)||world.wins[room.key],selected=focus===room;
   const color=lit?sea:open?room.hue:'#ac9aba',v=p(4.15,z,2.32);
   const at=z+(room.key==='7-2'?-3.035:3.035);
   const face=(x,z,y,w,h,tex)=>{
     const a=p(x,z+w/2,y),b=p(x,z-w/2,y);
     if(!a||!b||b[0]-a[0]<1||b[0]<0||a[0]>W)return;
     const img=tex();if(!img)return;
     // For a vertical wall both the height and the texture coordinate
     // interpolate in inverse depth. Narrow strips follow the projection.
     const N=min(104,max(1,Math.ceil(min((b[0]-a[0])/5,abs(a[2]-b[2])*h*1.8))));
     g.save();g.imageSmoothingEnabled=true;g.imageSmoothingQuality="medium";
     g.transform(1,(eye-y)*(b[2]-a[2])/(b[0]-a[0]),0,1,a[0],cy+(eye-y)*a[2]);
     for(let i=0;i<N;i++){
       const u=i/N,v=(i+1)/N,s=q=>q*b[2]/((1-q)*a[2]+q*b[2]),l0=s(u),r0=s(v);
       const m=(u+v)*.5,hh=(a[2]*(1-m)+b[2]*m)*h,ll=a[0]+u*(b[0]-a[0]);
       g.drawImage(img,l0*img.width,0,(r0-l0)*img.width,img.height,ll-a[0],-hh/2,(b[0]-a[0])/N+.46,hh)
     }
     g.restore()
   };
   poly([[3.96,at-.27,0],[3.96,at+.27,0],[3.96,at+.27,1.45],[3.96,at-.27,1.45]],'#102235',gold,1.3);
   // Curved structural ribs between the observation windows.
   for(const dz of [-4,4]){
    const zz=z+dz;
    for(const k of [-4.3,4.3]){
     for(const [a,b] of [[0,.3],[.32,.48],[.5,4.63],[4.64,4.87],[4.88,5.29]]){
       poly([[k,zz-.14,a],[k,zz+.14,a],[k,zz+.14,b],[k,zz-.14,b]],b-a>2?'#0b1931':'#a36536',gold);
     }
     for(const dx of [-.1,.1])beam([k+dx,zz,0],[k+dx,zz,4.8],gold,1.3);
    }
    const ps=[];for(let j=0;j<=36;j++)ps.push([4.35*cos(PI*j/36),zz,4.35+2.27*sin(PI*j/36)]);
    poly(ps,null,'#252638',15);poly(ps,null,gold,2);
    poly(ps.map(([x,z,y])=>[x*.98,z,y-.18]),null,'#e3b567',1.3);
   }
   if(!v&&abs(c.z-z)>6)continue;
   floorRing(3.52,z,1.26,color,1.7);floorRing(3.52,z,1.41,gold);floorRing(3.52,z,1.6,'#73dfda92');
   for(const k of [-1,1]){
     for(const h of [1.4,1.56])beam([.05,z+h*k,.022],[3.14,z+h*k,.022],selected?color:gold,1.4);
   }
   const y=2.69;
   poly(arch(4.47,z,2.74,y),'#151b34','#d49151',2);
   for(const [a,edge,w] of [[2.69,gold,5],[2.59,'#81603e',2],[2.41,snow,2],[2.32,gold,7],[2.23,'#452832',9],[2.18,color,4],[2.08,gold,1.4],[2.02,color,2]]){
     poly(arch(4.44,z,a,y),a===2.18?'#07172c':null,edge,w);
   }
   const clipper=clip(arch(4.42,z,1.94,y).map(a=>P(...a)));
   if(clipper.length>2&&v&&v[2]<1100){
     g.save();draw(clipper,'#030d1a');g.clip();
     const w=v[2]*6.9;
     g.globalAlpha=open?.58:.2;g.drawImage(art[room.wing-1],v[0]-w*(.42+.027*(room.id%6)),v[1]-w*.4,w,w*.78);
     g.globalAlpha=1;g.fillStyle=linear(v[1]-w*.38,v[1]+w*.4,'#05112255','#00142500','#030c21d9');g.fillRect(0,0,W,H);
     for(let j=-8;j<9;j++)beam([4.4,z+j*.127,.12],[4.4,z+j*.21,4.9],color+'26');
     g.restore();
   }
   for(let j=0;j<=72;j++){
     const a=PI*j/72,b=2.57-(j%6?.085:.21);beam([4.41,z+2.58*cos(a),y+2.58*sin(a)],[4.41,z+b*cos(a),y+b*sin(a)],j%6?'#eeb977aa':snow,j%6?1.2:2.4);
   }
   for(let j=0;j<2;j++){
     const side=j?1:-1;
     for(const [k,w] of [[2.39,.23],[2.54,.17],[2.2,.078]]){
       const t=z+k*side;poly([[4.29,t-w,0],[4.29,t+w,0],[4.29,t+w,2.81],[4.29,t-w,2.81]],'#141831',gold,1.8);
       for(let a=-1;a<=1;a++)beam([4.28,t+w*.61*a,.1],[4.28,t+w*.61*a,2.74],a===0?color:gold,2.1);
     }
     for(let h of [.16,.24,.31,2.49,2.53,2.71])beam([4.26,z+2.06*side,h],[4.26,z+2.79*side,h],gold,3);
     const a=p(4.16,z+side*2.41,2.88);
     if(a){glow(a[0],a[1],a[2]*.75,color,.79);glow(a[0],a[1],a[2]*.155,snow,1,1.5);}
   }
   if(!v||v[0]<-v[2]*4.2||v[0]>W+v[2]*4.2)continue;
   const centerY=2.22;
   for(let j=0;j<3;j++){
     const ring=[];for(let i=0;i<65;i++){
       const a=i*TAU/64,spin=t*.4+j*TAU/3,dx=.88*cos(a),dy=.86*sin(a);
       ring.push([4.07+dx*cos(spin),z+dy*cos(spin*.6)+dx*sin(spin)*.57,centerY+dy*sin(spin*.6)-dx*sin(spin)*.57]);
     }
     poly(ring,null,j===0?snow:color,1.1);
   }
   if((room.wing<=6||room.wing>=9)&&typeof Prints!=='undefined'){
     const q=p(4.02,z,centerY);
     if(q&&q[2]<1300){
       g.save();if(!open)g.globalAlpha=.58;
       Prints.solid(g,room.wing>=10&&!world.collected?.has(room.key)?Prints.seal(room):room,q[0],q[1],q[2]*.74,(open?t*.16:0)+.15,-.33);g.restore()
     }
   }else if(room.wing===7){
     const spin=open?t*.37:.48;
     const node=(i,j)=>{const u=spin+TAU*i/3+j*PI*5/6;return [3.99+.49*cos(u),z+.49*sin(u),centerY+(j?1:-1)*.39]};
     const size=Math.max(.65,Math.min(3,v[2]/143));
     for(let i=0;i<3;i++){
       const bottom=node(i,0),top=node(i,1);
       beam(bottom,top,'#602c22',10*size);beam(bottom,top,gold,7*size);beam(bottom,top,snow,2*size);
       for(const [a,b] of [[bottom,node(i+1,0)],[top,node(i+1,1)],[bottom,node(i-1,1)]]){
         beam(a,b,color+'3b',7*size);beam(a,b,color,1.85*size)
       }
     }
     for(let j=0;j<2;j++)for(let i=0;i<3;i++){
       const a=p(...node(i,j));if(!a)continue;
       const u=a[0],w=a[1],q=8*size,light=open?['#ffbd5f','#71e5ff','#deacff'][i]:color;
       glow(u,w,4*q,light,.65);draw([[u,w-q*1.22],[u+q,w],[u,w+q*1.22],[u-q,w],[u,w-q*1.22]],light,snow,1.4);
       draw([[u,w-q],[u+q*.6,w],[u,w+q]],'#ffffff95')
     }
   }else if(room.wing===8){
     const spin=open?t*.23:0,skew=.24+.16*sin(spin);
     const node=(u,r)=>[4.02+skew*r*cos(u),z+r*cos(u),centerY+r*sin(u)];
     const size=Math.max(.5,Math.min(2.7,v[2]/144));
     for(let i=0;i<18;i++){
       const a=i*TAU/18+spin;
       const q=[node(a-.18,.46),node(a-.105,.46),node(a-.084,.57),node(a+.084,.57),node(a+.105,.46),node(a+.18,.46),node(a+.18,.405),node(a-.18,.405)];
       poly(q,open?(i%3?'#bf8047':'#f9c879'):'#53496a',open?gold:color,size);
       beam(node(a,.158),node(a+.3,.42),open?gold:color,1.8*size);
       if(i%2===0){
         const s=p(...node(a,.514));
         if(s){let [u,v]=s,b=4*size;
          glow(u,v,b*4,color,.6);
          draw([[u-b,v],[u,v-b],[u+b,v],[u,v+b],[u-b,v]],color,snow,.85);}
       }
       const next=a+TAU/18;
       for(let r of [.154,.34,.63])beam(node(a,r),node(next,r),r===.154?snow:color,size*1.22);
     }
     crystal(room,3.98,z,centerY,.15,color,open);
   }else crystal(room,4.02,z,centerY+.055*sin(t*1.8),.55,color,open);
   face(3.76,at,1.86,.96,1.70,()=>Plaques.image(world,room,lit?'owned':'blank'));
   face(3.94,z,3.70,3.62,.815,()=>Plaques.image(world,room,'door'));
   face(3.93,z,3.185,1.62,.226,()=>Plaques.image(world,room,lit?'restored':open?'online':'sealed'));
   const b=p(3.55,z,.09);if(b)glow(b[0],b[1],b[2]*1.25,color,.28,.28);
 }
 // Gold chevrons lead to the selected chamber without giving away a puzzle.
 const dx=4.2-c.x,dz=focus.z-c.z,dist=hypot(dx,dz),vx=dx/dist,vz=dz/dist;
 for(let x=1.6;x<dist-.35;x+=.98){
   const u=c.x+vx*x,v=c.z+vz*x;
   for(const side of [-1,1])beam([u-.28*vx+.28*vz*side,v-.28*vz-.28*vx*side,.053],[u,v,.053],sea,2.5);
 }
 g.fillStyle=linear(0,H,'#020916df','#02102000','#05102300','#030b1ce5');g.fillRect(0,0,W,H);
}
if(typeof module!=='undefined')module.exports=drawMeridian;
