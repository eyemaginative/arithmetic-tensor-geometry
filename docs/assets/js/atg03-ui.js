'use strict';
(function(){
const G=ATG03,$=id=>document.getElementById(id),rad=t=>t*Math.PI/180,num=id=>Number($(id).value),set=(id,v)=>$(id).textContent=v;
const fmt=(v,d=4)=>(Math.abs(v)<.5*10**(-d)?0:v).toFixed(d);
const E=Math.sqrt(3)/2, presets={segment:[[0,0],[2,0]],square:[[0,0],[1,0],[1,1],[0,1]],rectangle:[[0,0],[2,0],[2,1],[0,1]],irregular:[[0,0],[2,0],[1.8,1],[.7,1.4],[-.3,.6],[.8,.45],[1.3,.65]],collinear:[[0,0],[1,0],[2,0],[.5,0]],point:[[0,0],[0,0],[0,0]]};
function source(){
  let p=$('shape').value==='triangle'?[[0,0],[1,0],[num('cx'),num('cy')]]:presets[$('shape').value].map(q=>q.slice());
  if($('interior').checked)p.push([p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]);
  return p;
}
function transformed(p){return G.transform(p,num('scale'),rad(num('rotation')),num('tx'),num('ty'));}
const ns='http://www.w3.org/2000/svg';
function el(svg,name,attr={},label){
  let e=document.createElementNS(ns,name);for(const [k,v] of Object.entries(attr))e.setAttribute(k,String(v));
  if(label!==undefined)e.textContent=label;svg.appendChild(e);return e;
}
function clear(svg){for(const node of [...svg.children])if(node.tagName.toLowerCase()!=='title')node.remove();}
function line(svg,a,b,stroke,width=1,dash=''){return el(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke,'stroke-width':width,'stroke-dasharray':dash,'stroke-linecap':'round'});}
function frame(svg,p,W,H){
  const bound=Math.max(1.25,...p.flat().map(Math.abs))*1.14,scale=Math.min(W-56,H-70)/(2*bound);
  const map=([x,y])=>[W/2+x*scale,H/2-y*scale];
  for(let k=-4;k<=4;k++){let v=k*bound/4;line(svg,map([v,-bound]),map([v,bound]),'#263b50');line(svg,map([-bound,v]),map([bound,v]),'#263b50');}
  line(svg,map([-bound,0]),map([bound,0]),'#50677d');line(svg,map([0,-bound]),map([0,bound]),'#50677d');
  el(svg,'text',{x:W-25,y:H/2-8,'text-anchor':'end'},'x');el(svg,'text',{x:W/2+9,y:25},'y');
  el(svg,'text',{x:W/2+7,y:H/2+15},'0');
  return {map,bound};
}
function drawHull(svg,p,map,color,fill,labels=false){
  const h=G.hull(p),xy=h.map(map);
  if(h.length>=3)el(svg,'polygon',{points:xy.map(q=>q.join(',')).join(' '),fill,'stroke':color,'stroke-width':2.4,'stroke-linejoin':'round'});
  else if(h.length===2)line(svg,xy[0],xy[1],color,3);
  const groups=new Map();
  p.forEach((q,i)=>{const key=q.join(',');if(!groups.has(key))groups.set(key,{q,names:[]});groups.get(key).names.push(String.fromCharCode(65+i));});
  for(const {q,names} of groups.values()){let [x,y]=map(q);el(svg,'circle',{cx:x,cy:y,r:4.8,fill:color,stroke:'#101b2a','stroke-width':1});
    if(labels)el(svg,'text',{x:x+8,y:y-8,fill:color},names.join('/'));}
}
function projectionPlot(p,theta){
  const svg=$('projectionPlot');clear(svg);
  const c=Math.cos(theta),s=Math.sin(theta),u=t=>[t*c,t*s],v=[-s,c],projs=G.projections(p,theta),lo=Math.min(...projs),hi=Math.max(...projs);
  let {map,bound}=frame(svg,p.concat([u(lo),u(hi)]),600,410);
  // Clip display overlays to the plot, including long supporting lines.
  const defs=el(svg,'defs'),clip=el(defs,'clipPath',{id:'plotClip'});el(clip,'rect',{x:8,y:8,width:584,height:394,rx:8});
  const overlay=el(svg,'g',{'clip-path':'url(#plotClip)'});
  for(const t of [lo,hi]){const a=u(t);line(overlay,map([a[0]-v[0]*bound*3,a[1]-v[1]*bound*3]),map([a[0]+v[0]*bound*3,a[1]+v[1]*bound*3]),'#91a4b9',1.4,'6 5');}
  drawHull(overlay,p,map,'#62e2d1','#62e2d125',true);
  line(overlay,map(u(-bound*1.2)),map(u(bound*1.2)),'#91a4b9',1.6);
  p.forEach((q,i)=>line(overlay,map(q),map(u(projs[i])),'#f4c675',1.4,'4 5'));
  line(overlay,map(u(lo)),map(u(hi)),'#f4c675',5.5);
  for(const t of projs){let q=map(u(t));el(overlay,'circle',{cx:q[0],cy:q[1],r:4,fill:'#f4c675'});}
  const q=map(u(bound*.95));el(overlay,'text',{x:q[0]+8,y:q[1]-8,fill:'#f4c675'},'u');
}
function chart(p,N,theta){
  const svg=$('widthChart');clear(svg);const left=52,right=576,top=18,bottom=260;
  const ws=Array.from({length:181},(_,i)=>G.width(p,rad(i)));
  const max=Math.max(.1,...ws)*1.15, X=t=>left+(right-left)*t/180,Y=w=>bottom-(bottom-top)*w/max;
  for(let i=0;i<=4;i++){let v=i*max/4;line(svg,[left,Y(v)],[right,Y(v)],'#30465b');el(svg,'text',{x:left-7,y:Y(v)+4,'text-anchor':'end'},fmt(v,2));}
  for(let d=0;d<=180;d+=45){line(svg,[X(d),top],[X(d),bottom],'#30465b');el(svg,'text',{x:X(d),y:278,'text-anchor':'middle'},d+'°');}
  const path=ws.map((w,i)=>(i?'L':'M')+X(i)+' '+Y(w)).join(' ');
  el(svg,'path',{d:path,fill:'none',stroke:'#62e2d1','stroke-width':2.5});
  const m=G.mean(p);line(svg,[left,Y(m)],[right,Y(m)],'#f4c675',2,'6 4');
  for(let i=0;i<N;i++){let a=(i+.5)*180/N;el(svg,'circle',{cx:X(a),cy:Y(G.width(p,rad(a))),r:N>128?1.05:2,fill:'#b5c7d9',opacity:.75});}
  let deg=theta*180/Math.PI;line(svg,[X(deg),top],[X(deg),bottom],'#f4c675',1,'3 5');el(svg,'circle',{cx:X(deg),cy:Y(G.width(p,theta)),r:5,fill:'#f4c675'});
}
function transformPlot(p,q){
  const svg=$('transformPlot');clear(svg);const {map}=frame(svg,p.concat(q),600,340);
  drawHull(svg,p,map,'#91a4b9','none');drawHull(svg,q,map,'#62e2d1','#62e2d125');
}
function update(){
  const p=source(),q=transformed(p),theta=rad(num('angle')),N=2**num('samples'),d=num('dimension'),n=num('copies'),s=num('scale');
  $('triangleControls').hidden=$('shape').value!=='triangle';
  for(const id of ['cx','cy','tx','ty','scale'])set(id+'Val',fmt(num(id),2));
  for(const id of ['angle','rotation'])set(id+'Val',num(id)+'°');
  set('samplesVal',N);set('dimensionVal',d);set('copiesVal',n);
  set('coordinates',p.map((v,i)=>String.fromCharCode(65+i)+' ('+v.map(x=>fmt(x,3)).join(', ')+')').join(' · '));
  const pr=G.projections(p,theta),lo=Math.min(...pr),hi=Math.max(...pr);
  set('minProj',fmt(lo));set('maxProj',fmt(hi));set('minusSupport',fmt(-lo));set('width',fmt(hi-lo));
  const P=G.perimeter(p),mean=G.mean(p),delta=G.normalized(p),est=G.sampled(p,N),qd=G.normalized(q);
  set('hullCount',G.hull(p).length+' / '+p.length);set('perimeter',fmt(P));set('mean',fmt(mean));set('delta',fmt(delta));set('estimate',fmt(est));set('error',Math.abs(est-mean).toExponential(3));
  set('originalDelta',fmt(delta));set('changedDelta',fmt(qd));set('predicted',fmt(s*delta));
  const drift=Math.abs(qd-s*delta),ok=drift<=1e-9*Math.max(1,Math.abs(s*delta));
  set('invariantStatus',(ok?'Verified within floating-point tolerance':'Numerical mismatch')+' · |Δ′ − sΔ| = '+drift.toExponential(3));
  set('bits',fmt(Math.log2(d)));set('originalPrice',fmt(G.price(p,d,n)));set('changedPrice',fmt(G.price(q,d,n)));
  set('priceExpression',n+' × '+fmt(qd)+' × log₂('+d+') ≈ '+fmt(G.price(q,d,n))+' (transformed sites)');
  projectionPlot(p,theta);chart(p,N,theta);transformPlot(p,q);
}
function reset(ids){for(const [k,v] of Object.entries(ids)){if($(k).type==='checkbox')$(k).checked=v;else $(k).value=v;}update();}
for(const id of ['shape','cx','cy','interior','angle','samples','tx','ty','rotation','scale','dimension','copies'])$(id).addEventListener('input',update);
$('resetProjection').addEventListener('click',()=>reset({shape:'triangle',cx:.5,cy:E,angle:45,interior:false}));
$('resetSamples').addEventListener('click',()=>reset({samples:6}));
$('resetTransform').addEventListener('click',()=>reset({tx:0,ty:0,rotation:0,scale:1}));
$('resetPrice').addEventListener('click',()=>reset({dimension:2,copies:1}));
update();
})();
