'use strict';
(function(){
const S=ATG04,$=id=>document.getElementById(id),set=(id,v)=>$(id).textContent=String(v),num=id=>Number($(id).value);
const presets={pairAB:[2,1,1,1],pairAC:[1,2,1,1],pairBC:[1,1,2,1],shared2:[1,1,1,2],shared4:[1,1,1,4],triangle:[2,2,2,1],trivial:[1,1,1,1]};
const labels=['AB','AC','BC','ABC'],ns='http://www.w3.org/2000/svg',sites=['A','B','C'];
function element(parent,tag,attrs={},value){let e=document.createElement(tag);for(let [k,v] of Object.entries(attrs))e[k]=v;if(value!==undefined)e.textContent=String(value);parent.appendChild(e);return e;}
function svgElement(parent,tag,attrs={},value){let e=document.createElementNS(ns,tag);for(let [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(value!==undefined)e.textContent=String(value);parent.appendChild(e);return e;}
function read(prefix){return labels.map(n=>num(prefix+n));}
function preset(prefix,k){if(k==='custom')return;$(prefix+'Preset').value=k;labels.forEach((n,i)=>$(prefix+n).value=presets[k][i]);}
function controls(prefix){
 let wrap=$(prefix+'Controls');
 for(let label of labels){let block=element(wrap,'div'),l=element(block,'label',{htmlFor:prefix+label},'Dimension '+label+' ');element(l,'output',{id:prefix+label+'Val'});let input=element(block,'input',{id:prefix+label,type:'range',min:1,max:4,step:1,value:1});input.addEventListener('input',()=>{$(prefix+'Preset').value='custom';update();});}
 $(prefix+'Preset').addEventListener('input',()=>{preset(prefix,$(prefix+'Preset').value);update();});
}
function tile(parent,text,alt=false){element(parent,'div',{className:'tile'+(alt?' alt':'')},text);}
function updateOps(){
 let a=num('a'),b=num('b'),n=num('diagCopies'),[sum,prod,pow]=S.diagonal(a,b,n);
 set('aVal',a);set('bVal',b);set('diagCopiesVal',n);
 $('sumTiles').replaceChildren();$('productTiles').replaceChildren();
 for(let i=0;i<a;i++)tile($('sumTiles'),'A'+i);
 for(let j=0;j<b;j++)tile($('sumTiles'),'B'+j,true);
 for(let i=0;i<a;i++)for(let j=0;j<b;j++)tile($('productTiles'),'('+i+','+j+')');
 set('sumEquation',a+' + '+b+' = '+sum);set('productEquation',a+' × '+b+' = '+prod);set('powerEquation',a+'^'+n+' = '+pow+' shared labels');
}
function diagram(id,v){
 const svg=$(id);svg.replaceChildren();const A=[200,45],B=[70,235],C=[330,235],O=[200,158];
 const edge=(a,b,d,color)=>svgElement(svg,'line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:d===1?'#34465c':color,'stroke-width':d===1?2:5, 'stroke-dasharray':d===1?'5 6':'none','stroke-linecap':'round'});
 const txt=(x,y,t,color)=>svgElement(svg,'text',{x,y,fill:color,'text-anchor':'middle','font-size':15,style:'fill:'+color+';font-weight:600'},t);
 edge(A,B,v[0],'#62e2d1');edge(A,C,v[1],'#62e2d1');edge(B,C,v[2],'#62e2d1');
 for(const p of [A,B,C])edge(O,p,v[3],'#f4c675');
 const label=(x,y,t)=>{svgElement(svg,'rect',{x:x-36,y:y-17,width:72,height:24,rx:5,fill:'#101b2a',stroke:'#34465c'});txt(x,y,t,'#edf4fa');};
 label(105,121,'AB '+v[0]);label(295,121,'AC '+v[1]);label(200,259,'BC '+v[2]);
 svgElement(svg,'circle',{cx:O[0],cy:O[1],r:28,fill:'#182638',stroke:v[3]>1?'#f4c675':'#34465c','stroke-width':2});txt(O[0],O[1]-3,'ABC','#f4c675');txt(O[0],O[1]+14,String(v[3]),'#edf4fa');
 [A,B,C].forEach((p,i)=>{svgElement(svg,'circle',{cx:p[0],cy:p[1],r:23,fill:'#182638',stroke:'#62e2d1','stroke-width':2.5});txt(p[0],p[1]+5,sites[i],'#edf4fa');});
}
function profile(prefix,v){
 labels.forEach((n,i)=>set(prefix+n+'Val',v[i]));const r=S.profile(v);diagram(prefix+'Diagram',v);
 const box=$(prefix+'Profile');box.replaceChildren();r.forEach((n,i)=>{let div=element(box,'div');element(div,'small',{},'Cut '+sites[i]);element(div,'strong',{},n);});return r;
}
function row(table,heading,vals){let tr=element(table,'tr');element(tr,'th',{scope:'row'},heading);for(let v of vals)element(tr,'td',{},v);return tr;}
function update(){
 updateOps();let a=read('source'),b=read('target');let p=profile('source',a),q=profile('target',b);
 let ops=$('profileOps');ops.replaceChildren();row(ops,'S',p);row(ops,'T',q);row(ops,'S ⊕ T',S.sumProfile(a,b));row(ops,'S ⊗ T',S.productProfile(a,b));
 let m=num('sourceCopies'),n=num('targetCopies');set('sourceCopiesVal',m);set('targetCopiesVal',n);
 let results=S.compare(a,b,m,n),body=$('conversionRows');body.replaceChildren();
 results.forEach(([x,y,ok],i)=>{let r=row(body,sites[i],[x,y,ok?'Pass':'Blocked']);r.children[3].className=ok?'ok':'blocked';});
 let blocked=results.map((r,i)=>!r[2]?sites[i]:null).filter(Boolean);
 set('conversionStatus',blocked.length?'OBSTRUCTED — cut '+blocked.join(', ')+' would increase. No local restriction can realize this conversion.':'Not obstructed by these cuts. This is not proof of a possible conversion.');
 $('conversionStatus').className='status'+(blocked.length?' obstructed':'');
 let rate=S.rate(a,b);set('rateBound',Number.isFinite(rate)?rate.toFixed(4):'No finite cut bound');set('requestedRate',(n/m).toFixed(4));
 let v=$('boundChoice').value==='source'?a:b,k=num('boundCopies'),g=S.bounds(v),r=g.rank,t=g.subrank;set('boundCopiesVal',k);
 set('rankRoot',r[0]===r[1]?r[0]:r[0]+' – '+r[1]);set('subrankRoot',t[0]===t[1]?t[0]:t[0]+' – '+t[1]);
 let pow=$('powerRows');pow.replaceChildren();row(pow,'Rank',r.map(z=>z**BigInt(k)));row(pow,'Subrank',t.map(z=>z**BigInt(k)));
 set('boundReason',r[0]===r[1]&&t[0]===t[1]?'Both intervals collapse: exact rank and subrank here.':'These are constructive and cut-based intervals. They are not a general rank or subrank solution.');
}
controls('source');controls('target');preset('source','pairAB');preset('target','shared2');
for(let id of ['a','b','diagCopies','sourceCopies','targetCopies','boundChoice','boundCopies'])$(id).addEventListener('input',update);
function reset(values){for(let [k,v] of Object.entries(values))$(k).value=v;update();}
$('resetOps').addEventListener('click',()=>reset({a:2,b:3,diagCopies:3}));
$('resetWires').addEventListener('click',()=>{preset('source','pairAB');preset('target','shared2');update();});
$('resetConversion').addEventListener('click',()=>reset({sourceCopies:1,targetCopies:1}));
$('resetBounds').addEventListener('click',()=>reset({boundChoice:'source',boundCopies:3}));
update();
})();
