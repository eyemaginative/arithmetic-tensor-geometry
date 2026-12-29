/* Numerical laboratories: separate controls and finite plots. */
(function(){
'use strict';
const A=ATG11,$=id=>document.getElementById(id),show=(id,v)=>{$(id).textContent=String(v);},fmt=x=>x!==0&&Math.abs(x)<1e-5?x.toExponential(6):x.toFixed(9),sci=x=>x.toExponential(6);
function numeric(id,min,max,whole=false){const raw=String($(id).value).trim();if(!raw||!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw))throw Error('Enter a number.');const x=Number(raw);if(!Number.isFinite(x)||x<min||x>max||(whole&&!Number.isInteger(x)))throw Error((whole?'Integer':'Number')+' required ('+min+' to '+max+').');return x;}
function checked(prefix,fn){try{fn();$(prefix+'Panel').hidden=false;show(prefix+'Error','');}catch(e){$(prefix+'Panel').hidden=true;show(prefix+'Error',e.message);}}
function bind(ids,reset,defaults,fn){ids.forEach(id=>$(id).addEventListener('input',fn));$(reset).addEventListener('click',()=>{ids.forEach((id,i)=>{$(id).value=String(defaults[i]);});fn();});fn();}
function rows(id,values){const parent=$(id);parent.replaceChildren();for(const line of values){const tr=document.createElement('tr');for(const v of line){const td=document.createElement('td');td.textContent=String(v);tr.appendChild(td);}parent.appendChild(tr);}}
function sums(){checked('a',()=>{const s=numeric('as',2,6,true),n=numeric('an',1,1000,true),r=A.zetaSum(s,n);$('aRounding').hidden=fmt(r.lower)!==fmt(r.upper);show('aSum',fmt(r.partial));show('aLower',fmt(r.lower));show('aUpper',fmt(r.upper));rows('aRows',[['Lower tail bound',fmt(r.tailLow)],['Upper tail bound',fmt(r.tailHigh)],['Known ζ(2)',s===2?fmt(Math.PI**2/6):'Not applicable']]);});}
function euler(){checked('b',()=>{const r=A.primeProduct(numeric('bs',2,6,true),numeric('bp',2,200,true));show('bCount',r.primes.length);show('bProduct',fmt(r.product));show('bSum',fmt(r.partial));show('bBound',fmt(r.tail));show('bPrimes',r.primes.join(', '));});}
function chars(){checked('c',()=>{const q=numeric('cq',3,4,true),r=A.dirichletL(q,numeric('cs',1,6,true),numeric('cb',1,200,true));$('cRounding').hidden=fmt(r.partial)!==fmt(r.upper);show('cSum',fmt(r.partial));show('cBound',fmt(r.tailBound));show('cUpper',fmt(r.upper));show('cReference',r.reference===null?'Special s=1 reference not applicable.':'Known L(1, χ) = '+fmt(r.reference));rows('cRows',r.residues.map((v,i)=>[i,v]));});}
function plot(samples,sigma,magnitude){const svg=$('dPlot');svg.replaceChildren();const W=640,H=280,L=74,R=20,T=18,B=48,top=Math.max(magnitude,...samples.map(v=>v[1]),1e-12)*1.08,X=s=>L+(s-.1)/.8*(W-L-R),Y=m=>H-B-m/top*(H-T-B);
function add(tag,attrs,value){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(value!==undefined)e.textContent=String(value);svg.appendChild(e);}
const line=(x1,y1,x2,y2,stroke,dash)=>add('line',{x1,y1,x2,y2,stroke,...(dash?{'stroke-dasharray':dash}:{})});
for(let j=0;j<=4;j++){const v=top*j/4,y=Y(v);line(L,y,W-R,y,'#34465c');add('text',{x:L-7,y:y+5,'text-anchor':'end'},v.toPrecision(3));}
for(let j=0;j<=4;j++){let s=.1+j*.2;add('text',{x:X(s),y:H-22,'text-anchor':'middle'},s.toFixed(1));}line(X(.5),T,X(.5),H-B,'#f4c675','5 5');add('polyline',{points:samples.map(([s,v])=>X(s)+','+Y(v)).join(' '),fill:'none',stroke:'#62e2d1','stroke-width':3,'stroke-linejoin':'round'});add('circle',{cx:X(sigma),cy:Y(magnitude),r:6,fill:'#f4c675',stroke:'#101b2a','stroke-width':2});add('text',{x:W-18,y:H-6,'text-anchor':'end'},'σ');}
function probe(){checked('d',()=>{const sigma=numeric('ds',.1,.9),t=numeric('dt',0,25),depth=numeric('dd',24,64,true),r=A.criticalProbe(sigma,t,depth);$('depthWarning').hidden=depth!==24;show('dReal',sci(r.value[0]));show('dImag',sci(r.value[1]));show('dAbs',sci(r.magnitude));show('dChange',r.change===null?'Not available':sci(r.change));plot(r.samples,sigma,r.magnitude);});}
bind(['as','an'],'resetA',[2,100],sums);
bind(['bs','bp'],'resetB',[2,20],euler);
bind(['cq','cs','cb'],'resetC',[4,1,50],chars);
bind(['ds','dt','dd'],'resetD',[.5,14.134725,64],probe);
for (const [id,t] of [['firstT','14.134725'],['secondT','21.02204'],['roundT','21']]) {
  $(id).addEventListener('click',()=>{
    $('ds').value='0.5'; $('dt').value=t; $('dd').value='64'; probe();
  });
}
})();
