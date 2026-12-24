/* Browser controller. Exact arithmetic is isolated in atg05.js. */
(function(){
'use strict';
const A=ATG05,$=id=>document.getElementById(id),val=id=>Number($(id).value);
const show=(id,text)=>{$(id).textContent=String(text);};
const S='http://www.w3.org/2000/svg';
function node(parent,tag,attr,text){const e=document.createElementNS(S,tag);for(const [k,v] of Object.entries(attr))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;parent.appendChild(e);return e;}
const line=(p,x1,y1,x2,y2,stroke='#34465c',w=1)=>node(p,'line',{x1,y1,x2,y2,stroke,'stroke-width':w});
const dot=(p,cx,cy,fill,r=5)=>node(p,'circle',{cx,cy,r,fill});
const label=(p,x,y,t,anchor='middle')=>node(p,'text',{x,y,'text-anchor':anchor},t);
const decimal=x=>x.toFixed(4);
function polynomial(z){const terms=A.polynomial(z),degree=terms.length-1;return terms.map((v,i)=>{const power=degree-i;if(!v[0])return '';const negative=v[0]<0n,mag=negative?A.neg(v):v;const coeff=A.str(mag),variable=power===2?'X²':power===1?'X':'';return (i?(negative?' − ':' + '):(negative?'−':''))+(variable&&coeff==='1'?'':coeff)+(variable&&coeff!=='1'?'·':'')+variable;}).join('');}
function renderField(){
 const d=val('d'),z=A.z(d,A.q(val('a'),val('m')),A.q(val('b'),val('m'))),w=A.z(d,A.q(val('c'),val('n')),A.q(val('e'),val('n')));
 for(const k of ['a','b','m','c','e','n'])show(k+'Val',val(k));
 show('zText',A.format(z));show('wText',A.format(w));
 show('sum',A.format(A.sum(z,w)));show('difference',A.format(A.difference(z,w)));show('product',A.format(A.product(z,w)));show('quotient',A.norm(w)[0]?A.format(A.quotient(z,w)):'Undefined (division by zero)');
 show('conjugate',A.format(A.conjugate(z)));show('trace',A.str(A.trace(z)));show('norm',A.str(A.norm(z)));show('inverse',A.norm(z)[0]?A.format(A.inverse(z)):'Undefined (zero)');show('poly',polynomial(z));
 const plus=A.approx(z.a)+A.approx(z.b)*Math.sqrt(d),minus=A.approx(z.a)-A.approx(z.b)*Math.sqrt(d),lim=Math.max(1,Math.abs(plus),Math.abs(minus))*1.2,X=x=>240+200*x/lim,p=$('embeddingPlot');
 p.replaceChildren();line(p,40,60,440,60,'#91a4b9',2);line(p,240,52,240,68,'#91a4b9');label(p,240,82,'0');label(p,40,82,decimal(-lim));label(p,440,82,decimal(lim));
 line(p,X(plus),60,X(plus),35,'#62e2d1');dot(p,X(plus),35,'#62e2d1');label(p,Math.max(52,Math.min(428,X(plus))),20,'σ₊ '+decimal(plus));
 line(p,X(minus),60,X(minus),93,'#f4c675');dot(p,X(minus),93,'#f4c675');label(p,Math.max(52,Math.min(428,X(minus))),111,'σ₋ '+decimal(minus));
}
function renderConic(){
 const d=val('d'),t=A.q(val('tn'),val('td')),z=A.conic(d,t);
 show('tnVal',val('tn'));show('tdVal',val('td'));show('slope',A.str(t));show('xPoint',A.str(z.a));show('yPoint',A.str(z.b));show('conicNorm',A.str(A.norm(z)));
 const x=A.approx(z.a),y=A.approx(z.b),s=A.approx(t),lim=Math.max(2.4,Math.abs(x)*1.18,Math.abs(y)*1.65),px=x=>240+x*138/lim,py=y=>160-y*138/lim,p=$('conicPlot');
 p.replaceChildren();line(p,24,160,456,160,'#91a4b9');line(p,240,16,240,304,'#91a4b9');label(p,448,152,'x');label(p,250,16,'y');label(p,244,175,'0','start');
 for(const sign of [-1,1]){const pts=[];for(let i=0;i<=200;i++){const yy=(i/100-1)*lim,xx=sign*Math.sqrt(1+d*yy*yy);if(Math.abs(xx)<=lim*1.55)pts.push(px(xx)+','+py(yy));}node(p,'polyline',{points:pts.join(' '),fill:'none',stroke:'#62e2d1','stroke-width':2});}
 // Clip the line to a rectangle in model coordinates, without overflowing the viewport.
 const left=-lim*1.5,right=lim*1.5,bottom=-lim,top=lim;
 let u=left,v=right;if(s!==0){const a=bottom/s-1,b=top/s-1;u=Math.max(u,Math.min(a,b));v=Math.min(v,Math.max(a,b));}
 if(u<=v)line(p,px(u),py(s*(u+1)),px(v),py(s*(v+1)),'#f4c675',2);
 dot(p,px(-1),py(0),'#91a4b9');dot(p,px(x),py(y),'#f4c675',6);
 label(p,240,315,'View scale: ±'+decimal(lim)+' vertically');
}
function renderResidues(){
 const d=val('d'),p=val('p'),r=A.residues(d,p);
 show('roots',r.roots.length?r.roots.join(', '):'None');show('pointCount',r.points.length);show('rootCheck',r.roots.length?r.roots.map(x=>x+'² = '+x*x+' ≡ '+(d%p)+' (mod '+p+')').join('; '):'No residue square equals '+d%p+'.');
 show('rootStatus',p===2||d%p===0?'Repeated root case: characteristic 2 or p divides D. Count directly.':r.roots.length?'Two distinct roots: split case. Expect p − 1 points.':'No roots: nonsplit case. Expect p + 1 points.');
 show('pointList',r.points.map(([x,y])=>'('+x+', '+y+')').join(', '));
 const plot=$('residuePlot'),sol=new Set(r.points.map(pair=>pair.join(','))),X=x=>32+276*x/(p-1),Y=y=>308-276*y/(p-1);
 plot.replaceChildren();line(plot,22,308,319,308,'#91a4b9');line(plot,32,22,32,318,'#91a4b9');label(plot,320,326,'x');label(plot,16,22,'y');
 for(let x=0;x<p;x++)for(let y=0;y<p;y++)dot(plot,X(x),Y(y),sol.has(x+','+y)?'#62e2d1':'#34465c',sol.has(x+','+y)?Math.min(6,120/p):Math.min(3,50/p));
 for(let i=0;i<p;i++)if(p<=11||i%2===0||i===p-1){label(plot,X(i),325,i);label(plot,19,Y(i)+4,i);}
}
function all(){renderField();renderConic();renderResidues();}
const reset=(values)=>{for(const [k,v] of Object.entries(values))$(k).value=String(v);all();};
for(const k of ['d','a','b','m','c','e','n','tn','td','p'])$(k).addEventListener('input',all);
$('resetField').addEventListener('click',()=>reset({d:2,a:1,b:1,m:1,c:1,e:-1,n:1}));
$('resetEmbeddings').addEventListener('click',()=>reset({d:2,a:1,b:1,m:1}));
$('resetConic').addEventListener('click',()=>reset({d:2,tn:1,td:2}));
$('resetResidues').addEventListener('click',()=>reset({d:2,p:7}));
all();
})();
