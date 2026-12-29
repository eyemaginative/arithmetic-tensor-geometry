// ATG • Shared Index Workshop. Independent bounded port of the v0.12.0 lessons.
// All editable coordinates are integers. The view is never consulted by the rules.
'use strict';
const ATG = (() => {
  const maps = Object.freeze({
    I: [1,0,0,1], P: [1,0,0,0], Q: [1,1,0,0],
    S: [0,1,1,0], H: [1,1,0,1], Z: [0,0,0,0]
  });
  for (const m of Object.values(maps)) Object.freeze(m);
  const labels = {I:'Identity',P:'Project',Q:'Merge',S:'Swap',H:'Shear',Z:'Zero'};
  const names = Object.keys(maps);
  const whole = x => Number.isSafeInteger(x) && x >= -9 && x <= 9;
  const bounded = (v,n) => {
    if (!Array.isArray(v) || v.length!==n || !Array.from(v).every(whole))
      throw new RangeError('Supply '+n+' whole numbers from −9 to 9.');
  };
  function outer(x,y) {
    bounded(x,2); bounded(y,2);
    return x.map(a=>y.map(b=>a*b||0));
  }
  function price(x,y,d,n) {
    if (![x,y].every(Number.isFinite) || Math.max(Math.abs(x),Math.abs(y))>1000 ||
        ![d,n].every(i=>Number.isInteger(i)&&i>0&&i<=1000)) throw new RangeError('Invalid model parameters');
    const half = (1+Math.hypot(x,y)+Math.hypot(1-x,y))/2;
    return [half, n*half*Math.log2(d)];
  }
  function read(weights) {
    bounded(weights,6);
    const blue = weights[0]*weights[2]*weights[4] || 0, gold = weights[1]*weights[3]*weights[5] || 0;
    return {blue,gold,total:blue+gold};
  }
  function rank(rows) {
    if(!Array.isArray(rows) || rows.length!==2)throw new RangeError('Two rows required');
    bounded(rows[0],4);bounded(rows[1],4);
    if (!rows[0].some(Boolean) && !rows[1].some(Boolean)) return 0;
    for (let j=0;j<4;++j) for (let k=0;k<j;++k)
      if (rows[0][k]*rows[1][j] !== rows[0][j]*rows[1][k]) return 2;
    return 1;
  }
  function flatten(t,axis) {
    if (![0,1,2].includes(axis)) throw new RangeError('Unknown cut');
    bounded(t,8);
    const out = [[],[]];
    for(let i=0;i<8;++i) out[(i>>(2-axis))&1].push(t[i]);
    return out;
  }
  function transform(ids) {
    if (!Array.isArray(ids) || ids.length!==3 || !Array.from(ids).every(v=>names.includes(v)))
      throw new RangeError('Select three local maps.');
    const [a,b,c] = ids.map(k=>maps[k]);
    const coeffs = [];
    // The input is D(2), so only 000 and 111 contribute to each output coefficient.
    for (let i=0;i<4;i+=2) for (let j=0;j<4;j+=2) for (let k=0;k<4;k+=2)
      coeffs.push(a[i]*b[j]*c[k] + a[i+1]*b[j+1]*c[k+1]);
    const cuts = [0,1,2].map(axis=>flatten(coeffs,axis));
    return {coeffs,cuts,ranks:cuts.map(rank)};
  }
  // A sky is addressed by a contraction and the exact observable signature of D(2).
  // Only the named footprint challenges also constrain the support.
  const missions = [
    {title:'First light', target:63, cuts:[1,2,2], start:[1,2,3,4,4,5],
      hint:'From the starting dials, add one to both weights at C. Blue gains 3 and gold gains 8.',
      clue:'Try Project at A. It loses the second path everywhere. Merge puts both labels at A on the same output instead.'},
    {title:'The silent star',target:0, cuts:[2,1,2], start:[1,1,2,2,3,3],
      hint:'Start with equal products. Reverse the sign of one weight at A to make them cancel.',
      clue:'Make only the middle cut thin. Merge at B while A and C pass both paths.'},
    {title:'Through the mirror',target:-33,cuts:[2,2,1],start:[1,2,3,4,5,6], support:[2,4],
      hint:'Try keeping the blue product at 15 while reversing the 48 in the gold path.',
      clue:'Merge at C, then swap the two labels at A. Read the three bits in A, B, C order.'},
    {title:'A third light',target:25,cuts:[2,2,2],start:[2,1,3,1,4,2], support:[0,5,7],
      hint:'From the starting signal, turn the gold weight at C down by one. Keep the blue path at 24.',
      clue:'A shear can split one term into two. Compare its effect at B with identity maps at A and C.'}
  ];
  function evaluate(s) {
    const reading = read(s.weights), mapped = transform(s.ids);
    const live = reading.blue!==0 && reading.gold!==0;
    const m=missions[s.mission];
    const tuned = live && reading.total===m.target;
    const profile = mapped.ranks.every((v,i)=>v===m.cuts[i]);
    const support = !m.support || mapped.coeffs.every((v,i)=>!!v===m.support.includes(i));
    const aligned = profile && support;
    return {...reading,...mapped,profile,support,live,tuned,aligned,valid:s.phase===0?tuned:(tuned&&aligned)};
  }
  function create(mission=0) {
    if (!Number.isInteger(mission) || !missions[mission]) throw new RangeError("Unknown sky");
    return {version:1, mission, phase:0, weights:missions[mission].start.slice(),
      ids:['I','I','I'],events:[]};
  }
  function adjust(s,station,channel,delta) {
    if(s.phase!==0 || ![0,1,2].includes(station) || ![0,1].includes(channel) || ![-1,1].includes(delta)) return false;
    const i=station*2+channel;
    if(!whole(s.weights[i]+delta)) return false;
    s.weights[i]+=delta; log(s,['weight',i,delta]); return true;
  }
  function select(s,station,id) {
    if(s.phase!==1 || ![0,1,2].includes(station) || !names.includes(id) || s.ids[station]===id) return false;
    s.ids[station]=id; log(s,['map',station,id]); return true;
  }
  function log(s,event) {
    if(s.events.length>=256) s.events.shift();
    s.events.push(event);
  }
  function retune(s) {
    if(s.phase!==1)return false;
    s.phase=0; s.ids=['I','I','I'];log(s,['reopen']);return true;
  }
  function advance(s) {
    if (s.phase>=2 || !evaluate(s).valid) return false;
    ++s.phase; log(s,['record',s.phase]); return true;
  }
  function cross(s) {
    if(s.phase!==2 || !evaluate(s).valid) return false;
    s.phase=3; log(s,['arrive']); return true;
  }
  return {missions,maps,labels,names,whole,outer,price,read,rank,flatten,transform,evaluate,create,adjust,select,retune,advance,cross};
})();
if (typeof module!=='undefined') module.exports=ATG;

