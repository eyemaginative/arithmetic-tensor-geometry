/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-09/index.html'),'utf8'),els={};
class Element{
 constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.value='';this.textContent='';}
 set id(v){this._id=v;els[v]=this;}get id(){return this._id;}
 setAttribute(k,v){assert.ok(!/NaN|Infinity|undefined/.test(String(v)),`invalid SVG ${k}=${v}`);this.attrs[k]=v;}
 appendChild(n){n.parent=this;this.children.push(n);return n;}
 replaceChildren(...children){this.children=children;}
 addEventListener(event,fn){this.events[event]=fn;}
}
for(const m of html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
 const[,tag,attrs,id]=m;assert.ok(!els[id],`duplicate ID ${id}`);const e=new Element(tag);e.id=id;for(const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g))e[a[1]]=a[2];
}
for(const m of html.matchAll(/<select[^>]*id="([^"]+)"[^>]*>(.*?)<\/select>/gs)){const opt=m[2].match(/<option value="([^"]+)" selected>/);assert.ok(opt);els[m[1]].value=opt[1];}
const document={getElementById(id){assert.ok(els[id],`missing ID ${id}`);return els[id];},createElement(tag){return new Element(tag);},createElementNS(ns,tag){return new Element(tag);}};
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg09-ui.js'),'utf8'),{document,ATG09:require('../docs/assets/js/atg09.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);

check('modulus','8');check('nearestValue','41');check('error','3');check('tie','No');
change('ak',4);check('nearestValue','33');check('error','5');click('resetNearest');change('at',37);check('tie','Yes');check('nearestValue','33');change('at','');assert.equal(els.aPanel.hidden,true);click('resetNearest');
check('detA','4');check('detB','12');check('valA','2');check('valB','2');check('cert','Guaranteed');change('bk',2);check('detB','8');check('valB','3');check('cert','Not guaranteed');change('e3',-1);check('detB','0');check('valB','∞');change('e3',2);check('detStable','Yes');check('cert','Not guaranteed');click('resetDet');
check('x','1/8');check('y','3/8');check('realInput','1/4');check('relative','1/2');check('realInverse','16/3');check('localInverse','1/16');change('ch',-4);check('y','0');check('realInverse','Not applicable');change('ca',0);check('relative','Not applicable');change('cd',0);assert.equal(els.cPanel.hidden,true);click('resetInverse');
check('lastError','124');check('realBound','124');check('localNorm','1/4');check('localBound','1/4');change('dc',-1);check('lastError','4');check('realBound','20');change('dn',0);check('lastError','0');check('localBound','0');change('dn',21);assert.equal(els.dPanel.hidden,true);click('resetRepeat');
for(const p of [2,3,5,7])for(let k=1;k<=8;k++){change('ap',p);change('ak',k);check('modulus',String(p**k));}
for(let n=0;n<=20;n++){change('dn',n);check('lastError',String(4*(2**n-1)));assert.equal(els.repeatRows.children.length,n+1);}
click('resetRepeat');click('resetNearest');check('nearestValue','41');check('detB','12');check('realInverse','16/3');check('lastError','124');
console.log('PASS: all four defaults, resets, invalid inputs, tie, singular determinant, no-guarantee stability, undefined inverse, cancellation, 32 precision and 21 recurrence step choices (simulated DOM).');
