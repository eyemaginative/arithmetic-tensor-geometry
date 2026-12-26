/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-08/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg08-ui.js'),'utf8'),{document,ATG08:require('../docs/assets/js/atg08.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);
check('det','2');check('rank','2');check('localRank','1');check('detNorm','1/2');
change('ap',3);check('localRank','2');change('ap',2);change('ad',2);check('localRank','Unavailable');change('a0',2);check('localRank','2');change('ad',0);assert.equal(els.aPanel.hidden,true);click('resetMatrix');check('localRank','1');
check('cutRanks','(2, 2, 2)');check('localCuts','(1, 1, 1)');change('bp',3);check('localCuts','(2, 2, 2)');change('preset','product');check('cutRanks','(1, 1, 1)');change('preset','zero');check('localCuts','(0, 0, 0)');change('preset','w');check('cutRanks','(2, 2, 2)');change('b0','');assert.equal(els.bPanel.hidden,true);click('resetCuts');check('localCuts','(1, 1, 1)');check('cutCheck','PASS');
check('hReal','6');check('hFinite','1/2');check('heightValue','3');change('cn',3);change('cd',5);check('hReal','18/5');check('hFinite','5/6');check('heightValue','3');change('cn',0);check('heightValue','Not applicable');change('cd',0);assert.equal(els.cPanel.hidden,true);click('resetHeight');check('heightValue','3');
check('relativeSquared','1/512');check('errorNorm','1/4');check('errorMod','4');check('bothPass','PASS');change('dk',3);check('localPass','FAIL');check('realPass','PASS');change('de',8);check('bothPass','PASS');click('resetErrors');change('dm',8);check('realPass','FAIL');check('localPass','PASS');change('de',0);check('bothPass','PASS');check('errorNorm','0');change('dm',0);assert.equal(els.dPanel.hidden,true);click('resetErrors');check('bothPass','PASS');
for(const p of [2,3,5,7])for(let k=1;k<=8;k++){change('dp',p);change('dk',k);assert.equal(els.errorMod.textContent,String(p**k));check('localPass',4%(p**k)===0?'PASS':'FAIL');}
click('resetErrors');check('det','2');check('localCuts','(1, 1, 1)');check('heightValue','3');check('relativeSquared','1/512');
console.log('PASS: initialization, nonintegral reduction, presets, height scaling, zero, four independent resets, 32 precision choices and invalid input (simulated DOM).');