// Equirectangular yaw is not assumed. A horizontal ray at each strip finds its actual
// wall intersection. Walkable plane, raised objects and animated solids share one camera.
'use strict';
const Lab = (() => {
  const pi = Math.PI, tau=2*pi, sin=Math.sin, cos=Math.cos;
  const clamp=(n,l,h)=>Math.min(h,Math.max(l,n));
  const wrap=t=>Math.atan2(sin(t),cos(t));
  const brass='#edbd74', cream='#fff0ce', sea='#62edff', flame='#ffc260', lilac='#dbabff';
  const colors=[sea,flame,lilac];
  const points=[[-2.53,3.4],[0,3.85],[2.53,3.4],[0,-6.85]];
  const extent=8.5, eye=1.65;
  function camera() {return {x:0,z:-1.65,yaw:0,pitch:0,stride:0,bob:0};}
  function aim(cam,i) {const [x,z]=points[i];return Math.atan2(x-cam.x,z-cam.z);}
  function dist(cam,i) {const [x,z]=points[i];return Math.hypot(x-cam.x,z-cam.z);}
  function ahead(cam) {
    let best = -1, score = Infinity;
    points.forEach((_,i)=>{
      const d=dist(cam,i), a=Math.abs(wrap(aim(cam,i)-cam.yaw));
      if (d<(i===3?2.7:2.85) && a<1.08 && a+d*.12<score) {best=i;score=a+d*.12;}
    });
    return best;
  }
  function move(c,fwd,side,seconds,run=false) {
    const steps = Math.ceil(seconds/.016);
    if(!steps) return;
    const speed = (run?4.9:2.95)*seconds/steps/Math.max(1, Math.hypot(fwd,side));
    const dx=speed*(fwd*sin(c.yaw)+side*cos(c.yaw)), dz=speed*(fwd*cos(c.yaw)-side*sin(c.yaw));
    for(let i=0;i<steps;++i) {
      const ox=c.x, oz=c.z;
      c.x=clamp(c.x+dx,-7.45,7.45); c.z=clamp(c.z+dz,-7.55,7.4);
      for(const [x,z] of points.slice(0,3)) {
        const d=Math.hypot(c.x-x,c.z-z);
        if(d<1.16) {
          const a=Math.atan2(c.x-x,c.z-z);
          c.x=x+1.16*sin(a); c.z=z+1.16*cos(a);
        }
      }
      c.stride+=Math.hypot(c.x-ox,c.z-oz);
    }
  }
  const rgba=(h,a)=>'rgba('+[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16),clamp(a,0,1)]+')';
  function grad(g,stops) {stops.forEach((h,i)=>g.addColorStop(i/(stops.length-1),h));return g;}
  function line(g,x,y,u,v,col,w=1) {
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=col;g.stroke();
  }
  function oval(g,x,y,rx,ry,fill,stroke,width=1,angle=0) {
    g.beginPath();g.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),angle,0,tau);
    if(fill){g.fillStyle=fill;g.fill();}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function glow(g,x,y,r,col,op=1,ratio=1) {
    if(r<=0) return;
    g.save(); g.translate(x,y); g.scale(1,ratio);
    const gradient=g.createRadialGradient(0,0,0,0,0,r);
    gradient.addColorStop(0,rgba(col,op));gradient.addColorStop(.36,rgba(col,.33*op));gradient.addColorStop(1,rgba(col,0));
    g.fillStyle=gradient;g.fillRect(-r,-r,2*r,2*r);g.restore();
  }
  function star(g,x,y,size,col) {
    g.fillStyle=col;g.beginPath();
    g.moveTo(x-size,y);g.quadraticCurveTo(x,y,x,y-size*1.4);
    g.quadraticCurveTo(x,y,x+size,y);g.quadraticCurveTo(x,y,x,y+size*1.4);g.quadraticCurveTo(x,y,x-size,y);g.fill();
  }
  function metal(g,x,w,bright=false) {
    return grad(g.createLinearGradient(x,0,x+w,0),bright?
      ['#4e2d20','#c78038','#ffdf8f','#b87943','#754329','#4c2c1e','#a86931','#ffcf77','#633622']:
      ['#18202e','#516476','#21334b','#112033','#0b1121','#08111d','#2e3c53','#47546c','#12121f']);
  }
  function texture(create,sky,wall) {
    const cv=create(2048,1024), g=cv.getContext('2d'), w=cv.width,h=cv.height;
    g.fillStyle='#070e1b';g.fillRect(0,0,w,h);
    if(wall===0) g.drawImage(sky.deep,0,0,w,h);
    else if(wall===2) g.drawImage(sky.first,0,-140,w,1295);
    else {
      g.save();if(wall===1){g.translate(w,0);g.scale(-1,1);}
      g.drawImage(sky.deep,wall===1?815:0,wall===1?0:115,940,600,0,0,w,h);
      g.restore();g.fillStyle='#0a223640';g.fillRect(0,0,w,h);
    }
    const l=grad(g.createLinearGradient(0,0,0,h),['#06072260','#0311260a','#00163105','#09122438','#08101ac0']);
    g.fillStyle=l;g.fillRect(0,0,w,h);
    // Curved ribs, brass calibration marks, rivets and fluted metal piers.
    const arc=(x,y,rx,ry,wd,col)=>oval(g,x,y,rx,ry,null,col,wd);
    if (wall!==2) {
      const arch=(d,wd,c)=>arc(1024,950,1008-d,929-d,wd,c);
      arch(-70,214,'#080d18'); arch(-45,136,'#26364a');arch(-43,124,'#131b29');
      for(const d of [-97,-81,-20,-13,6,17,26,29]) {arch(d,7,'#4c2f22');arch(d,2,'#d99b5b');}
      arch(-50,39,'#0b101b');arch(-30,1,cream);
      for (let i=0;i<=180;i++) {
        const a=-pi*i/180;
        const x=1024+1072*cos(a),y=950+993*sin(a),r=i%5===0?28:11;
        line(g,x,y,x-r*cos(a),y-r*sin(a),i%5===0?'#ffdc9f':'#8a6444',i%5===0?2.5:1.2);
        if(i%10===0)star(g,x-51*cos(a),y-51*sin(a),9,brass);
      }
    }
    for(let j=0;j<2;++j) {
      g.save();if(j){g.translate(w,0);g.scale(-1,1);}
      const face=(x,y,a,b,gold)=>{g.fillStyle=metal(g,x,a,gold);g.fillRect(x,y,a,b);};
      face(0,0,92,h,false);
      for(const x of [18,29,69,83]) face(x,0,9,h,true);
      for(const y of [256,261,268,746,753,765,913,978]) face(0,y,104,6,true);
      for(let k=0;k<12;k++) {
        oval(g,53,308+k*36,7,10,'#29181a','#84643c',2);
        oval(g,52,305+k*36,3,4,brass);
      }
      if(wall%2===1) {
        for(const x of [310,698]) {
          face(x,0,52,h,false);
          face(x,0,6,h,true); face(x+46,0,6,h,true);
          for(const y of [80,774,823,860,896])face(x-6,y,64,9,true);
        }
      }
      if(wall!==2) {
        const x=155,y=712;
        face(x-23,y-49,46,271,false);
        for(const yd of [-54,47,57,64,85,176,193])face(x-31,y+yd,62,8,true);
        glow(g,x,y,176,'#f6922e',.63);
        oval(g,x,y,16,44,'#ffb440','#f6cf85',3);
        oval(g,x,y+6,10,31,'#fff4b2'); glow(g,x,y,50,'#fff0ac',.83);
      }
      g.restore();
    }
    for(const [y,b,hue] of [[932,92,'#0a121c'],[931,4,'#d49e60'],[938,7,'#694025'],[952,33,'#1b2532'],[987,3,'#907354'],[1011,5,'#574932']]) {
      g.fillStyle=hue;g.fillRect(0,y,w,b);
    }
    for(let i=0;i<46;i++) { const x=i*46;line(g,x,954,x-21,984,'#68707d');line(g,x,954,x+21,984,'#4a5061');}
    return cv;
  }
  async function createLab(create,sky,freeze) {
    const walls = await Promise.all([0,1,2,3].map(n=>freeze(texture(create,sky,n))));
    // Flat floor and parallel walls, perspective-correct horizontal field of view.
    function paint(g,W,H,c,s,tm,mode) {
      const f=Math.min(W*.558,H*.961), mid=W/2, horizon=H*.438+c.pitch*f+c.bob;
      const sy=sin(c.yaw),cy=cos(c.yaw),screen=[];
      const project=(x,y,z)=>{
        const xx=x-c.x,zz=z-c.z;
        const d=zz*cy+xx*sy;
        if(d<.14) return null;
        return [mid+f*(xx*cy-zz*sy)/d,horizon+(eye-y)*f/d,f/d,d];
      };
      g.save();g.fillStyle=grad(g.createLinearGradient(0,0,0,H),['#040718','#172536','#0b1523','#182231','#070d18']);
      g.fillRect(0,0,W,H);
      // Each strip samples a vertical slice of one wall at the ray's true depth.
      const dw=2;
      for(let x=0;x<W;x+=dw) {
        const k=(x+dw*.5-mid)/f;
        const rx=sy+cy*k, rz=cy-sy*k;
        const tx=((rx>0?extent:-extent)-c.x)/rx, tz=((rz>0?extent:-extent)-c.z)/rz;
        const dx=rx===0?Infinity:tx,dz=rz===0?Infinity:tz;
        const d=Math.min(dx,dz),i=dx<dz?(rx>0?1:3):(rz>0?0:2);
        const u=(i%2?c.z+d*rz:c.x+d*rx)*(i===1||i===2?-1:1);
        const scale=f/d, wh=scale*8.5, start=horizon+scale*eye-wh;
        const sw=Math.max(.75,2048*dw*d/(17*f*Math.max(.1,Math.abs(dx<dz?rx:rz))));
        g.drawImage(walls[i],clamp(1024+u*(1024/extent)-sw/2,0,2048-sw),0,sw,1024,x,start,dw+.18,wh+.3);
      }
      const flat=(x,z)=>project(x,.006,z);
      const trail=(pts,col,w=1)=>{
        let on=false;g.beginPath();
        for(const [x,z] of pts) {
          const p=flat(x,z);
          if(!p) {on=false;continue;}
          if(on)g.lineTo(p[0],p[1]);else g.moveTo(p[0],p[1]);on=true;
        }
        g.strokeStyle=col;g.lineWidth=w;g.stroke();
      };
      function ring(cx,cz,r,col,w,segments=88) {
        const pts=[];
        for(let k=0;k<=segments;k++)pts.push([cx+r*cos(tau*k/segments),cz+r*sin(tau*k/segments)]);
        trail(pts,col,w);
      }
      for(let i=-8;i<=8;i++) {
        const a=[],b=[];
        for(let k=-34;k<=34;k++){a.push([i,k/4]);b.push([k/4,i]);}
        trail(a,'#839cad24',1.2);trail(b,'#839cad24',1.2);
      }
      for(const r of [1.41,1.49,2.2,2.25,3.65,3.74,5.3,5.34,5.47,6.9,7.03,7.18,8.26])ring(0,0,r,'#deb17265',r===5.47?2.7:1);
      for(let k=0;k<144;k++) {
        const a=k*tau/144, r=k%6===0?5.07:5.22;
        trail([[r*sin(a),r*cos(a)],[5.3*sin(a),5.3*cos(a)]],'#f6ba717d',1.7);
        if(k%9===0)trail([[1.56*sin(a),1.56*cos(a)],[7*sin(a),7*cos(a)]],'#dcaa6542',1.1);
      }
      const stats=ATG.evaluate(s);
      const open=s.phase>=2 && stats.valid;
      if(open) for(let i=0;i<14;i++) {
        const z=3-((i*.74+tm*.85)%10.36);
        trail([[-.25,z],[0,z-.19],[.25,z]],'#83fff2aa',3);
      }
      points.forEach(([x,z],i)=>{
        if(i===3)return;
        const p=flat(x,z);if(!p)return;
        glow(g,p[0],p[1],p[2]*1.83,'#000009',.98,.32);
        ring(x,z,.99,'#e7bc765c',1.4,48);ring(x,z,1.045,'#dfa35660',2,48);
        glow(g,p[0],p[1],p[2]*1.27,colors[i],.26,.36);
      });
      // Two separate material traces. Only the energized channels carry pulses.
      const rails=s.phase===0?[stats.blue!==0,stats.gold!==0]:[stats.coeffs.some(Boolean),stats.ranks[1]===2];
      if(s.phase===0)for(let r=0;r<2;r++) {
        const col=r?flame:sea;
        for(let j=0;j<2;++j) {
          const [x0,z0]=points[j],[x1,z1]=points[j+1];
          const wire=t=>project(x0+(x1-x0)*t,1.0-r*.18-.22*sin(t*pi),z0+(z1-z0)*t);
          let prev;
          for(let k=0;k<=30;k++) {
            const p=wire(k/30);
            if(p&&prev){
              line(g,prev[0],prev[1],p[0],p[1],'#0c101cee',8);
              line(g,prev[0],prev[1],p[0],p[1],rails[r]?rgba(col,.85):'#575359',2.65);
            }
            prev=p;
          }
          if(rails[r])for(let v=0;v<3;v++) {
            const p=wire((tm*.42+v/3)%1);if(!p)continue;
            glow(g,p[0],p[1],.077*p[2],col,1);oval(g,p[0],p[1],.017*p[2],.012*p[2],cream);
          }
        }
      }
      const visible=points.map(([x,z],i)=>({i,p:project(x,0,z)})).filter(({p})=>p&&p[0]>-p[2]*2&&p[0]<W+p[2]*2).sort((a,b)=>b.p[3]-a.p[3]);
      for(const {i,p} of visible){
        if(i===3)gate(g,p,tm,open,sky);else pillar(g,p,i,tm,s,stats,mode===i);
        screen.push({i,x:p[0],y:p[1]-p[2]*(i===3?1.72:1.43),scale:p[2],d:p[3]});
      }
      // Light-catching suspended dust.
      for(let i=1;i<=112;i++) {
        const p=project(7.9*sin(i*17.817),.22+((i*2.35+tm*.043)%4.9),7.9*cos(i*33.23));
        if(!p||p[0]<0||p[0]>W||p[1]<0||p[1]>H) continue;
        const r=clamp(p[2]*.006,.4,2.5);
        oval(g,p[0],p[1],r,r,rgba(cream,.36+.27*sin(i+tm)));
      }
      const vig=g.createRadialGradient(mid,H*.45,H*.25,mid,H*.45,Math.max(W*.61,H*.82));
      vig.addColorStop(0,'#01051400');vig.addColorStop(.65,'#03081713');vig.addColorStop(1,'#00040bdd');
      g.fillStyle=vig;g.fillRect(0,0,W,H);g.restore();return screen;
    }
    return paint;
  }
  function cylinder(g,y,r,h,top,bright=false,squash=.20) {
    const q=r*squash,side=metal(g,-r,r*2,bright);
    oval(g,0,y,r,q,side,'#040a14',.011);
    g.fillStyle=side;g.fillRect(-r,y-h,r*2,h);
    oval(g,0,y-h,r,q,top,bright?'#e9bc7a':'#586378',.007);
    g.beginPath();g.ellipse(0,y,r,q,0,0,pi);g.strokeStyle=bright?'#ffda87':'#0d121e';g.lineWidth=.006;g.stroke();
  }
  function gem(g,kind,x,y,r,phase,col,time,energy) {
    // A rotating faceted bipyramid. Face depth determines draw order, and
    // normals control the simulated light. These jewels are visual instruments.
    g.save();g.translate(x,y);g.scale(r,r);
    const v=[], faces=[], n=[4,5,6][kind], tilt=.24+.11*cos(phase*.6);
    const rot=([X,Y,Z])=>[X*cos(tilt)-Y*sin(tilt),(X*sin(tilt)+Y*cos(tilt))*.96+Z*.28,Z*.96-(X*sin(tilt)+Y*cos(tilt))*.28];
    for(let j=0;j<n;j++){
      const a=j*tau/n+phase;
      v.push(rot([.84*cos(a),.085*sin(a*2),.84*sin(a)]));
    }
    v.push(rot([0,-1.18,0]),rot([0,1.18,0]));
    for(let j=0;j<n;j++)for(const end of [n,n+1])faces.push([v[j],v[(j+1)%n],v[end]]);
    faces.sort((f,h)=>f[0][2]+f[1][2]+f[2][2]-h[0][2]-h[1][2]-h[2][2]);
    glow(g,0,0,2.4,col,energy*.58);
    for(const face of faces) {
      const [[a,b,c],[d,e,f],[h,i,j]]=face;
      const light=clamp(.52+.45*(a+d+h)*.5-.3*(b+e+i)+.22*(c+f+j),0,1);
      const gr=grad(g.createLinearGradient(a,b,h,i),[rgba('#0c1b37',.75),rgba(col,.35+.62*light),rgba('#f1ffff',.18+.66*light)]);
      g.fillStyle=gr;g.strokeStyle=rgba('#f4ffff',.4+light*.55);g.lineWidth=.022;
      g.beginPath();g.moveTo(a,b);g.lineTo(d,e);g.lineTo(h,i);g.closePath();g.fill();g.stroke();
    }
    glow(g,0,-.02,.93,col,.62*energy);star(g,-.06,0,.32+.05*sin(time*2),cream);
    g.restore();
  }
  function pillar(g,p,i,tm,s,stats,targeted) {
    const [x,y,k]=p;
    if(k>2200)return;
    g.save();g.translate(x,y);g.scale(k,k);
    const col=colors[i],r=.79, active=stats.valid;
    const level=s.phase===0?Math.min(1,(Math.abs(s.weights[i*2])+Math.abs(s.weights[i*2+1]))/8):stats.ranks[i]/2;
    const h= -1.99-.035*sin(tm*1.1+i*2), spin=tm*(.28+.22*level)+i*1.1;
    const dark='#14202e',light='#876543';
    cylinder(g,0,.89,.072,dark);cylinder(g,-.068,.84,.054,light,true);
    cylinder(g,-.114,.797,.13,dark);cylinder(g,-.23,.735,.038,light,true);
    cylinder(g,-.262,.664,.571,dark,false,.15);
    for(let j=-6;j<=6;j++) {
      let a=j*.223,xx=.657*sin(a),yy=.103*cos(a),w=.055*cos(a);
      g.fillStyle=metal(g,xx-w/2,w,true);g.fillRect(xx-w/2,yy-.82,w,.53);
    }
    cylinder(g,-.817,.703,.05,light,true,.135);
    cylinder(g,-.862,.788,.113,'#1b2d40',false,.132);
    oval(g,0,-.949,.793,.105,null,rgba(col,.84),.018);
    cylinder(g,-.957,.803,.052,'#5b422b',true,.13);
    cylinder(g,-1.006,.702,.065,dark,false,.13);
    oval(g,0,-1.082,.605,.081,null,'#997554',.011);
    oval(g,0,-1.093,.499,.063,null,col,.014);
    glow(g,0,-1.1,.8,col,.42,.35);
    for(let n=0;n<3;++n) {
      const pulse=(tm*.34+n/3)%1;
      oval(g,0,-1.11-pulse*.53,.39-pulse*.19,.066,null,rgba(col,.6*(1-pulse)),.006);
    }
    // Brass armillary frame and two channels of the probe.
    for(const flip of [-1,1]){
      g.save();g.scale(flip,1);
      g.beginPath();g.moveTo(.49,-1.075);g.lineTo(.67,-1.56);g.lineTo(.71,-1.95);
      g.lineWidth=.081;g.strokeStyle=metal(g,.5,.23,true);g.stroke();
      oval(g,.694,-1.94,.075,.082,metal(g,.6,.17,true),'#ecc483',.008);
      oval(g,.694,-1.94,.04,.043,col);
      g.restore();
    }
    oval(g,0,-1.95,.696,.719,null,'#392329',.047);
    oval(g,0,-1.95,.696,.719,null,metal(g,-.7,1.4,true),.031);
    oval(g,0,-1.95,.707,.73,null,rgba(cream,.73),.005);
    for(let a=0;a<60;a++){
      const v=a*pi/30;
      line(g,.655*cos(v),-1.95+.67*sin(v),.681*cos(v),-1.95+.697*sin(v),rgba(cream,a%5?.47:.87),a%5?.005:.012);
    }
    glow(g,0,h,.84,'#071228',.95);
    oval(g,0,h,.63,.19,null,rgba(col,.66),.008,.64*sin(spin));
    const lanes=s.phase===0?s.weights.slice(i*2,i*2+2):[stats.ranks[i]>=1?1:0,stats.ranks[i]>=2?1:0];
    for(let j=0;j<2;j++) {
      const v=lanes[j],tone=j?flame:sea,b=j?.35:-.35;
      oval(g,0,h,.574,.29,null,rgba(tone,v?.73:.14),.008,b);
      if(v)for(let u=0;u<Math.abs(v);u++){
        const a=tm*.83*Math.sign(v)+u*tau/Math.abs(v)+j*2, xx=.574*cos(a), yy=.29*sin(a);
        const x=xx*cos(b)-yy*sin(b),y=h+xx*sin(b)+yy*cos(b);
        glow(g,x,y,.112,tone,.9);oval(g,x,y,.021,.021,tone);
      }
    }
    gem(g,i,0,h,.308+.061*level,spin,col,tm,.59+level*.57);
    for(let v=0;v<14;++v){
      const a=v*4.1+tm*.31,off=(v*.641+tm*.23)%1;
      star(g,.4*sin(a)*(1-.32*off),-1.11-1.47*off,.009+.005*cos(v),rgba(col,.6*(1-off)));
    }
    glow(g,0,-2.692,.135,active?'#83ffc4':brass,.7);
    star(g,0,-2.686,.066,active?'#83ffc4':cream);
    if(targeted)oval(g,0,-1.95,.749,.773,null,rgba(col,.78),.009);
    g.fillStyle='#080f1e';g.strokeStyle=brass;g.lineWidth=.009;
    g.beginPath();g.moveTo(-.474,-.654);g.lineTo(-.414,-.719);g.lineTo(.414,-.719);g.lineTo(.474,-.654);g.lineTo(.474,-.357);g.lineTo(.418,-.301);g.lineTo(-.418,-.301);g.lineTo(-.474,-.357);g.closePath();g.fill();g.stroke();
    line(g,-.265,-.677,-.265,-.348,'#9d804f',.008);
    g.textAlign='center';g.textBaseline='middle';
    // Canvas text is drawn in a separate pixel scale for reliable font hinting.
    g.save();g.scale(.005,.005);
    g.fillStyle=cream;g.font='46px Title,serif';g.fillText('ABC'[i],-73,-98);
    g.font='39px Mono,monospace';
    if(s.phase===0){
      g.fillStyle=sea;g.fillText(String(lanes[0]),-20,-100);
      g.fillStyle=flame;g.fillText(String(lanes[1]),51,-100);
      oval(g,-20,-133,3,3,sea);oval(g,51,-133,3,3,flame);
    }else{
      g.fillStyle=col;g.fillText(s.ids[i],-18,-100);g.fillStyle=cream;g.fillText(String(stats.ranks[i]),51,-100);
    }
    g.restore();g.restore();
  }
  function gate(g,p,tm,open,sky) {
    const [x,y,k]=p;if(k>1750)return;
    const col=open?'#6beada':'#f0bf70';
    g.save();g.translate(x,y);g.scale(k,k);cylinder(g,0,1.86,.09,'#223646',false,.16);
    cylinder(g,-.088,1.65,.09,'#302a28',true,.15);
    g.translate(0,-1.91);
    glow(g,0,0,2.6,col,.4);
    oval(g,0,0,1.89,1.89,'#101723','#ac7642',.025);
    for(const r of [1.84,1.74,1.54,1.48,1.40,1.38])oval(g,0,0,r,r,null,metal(g,-2,4,true),r===1.84?.077:.029);
    for(let i=0;i<128;i++) {
      const a=i*tau/128+tm*.042,r=i%4===0?1.562:1.64;
      line(g,r*cos(a),r*sin(a),1.72*cos(a),1.72*sin(a),i%4===0?cream:'#865937',.015);
    }
    if(open) {
      g.save();oval(g,0,0,1.366,1.366,'#143b53');g.clip();g.drawImage(sky.deep,-4.3,-1.65,5.98,3.46);
      glow(g,0,0,1.4,col,.55);g.restore();
      for(let j=0;j<6;j++){const v=(tm*.3+j/6)%1;oval(g,0,0,1.37*v,1.37*v,null,rgba(col,.77*v),.017*v);}
      star(g,0,0,.45,cream);glow(g,0,0,.51,'#dcfcff',.95);
    } else {
      for(let n=0;n<12;n++) {
        const a=n*pi/6;
        line(g,1.37*cos(a),1.37*sin(a),.47*cos(a+.85),.47*sin(a+.85),'#ab8558',.015);
      }
      oval(g,0,0,.49,.49,'#172838',brass,.04);oval(g,0,-.082,.119,.119,cream);g.fillStyle=cream;g.fillRect(-.05,-.06,.1,.3);
    }
    for(let j=0;j<4;j++)star(g,1.81*cos(pi*j/2),1.81*sin(pi*j/2),.17,cream);
    g.restore();
  }
  return {camera,aim,dist,ahead,move,points,createLab,wrap,clamp,rgba,grad,line,oval,glow,star,metal,gem,colors,brass,cream,sea,flame,lilac};
})();
if (typeof module!=='undefined') module.exports=Lab;

