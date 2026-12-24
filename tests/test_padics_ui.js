/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-06/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg06-ui.js'),'utf8'),{document,ATG06:require('../docs/assets/js/atg06.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);
check('ordinary','1000');check('valuation','3');check('padicDistance','1/8');
change('aPrime',3);check('padicDistance','1');change('ay',1);check('valuation','∞');check('padicDistance','0');change('ax','');assert.equal(els.aPanel.hidden,true);change('ax','1.5');assert.equal(els.aPanel.hidden,true);click('resetDistance');check('padicDistance','1/8');assert.equal(els.aPanel.hidden,false);
check('finalResidue','31');assert.equal(els.digitTiles.children.length,5);change('bn',1);change('bd',3);check('finalResidue','11');change('bd',2);check('finalResidue','Not integral');check('rationalNorm','2');assert.equal(els.digitContent.hidden,true);
change('bn',2);check('finalResidue','1');assert.equal(els.digitContent.hidden,false);change('bd',0);assert.equal(els.bPanel.hidden,true);click('resetDigits');check('finalResidue','31');
for(const p of [2,3,5,7])for(let k=1;k<=6;k++){change('bPrime',p);change('bk',k);check('finalResidue',String(p**k-1));}
check('distXY','1/8');check('distXZ','1/4');check('distYZ','1/4');assert.match(els.triangleStatus.textContent,/PASS/);change('cy',0);check('distXY','0');check('distYZ','1/4');
for(const p of [2,3,5,7])for(let k=1;k<=6;k++){change('cPrime',p);change('ck',k);assert.equal(els.groupRows.children.length,k+1);assert.match(els.triangleStatus.textContent,/PASS/);}
click('resetTree');check('distXY','1/8');assert.ok(els.treePlot.children.length>10);
check('initialRoots','3, 4');check('liftModulus','343');check('finalRoots','108, 235');change('dPrime',5);change('dRadicand',5);check('initialRoots','0');check('finalRoots','None');assert.match(els.liftStatus.textContent,/Repeated root/);change('dPrime',2);change('dRadicand',1);check('finalRoots','1, 3, 5, 7');
for(const p of [2,3,5,7])for(const d of [1,2,3,5,7])for(let k=1;k<=6;k++){change('dPrime',p);change('dRadicand',d);change('dk',k);check('liftModulus',String(p**k));assert.equal(els.liftRows.children.length,k);}
click('resetLifting');check('finalRoots','108, 235');
console.log('PASS: exact initial examples, rational/zero/invalid cases, 24 digit choices, 24 tree choices, 120 lifting choices, four independent resets and finite SVG attributes (simulated DOM)');
