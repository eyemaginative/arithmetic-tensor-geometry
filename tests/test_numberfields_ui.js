/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-05/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg05-ui.js'),'utf8'),{document,ATG05:require('../docs/assets/js/atg05.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);
check('zText','1 + √2');check('sum','2');check('product','-1');check('trace','2');check('norm','-1');check('inverse','-1 + √2');check('poly','X² − 2·X − 1');
check('xPoint','3');check('yPoint','2');check('conicNorm','1');check('roots','3, 4');check('pointCount','6');
change('td',3);check('xPoint','11/7');check('yPoint','6/7');check('conicNorm','1');
change('p',3);check('roots','None');check('pointCount','4');
change('c',0);change('e',0);check('quotient','Undefined (division by zero)');
change('a',0);change('b',0);check('inverse','Undefined (zero)');check('poly','X');
click('resetField');check('sum','2');change('d',5);change('m',2);check('poly','X² − X − 1');
change('b',0);check('poly','X − 1/2');change('p',5);check('roots','0');assert.match(els.rootStatus.textContent,/Repeated root/);
for(const d of [2,3,5,7])for(const p of [2,3,5,7,11,13,17,19]){change('d',d);change('p',p);assert.ok(els.residuePlot.children.length>p*p);}
for(const d of [2,3,5,7])for(let tn=-6;tn<=6;tn++)for(let td=1;td<=8;td++){change('d',d);change('tn',tn);change('td',td);check('conicNorm','1');}
click('resetEmbeddings');check('poly','X² − 2·X − 1');click('resetConic');check('xPoint','3');click('resetResidues');check('roots','3, 4');click('resetField');check('product','-1');
console.log('PASS: field, rational minimal polynomial, embeddings, zero division, 32 residue choices, 416 slope choices, four resets, finite SVG attributes (simulated DOM)');
