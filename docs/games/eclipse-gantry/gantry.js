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

// Integer socket coordinates. The numerical operations are the pinned ATG-03 course module.
'use strict';
const Gantry = (function (G) {
  const names = ['A','B','C'], rad = k => k*Math.PI/12;
  const presets = [
    {title:'First shadow',p:[[-2,-1],[2,-1],[0,1]],k:2,w:2,locked:true,
      line:'Turn the gold arms until the gap is 2.',hint:'The wide base hides the shortest shadow. Try measuring from back to front.',
      lesson:'You turned the jaws and shrank the shadow without moving a single star. The measuring direction matters.'},
    {title:'Close orbit',p:[[-2,-1],[2,-1],[0,2]],k:0,w:4,budget:4.5,shape:3,
      line:'Keep a triangle. Bring the price down.',hint:'The outer stars already span four. Pull C closer to their line, leaving a little space.',
      lesson:'Pulling the third star in shortens the outline. With two labels and one copy, its half-perimeter is your price.'},
    {title:'Through the slit',p:[[-2,-2],[2,2],[0,1]],k:3,w:0,min:5.6,shape:2,
      line:'Hide a long line inside a zero-width slit.',hint:'Set three stars on one diagonal. Measure across that line, not along it.',
      lesson:'All three projections coincide in this view. The line still has length, so its normalized width and price stay positive.'},
    {title:'Twin beams',p:[[-2,-1],[2,-1],[0,2]],k:0,w:3,v:2,budget:7.35,shape:3,n:2,
      line:'Fit two shadows on a double circuit.',hint:'Fit the triangle into a three-by-two box. Place the middle star close to its diagonal.',
      lesson:'The blue reading looks a quarter turn away. Both views matter, and two independent copies charge twice for the same outline.'},
    {title:'Prism drift',p:[[-2,0],[0,-1],[2,1]],k:1,w:2*Math.SQRT2,v:Math.SQRT2,budget:7,shape:3,d:4,
      line:'Catch the angled light with four labels.',hint:'Turn the dial to a diagonal. Take three corners of a two-by-two square. Keep the long diagonal parallel to the gold axis.',
      lesson:'The diagonal readings involve square roots. Four labels cost two bits per copy. That gives the same multiplier as two binary copies.'},
    {title:'Totality',p:[[-2,2],[2,0],[-1,-2]],k:5,w:4,v:3,budget:20.25,shape:3,n:2,d:4,
      line:'Fit both spans under budget.',hint:'Build a line between opposite corners of a four-by-three rectangle. One star just off the diagonal can make a very thin triangle.',
      lesson:'Keeping the full reach in both directions can be expensive. A slender outline costs less than a triangle using three corners of the same box.'},
    {title:'Open orbit',p:[[-2,-1],[2,-1],[0,2]],k:0,line:'Try stacking stars in one socket.',hint:'Stack all three stars to make a point. Or set one label to make every price zero.'}
  ];
  // In the last transit the outline must be at least the longest edge.
  const clone=p=>p.map(a=>a.slice());
  const start=i=>{const r=presets[i]; if(!r)throw RangeError('unknown transit');return {p:clone(r.p),k:r.k,d:r.d||2,n:r.n||1};};
  const isPoint=a=>Array.isArray(a)&&a.length===2&&a.every(x=>Number.isInteger(x)&&Math.abs(x)<=2);
  const valid=s=>s&&Array.isArray(s.p)&&s.p.length===3&&s.p.every(isPoint)&&Number.isInteger(s.k)&&s.k>=0&&s.k<12&&[1,2,4,8].includes(s.d)&&[1,2,3,4].includes(s.n);
  const shape=['','Point','Line','Triangle'],eps=1e-9;
  const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
  function read(i,s) {
    if(!presets[i]||!valid(s))throw RangeError('invalid gantry state');
    const m=presets[i],p=s.p,t=rad(s.k),w=G.width(p,t),v=G.width(p,t+Math.PI/2);
    const perimeter=G.perimeter(p),h=G.hull(p).length,price=G.price(p,s.d,s.n);
    const check=(name,value,target,op='=')=>({name,value,target,op,ok:op==='='?Math.abs(value-target)<eps:op==='≤'?value<=target+eps:value>=target-eps});
    const list=[check('Gold span',w,m.w)];
    if(m.v!==undefined)list.push(check('Blue span',v,m.v));
    if(m.budget!==undefined)list.push(check('Price',price,m.budget,'≤'));
    if(m.min!==undefined)list.push(check('Price',price,m.min,'≥'));
    if(m.shape)list.push(check('Outline',h,m.shape));
    const allowed=i<6&&s.d===(m.d||2)&&s.n===(m.n||1)&&new Set(p.map(String)).size===3&&(!m.locked||p.every((a,j)=>same(a,m.p[j])));
    return {w,v,h,perimeter,price,mean:perimeter/Math.PI,delta:perimeter/2,checks:i===6?[]:list,ready:allowed&&list.every(a=>a.ok)};
  }
  const dist=(k,l)=>Math.min(Math.abs(k-l),12-Math.abs(k-l));
  const grid=Array.from({length:25},(_,j)=>[j%5-2,Math.floor(j/5)-2]);
  const cache=[];
  function solutions(i) {
    if(i>=6)return [];
    if(cache[i])return cache[i];
    const out=[],s=start(i);
    function test(p){
      s.p=p;
      for(let k=0;k<12;k++){
        s.k=k;
        if(read(i,s).ready)out.push({p:clone(p),k});
      }
    }
    if(i===0)test(s.p);
    else for(let a=0;a<23;a++)for(let b=a+1;b<24;b++)for(let c=b+1;c<25;c++)test([grid[a],grid[b],grid[c]]);
    return cache[i]=out;
  }
  function nearest(i,s) {
    let best=Infinity,hint='';
    for(const o of solutions(i)){
      const missing=o.p.filter(x=>!s.p.some(q=>same(x,q)));
      const t=dist(o.k,s.k),n=missing.length+t;
      if(n>=best)continue;
      best=n;
      if(missing.length){
        const who=s.p.findIndex(q=>!o.p.some(x=>same(x,q)));
        hint='Move '+names[who]+' to ('+missing[0].join(', ')+').';
      }else hint=t?'Turn '+((o.k-s.k+12)%12<=6?'right [E]':'left [Q]')+' to '+o.k*15+'°.':'Aligned. Fire the beam.';
    }
    return {best,hint};
  }
  function create(i=0) {
    let s=start(i),log=[],moves=0;
    function set(p,k,cost) {
      const ns={...s,p,k};
      if(!valid(ns)||(!cost)||(i!==6&&new Set(p.map(String)).size<3))return false;
      log.push({s,moves}); if(log.length>256)log.shift();
      s=ns;moves+=cost;return true;
    }
    return {
      get index(){return i;},get s(){return s;},get m(){return presets[i];},get moves(){return moves;},
      get canUndo(){return !!log.length;}, get reading(){return read(i,s);},
      move(j,q){
        if(!Number.isInteger(j)||j<0||j>2||!isPoint(q)||presets[i].locked||same(s.p[j],q))return false;
        const p=clone(s.p); p[j]=q.slice();return set(p,s.k,1);
      },
      turn(delta){if(!Number.isInteger(delta))return false;const k=((s.k+delta)%12+12)%12;return set(s.p,k,dist(s.k,k));},
      experiment(d,n){if(i!==6||!valid({...s,d,n}))return false;s={...s,d,n};return true;},
      undo(){if(!log.length)return false;const prev=log.pop();s={...prev.s,d:s.d,n:s.n};moves=prev.moves;return true;},
      reset(){log=[];s=start(i);moves=0;},
      fire(){return read(i,s).ready;}
    };
  }
  return {start,create,read,grid,presets,shape,rad,dist,solutions,nearest,same};
})(typeof module!=='undefined'&&module.exports?require('./atg03'):globalThis.ATG03);
if(typeof module!=='undefined'&&module.exports)module.exports=Gantry;

