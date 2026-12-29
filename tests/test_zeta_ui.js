/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-11/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg11-ui.js'),'utf8'),{document,ATG11:require('../docs/assets/js/atg11.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);



check('aSum','1.634983900');check('aLower','1.644884890');check('aUpper','1.644983900');change('an',1000);check('aSum','1.643934567');change('an',0);assert.equal(els.aPanel.hidden,true);change('an','');assert.equal(els.aPanel.hidden,true);click('resetA');
check('bCount','8');check('bProduct','1.628045252');change('bp',2);check('bCount','1');check('bProduct','1.333333333');change('bp',200);check('bCount','46');change('bp',201);assert.equal(els.bPanel.hidden,true);click('resetB');
check('cSum','0.782898226');check('cBound','0.004975124');check('cReference','Known L(1, χ) = 0.785398163');change('cq',3);check('cReference','Known L(1, χ) = 0.604599788');assert.equal(els.cRows.children.length,3);change('cs',2);check('cReference','Special s=1 reference not applicable.');change('cb',0);assert.equal(els.cPanel.hidden,true);click('resetC');assert.equal(els.cRows.children.length,4);
assert.ok(Number(els.dAbs.textContent)>1e-8&&Number(els.dAbs.textContent)<2e-7);assert.ok(els.dPlot.children.length>10);change('ds',.6);assert.ok(Number(els.dAbs.textContent)>.01);change('ds',.5);change('dt',14);assert.ok(Number(els.dAbs.textContent)>.1);change('dt',21.02204);assert.ok(Number(els.dAbs.textContent)<5e-7);change('dd',24);check('dChange','Not available');change('dt',26);assert.equal(els.dPanel.hidden,true);click('resetD');
for(let p=2;p<=200;p++){change('bp',p);assert.equal(els.bPanel.hidden,false);}
for(const depth of [24,32,48,64]){change('dd',depth);assert.equal(els.dPanel.hidden,false);assert.ok(els.dPlot.children.length>10);}
for(const a of ['as','bs','cs','ds']){change(a,'');assert.equal(els[a[0]+'Panel'].hidden,true);}
click('resetA');click('resetB');click('resetC');click('resetD');check('aSum','1.634983900');check('bCount','8');check('cSum','0.782898226');assert.ok(Number(els.dAbs.textContent)<2e-7);
click('roundT');check('dAbs','2.508387e-2');change('dd',24);
assert.equal(els.depthWarning.hidden,false);click('secondT');assert.equal(els.depthWarning.hidden,true);assert.equal(els.dt.value,'21.02204');assert.equal(els.dd.value,'64');
assert.ok(Math.abs(Number(els.dAbs.textContent)-4.11e-7)<1e-9);
click('firstT');check('dAbs','1.124184e-7');
change('an',1000);change('as',6);assert.equal(els.aRounding.hidden,false);
change('cb',200);change('cs',6);assert.equal(els.cRounding.hidden,false);
click('resetA');click('resetC');assert.ok(els.aRounding.hidden&&els.cRounding.hidden);
console.log('PASS: four resets, numeric validation, reference changes, near-zero and off-line probes, 199 prime cutoff choices, four Euler depths (simulated DOM).');
