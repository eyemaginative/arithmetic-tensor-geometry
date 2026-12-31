'use strict';
const Optics=(()=>{
 function project(p,x,y,z,width,height,lens,native){
  const a=x-p.x,b=z-p.z,l=Math.cos(p.yaw),s=Math.sin(p.yaw),u=a*l-b*s,v=y-2.36,d=a*s+b*l;
  if(!native){
   const f=Math.min(.71*width,1.07*height)*lens;
   return d>.08?[width/2+u*f/d,height*(.493+p.pitch)-v*f/d,f/d]:null
  }
  const tilt=p.pitch*53*Math.PI/180,depth=d*Math.cos(tilt)+v*Math.sin(tilt),up=v*Math.cos(tilt)-d*Math.sin(tilt);
  const f=height*.5/Math.tan(Math.PI*28/180)*lens;
  return depth>.09?[width/2+u*f/depth,height/2-up*f/depth,f/depth]:null
 }
 function target(world,mx,my,width,height,lens,native){
  const pose=world.pose,lim=native?4:5,near=world.closest().at;let hits=[];
  for(let j=Math.max(0,near-lim);j<=Math.min(world.rooms.length-1,near+lim);j++){
   const r=world.rooms[j],z=r.z;
   for(const machine of [false,true]){
    if(machine&&r.key==='7-2')continue;
    const q=machine?project(pose,3.79,1.86,z+3.13,width,height,lens,native):project(pose,native?3.64:4.02,native?2.03:2.22,z,width,height,lens,native);
    if(!q||q[0]<0||q[0]>width||q[1]<0||q[1]>height)continue;
    const [x,y,k]=q;
    const dist=Math.hypot((mx-x)/Math.max(10,k*(machine?.42:.83)),(my-y)/Math.max(10,k*(machine?.77:.85)));
    if(dist<1)hits.push({r,machine,dist});
   }
  }
  return hits.sort((a,b)=>a.dist-b.dist)[0]
 }
 function zoom(s,e,max=2.45){const f=e.deltaMode===1?18:e.deltaMode===2?300:1;return Math.max(.71,Math.min(max,s*Math.exp(-Math.max(-180,Math.min(180,e.deltaY*f))*.00155)))}
 // Quiet, unpowered gliders pass the view ports at different depths.
 function drift(c,w,h,t,shift=0){
  if(!t)return;
  c.save();
  for(let i=0;i<48;i++){
   const x=((w*(i*.541)+t*(.7+i%4)-shift)%w+w)%w,y=h*(.12+(i*.137)% .32),u=.7+.45*Math.sin(t*.74+i*3.23);
   c.globalAlpha=u*.5;c.fillStyle='#98ecff';c.fillRect(x,y,1+u,1+u)
  }
  for(let j=0;j<2;j++){
   const u=((t/(j?48:34)+j*.72+.037-shift/w)%1+1)%1;
   c.save();c.translate((u*1.35-.12)*w,h*(.234+j*.118-.069*u+.027*Math.cos(u*4)));c.rotate(-.13+.054*Math.sin(t*.3));
   const a=w/(j?2220:1520);c.scale(a,a);c.globalAlpha=.86;
   const tail=c.createLinearGradient(-147,0,0,0);tail.addColorStop(0,'#57e9ff00');tail.addColorStop(1,'#acfdffbf');
   c.fillStyle=tail;c.beginPath();c.moveTo(-150,0);c.lineTo(1,-1.45);c.lineTo(1,1.45);c.fill();
   for(let side of [-1,1]){c.fillStyle=side>0?'#72442d':'#f6c17e';c.beginPath();c.moveTo(-7,13*side);c.lineTo(38,0);c.lineTo(0,0);c.closePath();c.fill()}
   c.strokeStyle='#ffdfaa';c.lineWidth=1.5;c.beginPath();c.ellipse(6,0,4,12,.42,0,Math.PI*2);c.stroke();
   c.fillStyle='#e4fffe';c.shadowColor='#80fefe';c.shadowBlur=8;c.fillRect(-3,-1.5,10,3);c.restore()
  }
  c.restore()
 }
 return {project,target,zoom,drift}
})();
if(typeof module==='object')module.exports=Optics;