'use strict';
function Workshop(paint,sound,announce) {
  const {camera,dist,aim,ahead,move,wrap,clamp,points,rgba,grad,oval,glow,line,star,colors,brass,cream,sea,flame,lilac}=Lab;
  const live='#90ffd6', white='#fff9e6', silver='#c0d3e6',navy='#091321',hot='#ffb48e';
  const keys=new Set(),stNames=['A','B','C'], mono='Mono,monospace', serif='Title,Georgia,serif',sans='Sans,Arial,sans-serif';
  const mapNote={I:'Pass both paths through unchanged.',S:'Exchange the two outputs here.',P:'Keep label 0. Discard label 1.',Q:'Route both labels into output 0.',H:'Send label 1 into both outputs. Keep 0.',Z:'Close both paths at this station.'};
  const pad=n=>String(n).padStart(2,'0'), val=n=>String(n).replace('-','−'),bits=k=>k.toString(2).padStart(3,'0');
  const current=()=>ATG.missions[s.mission];
  let s=ATG.create(),cam=camera(),t=0,station=-1,overlay='',hint=false,hover='',message='',until=0;
  let chime=false,still=false,focus='',g,W,H,hotspots=[],flash=0;
  function status() {
    const v=ATG.evaluate(s),m=current();
    if(s.phase===3)return m.title+' complete. '+v.total+' and cut ranks '+v.ranks.join(', ')+'.';
    if(s.phase===2)return 'Gate is open. Cross the luminous ring.';
    return s.phase===0?'Blue '+v.blue+', gold '+v.gold+', signal '+v.total+'. Target '+m.target+'. Both paths must contribute.':'Cut ranks '+v.ranks.join(', ')+'. Target '+m.cuts.join(', ')+'.'+(m.support?' Light '+m.support.map(bits).join(' and ')+'.':'');
  }
  function say(msg,duration=3) {message=msg;until=t+duration;announce(msg);}
  function stop(){keys.clear();cam.bob=0;}
  function reset(id=s.mission) {
    s=ATG.create(id);cam=camera();stop();overlay='';station=-1;hint=false;focus='';hover='';flash=0;until=0;
    announce(current().title+'. '+status());
  }
  function focusOn(i) {
    if(i===3) {
      if(s.phase!==2){say('Seal the signal and the three cuts to power this gate.');return;}
      cam.x=0;cam.z=-6.17;cam.pitch=0;cam.yaw=Math.PI;
      finish();return;
    }
    if(s.phase>=2)return;
    const [x,z]=points[i];
    cam.x=x;cam.z=z-2.32;cam.pitch=0;cam.yaw=0;
    station=i;overlay='';stop();focus='';hover='';hint=false;until=0;
    announce('Instrument '+stNames[i]+'. '+status());
  }
  function finish() {
    if(Math.abs(cam.x)>.96 || cam.z> -6.12 || !ATG.cross(s))return;
    stop();station=-1;flash=.92;until=0;
    if(chime)sound('open');announce(status());
  }
  function exitInstrument(){station=-1;stop();hint=false;until=0;focus='';hover='';}
  function action(id) {
    const before=ATG.evaluate(s);
    if(id==='quiet'){still=!still;announce(still?'Reduced motion':'Motion on');return;}
    if(id==='audio'){chime=!chime;if(chime)sound('click');announce(chime?'Sound effects on':'Sound effects off');return;}
    if(chime)sound('click');
    if(id==='inspect'){overlay='inspect';stop();focus='';announce('Rows by cut. '+before.cuts.map((c,i)=>stNames[i]+' '+c[0].join(', ')+', then '+c[1].join(', ')+'. Rank '+before.ranks[i]).join('. '));return;}
    if(id==='guide'){overlay=overlay==='guide'?'':'guide';stop();hint=false;focus='';announce(overlay?'Each channel multiplies its three weights. Match the sum with two live products. Map a new binary diagonal tensor and compare the three flattening ranks. Use T for a hint.':status());return;}
    if(id==='cancel'||id==='close'){
      if(overlay){overlay='';focus='';} else if(station!==-1)exitInstrument();
      else{stop();focus='';}return;
    }
    if(id==='reset'){overlay='reset';stop();focus='';return;}
    if(id==='confirm'||id==='replay'){reset();return;}
    if(id==='next'){reset((s.mission+1)%ATG.missions.length);return;}
    if(overlay||s.phase===3)return;
    if(id==='hint'){hint=!hint;until=0;announce(hint?(s.phase===0?current().hint:current().clue):status());return;}
    if(id==='undo'){
      if(ATG.retune(s)){hint=false;until=0;announce(status());}return;
    }
    if(id==='find'){
      if(s.phase===2){cam.x=0;cam.z=-.62;cam.yaw=Math.PI;cam.pitch=0;}
      else cam=camera();
      exitInstrument();announce('Facing the '+(s.phase===2?'gate.':'instruments.'));return;
    }
    if(id==='use'){
      if(station>=0){action('record');return;}
      const i=ahead(cam);
      if(i<0){say('Move closer, or click a crystal to inspect it.');return;}
      focusOn(i);return;
    }
    if(/^go[0-3]$/.test(id)){focusOn(+id[2]);return;}
    if(station===-1)return;
    if(id==='record'){
      if(!ATG.advance(s)){
        const why=s.phase===0?(!before.live?'Both products must be nonzero.':'The signal is '+val(Math.abs(before.total-current().target))+(before.total>current().target?' too high.':' too low.')):
          (!before.profile?'Cut '+stNames.find((n,i)=>before.ranks[i]!==current().cuts[i])+' needs a different rank.':'Right ranks. Check which coefficients are lit.');
        hint=false;say(why);return;
      }
      flash=.78;hint=false;until=0;
      if(chime)sound('open');
      if(s.phase===1) {
        focusOn(0);say('Signal sealed. Shape a fresh two-path tensor.',3.3);
      }else{exitInstrument();cam=camera();cam.z=-.62;cam.yaw=Math.PI;announce(status());}
      return;
    }
    let changed=false;
    if(/^(plus|minus)[01]$/.test(id)){
      changed=ATG.adjust(s,station,+id.slice(-1),id.startsWith('plus')?1:-1);
      if(!changed){say('This dial ranges from −9 to 9.');return;}
    }
    if(id.startsWith('map'))changed=ATG.select(s,station,id.slice(3));
    if(changed) {
      const result=ATG.evaluate(s);until=0;hint=false;
      if(result.valid&&!before.valid){flash=.38;if(chime)sound('align');}
      announce(status());
    }
  }
  function key(id,down,repeat=false) {
    if(!down){keys.delete(id);return;}
    if(!repeat){
      if(id==='Escape'){action('cancel');return;}
      if(id==='KeyV'&&!overlay&&station>=0&&s.phase===1){action('inspect');return;}
      if(id==='KeyG'){action('guide');return;}
      if(overlay)return;
      if(id==='KeyR'){action('reset');return;}
      if(s.phase===3){if(id==='Enter')action('next');return;}
      if(id==='KeyE'||id==='Enter'){action('use');return;}
      if(id==='KeyF'){action('find');return;}
      if(/^Digit[123]$/.test(id)&&s.phase<2){action('go'+(Number(id.slice(-1))-1));return;}
      if(id==='KeyT'&&station!==-1){action('hint');return;}
    }
    if(overlay||s.phase===3)return;
    if(station>=0){
      const k={ArrowLeft:'minus0',ArrowRight:'plus0',ArrowDown:'minus1',ArrowUp:'plus1'};
      if(s.phase===0 && k[id])action(k[id]);
      if(s.phase===1 && ATG.names.includes(id.slice(3)) && id.startsWith('Key'))action('map'+id.slice(3));
      return;
    }
    keys.add(id);
  }
  function look(x,y) {
    if(overlay||station>=0||s.phase>=3)return;
    cam.yaw=wrap(cam.yaw+x*.004);cam.pitch=clamp(cam.pitch-y*.0025,-.32,.32);
  }
  function update(dt) {
    dt=clamp(dt,0,.1);t+=dt;flash=Math.max(0,flash-dt*1.7);
    if(station>=0||overlay||s.phase===3)return;
    const held=id=>+keys.has(id), forward=held('KeyW')-held('KeyS'), side=held('KeyD')-held('KeyA');
    cam.yaw=wrap(cam.yaw+(held('ArrowRight')-held('ArrowLeft'))*dt*1.72);
    cam.pitch=clamp(cam.pitch+(held('ArrowUp')-held('ArrowDown'))*dt*.69,-.32,.32);
    if(forward||side) move(cam,forward,side,dt,held('ShiftLeft')||held('ShiftRight'));
    cam.bob=still?0:((forward||side)?3.3*Math.sin(cam.stride*5.4):cam.bob*Math.exp(-dt*12));
    if(s.phase<2 && Math.abs(cam.x)<2.16)cam.z=Math.max(cam.z,-5.73);
    if(s.phase===2)finish();
  }
  function hit(id,label,x,y,w,h) {hotspots.push({id,label,x,y,w,h});return hover===id||focus===id;}
  function text(str,x,y,size=20,color=white,align='center',face=sans,max=Infinity) {
    g.font=size+'px '+face;g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;
    if(Number.isFinite(max))g.fillText(str,x,y,max);else g.fillText(str,x,y);
  }
  function spaced(str,x,y,size=15,c=brass,gap=3) {
    g.font=size+'px '+mono;
    const a=Array.from(str),widths=a.map(l=>g.measureText(l).width+gap);
    let pos=x-(widths.reduce((u,v)=>u+v,0)-gap)/2;
    a.forEach((l,i)=>{text(l,pos,y,size,c,'left',mono);pos+=widths[i];});
  }
  function wrapText(str,x,y,w,size=20,c=silver,lead=26,face=sans,align='left'){
    g.font=size+'px '+face;let row='';
    for(const word of str.split(' ')){
      if(g.measureText(row+' '+word).width>w && row) {text(row,x,y,size,c,align,face);y+=lead;row='';}
      row+=(row?' ':'')+word;
    }
    if(row)text(row,x,y,size,c,align,face);return y+lead;
  }
  function box(x,y,w,h,bg,stroke,clip=12,lineWidth=1.4) {
    g.beginPath();g.moveTo(x+clip,y);g.lineTo(x+w-clip,y);g.lineTo(x+w,y+clip);g.lineTo(x+w,y+h-clip);g.lineTo(x+w-clip,y+h);
    g.lineTo(x+clip,y+h);g.lineTo(x,y+h-clip);g.lineTo(x,y+clip);g.closePath();
    if(bg){g.fillStyle=bg;g.fill();} if(stroke){g.strokeStyle=stroke;g.lineWidth=lineWidth;g.stroke();}
  }
  function frame(x,y,w,h) {
    const bg=grad(g.createLinearGradient(x,y,x+w,y+h),['#101e31fa','#081422fa','#071321fb','#112134fa']);
    box(x,y,w,h,bg,'#d6ac70',19);box(x+6,y+6,w-12,h-12,null,'#a281545c',15,1);
    for(const u of [x+21,x+w-21])for(const v of [y+21,y+h-21])star(g,u,v,4,brass);
  }
  function btn(id,txt,x,y,w,h,opt={}) {
    const selected=hit(id,opt.label||txt,x,y,w,h), color=opt.color||brass;
    const prime=opt.prime;
    const bg=prime?grad(g.createLinearGradient(x,y,x,y+h),selected?['#fff3ce','#ffe59e']:['#ffdf9a','#d89e53']):selected?'#304963':opt.on?'#17334a':'#091727f5';
    box(x,y,w,h,bg,selected?cream:prime?cream:opt.on?color:'#9f8765',Math.min(10,h/4),selected?2:1.2);
    text(txt,x+w/2,y+h/2+1,opt.size||19,prime?'#131827':selected?cream:opt.color||white,'center',opt.face||sans,w-12);
  }
  function seal(x,y,r) {
    g.save();g.translate(x,y);
    for(let i=0;i<3;i++)oval(g,0,0,r,.43*r,null,brass,1.7,i*Math.PI/3);
    star(g,0,0,r*.28,cream);g.restore();
  }
  function topBar() {
    const cx=W/2;
    const top=grad(g.createLinearGradient(0,0,0,190),['#030916ed','#040f21b9','#02081a00']);
    g.fillStyle=top;g.fillRect(0,0,W,190);
    seal(56,48,28);text('ATG',100,39,35,cream,'left',serif);text('THE LABORATORY',101,68,14,brass,'left',mono);
    btn('guide','Field guide',W-278,26,143,46,{label:'Open field guide (G)',size:18});
    btn('reset','Reset',W-122,26,93,46,{label:'Reset this experiment (R)',size:18});
    const label=pad(s.mission+1)+'  /  04     '+current().title.toUpperCase();
    spaced(label,cx,36,15,'#ffdb9c',2.4);
    const txt=s.phase===0?'Shared Index Workshop':s.phase===1?'The three cuts':'The transit gate';
    text(txt,cx,87,54,white,'center',serif,Math.min(610,W-600));
    for(const mult of [-1,1]){
      line(g,cx+mult*13,132,cx+mult*110,132,'#f2c8869e',1.2);
      star(g,cx+mult*118,132,3.4,brass);
    }
    star(g,cx,132,6,brass);
  }
  function footer() {
    const cx=W/2,entries=[['WASD','Walk'],['DRAG','Look'],['E','Use'],['1 2 3','Stations'],['F','Recenter']];
    if(s.phase===2)entries[3]=['SHIFT','Run'];
    let x=cx-405;
    for(const [code,note] of entries){
      const w=22+code.length*10;
      box(x,850,w,31,'#102039e1','#6c8091',5,1);text(code,x+w/2,866,15,cream,'center',mono);
      text(note,x+w+10,866,17,silver,'left');x+=w+40+note.length*10.3;
    }
  }
  function walk(v,positions) {
    const cx=W/2,m=current(),i=ahead(cam);
    for(const obj of positions){
      const {i,x,y,scale}=obj;if((i===3)!==(s.phase===2))continue;
      const width=Math.min(scale*(i===3?3.5:1.57),.62*W),h=Math.min(scale*(i===3?3.7:2.70),H*.91);
      const l=Math.max(x-width/2,0),r=Math.min(x+width/2,W),top=Math.max(0,y-h/2),base=Math.min(H,y+h/2);
      if(r<=l||base<=top)continue;
      const active=hit('go'+i,i===3?'Approach and enter the gate':'Approach station '+stNames[i],l,top,r-l,base-top);
      if(active&&scale<320) {
        const yy=clamp(y-h/2-21,174,642);
        const tx=clamp(x,104,W-104);
        box(tx-91,yy-19,182,38,'#071321eb',brass,10);text(i===3?'Enter gate':'Use station '+stNames[i],tx,yy,17,cream);
      }
    }
    topBar();
    const bg=grad(g.createLinearGradient(0,660,0,H),['#03091900','#030b1895','#020814fa']);
    g.fillStyle=bg;g.fillRect(0,660,W,240);
    if(s.phase<2){
      const x=cx-464;
      frame(x,727,928,102);
      if(s.phase===0){
        spaced('SIGNAL',x+83,756,15,silver,2);
        text(val(v.total),x+83,794,40,v.valid?live:white,'center',mono);
        line(g,x+159,749,x+159,808,'#9b855d');
        text(val(v.blue),x+214,777,32,sea,'center',mono);
        text('+',x+263,777,25,silver,'center',mono);
        text(val(v.gold),x+320,777,32,flame,'center',mono);
      }else{
        spaced('CUT RANKS',x+89,756,15,silver,2);
        text(v.ranks.join('  '),x+89,794,25,white,'center',mono);
        for(let k=0;k<8;k++)oval(g,x+219+(k%4)*32,762+Math.floor(k/4)*29,8,8,v.coeffs[k]?sea:'#122439',v.coeffs[k]?white:'#567089');
      }
      line(g,x+380,749,x+380,808,'#9b855d');
      const sub=s.phase===0?'Reach '+val(m.target)+' with both channels':'Shape the cuts to '+m.cuts.join(' · ');
      text(sub,x+408,761,24,cream,'left',sans,470);
      let msg=i>=0&&i<3?'Press E to operate station '+stNames[i]+'.':'Walk up to a crystal or click it to tune.';
      if(t<until)msg=message;
      text(msg,x+408,795,19,silver,'left',sans,485);
    }else{
      frame(cx-385,726,770,103);
      text('The gate is open',cx,757,33,live,'center',serif);
      text(t<until?message:'Walk through the ring or click it to cross.',cx,797,20,white);
    }
    btn('find',s.phase===2?'Face gate':'Find lab',W-144,843,118,42,{label:'Face the objective (F)',size:16});
    footer();
    if(i>=0&&((i!==3&&s.phase<2)||(i===3&&s.phase===2))){
      box(cx-117,642,234,49,'#091523ec',brass,12);text(i===3?'E    Enter the gate':'E    Use station '+stNames[i],cx,666,19,cream);
    }
  }
  function feedback(v,x,y,w) {
    const m=current();
    let msg='';let col=silver;
    if(t<until){msg=message;col=cream;}
    else if(hint){msg=s.phase===0?m.hint:m.clue;col=cream;}
    else if(v.valid){msg=s.phase===0? (m.target===0?'The paths cancel exactly. Both are still live.':'Both paths are live. Seal this reading to unlock the maps.'):'The cuts align. Record this pattern to open the gate.';col=live;}
    else if(s.phase===0) {
      if(!v.live){msg='A zero has shut down a path. Both products must be nonzero.';col=hot;}
      else if(m.target===0)msg='Make one product cancel the other. Try a negative weight.';
      else msg='The signal needs to '+(v.total<m.target?'rise':'fall')+' by '+Math.abs(m.target-v.total)+'. Watch how one step changes the product.';
    }else if(v.profile&&!v.support)msg='The ranks match. Route light to the marked coefficients.';
    else if(v.ranks.every(r=>r===1))msg='Only one independent row remains at each cut. Try keeping both input paths.';
    else if(v.ranks.every(r=>r===0))msg='Every coefficient vanished. Restore the blocked path.';
    else msg='Change one map. Watch all three ranks. Aim for '+m.cuts.join(' · ')+'.';
    wrapText(msg,x,y,w,18.6,col,24,sans,'left');
  }
  function instrument(v){
    const m=current(),i=station,x=W-675, w=631, mid=x+w/2;
    const bg=grad(g.createLinearGradient(x-210,0,W,0),['#060c1700','#060c1798','#060d19e8']);
    g.fillStyle=bg;g.fillRect(x-210,0,W-x+210,H);
    frame(x,32,w,836);
    const col=colors[i];
    text('STATION '+stNames[i]+'   /   '+(s.phase===0?'01   WEIGHTS':'02   LOCAL MAPS'),x+37,76,17,brass,'left',mono);
    btn('close','Esc   Back',x+w-156,53,123,45,{label:'Step away (Escape)',size:17});
    text(s.phase===0?'Tune the signal':'Shape the three cuts',x+37,132,45,white,'left',serif);
    for(let j=0;j<3;j++){
      const txt=stNames[j]+'    '+(s.phase===0?s.weights.slice(2*j,2*j+2).map(val).join('  '):ATG.labels[s.ids[j]]);
      btn('go'+j,txt,x+37+j*190,176,176,54,{color:colors[j],on:j===i,face:mono,size:19,label:'Station '+stNames[j]+' '+txt.slice(1)});
      if(i===j)line(g,x+52+j*190,229,x+198+j*190,229,col,4);
    }
    if(s.phase===0){
      const target=val(m.target);
      text('Match '+target+' while keeping both products nonzero.',x+37,264,19,silver,'left',sans,558);
      for(let j=0;j<2;j++){
        const tone=j===0?sea:flame,y=302+j*97;
        const name=j===0?'Blue':'Gold',prod=j===0?v.blue:v.gold;
        const formula=[0,1,2].map(a=>val(s.weights[2*a+j])).join(' × ')+' = '+val(prod);
        text(name+' path',x+39,y+13,21,tone,'left');
        text(formula,x+39,y+49,23,white,'left',mono,292);
        const key=name+' weight at '+stNames[i];
        btn('minus'+j,'−',x+356,y,61,63,{label:'Decrease '+key,size:32,color:tone});
        text(val(s.weights[2*i+j]),x+475,y+32,39,tone,'center',mono);
        btn('plus'+j,'+',x+533,y,61,63,{label:'Increase '+key,size:31,color:tone});
      }
      box(x+36,489,w-72,95,'#061121','#395268',11);
      text('SIGNAL',x+63,516,16,silver,'left',mono);
      text(val(v.blue)+'  +  '+(v.gold<0?'('+val(v.gold)+')':val(v.gold))+'  =  '+val(v.total),x+63,554,28,v.valid?live:white,'left',mono,350);
      line(g,x+439,510,x+439,563,'#685945');
      text('TARGET',x+515,516,16,brass,'center',mono);
      text(target,x+515,553,32,cream,'center',mono);
      text('Left/right   Blue    Up/down   Gold    Range −9 to 9',mid,613,16,silver,'center',mono,546);
    }else{
      let n=0;
      for(const id of ATG.names){
        const ax=x+37+n%3*190,ay=251+Math.floor(n/3)*62,active=s.ids[i]===id;
        btn('map'+id,id+'   '+ATG.labels[id],ax,ay,176,52,{on:active,color:active?live:silver,size:18,label:'Select '+ATG.labels[id]+' map '+id});
        if(active)line(g,ax+14,ay+51,ax+162,ay+51,live,3);++n;
      }
      const matrix=ATG.maps[s.ids[i]];
      for(let j=0;j<2;j++)text('[ '+matrix.slice(2*j,2*j+2).join(' ' )+' ]',x+36,395+j*24,18,col,'left',mono);
      wrapText(mapNote[s.ids[i]],x+151,406,430,18.5,white,24);
      line(g,x+36,452,x+595,452,'#405368');
      text('A   B   C',x+40,480,17,silver,'left',mono);
      text('TARGET',x+320,480,17,brass,'left',mono);
      for(let j=0;j<3;j++){
        text(v.ranks[j],x+46+j*41,515,32,v.ranks[j]===m.cuts[j]?live:hot,'center',mono);
        text(m.cuts[j],x+329+j*41,515,32,cream,'center',mono);
      }
      text('Coefficient lights',x+39,562,17,silver,'left');
      if(m.support)text('Match gold rings',x+39,592,16,brass,'left');
      for(let j=0;j<8;j++){
        const xx=x+231+j*49;
        oval(g,xx,562,14,14,v.coeffs[j]?'#143746':'#0b1726',v.coeffs[j]?sea:'#41576b',1.5);
        if(m.support&&m.support.includes(j))oval(g,xx,562,18,18,null,brass,2);
        text(v.coeffs[j],xx,563,16,v.coeffs[j]?sea:silver,'center',mono);text(bits(j),xx,597,14,silver,'center',mono);
      }
      text('Map D(2) with the signal sealed.',mid,624,15.8,silver,'center',mono,554);
      btn('inspect','View cuts  V',x+440,473,150,54,{size:17});
    }
    feedback(v,x+38,662,558);
    btn('hint',hint?'Hide hint':'Hint  T',x+37,735,133,62,{size:18});
    btn('record',v.valid?(s.phase===0?'Seal signal   ›':'Open gate   ›'):(s.phase===0?'Check signal':'Check cuts'),x+184,735,410,62,{prime:v.valid,size:23,color:v.valid?cream:brass});
    text(s.phase===0?'1 2 3   Switch stations   ·   E   Check':'Sealed signal   '+val(v.total),s.phase===0?mid:x+39,830,16,silver,s.phase===0?'center':'left',mono);
    if(s.phase===1)btn('undo','Retune signal',x+388,810,205,37,{size:16,label:'Reopen weights and reset maps'});
    btn('guide','Field guide',34,32,155,49,{size:18});
    btn('reset','Reset',203,32,104,49,{size:18});
    const cx=(W-675)*.52;
    const foot=grad(g.createLinearGradient(0,692,0,900),['#04111a00','#040b1bcf','#030a15fd']);
    g.fillStyle=foot;g.fillRect(0,692,x-8,208);
    spaced('INSTRUMENT   '+stNames[i],cx,773,18,col,4);
    text(['The prism','The lens','The beacon'][i],cx,823,44,white,'center',serif);
  }
  function modal(v) {
    const cx=W/2;
    g.fillStyle='#010915b8';g.fillRect(0,0,W,H);
    if(overlay==='inspect'){
      const x=cx-440;
      frame(x,74,880,752);
      text('Inside the three cuts',x+50,141,45,white,'left',serif);
      btn('close','Esc   Close',x+689,111,143,50);
      wrapText('Each row fixes one label. Each column fixes the other two. A light is a nonzero coefficient. Read across to see what each map preserved.',x+50,205,768,19,silver,26);
      for(let a=0;a<3;a++){
        const y=320+141*a;
        text(['A  |  BC','B  |  AC','C  |  AB'][a],x+55,y+16,21,colors[a],'left',mono);
        for(let k=0;k<4;k++){
          const xx=x+266+k*83;
          text(bits(k).slice(1),xx,y-28,16,silver,'center',mono);
          for(let r=0;r<2;r++) {
            if(k===0)text(r,x+191,y+40*r+5,15,silver,'center',mono);
            const value=v.cuts[a][r][k];
            box(xx-38,y-13+r*40,76,36,value?'#15404c':'#0c1c30',value?sea:'#33455c',5,1);
            text(value,xx,y+40*r+5,21,value?white:silver,'center',mono);
          }
        }
        text('Rank   '+v.ranks[a],x+637,y+19,24,colors[a],'left',mono);
      }
      wrapText('Zero rows add nothing. Two nonzero rows give rank 2 exactly when neither is a multiple of the other. These ranks bound tensor rank from below.',x+50,718,773,18,silver,25);
      return;
    }
    if(overlay==='reset'){
      frame(cx-302,305,604,288);
      text('Restart this route?',cx,371,44,white,'center',serif);
      text('This restores its dials, maps and starting position.',cx,430,19,silver);
      btn('cancel','Keep playing',cx-256,483,239,61);
      btn('confirm','Restart',cx+17,483,239,61,{prime:true});return;
    }
    if(overlay==='guide'){
      const x=cx-450;
      frame(x,38,900,824);
      text('Field guide',x+43,103,47,white,'left',serif);
      btn('close','Esc   Close',x+714,76,139,51);
      const section=(y,n,tit,body)=>{
        text(n,x+46,y,17,brass,'left',mono);
        text(tit,x+120,y,24,cream,'left');
        wrapText(body,x+120,y+35,720,18.6,silver,25);
      };
      section(171,'01','Walk the observatory','Use WASD to walk and drag to look, or turn with the arrow keys. Press E near a prism. Click a prism or press 1, 2 or 3 to reach it directly. F returns you to the center. Escape leaves a station.');
      section(310,'02','Follow the two paths','Multiply the three blue weights, then the three gold weights. Add those products to get your signal. A zero breaks a path. Opposite products can cancel while both paths stay active.');
      section(442,'03','Read a cut','Maps act on a new tensor with lights at 000 and 111. Each cut puts one station in the rows and the other two in the columns. Count the independent rows. These three matrix ranks do not determine the full tensor.');
      section(583,'04','Cross the ring','Seal the signal, match the cuts and open the gate. Later routes also mark required lights in gold. The observatory is fictional. The readings use exact small integers.');
      text('ATG-01 / 02   •   Learning Library contributors   •   v0.12.0   •   CC BY 4.0 / MIT',cx,706,15,brass,'center',mono,810);
      btn('quiet',still?'Motion reduced':'Reduce motion',x+43,742,224,53,{on:still,size:17});
      btn('audio',chime?'Effects on':'Effects off',x+282,742,210,53,{on:chime,size:17});
      btn('close-guide','Return to lab',x+509,742,344,53,{prime:true});
      text('Local session only   •   Reset with R   •   Source credits in the HTML file',cx,827,14,silver,'center',mono);
      return;
    }
    const final=s.mission===ATG.missions.length-1;
    frame(cx-395,118,790,664);
    seal(cx,195,32);spaced('ROUTE   '+pad(s.mission+1)+'   /   04      •      COMPLETE',cx,262,16,brass,3);
    text(final?'The four skies':'Transit established',cx,328,58,white,'center',serif);
    const notes=[
      'Both paths feed the signal. The first cut has only one independent row, yet the other two cuts still have two.',
      'The signal is silent even though both paths carry a nonzero product. The two contributions cancel exactly.',
      'A swap can move a light without changing any cut rank. You placed both lights at the requested addresses.',
      'Three lights can survive with two independent rows at every cut. A count of lit coefficients is different from a cut rank.'
    ];
    wrapText(notes[s.mission],cx,394,636,21,silver,29,sans,'center');
    line(g,cx-307,485,cx+307,485,'#997d52');
    text('SIGNAL',cx-159,520,16,brass,'center',mono);text('CUT RANKS',cx+159,520,16,brass,'center',mono);
    text(val(v.blue)+' + ('+val(v.gold)+') = '+val(v.total),cx-159,565,28,white,'center',mono,283);
    text(v.ranks.join('  ·  '),cx+159,565,28,live,'center',mono);
    text('A, B, C     '+s.ids.join('   ')+'      /      Lit     '+v.coeffs.map((n,i)=>n?bits(i):'').filter(Boolean).join('  '),cx,615,17,silver,'center',mono);
    btn('replay','Replay route',cx-332,666,221,66);
    btn('next',final?'Return to First light':'Next   /   '+ATG.missions[s.mission+1].title,cx-95,666,428,66,{prime:true,size:22});
  }
  function draw(ctx,w,h) {
    W=w;H=h;g=ctx;hotspots=[];
    const v=ATG.evaluate(s);
    const tim=still?1.7:t;
    let view=cam;
    if(station>=0) {
      const wide=Math.min(W*.558,H*.961),offset=(W/2-(W-675)*.52)/wide;
      const yaw=Math.atan(offset),distance=3.72/Math.cos(yaw);
      const [x,z]=points[station];
      view={x,z:z-distance,yaw,pitch:.015,bob:0};
    }
    if(s.phase===3)view={x:0,z:-2.1,yaw:Math.PI,pitch:0,bob:0};
    const visible=paint(g,W,H,view,s,tim,station);
    if(s.phase!==3) {
      if(station<0)walk(v,visible);else instrument(v);
    }
    if(overlay||s.phase===3){hotspots=[];modal(v);}
    if(!still&&flash>0) {
      glow(g,W*.5,H*.5,W*.61,live,flash*.36);
      for(let k=0;k<36;k++) {
        const a=2.4*k,r=(1-flash)*(210+27*(k%13));
        star(g,W*.5+r*Math.cos(a),H*.5+r*Math.sin(a),4+5*flash,rgba(cream,flash));
      }
    }
    return hotspots;
  }
  const execute=id=>action(id==='close-guide'?'close':id);
  return {key,look,update,draw,stop,action:execute,status,hover:id=>hover=id,focus:id=>focus=id,
    snapshot:()=>({s:JSON.parse(JSON.stringify(s)),cam:{...cam},station,overlay,still,chime}),
    setReduced:val=>still=!!val};
}
if(typeof module!=='undefined')module.exports=Workshop;

