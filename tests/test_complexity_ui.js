/* Dependency-free simulated DOM event smoke test, not a browser/layout test. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'docs/lessons/ATG-10/index.html'),'utf8'),els={};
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
vm.runInNewContext(fs.readFileSync(path.join(root,'docs/assets/js/atg10-ui.js'),'utf8'),{document,ATG10:require('../docs/assets/js/atg10.js')});
const change=(id,value)=>{els[id].value=value;els[id].events.input();},click=id=>els[id].events.click();
const check=(id,expected)=>assert.equal(els[id].textContent,expected,id);


check('linear','8');check('quadratic','64');check('cubic','512');change('an',16);check('cubic','4096');change('an',0);assert.equal(els.aPanel.hidden,true);click('resetGrowth');
check('classicalProducts','8');check('strassenProducts','7');check('classicalAdds','4');check('strassenAdds','18');check('match','PASS');assert.equal(els.matrixRows.children[0].children[2].textContent,'19, 22');change('b0',0);assert.equal(els.matrixRows.children[0].children[2].textContent,'14, 16');check('match','PASS');change('b0','');assert.equal(els.bPanel.hidden,true);click('resetMultiply');
check('size','8');check('classicalTotal','960');check('strassenTotal','2017');check('fewer','Classical');change('ck',10);check('size','1024');check('classicalTotal','2146435072');check('strassenTotal','1971035287');check('fewer','Strassen');change('ck',0);check('fewer','Tie');check('classicalTotal','1');check('strassenTotal','1');change('ck',13);assert.equal(els.cPanel.hidden,true);click('resetCounts');
check('rank','1');check('directTerms','4');check('directValue','45');check('factoredValue','45');change('d3',2);check('rank','2');check('directValue','60');check('factoredValue','60');for(let i=0;i<4;i++)change('d'+i,0);check('rank','0');check('directValue','0');check('factoredValue','0');assert.equal(els.factorRows.children.length,0);change('x0','');assert.equal(els.dPanel.hidden,true);click('resetBilinear');
for(let k=0;k<=12;k++){change('ck',k);check('size',String(2**k));}
for(let n=1;n<=32;n++){change('an',n);check('cubic',String(n**3));}
click('resetGrowth');click('resetCounts');check('linear','8');check('match','PASS');check('classicalTotal','960');check('rank','1');
console.log('PASS: all four defaults and resets; altered matrices, crossover and base case, rank 0/1/2, invalid inputs, 13 recursion depths and 32 growth sizes (simulated DOM).');