// The deck, arms, emitters and constellations share the same world-to-eye transform.
// All measurement geometry is in ATG socket units. The upper gallery surrounds the deck.
'use strict';
const Room=(()=>{
const {sin,cos,PI:pi,hypot,max,min,abs,floor}=Math, tau=2*pi;
const sat=(x,a,b)=>min(b,max(a,x)), wrap=t=>Math.atan2(sin(t),cos(t));
const ink='#071322',sun='#ffca78',snow='#fff3cf',teal='#64ffe0',blue='#62ddff',rose='#ff9e79',violet='#deb0ff',colors=[blue,rose,violet];
const rgba=(h,a)=>'rgba('+[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),sat(a,0,1)]+')';
function grad(g,...colors){colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;}
function line(g,a,b,c,w=1){
 if(!a||!b)return;g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
}
function path(g,ps,c,w=1,fill=null,closed=false){
 if(fill&&ps.some(p=>!p))return;
 let on=false;g.beginPath();for(const p of ps){if(!p){on=false;continue;}if(on)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);on=true;}
 if(closed)g.closePath();if(fill){g.fillStyle=fill;g.fill();}if(c){g.lineWidth=w;g.strokeStyle=c;g.stroke();}
}
function oval(g,x,y,r,h,fill,c,w=1,rot=0){
 if(!(r>0&&h>0))return;g.beginPath();g.ellipse(x,y,r,h,rot,0,tau);
 if(fill){g.fillStyle=fill;g.fill();}if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke();}
}
function glow(g,x,y,r,col,a=1,s=1){
 if(!r||r>4500)return;
 g.save();g.translate(x,y);g.scale(1,s);
 const l=g.createRadialGradient(0,0,0,0,0,r);
 l.addColorStop(0,rgba(col,a));l.addColorStop(.23,rgba(col,a*.55));l.addColorStop(.5,rgba(col,a*.19));l.addColorStop(1,rgba(col,0));
 g.fillStyle=l;g.fillRect(-r,-r,2*r,2*r);g.restore();
}
function star(g,x,y,r,col,aspect=1.24){
 g.fillStyle=col;g.beginPath();g.moveTo(x-r,y);g.quadraticCurveTo(x,y,x,y-r*aspect);
 g.quadraticCurveTo(x,y,x+r,y);g.quadraticCurveTo(x,y,x,y+r*aspect);g.quadraticCurveTo(x,y,x-r,y);g.fill();
}
const brass=(g,x,X)=>grad(g.createLinearGradient(x,0,X,0),'#241722','#7e4128','#f8bd69','#ffe7ab','#8a522b','#573119','#ac774a','#ffdd97','#9b6531','#362332');
function label(g,s,x,y,size,color,font='Mono',align='center'){
 g.fillStyle=color;g.font=size+'px '+font+','+(font==='Title'?'serif':'sans-serif');g.textAlign=align;g.textBaseline='middle';g.fillText(s,x,y);
}
const camera=()=>({x:0,z:-8.25,yaw:0,pitch:.454,bob:0,steps:0});
function walk(c,f,s,rot,dt,run,reduced){
 c.yaw=wrap(c.yaw+rot*dt*1.38);
 const v=dt*(run?6.4:3.25)/max(1,hypot(f,s));
 const x=c.x+(f*sin(c.yaw)+s*cos(c.yaw))*v,z=c.z+(f*cos(c.yaw)-s*sin(c.yaw))*v;
 const r=hypot(x,z),scale=sat(r,5.02,11.3)/max(r,.01);
 c.steps+=hypot(x*scale-c.x,z*scale-c.z);
 c.x=x*scale;c.z=z*scale;c.bob=(f||s)&&!reduced?.035*sin(c.steps*3.55):0;
}
function optical(c,W){
 const sy=sin(c.yaw),cy=cos(c.yaw),sp=sin(c.pitch),cp=cos(c.pitch),f=min(1050,W*.666),eye=4.9+c.bob;
 function project(x,z,y=0,clip=false){
   const a=x-c.x,b=z-c.z,along=b*cy+a*sy,h=eye-y,d=along*cp+h*sp;
   if(d<.25)return clip?[W*.5+f*(a*cy-b*sy)/.25,450+f*(h*cp-along*sp)/.25,f/.25,.25]:null;
   return [W*.5+f*(a*cy-b*sy)/d,450+f*(h*cp-along*sp)/d,f/d,d];
 }
 function plane(x,y,h=0){
   const u=(x-W*.5)/f,v=(y-450)/f,d=sp+v*cp;
   if(d<=0)return null;const k=(eye-h)/d;
   return [c.x+k*((cp-v*sp)*sy+u*cy),c.z+k*((cp-v*sp)*cy-u*sy)];
 }
 return {project,plane,f};
}
const at=(p,r,a,y=0)=>p(r*cos(a),r*sin(a),y);
function circle(g,p,r,y,col,w=1,fill=null,n=152){
 const pts=[];for(let i=0;i<=n;i++){const a=i*tau/n;pts.push(p(r*cos(a),r*sin(a),y,!!fill));}
 path(g,pts,col,w,fill,!!fill);
}
function dome(g,c,W,imgs,p,f){
 const mid=W/2,look=-(c.pitch-.454)*f;
 g.fillStyle='#080e1b';g.fillRect(0,0,W,900);
 if(look>77){for(let i=0;i<260;i++){star(g,(i*333.217)%W,(i*95.32)%550,1.12,'#ffefcbaf');}}
 const sw=1238,sh=sw*.5;
 // Sky sectors are distant paintings. Supports move in parallax against them.
 const shift=sw/(pi/2);
 for(let j=-4;j<=4;j++){
   const xx=mid+(j*pi/2-c.yaw)*shift;
   if(xx+sw*.5<0||xx-sw*.5>W)continue;
   const yy=look-104;
   g.drawImage(j%4?imgs.deep:imgs.sky,xx-sw*.5,yy,sw+1,sh);
   if(yy>0){const edge=g.createLinearGradient(0,yy,0,yy+132);edge.addColorStop(0,'#080e1b');edge.addColorStop(1,'#080e1b00');g.fillStyle=edge;g.fillRect(xx-sw*.5,yy,sw+1,132);}
   const shade=grad(g.createLinearGradient(xx-sw*.5,0,xx+sw*.5,0),'#06101ff2','#06101f55','#06101f06','#00000000','#01071506','#070e204d','#060d1ff2');
   g.fillStyle=shade;g.fillRect(xx-sw*.5,yy,sw+1,sh);
   if(j%4===0){
     const y=look+160;
     for(const r of [188,192,218,289])oval(g,xx-4,y,r,r,null,'#f8c88750',r===192?1.4:.8);
     for(let i=0;i<144;i++){
       const a=i*tau/144,L=i%12===0?14:i%3?3:7;
       line(g,[xx-4+cos(a)*192,y+sin(a)*192],[xx-4+cos(a)*(192+L),y+sin(a)*(192+L)],i%12?'#f9c386aa':sun,1);
       if(i%12===0)star(g,xx-4+cos(a)*218,y+sin(a)*218,3.6,snow);
     }
   }
 }
 g.fillStyle=grad(g.createLinearGradient(0,0,0,900),'#030b192f','#03223905','#0b1b3300','#030b1633','#011322d9');g.fillRect(0,0,W,900);
 // Four bay windows and a high brass rib cage.
 for(let j=0;j<8;j++){
   const a=j*pi/4+pi/8+(j%2?-.235:.235);
   const foot=p(17*sin(a),17*cos(a),-2.8);if(!foot)continue;
   const x=foot[0],y=333+look+c.z*1.7,w=foot[2]*.56;
   if(x<-220||x>W+220)continue;
   g.fillStyle='#071322';g.fillRect(x-w,-30,w*2,y+60);
   for(const frac of [-1,-.89,-.61,.61,.89,1]){g.fillStyle=brass(g,x+w*frac-4,x+w*frac+4);g.fillRect(x+w*frac-4,-15,8,y+34);}
   for(const z of [.04,.07,.11,.7,.85,.9,.94]){g.fillStyle=brass(g,x-w*1.25,x+w*1.25);g.fillRect(x-w*1.25,y*z,w*2.5,6);}
   for(const dx of [-1,1]){
    const x1=x+dx*w*1.62;
    line(g,[x1,0],[x1,y*.49],'#edc77a',1);
    oval(g,x1,y*.48,5,7,sun);star(g,x1,y*.49+18,10,snow,1.9);glow(g,x1,y*.49+18,54,sun,.67);
   }
   for(let i=0;i<19;i++){const v=y*.12+i*y*.03;oval(g,x,v,3,4,'#77492e','#ddae66');}
 }
 // Front gallery arch and handrail.
 for(let j=-2;j<3;j++){
   const a=j*pi/2-c.yaw;if(abs(a)>1.5)continue;
   const x=mid+a*shift-c.x*22*cos(j*pi/2)+c.z*22*sin(j*pi/2);
   for(const [r,w,col] of [[0,36,'#111726'],[-12,1.5,'#efbd78'],[-7,2,'#88521f'],[5,4,'#774027'],[13,2,sun],[21,1,'#89553d'],[42,1,'#f7be7899']])
     oval(g,x,look+395,669+r,552+r,null,col,w);
 }
 const groundY=sat(333+look+c.z*1.7,-120,1000);
 g.fillStyle=grad(g.createLinearGradient(0,groundY,0,935),'#101f32','#0b182a','#162a3b','#061021','#050d1b');
 g.fillRect(0,groundY,W,1020);

 for(let j=0;j<6;j++){const y=groundY+j*5;g.fillStyle=['#edded0','#8a633d','#0a1722','#1b2a3b','#896642','#071221'][j];g.fillRect(0,y,W,j===0?1:5);}
 for(let i=0;i<144;i++){
   const a=i*tau/144-c.yaw;const b=wrap(a);
   if(abs(b)>1.44)continue;
   const x=mid+f*Math.tan(b)-c.x*7*cos(a+c.yaw)+c.z*7*sin(a+c.yaw);
   if(i%6===3){
     const y=groundY-35;
     g.fillStyle=brass(g,x-9,x+9);g.fillRect(x-9,y,18,64);oval(g,x,y,11,5,'#77532e',sun,1);
     glow(g,x,y-11,53,'#ff912d',.78);oval(g,x,y-8,4,11,'#fff2ba',sun);star(g,x,y-8,7,snow);
   }else line(g,[x,groundY+12],[x+10,groundY+24],'#987646',1.4);
 }
 for(const h of [-21,-19,-4])line(g,[0,groundY+h],[W,groundY+h],h===-21?'#dfab65':'#694e3a',h===-19?3:1.2);
 g.save();g.beginPath();g.rect(0,groundY+25,W,950);g.clip();
 for(let i=0;i<112;i++){
   const a=i*tau/112;
   line(g,at(p,4.4,a,-.6),at(p,28,a,-.6),i%4?'#83c6ef16':'#fccc8351',1);
 }
 for(const r of [5.3,5.42,6.5,7.5,8.3,8.4,8.6,9.5,11,11.12,12,13,13.08,13.2,15,17,20,23,26]){
    circle(g,p,r,-.6,r%1?'#c38f4d66':'#568ba44a',1.4,null,180);
 }
 for(let i=0;i<24;i++){
   const a=i*tau/24,b=at(p,7.9,a,-.6);if(!b)continue;
   glow(g,b[0],b[1],40,sun,.25,.43);star(g,b[0],b[1],4,sun);
 }
 g.restore();
 const side=grad(g.createLinearGradient(0,0,W,0),'#010714c9','#06101c19','#02091200','#0313231f','#020815c9');
 g.fillStyle=side;g.fillRect(0,0,W,900);
}
function platform(g,p,W){
 const mid=W*.5, golden=brass(g,mid-550,mid+550);
 // Turned brass and enamel drum constructed from coaxial rings.
 const rr=3.91;
 for(const [h,r,c,l,w] of [[-.56,4.03,'#141c2d','#8f6440',4],[-.51,4.05,golden,'#16101a',2],[-.44,4.03,'#111c2b','#dda55e',2],[-.37,3.97,'#273546','#42677f',3],[-.32,3.97,'#0a2032','#09121e',2],[-.25,4.01,golden,sun,1],[-.18,4.02,'#141d2c','#fbd8a5',2],[-.14,4.02,'#0b1728','#040d19',1],[-.09,3.99,golden,'#c08443',1],[-.02,3.97,'#141c29','#ffe7ae',1],[0,rr,'#0b1826','#261b21',3]]){
   circle(g,p,r,h,l,w,c,180);
 }
 const center=p(0,0),face=center?grad(g.createRadialGradient(center[0],center[1],0,center[0],center[1],500),'#153949','#0b2533','#0e2335','#071725'):'#0a2336';
 circle(g,p,3.55,.002,'#bf8755',2,face);
 for(let i=0;i<72;i++){
  const a=tau*i/72,b=a+tau/72;
  const pc=[at(p,3.51,a),at(p,3.88,a),at(p,3.88,b),at(p,3.51,b)];
  path(g,pc,'#b4915a55',.8,i%6?'#21334388':'#745235a9',true);
  if(i%3===0){
    const m=a+.005;
    line(g,at(p,.29,m),at(p,3.48,m),'#80c5dc22',1);
  }
 }
 for(const r of [.37,.43,1.48,2.2,2.92,3.26,3.34,3.41,3.51,3.57,3.65,3.84,3.88,3.94])
   circle(g,p,r,.006,r<3?'#a3dfed28':r===3.51||r===3.94?golden:'#d5a865aa',r===3.51?4:1.35);
 for(let j=0;j<288;j++){
   const a=j*tau/288;
   line(g,at(p,3.61,a,.02),at(p,j%12===0?3.85:j%3===0?3.77:3.69,a,.02),j%12?'#e7bc74b0':snow,j%3?1:1.9);
   if(j%12===0){const x=at(p,3.42,a,.01);if(x)star(g,x[0],x[1],sat(x[2]*.033,2,7),sun,.95);}
 }
 for(let j=-2;j<=2;j++){
   for(const sign of [0,1]){
     const C=2.52;
     line(g,sign?p(-C,j,.02):p(j,-C,.02),sign?p(C,j,.02):p(j,C,.02),j?'#72d6e638':'#88eaef65',j?1.3:2);
     const q=sign?p(-2.63,j,.02):p(j,-2.59,.02);
     if(q&&q[2]<350)label(g,String(j),q[0],q[1],sat(q[2]*.145,12,19),'#a5c7d2b9');
   }
 }
 for(const [x,z] of Gantry.grid){
  const q=p(x,z,.025);if(!q)continue;
  let k=q[2],s=sat(k*.0052,.32,.86);
  oval(g,q[0],q[1],k*.106,k*.106*s,'#020c17','#cbae75',1.35);
  oval(g,q[0],q[1],k*.073,k*.073*s,'#0d2331','#5d8fa0',1);
  oval(g,q[0],q[1],k*.025,k*.025*s,'#9bcada');
 }
}
function calipers(g,p,pts,angle,hue,aux,t,lit){
 const C=cos(angle),S=sin(angle),v=(x,z,y=.08)=>p(C*x-S*z,S*x+C*z,y);
 const xs=pts.map(q=>q[0]*C+q[1]*S),lo=min(...xs),hi=max(...xs);
 // The jaws are the supporting lines and the ruler follows their common normal.
 const thick=aux?1.7:3;
 const tip=3.49;
 line(g,v(-tip,0),v(tip,0),rgba(hue,.48),1.45);
 const left=v(lo,0),right=v(hi,0);
 for(const [w,a] of [[13,.13],[6,.4],[2.5,1]])line(g,left,right,rgba(hue,a),w);
 for(const m of [lo,hi]){
    const h=Math.sqrt(3.35*3.35-m*m);
    const l=v(m,-h),r=v(m,h);
    if(!l||!r)continue;
    const bar=[l,r,v(m,h,.28),v(m,-h,.28)];
    path(g,bar,rgba(hue,.55),1,rgba(hue,aux?.06:.13),true);
    line(g,l,r,rgba(hue,.19),10);line(g,l,r,hue,thick);
    for(const dir of [-1,1]){
      const pt=v(m,h*dir),end=v(m,h*dir,.23);
      if(!pt||!end)continue;
      line(g,pt,end,'#44291e',10);line(g,pt,end,hue,4);
      const r=sat(pt[2]*.055,2,12);glow(g,end[0],end[1],r*4,hue,.8);oval(g,end[0],end[1],r,r,'#111e2e',hue,1.5);star(g,end[0],end[1],r,snow);
    }
    const dot=v(m,0);if(dot){oval(g,dot[0],dot[1],5,5,'#111727',hue,2);star(g,dot[0],dot[1],4,hue);}
 }
 if(!aux){
   for(let j=0;j<3;j++){
     const [x,z]=pts[j],m=xs[j],top=v(m,0,.11);
     g.setLineDash([5,5]);line(g,p(x,z,.11),top,rgba(colors[j],.78),1.55);g.setLineDash([]);
     if(top)oval(g,top[0],top[1],3.8,3.8,colors[j],snow,1);
   }
   for(const dir of [-1,1]){
     const q=v(3.67*dir,0,.096);
     if(!q)continue;
     const [x,y,k]=q,rr=sat(k*.169,13,35);
     glow(g,x,y,rr*3,hue,.63);oval(g,x,y,rr,rr,brass(g,x-rr,x+rr),snow,1);oval(g,x,y,rr*.72,rr*.72,'#1b2132','#432814',1.5);star(g,x,y,rr*.55,lit?teal:snow);
   }
 }
}
function beacon(g,p,q,j,t,selected,lit,hot,lift=0) {
 const [x,z]=q,col=colors[j],base=p(x,z,.06);if(!base)return;
 const k=base[2],height=.75+.06*sin(1.4*t+j)+lift,top=p(x,z,height);
 if(!top||k>700)return;
 const [X,Y]=top;
 if(X < -k||X>g.canvas.width*3+k)return;
 const squash=sat(k*.005,.34,.92);
 const disk=(h,r,c,stroke,w=1)=>{const pt=p(x,z,h);if(pt)oval(g,pt[0],pt[1],r*k,r*k*squash,c,stroke,w);};
 glow(g,base[0],base[1],k*.85,col,.44,.48);
 disk(.048,.354,'#08131fc0',selected?col:'#ac885d',1.45);
 if(selected||hot)disk(.05,.42+.02*cos(t*3),null,col,1.7);
 for(const [h,r,fill,outline] of [[.07,.306,'#0b0e1a','#331f22'],[.104,.298,'#472c1e',sun],[.14,.262,'#061220','#eab667'],[.173,.239,'#09192a',col],[.195,.185,rgba(col,.54),'#395666']])
    disk(h,r,fill,outline,1.55);
 for(let b=0;b<3;b++){const i=(t*.55+b/3)%1;disk(.2+i*.35,.148-i*.069,null,rgba(col,.62*(1-i)),1.25);}
 const a=p(x,z,.2);if(a)line(g,a,top,col,1.4);
 // Orbiting brass bands rotate around the levitated polyhedron in world space.
 glow(g,X,Y,k*.64,ink,.84);
 glow(g,X,Y,k*.57,col,lit?.98:.53);
 for(let n=0;n<2;n++){
   let curve=[];
   for(let l=0;l<=54;l++){
     const aa=l*tau/54+.3*t,dx=cos(aa)*.345,dy=sin(aa)*.31;
     curve.push(p(x+dx,z+dy,height+(n?1:-1)*dx*.61));
   }
   path(g,curve,n?rgba(col,.66):'#ffcf78cc',1.4);
   const orb=curve[0];if(orb){glow(g,...orb.slice(0,2),9,col,.8);oval(g,orb[0],orb[1],2.76,2.76,snow);}
 }
 const pts=[],n=5+j, spin=.59*t+j;
 for(let b=0;b<n;b++){
   const a=tau*b/n+spin;pts.push(p(x+.217*cos(a),z+.217*sin(a),height+.04*cos(2*a)));
 }
 const faces=[];
 for(const side of [-1,1])for(let b=0;b<n;b++){
    const tri=[p(x,z,height+side*.36),pts[b],pts[(b+1)%n]];
    if(tri.every(Boolean))faces.push([tri,tri.reduce((a,v)=>a+v[3],0),.54+.38*cos(tau*b/n+spin+.62)+.08*side]);
 }
 faces.sort((a,b)=>b[1]-a[1]);
 for(const [f,d,b] of faces){
   const c=grad(g.createLinearGradient(f[0][0],f[0][1],f[1][0],f[1][1]),'#fff3db',rgba(col,.8),rgba('#092143',1-b*.94));
   path(g,f,rgba('#ffffff',.3+.57*b),1,c,true);
 }
 glow(g,X,Y,.2*k,col,.91);star(g,X,Y,k*.09,snow);
 const badge=p(x,z,1.32+lift);if(!badge)return;
 const [bx,by]=badge, r=sat(badge[2]*.149,14,24);
 line(g,[bx,by+r],[X,Y-.31*k],rgba(col,.6),1);
 oval(g,bx,by,r+2,r+2,'#061220e8',selected?snow:col,selected?2:1);
 if(selected)oval(g,bx,by,r-2,r-2,rgba(col,.18),col,1);
 label(g,'ABC'[j],bx,by+1,r*1.23,col,'Sans');
}
function renderer(make,imgs){
 let cached,back;
 function paint(g,W,c,model,t,state){
  const {project:p,plane,f}=optical(c,W);
  const key=[W,c.x,c.z,c.yaw,c.pitch,c.bob].join('/');
  if(key!==cached){
    if(!back||back.width!==W)back=make(W,900);
    const ctx=back.getContext('2d');
    ctx.save();ctx.clearRect(0,0,W,900);
    dome(ctx,c,W,imgs,p,f);platform(ctx,p,W);ctx.restore();cached=key;
  }
  g.drawImage(back,0,0,W,900);
  const pts=state.positions,s=model.s,lit=model.reading.ready,angle=state.angle;
  const aim=state.target;
  const ghost=state.ghost,col=lit?teal:sun,aux=model.m.v!==undefined||model.index===6;
  const floor=pts.map(([x,z])=>p(x,z,.105));
  path(g,floor,null,0,rgba(col,lit?.14:.066),true);
  if(aux)calipers(g,p,pts,angle+pi/2,blue,true,t,lit);
  calipers(g,p,pts,angle,col,false,t,lit);
  for(let j=0;j<3;j++){
    const a=pts[j],b=pts[(j+1)%3],u=p(...a,.18),v=p(...b,.18);
    if(!u||!v)continue;
    const rainbow=grad(g.createLinearGradient(u[0],u[1],v[0],v[1]),colors[j],lit?teal:'#ffefc6',colors[(j+1)%3]);
    line(g,u,v,rgba(col,.12),10);line(g,u,v,rainbow,2);
    for(let k=0;k<4;k++){
      const f=(.27*t+k*.25)%1;
      const q=p(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,.18);
      if(!q)continue;glow(g,q[0],q[1],12,col,.97);star(g,q[0],q[1],3.7,snow);
    }
  }
  if(ghost&&!model.m.locked) {
    const q=p(...ghost,.08);if(q){
      const [x,y,k]=q,color=colors[state.selected];glow(g,x,y,k*.37,color,.69,.72);
      oval(g,x,y,k*.185,k*.12,null,color,2.3);
      label(g,'('+ghost.join(', ')+')',x,y-27,16,snow);
      if(state.drag){g.setLineDash([8,6]);line(g,q,floor[state.selected],color,2);g.setLineDash([]);}
    }
  }
  const order=pts.map((pt,j)=>[pt,j,floor[j]]).filter(r=>r[2]).sort((a,b)=>b[2][3]-a[2][3]);
  const hits=[];
  for(const [pt,j,q] of order){
    const lift=model.index===6?pts.slice(0,j).filter(a=>Gantry.same(pt,a)).length*.70:0;
    beacon(g,p,pt,j,t,!model.m.locked&&j===state.selected,lit,aim===j,lift);
    for(const h of [.05,.42,.78,1.3]){
      const b=p(...pt,h+lift);
      if(b)hits.push({j,x:b[0],y:b[1],r:sat(b[2]*.27,21,56)});
    }
  }
  const skyX=W/2-c.yaw*1238/(pi/2)-4,skyY=160-(c.pitch-.454)*f;
  for(let i=0;i<6;i++) {
    const a=tau*i/6,x=skyX+cos(a)*161,y=skyY+sin(a)*161;
    if(!state.done[i])continue;glow(g,x,y,35,sun,.96);star(g,x,y,11,snow);
  }
  if(state.done.every(Boolean)&&(!state.pulse||state.pulse>.46)){
    const v=state.pulse?sat((state.pulse-.46)*2.4,0,1):1;
    glow(g,skyX,skyY,335,sun,.83*v);
    const orb=grad(g.createRadialGradient(skyX,skyY,0,skyX,skyY,148),'#fffade','#ffe4a1','#fca64d','#ffcb72','#fff9d8');
    g.save();g.globalAlpha=.94*v;oval(g,skyX,skyY,145,145,orb,snow,3);g.restore();
    for(let i=0;i<24;i++){
     const u=t*.06+tau*i/24;
     star(g,skyX+cos(u)*175,skyY+sin(u)*175,(4+sin(i*4+t))*v,snow);
    }
    glow(g,skyX,skyY,507,'#fffed3',v*.76,.11);
  }
  if(state.pulse>0){
    const a=state.pulse;
    for(const pt of pts){
      const q=p(...pt,.75);if(!q)continue;
      const X=skyX,Y=skyY,amt=sat(a*2.12,0,1);
      const b=[q[0]+(X-q[0])*amt,q[1]+(Y-q[1])*amt];
      for(const [r,h] of [[32,.12],[12,.36],[5,.59],[1.5,1]])line(g,q,b,rgba(r<=5?snow:sun,h*sin(pi*a)),r);
      glow(g,b[0],b[1],73,sun,sin(pi*a));
    }
    const v=sat((a-.425)*2,0,1);
    if(v>0){
      glow(g,skyX,skyY,890*v,'#ffbd67',sin(pi*v)*.8);
      glow(g,skyX,skyY,600*v,'#fff9e7',sin(pi*v)*.92,.117);
      for(let i=0;i<76;i++){
        const r=110+v*(152+(i*41)%321),u=i*4.367;
        star(g,skyX+cos(u)*r,skyY+sin(u)*r,sin(pi*v)*(2+(i*13)%7),snow);
      }
    }
  }
  for(let i=1;i<90;i++){
    const q=p(7.9*sin(i*17.817),7.9*cos(i*33.23),.1+((i*2.35+t*.049)%5.2));
    if(!q||q[0]<0||q[0]>W||q[1]<0||q[1]>900)continue;
    const r=sat(q[2]*.007,.42,2);
    oval(g,q[0],q[1],r,r,rgba(snow,.32+.26*sin(t+i)));
  }
  const l=g.createLinearGradient(0,620,0,900);l.addColorStop(0,'#030e1a00');l.addColorStop(1,'#020814ee');g.fillStyle=l;g.fillRect(0,620,W,280);
  const handles=[-1,1].map(d=>p(3.67*cos(angle)*d,3.67*sin(angle)*d,.096)).filter(Boolean);
  return {hits,handles,plane};
 }
 return paint;
}
return {optical,camera,walk,renderer,rgba,sun,ink,snow,teal,blue,rose,violet,colors,grad,line,path,oval,glow,star,brass,label,wrap,sat};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Room;