'use strict';
(async function startWorkshop(){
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
    const [deep,first]=await Promise.all([img('deep'),img('first'),...fonts]);
    const paint=await Lab.createLab((w,h)=>{
      const c=document.createElement('canvas');c.width=w;c.height=h;return c;
    },{deep,first},async c=> {
      if(window.createImageBitmap)try{return await createImageBitmap(c);}catch(_){}
      return c;
    });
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
    const game=Workshop(paint,fx,msg=>{status.textContent=msg;});
    game.setReduced(matchMedia('(prefers-reduced-motion: reduce)').matches);
    const controls=document.getElementById('controls'),buttons=new Map();
    let w,h=900,regions=[],held=null,last=0,tabbing=false;
    function resize(){
      w=Math.max(1180,Math.min(2100,Math.round(h*innerWidth/Math.max(innerHeight,1))));
      const fit=Math.min(innerWidth/w,innerHeight/h),q=Math.max(.7,Math.min(1.45,fit*devicePixelRatio,2250/w));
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
        const a=regions[i];if(x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h)return a.id;
      }
      return '';
    }
    stage.onpointerdown=e=>{
      if(held||e.button!==0)return;
      tabbing=false;document.activeElement?.blur();
      held={id:e.pointerId,x:e.clientX,y:e.clientY,hit:locate(e),drag:false};
      stage.setPointerCapture(e.pointerId);e.preventDefault();
    };
    stage.onpointermove=e=>{
      if(held&&held.id===e.pointerId){
        const dx=e.clientX-held.x,dy=e.clientY-held.y;
        if(held.drag||dx*dx+dy*dy>20){
          held.drag=true;game.look(dx,dy);held.x=e.clientX;held.y=e.clientY;
          game.hover('');stage.style.cursor='grabbing';
        }
      }else{
        const id=locate(e);game.hover(id);stage.style.cursor=id?'pointer':'grab';
      }
    };
    stage.onpointerup=e=>{
      if(!held||held.id!==e.pointerId)return;
      const hit=locate(e);
      if(!held.drag && held.hit && held.hit===hit)game.action(hit);
      held=null;game.hover('');stage.style.cursor='grab';
    };
    stage.onpointerleave=()=>game.hover('');
    stage.onlostpointercapture=stage.onpointercancel=()=>{held=null;};
    const codes=/^(Key[WASDEFGHRIQZPSTV]|Enter|Escape|Shift(Left|Right)|Digit[123]|Arrow(Up|Down|Left|Right))$/;
    addEventListener('keydown',e=>{
      if(e.metaKey||e.altKey||e.ctrlKey)return;
      if(e.key==='Tab'){tabbing=true;return;}
      if(tabbing&&document.activeElement?.tagName==='BUTTON'&&['Enter','Space'].includes(e.code))return;
      if(!codes.test(e.code))return;
      if(e.code==='Escape'&&held){if(stage.hasPointerCapture(held.id))stage.releasePointerCapture(held.id);held=null;}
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
          regions=game.draw(ctx,w,h);sync(regions);
        }
        requestAnimationFrame(frame);
      }catch(e){fail(e);}
    }
    loading.hidden=true;requestAnimationFrame(frame);
  }catch(e){fail(e);}
})();
