/* Browser controller. Exact calculations in atg06.js. */
(function(){
'use strict';
const A=ATG06,$=id=>document.getElementById(id),show=(id,value)=>{$(id).textContent=String(value);};
const S='http://www.w3.org/2000/svg';
const num=id=>Number($(id).value);
function int(id,lo=-1000000,hi=1000000){const t=String($(id).value).trim(),n=Number(t);if(!/^-?\d+$/.test(t)||!Number.isSafeInteger(n)||n<lo||n>hi)throw new Error('Enter whole numbers within the indicated ranges. Denominator must be positive.');return BigInt(n);}
const vstr=v=>v===null?'∞':String(v);
const roots=r=>r.length?r.join(', '):'None';
function tr(parent,values){const r=document.createElement('tr');for(const v of values){const c=document.createElement('td');c.textContent=String(v);r.appendChild(c);}parent.appendChild(r);}
function svg(parent,tag,attrs,value){const e=document.createElementNS(S,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(value!==undefined)e.textContent=String(value);parent.appendChild(e);return e;}
function checked(prefix,fn){try{fn();show(prefix+'Error','');$(prefix+'Panel').hidden=false;}catch(e){show(prefix+'Error',e.message);$(prefix+'Panel').hidden=true;}}
function distance(){checked('a',()=>{
 const p=num('aPrime'),x=int('ax'),y=int('ay'),delta=x-y,mag=delta<0n?-delta:delta,v=A.valuation(delta,p);
 show('ordinary',mag);show('valuation',vstr(v));show('padicDistance',A.str(A.norm(A.q(delta),p)));
 show('factorization',v===null?'x − y = 0; distance = 0':mag+' = '+p+'^'+v+' × '+mag/(BigInt(p)**BigInt(v)));
 const body=$('distanceRows');body.replaceChildren();for(let k=1;k<=6;k++){const m=BigInt(p)**BigInt(k),a=A.mod(x,m),b=A.mod(y,m);tr(body,[m,a,b,a===b?'Yes':'No']);}
 });}
function digits(){checked('b',()=>{
 const p=num('bPrime'),q=A.q(int('bn'),int('bd',1)),k=num('bk'),v=A.rationalVal(q,p);
 show('bkVal',k);show('rational',A.str(q));show('rationalVal',vstr(v));show('rationalNorm',A.str(A.norm(q,p)));
 const body=$('digitRows'),tiles=$('digitTiles');body.replaceChildren();tiles.replaceChildren();
 if(v!==null&&v<0){show('finalResidue','Not integral');show('digitStatus','Negative valuation: this rational is not in ℤₚ; integral digits unavailable.');$('digitContent').hidden=true;return;}
 $('digitContent').hidden=false;const rows=A.digits(q,p,k);
 show('finalResidue',rows[k-1].residue);show('digitStatus','Compatible residues: each new digit preserves every earlier residue.');
 for(const r of rows){tr(body,[r.level,r.modulus,r.residue,r.digit,A.mod(q[1]*r.residue-q[0],r.modulus)===0n?'PASS':'FAIL']);const tile=document.createElement('span');tile.textContent=String(r.digit);const label=document.createElement('small');label.textContent=p+'^'+(r.level-1);tile.appendChild(label);tiles.appendChild(tile);}
 });}
function tree(){checked('c',()=>{
 const p=num('cPrime'),x=int('cx'),y=int('cy'),z=int('cz'),k=num('ck'),pairs=[[x,y],[x,z],[y,z]],d=pairs.map(([a,b])=>A.distance(A.q(a),A.q(b),p));
 show('ckVal',k);['distXY','distXZ','distYZ'].forEach((id,i)=>show(id,A.str(d[i])));
 const cmp=(a,b)=>a[0]*b[1]>b[0]*a[1]?1:a[0]*b[1]<b[0]*a[1]?-1:0;
 const sorted=d.slice().sort(cmp);show('triangleStatus',cmp(sorted[1],sorted[2])===0?'Strong triangle inequality: PASS. The two largest distances are equal.':'Strong triangle inequality: FAIL.');
 const body=$('groupRows'),plot=$('treePlot');body.replaceChildren();plot.replaceChildren();
 const rows=A.groups(x,y,z,p,k),ys=level=>35+level*320/k,positions=rows.map(row=>row.map((g,i)=>({g,x:130+(i+0.5)*390/row.length})));
 for(let level=0;level<rows.length;level++){const m=BigInt(p)**BigInt(level);tr(body,[level,m,rows[level].map(g=>g.names.join('')+': '+g.residue).join(' · ')]);
  svg(plot,'text',{x:8,y:ys(level)+4},'mod '+m);
  if(level)for(const item of positions[level]){const parent=positions[level-1].find(o=>o.g.names.includes(item.g.names[0]));svg(plot,'line',{x1:parent.x,y1:ys(level-1),x2:item.x,y2:ys(level)});}
 }
 for(let level=0;level<positions.length;level++)for(const item of positions[level]){
  svg(plot,'rect',{x:item.x-56,y:ys(level)-15,width:112,height:30,rx:6});
  svg(plot,'text',{x:item.x,y:ys(level)+4,'text-anchor':'middle',class:'name'},item.g.names.join('')+': '+item.g.residue);
 }
 });}
function lifting(){
 const p=num('dPrime'),d=num('dRadicand'),k=num('dk'),rows=A.lifts(d,p,k);
 show('dkVal',k);show('initialRoots',roots(rows[0].roots));show('liftModulus',rows[k-1].modulus);show('finalRoots',roots(rows[k-1].roots));
 const first=rows[0].roots;
 show('liftStatus',!first.length?'No roots modulo p, so there can be no lift.':first.every(r=>(2n*r)%BigInt(p)!==0n)?'Simple roots: each has exactly one lift at every next level.':'Repeated root case: enumerate all children; branches may die or split.');
 const body=$('liftRows');body.replaceChildren();let earlier={modulus:1n,roots:[0n]};
 for(const row of rows){const links=row.level===1?'Initial residues':earlier.roots.length?earlier.roots.map(r=>r+' → '+roots(row.roots.filter(s=>s%earlier.modulus===r))).join('; '):'No surviving parents';tr(body,[row.level,row.modulus,roots(row.roots),links]);earlier=row;}
}
function bind(ids,fn,resetId,defaults){for(const id of ids)$(id).addEventListener('input',fn);$(resetId).addEventListener('click',()=>{for(const [id,v] of Object.entries(defaults))$(id).value=String(v);fn();});fn();}
bind(['aPrime','ax','ay'],distance,'resetDistance',{aPrime:2,ax:1,ay:1001});
bind(['bPrime','bn','bd','bk'],digits,'resetDigits',{bPrime:2,bn:-1,bd:1,bk:5});
bind(['cPrime','cx','cy','cz','ck'],tree,'resetTree',{cPrime:2,cx:0,cy:8,cz:12,ck:4});
bind(['dPrime','dRadicand','dk'],lifting,'resetLifting',{dPrime:7,dRadicand:2,dk:3});
})();