'use strict';
function Eclipse(paint,fx,speak,reduced=false){
 const {sun,ink,snow,teal,blue,rose,violet,colors,rgba,grad,line,path,oval,glow,star,brass,label,wrap,sat}=Room;
 const {sin,cos,PI:pi,min,max,hypot,abs}=Math;
 const C='#e6f0f5',cold='#abc6d9',pale='#f6d69d',tau=2*pi;
 const par=[4,1,3,2,3,3], tick=[1,2,4,8];
 const fmt=(x,n=2)=>(abs(x)<.5*10**(-n)?0:x).toFixed(n);
 const tag=i=>('0'+(i+1)).slice(-2),pt=q=>'('+q.join(', ')+')';
 let model=Gantry.create(),cam=Room.camera(),last=null,t=0,modal='',page=0,N=8;
 let ease=0,sound=false,hot='',focus='',msg='',ttl=0,ctx,W,areas=[],live='',pick=null,held=new Set(),award=false,stored=false;
 const state={selected:2,angle:Gantry.rad(model.s.k),positions:model.s.p.map(a=>a.slice()),ghost:null,drag:false,pulse:0,done:Array(6).fill(null),target:-1};
 let dest=state.angle,stageHint=0;
 const status=()=>{
   const r=model.reading,s=model.s;
   return model.m.title+'. '+model.m.line+' Jaws '+s.k*15+' degrees. '+(model.index===6?'Width '+fmt(r.w)+'. Price '+fmt(r.price):r.checks.map(a=>a.name==='Outline'?Gantry.shape[a.value]+', need '+Gantry.shape[a.target]:a.name+' '+fmt(a.value)+', need '+a.op+' '+fmt(a.target)).join('. '))+'. '+(model.m.locked?'Fixed stars.':'Selected '+'ABC'[state.selected]+' '+pt(s.p[state.selected]))+(r.ready?' Ready to fire.':'');
 };
 const play=id=>{if(sound)fx(id);};
 function tell(s){if(s!==live){live=s;speak(s);}}
 function toast(s,sec=3){msg=s;ttl=sec;tell(s);}
 function stop(){held.clear();cam.bob=0;pick=null;state.ghost=null;state.drag=false;state.target=-1;hot='';}
 function snap(){state.angle=dest=Gantry.rad(model.s.k);state.positions=model.s.p.map(a=>a.slice());ease=0;}
 function recenter(){cam=Room.camera();stop();}
 function show(m=''){modal=m;stop();focus='';ttl=0;page=0;tell(m?({guide:'Field guide. How to fly.',reset:'Restart this transit?',map:'Transit chart.',complete:model.m.title+' complete. '+model.m.lesson})[m]:status());}
 function enter(i){
   if(i===6&&model.index!==6)last=model;
   if(i!==6)last=null;
   model=Gantry.create(i);state.selected=2;snap();recenter();show();stageHint=0;
 }
 function changed(){
   let d=Gantry.rad(model.s.k)-dest;dest+=d-pi*Math.round(d/pi);
   if(reduced)snap();else ease=.18;
   ttl=0;state.ghost=null;play(model.reading.ready?'align':'click');tell(status());
 }
 function turn(n){if(model.turn(n))changed();}
 function select(j){state.selected=j;ttl=0;tell(status());play('click');}
 function place(j,where){
   if(model.m.locked)return toast('The stars are fixed. Turn the gold arms with Q or E.');
   if(!where||where.some(x=>abs(x)>2))return toast('Choose a socket inside the grid.');
   if(model.move(j,where))changed();
   else if(!Gantry.same(model.s.p[j],where))toast('Occupied. Pick a free socket.');
 }
 function clue(){
   if(model.reading.ready)return toast('The eclipse is aligned. Fire the beam.');
   if((!stageHint&&model.moves===0)||model.index===6){stageHint=1;toast(model.m.hint,8);}
   else toast(Gantry.nearest(model.index,model.s).hint,7);
 }
 function fire(){
   if(!model.fire()){
      const row=model.reading.checks.find(a=>!a.ok);if(!row)return;
      if(row.name==='Outline')return toast('Make a '+Gantry.shape[row.target].toLowerCase()+' with the three stars.');
      if(row.name==='Price')return toast(row.op==='≤'?'The outline is too long. Draw a star closer.':'Spread the stars farther apart.');
      return toast(row.name+' is too '+(row.value>row.target?'wide.':'narrow.')+' Try a different angle or press T.');
   }
   play('open');award=model.moves<=par[model.index];stored=state.done[model.index];
   state.done[model.index]=min(stored??Infinity,model.moves);
   ttl=0;recenter();snap();state.pulse=.001;tell('Beam fired. '+model.m.title+' aligned.');
 }
 function action(id){
   if(state.pulse>0)return;
   if(id==='sound'){sound=!sound;play('click');return;}
   if(id==='calm'){reduced=!reduced;snap();return;}
   if(id==='leave'){show();return;}
   if(id==='guide'||id==='reset'||id==='map'){show(id);return;}
   if(id==='again'){model.reset();stageHint=0;state.selected=2;recenter();snap();show();return;}
   if(id==='next'){enter(model.index+1);return;}
   if(id==='back'){if(last){model=last;last=null;state.selected=2;snap();recenter();show();}else enter(0);return;}
   if(id.startsWith('level')){const n=Number(id.slice(5));if(n===6||n===0||state.done[n-1]!=null){if(n===model.index)show();else enter(n);}return;}
   if(id==='tabLab'){show('guide');page=1;return;}
   if(id.startsWith('tab')){page=Number(id.slice(-1));tell(['Controls','Measurement lab','Credits'][page]);return;}
   if(id==='samples'){N=N>=512?4:N*2;return;}
   if(modal)return;
   if(id==='home'){recenter();return;}
   if(id==='hint'){clue();return;}
   if(id==='undo'){if(model.undo())changed();else toast('No moves to undo.');return;}
   if(id==='fire'){fire();return;}
   if(id==='left'||id==='right'){turn(id==='left'?-1:1);return;}
   if(id==='d'||id==='n'){const s=model.s;model.experiment(id==='d'?tick[(tick.indexOf(s.d)+1)%4]:s.d,id==='n'?s.n%4+1:s.n);tell(status());return;}
   if(id.startsWith('cell')){place(state.selected,Gantry.grid[+id.slice(4)]);return;}
   if(id.startsWith('pick')){select(Number(id.slice(-1)));return;}
 }
 function key(code,down,repeat=false){
   if(!down){held.delete(code);return;}
   if(state.pulse)return;
   if(modal){
     if(repeat)return;
     if(code==='Escape'||code==='KeyG'||code==='KeyM')action(modal==='complete'?'map':'leave');
     else if(code==='Enter')action(modal==='complete'?'next':modal==='reset'?'again':'leave');
     else if(modal==='guide'&&['ArrowLeft','ArrowRight'].includes(code))action('tab'+((page+(code==='ArrowLeft'?2:1))%3));
     return;
   }
   if(['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','KeyJ','KeyL'].includes(code)){held.add(code);return;}
   if(repeat&&!['KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code))return;
   const opt={KeyQ:'left',KeyE:'right',KeyR:'reset',KeyT:'hint',KeyF:'home',KeyG:'guide',KeyZ:'undo',KeyM:'map',Escape:'home',Enter:model.index===6?'guide':'fire',Space:model.index===6?'guide':'fire',Digit1:'pick0',Digit2:'pick1',Digit3:'pick2'};
   if(opt[code])return action(opt[code]);
   if(code.startsWith('Arrow')){
     if(model.m.locked)return turn(['ArrowRight','ArrowUp'].includes(code)?1:-1);
     const [x,z]=model.s.p[state.selected];
     place(state.selected,[x+(code==='ArrowRight')-(code==='ArrowLeft'),z+(code==='ArrowUp')-(code==='ArrowDown')]);
   }
 }
 function update(dt){
   dt=sat(dt,0,.09);
   if(modal)return;
   if(!reduced)t+=dt;
   ttl=max(0,ttl-dt);
   if(state.pulse){
     state.pulse+=dt/(reduced?.12:1.32);
     if(state.pulse>=1){state.pulse=0;show('complete');}
     return;
   }
   if(ease){
     const k=min(1,dt/ease);ease=max(0,ease-dt);
     state.angle+=(dest-state.angle)*k;
     state.positions.forEach((p,j)=>{p[0]+=(model.s.p[j][0]-p[0])*k;p[1]+=(model.s.p[j][1]-p[1])*k;});
     if(!ease)snap();
   }
   const b=id=>+held.has('Key'+id);
   if(held.size||cam.bob)Room.walk(cam,b('W')-b('S'),b('D')-b('A'),b('L')-b('J'),dt,held.has('ShiftLeft')||held.has('ShiftRight'),reduced);
 }
 function detect(x,y){
   const loc=liveView;if(!loc||modal||state.pulse)return null;
   for(const p of loc.handles)if(hypot(x-p[0],y-p[1])<max(23,p[2]*.21))return {kind:'wheel'};
   const floor=loc.plane(x,y,.025);
   if(floor&&!model.m.locked){
    const q=floor.map(Math.round);
    if(q.every(a=>abs(a)<=2)&&hypot(floor[0]-q[0],floor[1]-q[1])<.18&&!model.s.p.some(a=>Gantry.same(a,q)))return {kind:'socket',q};
   }
   let match,err=1.05;
   for(const o of loc.hits){const e=hypot(o.x-x,o.y-y)/o.r;if(e<err){match=o.j;err=e;}}
   if(match!==undefined)return {kind:'beacon',j:match};
   const v=loc.plane(x,y,.025);if(!v)return null;
   if(abs(hypot(...v)-3.69)<.23)return {kind:'wheel'};
   const q=v.map(Math.round);
   if(!model.m.locked&&q.every(a=>abs(a)<=2)&&hypot(v[0]-q[0],v[1]-q[1])<=.39)return {kind:'socket',q};
   return null;
 }
 let liveView;
 function pointer(mode,x,y){
   if(!liveView||modal||state.pulse)return '';
   const hit=detect(x,y),at=liveView.plane(x,y,.025);
   if(mode==='down'){
     pick={x,y,ox:x,oy:y,hit,drag:false};
     if(hit?.kind==='beacon')select(hit.j);
     return hit?'pointer':'grab';
   }
   if(mode==='cancel'){state.drag=false;pick=null;state.ghost=null;state.target=-1;return 'grab';}
   if(pick&&hypot(x-pick.ox,y-pick.oy)>5)pick.drag=true;
   if(pick&&pick.drag){
     if(pick.hit?.kind==='wheel'){
       if(at&&hypot(...at)>.5)turn(Math.round(Math.atan2(at[1],at[0])*12/pi)-model.s.k);
     }else if(pick.hit?.kind==='beacon'&&!model.m.locked){
       state.drag=true;const q=at?.map(Math.round);
       state.ghost=q&&q.every(a=>abs(a)<=2)?q:null;
     }else{
       cam.yaw=wrap(cam.yaw-(x-pick.x)*.0037);
       cam.pitch=sat(cam.pitch+(y-pick.y)*.0022,-.13,1.03);
       state.ghost=null;
     }
     pick.x=x;pick.y=y;
   }
   if(mode==='up'&&pick){
     if(pick.drag&&state.drag)place(pick.hit.j,state.ghost);
     else if(!pick.drag&&pick.hit){
       const o=pick.hit;
       if(o.kind==='beacon'&&model.m.locked)toast('Stars anchored. Use Q or E to turn the gold arms.');
       if(o.kind==='wheel'&&at)turn(Math.round(Math.atan2(at[1],at[0])*12/pi)-model.s.k);
       if(o.kind==='socket')place(state.selected,o.q);
     }
     state.drag=false;pick=null;state.ghost=null;
   }
   if(!pick){state.target=hit?.kind==='beacon'?hit.j:-1;state.ghost=hit?.kind==='socket'?hit.q:null;}
   return pick?.drag?'grabbing':hit?'pointer':'grab';
 }
 const txt=(s,x,y,n=19,c=C,f='Sans',a='left')=>label(ctx,s,x,y,n,c,f,a);
 const center=(s,x,y,n=19,c=C,f='Sans')=>txt(s,x,y,n,c,f,'center');
 function para(text,x,y,w,n,c=C,f='Sans',lineH=n*1.36){
   ctx.font=n+'px '+f+',sans-serif';let row='';
   for(const v of text.split(' ')){
     const trial=row?row+' '+v:v;
     if(row&&ctx.measureText(trial).width>w){txt(row,x,y,n,c,f);row=v;y+=lineH;}else row=trial;
   }
   if(row)txt(row,x,y,n,c,f);return y+lineH;
 }
 const rule=(x,y,x2,col='#cfa3647a',w=1)=>line(ctx,[x,y],[x2,y],col,w);
 function panel(x,y,w,h,fill='#081423ed',stroke='#93764e',cut=13,lineW=1.3){
   path(ctx,[[x+cut,y],[x+w-cut,y],[x+w,y+cut],[x+w,y+h-cut],[x+w-cut,y+h],[x+cut,y+h],[x,y+h-cut],[x,y+cut]],stroke,lineW,fill,true);
 }
 function plaque(x,y,w,h) {
   panel(x,y,w,h,grad(ctx.createLinearGradient(x,y,x+w,y+h),'#101e2ef5','#06111ffa','#0a1d2bef'),'#d0a364',15);
   panel(x+5,y+5,w-10,h-10,null,'#daa96740',12,1);
   for(const k of [-1,1])star(ctx,x+w/2+k*(w/2-16),y+16,3,sun);
 }
 function btn(id,title,x,y,w,h,opt={}){
   const active=hot===id||focus===id;
   const {bright=false,chosen=false,tint=sun,size=19,help=title,quiet=false,disabled=false}=opt;
   const border=active?snow:chosen||bright?tint:quiet?'#7d98ae78':'#a4885a';
   const fg=disabled?'#8b9ba9':bright?'#101b26':chosen?tint:active?snow:quiet?C:pale;
   const fill=bright?grad(ctx.createLinearGradient(0,y,0,y+h),active?snow:'#fff2bb',tint,tint===teal?'#44c5b4':'#dfa958'):active?'#244058':chosen?rgba(tint,.16):quiet?'#071525dd':'#0c1c2dfc';
   panel(x,y,w,h,fill,border,8,active?2:1.15);
   if(focus===id)panel(x-3,y-3,w+6,h+6,null,'#ffffff',10,2);
   if(bright)panel(x+4,y+4,w-8,h-8,null,'#76512780',5,1);
   if(title.endsWith('  Enter')){
     center(title.slice(0,-7),x+w/2-29,y+h/2+1,size,fg);
     panel(x+w/2+26,y+h/2-13,58,27,'#1024381a','#15304396',4,1);
     center('Enter',x+w/2+55,y+h/2+1,15,fg,'Mono');
   }else center(title,x+w/2,y+h/2+1,size,fg,opt.font||'Sans');
   if(!disabled)areas.push({id,label:help,x,y,w,h});
 }
 function logo(){
   ctx.save();
   const shade=ctx.createLinearGradient(0,0,0,147);
   shade.addColorStop(0,'#020919df');shade.addColorStop(.56,'#010915db');shade.addColorStop(1,'#030c1700');
   ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(489,0);ctx.lineTo(390,147);ctx.lineTo(0,147);ctx.closePath();
   ctx.fillStyle=shade;ctx.fill();ctx.restore();
   const x=65,y=64;
   for(let k=0;k<3;k++)oval(ctx,x,y,37,14,null,sun,1.5,k*pi/3);
   oval(ctx,x,y,26,26,null,'#e2ba7f91',1.5);star(ctx,x,y,10,snow);
   txt('ATG   /   THE LABORATORY',120,39,15,sun,'Mono');
   txt('Eclipse Gantry',118,81,47,snow,'Title');
 }
 function hud(){
   const mid=W*.5,s=model.s,r=model.reading,m=model.m,i=model.index,free=i===6;
   const small=W<1490,side=small?238:270,pad=small?19:33;
   logo();
   btn('guide','Field guide   G',W-pad-360,32,142,48,{help:'Field guide (G)',size:18});
   btn('sound',sound?'FX on':'FX off',W-pad-206,32,85,48,{quiet:true,size:17,help:sound?'Mute effects':'Enable sound effects'});
   btn('reset','Reset   R',W-pad-109,32,109,48,{quiet:true,size:17,help:'Reset this transit (R)'});
   const left=pad,top=359;
   const ht=free?302:278;
   plaque(left,top,side,ht);
   const x=left+21;
   txt(free?'FREE EXPLORATION':'TRANSIT  '+tag(i)+' / 06',x,top+33,16,sun,'Mono');
   if(!free){
    for(let j=0;j<6;j++){
      const a=x+6+j*(side-56)/5;
      if(j<5)line(ctx,[a,top+63],[a+(side-56)/5,top+63],'#93744d',1.2);
      const lit=state.done[j]!==null||j===i;
      const color=state.done[j]!==null?teal:j===i?sun:'#687786';
      path(ctx,[[a-6,top+63],[a,top+57],[a+6,top+63],[a,top+69]],color,1.3,lit?color:ink,true);
      if(j===i)glow(ctx,a,top+63,18,sun,.57);
    }
   }
   const ty=top+(free?76:105);
   txt(m.title,x,ty,small?29:33,snow,'Title');
   para(m.line,x,ty+43,side-42,small?17:19,C);
   if(!free){
     btn('hint','Hint   T',x,top+ht-62,85,41,{help:'Hint. Press T again for a specific move.',size:16});
     btn('map','Transits',x+96,top+ht-62,side-140,41,{help:'Transit chart and free play (M)',quiet:true,size:16});
   }else{
     btn('d','d = '+s.d,x,top+182,78,39,{size:17,help:'Change index dimension'});
     btn('n',s.n+(s.n===1?' copy':' copies'),x+87,top+182,side-128,39,{size:16,help:'Change copy count'});
     btn('back','Return to journey',x,top+237,side-42,42,{size:17});
   }
   const x0=W-pad-side,rx=x0+22,rw=side-44;
   const h=free?290:i===0?228:316;
   plaque(x0,top,side,h);
   txt(free?'OBSERVATIONS':'BEAM  ALIGNMENT',rx,top+33,16,sun,'Mono');
   rule(rx,top+55,rx+rw);
   if(!free&&i===0){
     txt('Gold span',rx,top+85,19,pale);
     txt(fmt(r.w),rx,top+130,small?39:45,r.ready?teal:snow,'Mono');
     txt('/  2.00',rx+rw,top+136,19,cold,'Mono','right');
     const y=top+177;
     rule(rx,y,rx+rw,'#25425b',7);rule(rx,y,rx+rw*min(1,r.w/4),r.ready?teal:sun,7);
     const x=rx+rw*.5;
     line(ctx,[x,y-10],[x,y+10],snow,2);star(ctx,x,y,6,snow);
     center(r.ready?'ALIGNED':'TARGET',x,y+25,14,r.ready?teal:cold,'Mono');
   }else if(!free){
     txt('NOW',rx+rw*.64,top+78,13,cold,'Mono','right');txt('GOAL',rx+rw,top+78,13,cold,'Mono','right');
     let y=top+110;
     for(const ch of r.checks){
        const c=ch.ok?teal:ch.name==='Blue span'?blue:ch.name==='Gold span'?sun:C;
        if(ch.ok)star(ctx,rx-10,y,4,teal);
        txt(ch.name.replace(' span',''),rx,y,small?16:17,c);
        if(ch.name==='Outline'){
          txt(ch.ok?Gantry.shape[ch.target]:'Need '+Gantry.shape[ch.target].toLowerCase(),rx+rw,y,small?15:17,c,'Sans','right');
        }else{
          txt(fmt(ch.value,!ch.ok&&fmt(ch.value)===fmt(ch.target)?3:2),rx+rw*.64,y,small?16:18,c,'Mono','right');
          txt((ch.op==='='?'':ch.op)+fmt(ch.target),rx+rw,y,small?15:17,ch.ok?teal:pale,'Mono','right');
        }
        rule(rx,y+18,rx+rw,'#568ba44d');y+=39;
     }
     txt('d '+s.d+'   /   '+s.n+(s.n===1?' copy':' copies'),rx,top+266,15,cold,'Mono');
     txt(r.ready?'All aligned':model.moves+' moves   /   par '+par[i],rx,top+290,16,r.ready?teal:pale);
   }else{
     let y=top+85;
     for(const [key,val] of [['Gold',fmt(r.w,3)],['Blue',fmt(r.v,3)],['Outline',Gantry.shape[r.h]],['Half perimeter',fmt(r.delta,3)],['Mean width',fmt(r.mean,3)],['Price',fmt(r.price,3)]]){
       txt(key,rx,y,small?15:17,C);txt(val,rx+rw,y,small?16:18,key==='Price'?sun:teal,'Mono','right');y+=34;
     }
   }
   const dock=mid-(m.locked?299:421),width=m.locked?598:842;
   let a=dock+16,y=765;
   plaque(dock,y-14,width,88);
   if(!m.locked){
     for(let j=0;j<3;j++){
        btn('pick'+j,'ABC'[j],a,y,47,55,{chosen:state.selected===j,tint:colors[j],font:'Title',size:28,help:'Select star '+'ABC'[j]+' at '+pt(s.p[j])+' ('+(j+1)+')'});a+=54;
     }
     center(pt(s.p[state.selected]),a+34,y+28,15,colors[state.selected],'Mono');a+=84;
   }
   btn('left','‹  Q',a,y,65,55,{size:21,help:'Turn gold axis back 15 degrees (Q)'});
   center('ANGLE',a+120,y+11,13,sun,'Mono');
   center((s.k*15)+'°',a+120,y+37,27,snow,'Mono');
   btn('right','E  ›',a+175,y,65,55,{size:21,help:'Turn gold axis forward 15 degrees (E)'});
   btn('undo','Undo  Z',a+254,y,93,55,{quiet:true,size:17,help:'Undo last move (Z)'});
   if(!free)btn('fire',r.ready?'Fire beam  Enter':'Check  Enter',a+361,y,m.locked?204:202,55,{size:19,bright:true,tint:r.ready?teal:sun,help:r.ready?'Fire beam (Enter)':'Check alignment (Enter)'});
   else btn('tabLab','Measure',a+361,y,202,55,{size:21,bright:true,help:'Inspect the current geometry'});
   if(ttl>0){
     ctx.font='18px Sans,sans-serif';const len=min(W-115,ctx.measureText(msg).width+56);
     const lines=ctx.measureText(msg).width>len-39?2:1;
     panel(mid-len/2,731-lines*26,len,lines*26+12,'#071526fa','#b89560',9);
     if(lines===1)center(msg,mid,724,18,snow);else para(msg,mid-len/2+20,696,len-40,18,snow);
   }else if(r.ready&&!state.pulse){
     panel(mid-148,687,296,44,'#052b32f0',teal,10);center('Aligned   ·   Fire the beam',mid,710,19,teal);
   }
   btn('home','Recenter   F',W-pad-141,838,141,42,{quiet:true,size:16,help:'Return to the starting view (F)'});
   btn('calm',reduced?'Motion low':'Motion full',pad,838,137,42,{quiet:true,size:16,help:'Toggle reduced motion'});
   const hint=m.locked?'Q / E   Turn the jaws       ·       Drag the rim       ·       WASD   Walk       ·       Drag sky to look':'1 2 3   Select     ·     Drag star or use arrows     ·     Q / E   Turn     ·     WASD   Walk     ·     Drag sky to look';
   center(hint,mid,862,small?15:17,'#c7d4de');
 }
 function overlay(){
   areas=[];const mid=W/2,g=ctx;
   g.fillStyle='#020916bb';g.fillRect(0,0,W,900);
   const heading=(t,y,n=51)=>center(t,mid,y,n,snow,'Title');
   if(modal==='guide'){
    const x=mid-455;
    plaque(x,85,910,730);
    center('ATG    /    FIELD GUIDE',mid,126,17,sun,'Mono');
    ['Controls','Measurement lab','Credits'].forEach((s,i)=>btn('tab'+i,s,x+45+i*278,165,264,48,{chosen:page===i,size:19}));
    if(page===0){
     heading('Bring back the light',271,43);
     para('Light six beacons around the eclipse. Every successful shot records your fewest moves for this visit. You can always take another shot.',x+58,325,792,21);
     for(const [i,a] of [
       ['Q / E   ·   RIM','Rotate the gold axis 15° at a time. Each tick costs one move.'],
       ['1 2 3   ·   ARROWS','After the first transit, select a star and move it to a socket.'],
       ['MOUSE','Drag a star or click an empty socket. Each relocation costs one move.'],
       ['WASD   ·   SHIFT','Walk or run around the deck. Drag the sky or use J / L to look.'],
       ['F   ·   Z   ·   R','Recenter the view, undo a move or restart this transit.'],
       ['T   ·   ENTER','Ask for a clue, then a suggested move. Enter tests the beam.'],
       ['M   ·   G   ·   ESC','Transit chart, field guide or close a panel.']
     ].entries()){
       const y=413+i*43;
       txt(a[0],x+57,y,16,sun,'Mono');txt(a[1],x+274,y,16.8,C);
     }
    }else if(page===1){
      const r=model.reading,s=model.s,est=ATG03.sampled(s.p,N);
      const l=x+58,top=317;
      heading('What the jaws measure',257,40);
      txt('WIDTH   /   HALF TURN',l,top,16,sun,'Mono');
      const X=k=>l+k*2,Y=v=>top+196-v*28;
      for(let k=0;k<=6;k+=2){rule(l,Y(k),l+360,'#a4d2e04d');txt(String(k),l-9,Y(k),13,cold,'Mono','right');}
      const dots=Array.from({length:181},(_,k)=>[X(k),Y(ATG03.width(s.p,k*pi/180))]);
      path(g,dots,teal,2.25);rule(l,Y(r.mean),l+360,sun,1.3);
      for(let i=0;i<N;i++){const a=(i+.5)*180/N;oval(g,X(a),Y(ATG03.width(s.p,a*pi/180)),N<=64?3:1.1,N<=64?3:1.1,violet);}
      const at=X(s.k*15);line(g,[at,Y(0)],[at,Y(r.w)],sun,2);oval(g,at,Y(r.w),5,5,snow);
      for(let a of [0,90,180])center(a+'°',X(a),Y(0)+17,14,cold,'Mono');
      let y=312;
      for(const [a,b] of [['Hull',Gantry.shape[r.h]],['Perimeter P',fmt(r.perimeter,4)],['Mean  P / π',fmt(r.mean,5)],['Sampled mean',fmt(est,5)],['Absolute error',abs(est-r.mean).toExponential(3)],['Normalized  P / 2',fmt(r.delta,5)],['Model price',fmt(r.price,5)]]){
       txt(a,x+475,y,19,C);txt(b,x+850,y,18,sun,'Mono','right');y+=35;
      }
      btn('samples',N+' midpoint samples   ›',l,557,355,44,{help:'Double integration samples (cycles from 512 to 4)',size:17});
      txt(s.n+' × (P / 2) × log2('+s.d+')',x+475,578,21,teal,'Mono');
      para('The shadow is the largest projection minus the smallest. Blue measures at 90° to gold. A line has perimeter twice its length. A point has zero. The beam tests unrounded values with 1e-9 tolerance. Purple samples only estimate the mean.',l,639,796,18,C);
    }else{
      heading('A sky built from geometry',276,43);
      const l=x+60;
      let y=344;
      for(const p of [
        'Eclipse Gantry  ·  Browser R2  ·  An original orbital puzzle based on the Arithmetic Tensor Geometry Mathematical Learning Library, lessons 01 and 03, v0.12.0.',
        'The ATG Mathematical Learning Library contributors provide the original course code under MIT and teaching material under CC BY 4.0. This game adapts those ideas into a fictional six-transit instrument. Its price models a shared index. It is not a physical energy law.',
        'The eclipse and deep sky are generated artwork. Cormorant Garamond, DM Mono and Space Grotesk retain their SIL Open Font Licenses. Full notices accompany this file. No additional reuse license is granted for new game material.',
        'No network requests or persistent saves. Reloading starts a fresh journey.'
      ])y=para(p,l,y,786,19,C)+20;
    }
    btn('leave','Back to the deck   Esc',mid-152,736,304,52,{bright:true});
   }else if(modal==='reset'){
    plaque(mid-322,298,644,294);heading('Reset this transit?',362,44);
    center('Your best scores will stay until you close the game.',mid,431,20,C);
    btn('leave','Cancel   Esc',mid-261,491,247,56);
    btn('again','Reset  Enter',mid+14,491,247,56,{bright:true});
   }else if(modal==='map'){
    const x=mid-355;
    plaque(x,90,710,720);heading('Transit chart',153);
    center('Fewest moves this session   /   A star marks par',mid,211,18,cold);
    for(let i=0;i<6;i++){
      const locked=i>0&&state.done[i-1]===null,b=state.done[i];
      const y=250+i*62;
      btn('level'+i,tag(i)+'    '+Gantry.presets[i].title,x+46,y,370,50,{disabled:locked,chosen:i===model.index});
      txt(locked?'Locked':b===null?'Open':b+' moves   /   '+par[i],x+461,y+26,17,locked?cold:C,'Mono');
      if(b!==null&&b<=par[i])star(g,x+440,y+26,8,sun);
    }
    btn('level6','Open orbit   ·   Experiment freely',x+46,646,618,52,{bright:true});
    btn('leave','Return   Esc',mid-126,727,252,48);
   }else if(modal==='complete'){
    const i=model.index,x=mid-367;
    plaque(x,232,734,466);
    glow(g,mid,247,118,sun,.42,.85);star(g,mid,248,23,snow);
    center('TRANSIT  '+tag(i)+'  /  06    ·    '+(award?'PERFECT ALIGNMENT':'BEACON LIT'),mid,297,17,teal,'Mono');
    heading(i===5?'Daylight returns':model.m.title,354);
    para(model.m.lesson,x+65,428,607,22,C);
    center('Moves  '+model.moves+'     Par  '+par[i]+'     Best  '+state.done[i],mid,544,18,sun,'Mono');
    btn('again','Replay',x+53,592,147,60);btn('map','Transits',x+213,592,153,60);
    btn('next',i===5?'Open orbit  Enter':'Next transit  Enter',x+379,592,296,60,{bright:true});
   }
 }
 function draw(g,w){
   ctx=g;W=w;areas=[];
   liveView=paint(g,w,cam,model,t,{...state,pulse:reduced?0:state.pulse});
   if(!state.pulse&&!modal)hud();else if(reduced&&state.pulse){g.fillStyle='#02102040';g.fillRect(0,0,w,900);}
   if(!modal&&!state.pulse&&!model.m.locked){
     const p=Room.optical(cam,W).project;
     Gantry.grid.forEach((q,j)=>{
       if(model.index!==6&&model.s.p.some(a=>Gantry.same(a,q)))return;
       const a=p(...q,.025);if(!a||a[0]<18||a[0]>W-18||a[1]<18||a[1]>882)return;
       const id='cell'+j;
       areas.push({id,label:'Move '+'ABC'[state.selected]+' to '+pt(q),x:a[0]-17,y:a[1]-17,w:34,h:34,keyOnly:true});
       if(focus===id){oval(g,a[0],a[1],20,18,'#051c33bc',snow,2);star(g,a[0],a[1],10,sun);}
     });
   }
   if(modal)overlay();
   return areas;
 }
 return {draw,key,stop,action,pointer,update,status,hover:id=>hot=id,focus:id=>focus=id,
  get model(){return model;},get cam(){return cam;},get modal(){return modal;},get paused(){return !!modal;},get reduced(){return reduced;}};
}
if(typeof module!=='undefined'&&module.exports)module.exports=Eclipse;

'use strict';
(async function startGantry(){
  const screen=document.getElementById('room'),stage=document.getElementById('stage');
  const status=document.getElementById('status'),loading=document.getElementById('load');
  const ctx=screen.getContext('2d',{alpha:false});
  const fail=e=>{loading.hidden=false;loading.textContent='The observatory could not start. Open the complete downloaded HTML in a desktop browser. '+(e.message||e);};
  try{
    const img=async id=>{
      const image=document.getElementById(id);
      await image.decode();return image;
    };
    const fonts=['Mono','Sans','Title'].map(f=>document.fonts.load('24px '+f));
    const [deep,sky]=await Promise.all([img('deep'),img('sky'),...fonts]);
    const paint=Room.renderer((w,h)=>{
      const c=document.createElement('canvas');c.width=w;c.height=h;return c;
    },{deep,sky});
    // Short, nonmusical noise transients. No audio context before a user opts in.
    let audio;
    function fx(id){
      try{
        const Ac=window.AudioContext||window.webkitAudioContext;
        if(!Ac)return;
        audio=audio||new Ac();
        if(audio.state==='suspended')audio.resume().catch(()=>{});
        const len=id==='open'?.58:id==='align'?.18:.045;
        const n=audio.createBuffer(1,Math.ceil(audio.sampleRate*len),audio.sampleRate);
        const data=n.getChannelData(0);
        for(let k=0;k<data.length;k++)data[k]=Math.random()*2-1;
        const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
        src.buffer=n;filter.type='bandpass';const t=audio.currentTime;
        filter.frequency.setValueAtTime(id==='click'?1250:320,t);
        filter.frequency.exponentialRampToValueAtTime(id==='click'?280:2700,t+len);
        gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.15,t+.007);
        gain.gain.exponentialRampToValueAtTime(.0001,t+len);
        src.connect(filter);filter.connect(gain);gain.connect(audio.destination);src.start(t);
      }catch(_){/* sound is optional */}
    }
    const game=Eclipse(paint,fx,msg=>{status.textContent=msg;},matchMedia('(prefers-reduced-motion: reduce)').matches);
    const controls=document.getElementById('controls'),buttons=new Map();
    let w,h=900,regions=[],held=null,last=0,tabbing=false;
    function resize(){
      w=Math.max(1392,Math.min(2100,Math.round(h*innerWidth/Math.max(innerHeight,1))));
      const fit=Math.min(innerWidth/w,innerHeight/h),q=Math.max(.7,Math.min(1.45,fit*devicePixelRatio,2340/w));
      stage.style.width=(w*fit)+'px';stage.style.height=(h*fit)+'px';
      screen.width=Math.round(w*q);screen.height=Math.round(h*q);ctx.setTransform(screen.width/w,0,0,screen.height/h,0,0);
    }
    function sync(areas){
      for(const [id,b] of buttons)if(!areas.some(a=>a.id===id)){
        b.remove();buttons.delete(id);
      }
      for(const {id,label,x,y,w:width,h:height} of areas) {
        let b=buttons.get(id);
        if(!b){
          b=document.createElement('button');b.type='button';b.className='hot';
          b.onclick=ev=>{if(ev.detail===0)game.action(id);};
          b.onfocus=()=>game.focus(id);b.onblur=()=>game.focus('');
          controls.appendChild(b);buttons.set(id,b);
        }
        if(b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
        const css='left:'+100*x/w+'%;top:'+100*y/h+'%;width:'+100*width/w+'%;height:'+100*height/h+'%';
        if(b.dataset.pos!==css){b.style.cssText=css;b.dataset.pos=css;}
      }
    }
    function locate(e){
      const r=stage.getBoundingClientRect(),x=w*(e.clientX-r.left)/r.width,y=h*(e.clientY-r.top)/r.height;
      for(let i=regions.length-1;i>=0;i--){
        const a=regions[i];
        if(!a.keyOnly&&x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)return {id:a.id,x,y};
      }
      return {id:'',x,y};
    }
    stage.onpointerdown=e=>{
      if(held||e.button!==0)return;
      tabbing=false;document.activeElement?.blur();
      const p=locate(e);held={id:e.pointerId,hit:p.id};
      if(!p.id)game.pointer('down',p.x,p.y);
      stage.setPointerCapture(e.pointerId);e.preventDefault();
    };
    stage.onpointermove=e=>{
      if(held&&held.id!==e.pointerId)return;
      const p=locate(e);
      const cursor=(!p.id||held)&&!held?.hit?game.pointer('move',p.x,p.y):null;
      game.hover(p.id);
      stage.style.cursor=p.id?'pointer':cursor||'default';
    };
    stage.onpointerup=e=>{
      if(!held||held.id!==e.pointerId)return;
      const p=locate(e);
      if(!held.hit)game.pointer('up',p.x,p.y);
      else if(held.hit===p.id)game.action(p.id);
      held=null;game.hover('');stage.style.cursor='grab';
    };
    stage.onpointerleave=()=>{game.hover('');if(!held)game.pointer('cancel',0,0);};
    stage.onlostpointercapture=stage.onpointercancel=()=>{held=null;game.pointer('cancel',0,0);};
    const codes=/^(Key[WASDEFGJLMQRTZ]|Enter|Space|Escape|Shift(Left|Right)|Digit[123]|Arrow(Up|Down|Left|Right))$/;
    addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey)return;
      if(e.key==='Tab'){tabbing=true;return;}
      if(tabbing&&document.activeElement?.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
      if(!codes.test(e.code))return;
      if(held){game.pointer('cancel',0,0);if(stage.hasPointerCapture(held.id))stage.releasePointerCapture(held.id);held=null;}
      if(tabbing){document.activeElement?.blur();tabbing=false;}
      e.preventDefault();game.key(e.code,true,e.repeat);
    });
    addEventListener('keyup',e=>game.key(e.code,false));
    function stop(){game.stop();game.hover('');held=null;last=0;}
    addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
    addEventListener('resize',resize);resize();status.textContent=game.status();
    function frame(now){
      try{
        if(!document.hidden){
          game.update(last?Math.max(0,(now-last)/1000):0);last=now;
          regions=game.draw(ctx,w);sync(regions);
        }
        requestAnimationFrame(frame);
      }catch(e){fail(e);}
    }
    loading.hidden=true;requestAnimationFrame(frame);
  }catch(e){fail(e);}
})();
