/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-07/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg07-ui.js'),'utf8'),{document,ATG07:require('../docs/assets/js/atg07.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);
check('reducedA','12');check('realNorm','12');check('primeProduct','1/12');check('totalProduct','1');assert.equal(els.placeRows.children.length,4);
change('an',-12);change('ad',35);check('totalProduct','1');assert.equal(els.placeRows.children[3].children[0].textContent,'5');
change('an',0);check('totalProduct','Not applicable');change('ad',0);assert.equal(els.aPanel.hidden,true);click('resetProduct');check('totalProduct','1');
change('an',101);change('ad',997);check('totalProduct','1');assert.equal(els.placeRows.children[1].children[0].textContent,'101');click('resetProduct');
check('adeleStatus','Yes');check('ideleStatus','Yes');check('ideleProduct','24');check('diagonalStatus','No');assert.match(els.nonintegral.textContent,/2, 3/);
change('btail',0);check('ideleStatus','No');check('adeleStatus','Yes');change('btail',1);for(const id of ['breal','b2','b3'])change(id,'1');check('diagonalStatus','Yes');check('ideleProduct','1');
for(const id of ['breal','b2','b3'])change(id,'12');check('diagonalStatus','No');check('ideleProduct','1');change('b2','1/0');assert.equal(els.bPanel.hidden,true);click('resetAdele');check('ideleProduct','24');check('totalProduct','1');
check('crtResult','13');check('crtModulus','72');change('cq',2);assert.equal(els.cPanel.hidden,true);assert.match(els.cError.textContent,/distinct primes/);click('resetCRT');check('crtResult','13');
let cases=0;for(const p of [2,3,5,7])for(const q of [2,3,5,7])if(p!==q)for(let e=1;e<=4;e++)for(let f=1;f<=4;f++){change('cp',p);change('cq',q);change('ce',e);change('cf',f);const r=Number(els.crtResult.textContent);assert.equal(r%(p**e),5%(p**e));assert.equal(r%(q**f),4%(q**f));cases++;}
click('resetCRT');check('crtResult','13');
check('approxValue','373/721');check('approxError','25/1442');check('approxBound','36/721');check('approx8','5');check('approx9','4');
change('dk',100);check('approxValue','3613/7201');check('approxError','25/14402');
for(let k=0;k<=100;k++){change('dk',k);assert.match(els.approxStatus.textContent,/PASS/);check('approx8','5');check('approx9','4');}
change('dd',0);assert.equal(els.dPanel.hidden,true);click('resetApproximation');check('approxValue','373/721');check('crtResult','13');check('ideleProduct','24');check('totalProduct','1');
console.log('PASS: four independent resets; default, invalid, zero, norm-one non-diagonal, '+cases+' distinct-prime/exponent CRT choices and 101 approximation slider values (simulated DOM).');
