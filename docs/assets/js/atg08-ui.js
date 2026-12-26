/* Independent controls and exact readouts for the ATG-08 laboratories. */
(function(){
'use strict';
const A=ATG08,$=id=>document.getElementById(id),show=(id,v)=>{$(id).textContent=String(v);},str=A.str;
function integer(id,min=-1000,max=1000){const raw=String($(id).value).trim();if(!/^-?\d{1,7}$/.test(raw))throw Error('Enter a whole number in the allowed range.');const n=Number(raw);if(n<min||n>max)throw Error('Number outside the allowed range ('+min+' to '+max+').');return BigInt(n);}
function vec(prefix,n){return Array.from({length:n},(_,i)=>integer(prefix+i));}
function rows(id,values){const parent=$(id);parent.replaceChildren();for(const line of values){const tr=document.createElement('tr');for(const value of line){const td=document.createElement('td');td.textContent=String(value);tr.appendChild(td);}parent.appendChild(tr);}}
function checked(prefix,fn){try{fn();$(prefix+'Panel').hidden=false;show(prefix+'Error','');}catch(e){$(prefix+'Panel').hidden=true;show(prefix+'Error',e.message);}}
function bind(ids,reset,defaults,fn){for(const id of ids)if(id!=='preset')$(id).addEventListener('input',fn);$(reset).addEventListener('click',()=>{ids.forEach((id,i)=>{$(id).value=String(defaults[i]);});fn();});fn();}
const tuple=xs=>'('+xs.join(', ')+')',pass=x=>x?'PASS':'FAIL';
function matrix(){checked('a',()=>{const r=A.matrix(vec('a',4),integer('ad',1),integer('ap',2,7));show('det',str(r.det));show('rank',r.rank);show('localRank',r.integral?r.localRank:'Unavailable');show('detNorm',str(r.detNorm));show('matrixStatus',r.integral?'All fractions are p-integral. Field extension preserves rank; reduction may lower it.':'At least one reduced denominator is divisible by p. Reduction is unavailable; rank over the fields is unchanged.');rows('matrixRows',[0,1].map(i=>[i,tuple(r.cells.slice(2*i,2*i+2).map(str)),r.integral?tuple(r.reduced.slice(2*i,2*i+2)):'Unavailable']));});}
const presets={weighted:[1,0,0,0,0,0,0,2],ghz:[1,0,0,0,0,0,0,1],w:[0,1,1,0,1,0,0,0],product:[1,1,1,1,1,1,1,1],zero:[0,0,0,0,0,0,0,0]};
function cuts(){checked('b',()=>{const x=vec('b',8),r=A.cuts(x,integer('bp',2,7));show('cutRanks',tuple(r.ranks));show('localCuts',tuple(r.localRanks));show('cutCheck',pass(r.localRanks.every((v,i)=>v<=r.ranks[i])));rows('cutRows',r.flattenings.map((f,i)=>[['i | jk','j | ik','k | ij'][i],f.map(tuple).join(' / '),r.ranks[i],r.localRanks[i]]));rows('reducedRows',x.map((v,i)=>[i.toString(2).padStart(3,'0'),v,r.reduced[i]]));});}
function height(){checked('c',()=>{const s=A.q(integer('cn'),integer('cd',1)),h=A.height(vec('c',4),s);if(!h){for(const id of ['hReal','hFinite','heightValue','primitive'])show(id,id==='hReal'?'0':'Not applicable');show('heightStatus','The zero tensor has no projective height.');rows('heightRows',[]);return;}show('hReal',str(h.real));show('hFinite',str(h.finite));show('heightValue',str(h.height));show('primitive',tuple(h.primitive));show('heightStatus','Scalar content = '+str(h.content)+'. The primitive maximum equals the product over all places.');rows('heightRows',[...h.places.map(r=>[r.p,r.v,str(r.norm)]),['All other primes',0,1]]);});}
function errors(){checked('d',()=>{const m=integer('dm',1),e=integer('de'),p=integer('dp',2,7),k=integer('dk',1,8),t=integer('dt',1),r=A.errors(m,e,p,k,A.q(1,t));show('relativeSquared',str(r.relativeSquared));show('errorNorm',str(r.localNorm));show('errorMod',r.modulus);show('realPass',pass(r.realOK));show('localPass',pass(r.localOK));show('bothPass',pass(r.both));show('errorStatus','Compare squared relative error with '+str(A.q(1,t*t))+'; require the integer error '+e+' to be divisible by '+r.modulus+'.');});}
bind(['a0','a1','a2','a3','ad','ap'],'resetMatrix',[1,0,0,2,1,2],matrix);
bind(['b0','b1','b2','b3','b4','b5','b6','b7','bp','preset'],'resetCuts',[...presets.weighted,2,'weighted'],cuts);
$('preset').addEventListener('input',()=>{const x=presets[$('preset').value];if(!x)return;x.forEach((v,i)=>{$('b'+i).value=String(v);});cuts();});
bind(['c0','c1','c2','c3','cn','cd'],'resetHeight',[2,4,6,0,1,1],height);
bind(['dm','de','dp','dk','dt'],'resetErrors',[64,4,2,2,10],errors);
})();
