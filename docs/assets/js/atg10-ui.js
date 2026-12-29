/* ATG-10 independent controls and exact displays. */
(function(){
'use strict';
const A=ATG10,$=id=>document.getElementById(id),show=(id,v)=>{$(id).textContent=String(v);},str=A.str;
function integer(id,min=-100,max=100){const raw=String($(id).value).trim();if(!/^-?\d{1,6}$/.test(raw))throw Error('Enter a whole number in the allowed range.');const n=Number(raw);if(n<min||n>max)throw Error('Number outside the allowed range ('+min+' to '+max+').');return BigInt(n);}
function vec(prefix,n){return Array.from({length:n},(_,i)=>integer(prefix+i));}
function checked(prefix,fn){try{fn();$(prefix+'Panel').hidden=false;show(prefix+'Error','');}catch(e){$(prefix+'Panel').hidden=true;show(prefix+'Error',e.message);}}
function bind(ids,reset,defaults,fn){for(const id of ids)$(id).addEventListener('input',fn);$(reset).addEventListener('click',()=>{ids.forEach((id,i)=>{$(id).value=String(defaults[i]);});fn();});fn();}
function rows(id,values){const parent=$(id);parent.replaceChildren();for(const line of values){const tr=document.createElement('tr');for(const value of line){const td=document.createElement('td');td.textContent=String(value);tr.appendChild(td);}parent.appendChild(tr);}}
function growth(){checked('a',()=>{const n=integer('an',1,1024),r=A.growth(n);show('linear',r[0][0]);show('quadratic',r[1][0]);show('cubic',r[2][0]);rows('growthRows',r.map((v,i)=>[['One loop','Two loops','Three loops'][i],...v]));});}
function matrix(){checked('b',()=>{const r=A.multiply(vec('b',4),vec('m',4));show('classicalProducts',r.classicalMuls);show('strassenProducts',r.strassenMuls);show('classicalAdds',r.classicalAdds);show('strassenAdds',r.strassenAdds);show('match',r.ordinary.every((v,i)=>v===r.fast[i])?'PASS':'FAIL');rows('matrixRows',[0,1].map(i=>[i,r.ordinary.slice(2*i,2*i+2).join(', '),r.fast.slice(2*i,2*i+2).join(', ')]));rows('productRows',r.products.map((v,i)=>['M'+(i+1),v]));});}
function counts(){checked('c',()=>{const k=integer('ck',0,12),r=A.counts(k);show('size',r.n);show('classicalTotal',r.ct);show('strassenTotal',r.st);show('fewer',r.ct===r.st?'Tie':r.ct<r.st?'Classical':'Strassen');rows('countRows',[['Scalar products',r.cm,r.sm],['Add / subtract',r.ca,r.sa],['Total',r.ct,r.st]]);});}
function bilinear(){checked('d',()=>{const r=A.bilinear(vec('d',4),vec('x',2),vec('y',2));show('rank',r.rank);show('determinant',r.det);show('directTerms',r.nonzero);show('directValue',r.value);show('factoredValue',str(r.reconstructed));show('factorStatus',r.rank===0?'Zero form: no products required.':'A rank-one term is a product of one linear form in x and one in y.');rows('factorRows',r.terms.map(([u,v],i)=>[i+1,u.map(str).join(', '),v.map(str).join(', '),str(r.products[i])]));});}
bind(['an'],'resetGrowth',[8],growth);
bind(['b0','b1','b2','b3','m0','m1','m2','m3'],'resetMultiply',[1,2,3,4,5,6,7,8],matrix);
bind(['ck'],'resetCounts',[3],counts);
bind(['d0','d1','d2','d3','x0','x1','y0','y1'],'resetBilinear',[1,1,1,1,2,3,4,5],bilinear);
})();
