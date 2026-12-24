/* Dependency-free DOM-shaped event smoke test; not a browser or layout engine. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-03/index.html'),'utf8');
class Element{
  constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.value='';this.checked=false;this.textContent='';}
  setAttribute(k,v){
    assert.ok(!/NaN|Infinity|undefined/.test(String(v)),`bad SVG attribute ${k}=${v}`);
    this.attrs[k]=v;
  }
  appendChild(n){n.parent=this;this.children.push(n);return n;}
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
  addEventListener(event,fn){this.events[event]=fn;}
}
let els={};
for(const match of html.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const [,tag,attrs,id]=match;
  assert.ok(!els[id],`duplicate ID ${id}`);
  const e=els[id]=new Element(tag);for(const attr of attrs.matchAll(/([\w-]+)="([^"]*)"/g))e[attr[1]]=attr[2];
}
els.shape.value='triangle';
for(const id of ['projectionPlot','widthChart','transformPlot'])els[id].appendChild(new Element('title'));
const document={getElementById(id){assert.ok(els[id],`missing ID ${id}`);return els[id];},createElementNS(ns,tag){return new Element(tag);}};
const G=require('../docs/assets/js/atg03.js');
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg03-ui.js'),'utf8'),{document,ATG03:G,Math,Number,String});
const change=(id,value)=>{els[id].value=value;els[id].events.input();};
const click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,`wrong value in ${id}`);
check('delta','1.5000');check('originalPrice','1.5000');check('width','0.9659');
change('angle',0);check('width','1.0000');
change('shape','square');check('delta','2.0000');check('hullCount','4 / 4');
assert.equal(els.triangleControls.hidden,true);
els.interior.checked=true;els.interior.events.input();check('hullCount','4 / 5');check('delta','2.0000');
change('dimension',8);change('copies',2);check('originalPrice','12.0000');
change('scale',3);check('changedPrice','36.0000');check('changedDelta','6.0000');
change('tx',2);change('ty',-2);change('rotation',72);check('changedDelta','6.0000');
change('scale',0);check('changedPrice','0.0000');check('invariantStatus','Verified within floating-point tolerance · |Δ′ − sΔ| = 0.000e+0');
click('resetTransform');check('changedDelta','2.0000');
change('dimension',1);check('originalPrice','0.0000');click('resetPrice');check('originalPrice','2.0000');
change('shape','segment');check('delta','2.0000');change('shape','collinear');check('delta','2.0000');
change('shape','point');check('delta','0.0000');check('width','0.0000');check('mean','0.0000');
change('shape','irregular');assert.ok(Number(els.delta.textContent)>0);
click('resetProjection');check('delta','1.5000');assert.equal(els.triangleControls.hidden,false);
change('cy',0);check('delta','1.0000');click('resetProjection');check('delta','1.5000');
change('samples',3);check('samplesVal',8);change('samples',9);check('samplesVal',512);click('resetSamples');check('samplesVal',64);
assert.ok(els.projectionPlot.children.length>3&&els.widthChart.children.length>3&&els.transformPlot.children.length>3);
console.log('PASS: page initialization, all seven shapes, direction, interior site, transform, price, quadrature, all four resets and finite SVG attributes (DOM-shaped event simulation)');
