/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-04/index.html'),'utf8'),els={};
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
els.boundChoice.value='source';
const document={getElementById(id){assert.ok(els[id],`missing ID ${id}`);return els[id];},createElement(tag){return new Element(tag);},createElementNS(ns,tag){return new Element(tag);}};
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg04-ui.js'),'utf8'),{document,ATG04:require('../docs/assets/js/atg04.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();};
const click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);
check('sumEquation','2 + 3 = 5');check('productEquation','2 × 3 = 6');check('powerEquation','2^3 = 8 shared labels');
assert.equal(els.sumTiles.children.length,5);assert.equal(els.productTiles.children.length,6);
assert.match(els.conversionStatus.textContent,/OBSTRUCTED — cut C/);check('rateBound','0.0000');
change('a',4);change('b',5);assert.equal(els.productTiles.children.length,20);click('resetOps');check('productEquation','2 × 3 = 6');
change('sourcePreset','shared2');change('targetPreset','shared4');check('rateBound','0.5000');
assert.match(els.conversionStatus.textContent,/OBSTRUCTED/);change('sourceCopies',2);assert.match(els.conversionStatus.textContent,/Not obstructed.*not proof/);
check('rankRoot','2');check('subrankRoot','2');change('boundCopies',5);assert.equal(els.powerRows.children[0].children[1].textContent,'32');
change('sourcePreset','triangle');check('rankRoot','4 – 8');check('subrankRoot','1 – 4');assert.equal(els.powerRows.children[0].children[2].textContent,'32768');
change('sourceAB',3);assert.equal(els.sourcePreset.value,'custom');
change('targetPreset','trivial');check('rateBound','No finite cut bound');
change('boundChoice','target');check('rankRoot','1');check('subrankRoot','1');
for(let key of ['pairAB','pairAC','pairBC','shared2','shared4','triangle','trivial']){change('sourcePreset',key);change('targetPreset',key);assert.match(els.conversionStatus.textContent,/Not obstructed/);}
click('resetWires');click('resetConversion');click('resetBounds');assert.match(els.conversionStatus.textContent,/cut C/);
check('rankRoot','2');check('subrankRoot','1');check('boundCopiesVal','3');assert.ok(els.sourceDiagram.children.length>8);
console.log('PASS: initialization, diagonal tiles, seven presets, custom controls, cut status, exact powers, rate, bounds, all resets and finite SVG attributes (simulated DOM)');
