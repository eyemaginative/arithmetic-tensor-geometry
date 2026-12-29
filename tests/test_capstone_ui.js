/* Run the page's own scripts in page order with the minimum DOM needed by these labs.
   This tests event handling, rendered data and exports, not browser layout. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
function lesson(name){
  const dir=path.join(__dirname,'../docs/lessons/ATG-'+name);
  const html=fs.readFileSync(path.join(dir,'index.html'),'utf8'),els={};
  class Element {
    constructor(tag){this.tagName=tag;this.children=[];this.attrs={};this.events={};this.value='';this.textContent='';this.classList={toggle(){}};}
    set id(v){this._id=v;els[v]=this;} get id(){return this._id;}
    get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
    set innerHTML(v){this.children=[];parse(v,this);}
    setAttribute(k,v){assert.ok(!/NaN|Infinity|undefined/.test(String(v)));this.attrs[k]=String(v);}
    appendChild(e){this.children.push(e);if(this.tagName==='select'&&this.children.length===1)this.value=e.value;return e;}
    append(...items){items.forEach(e=>this.appendChild(e));}
    insertRow(){return this.appendChild(new Element('tr'));}
    insertCell(){return this.appendChild(new Element('td'));}
    replaceChildren(...items){this.children=items;}
    addEventListener(k,fn){this.events[k]=fn;}
    querySelectorAll(tag){return this.children.filter(e=>e.tagName===tag);}
    getBoundingClientRect(){return {top:0,left:0,width:300,height:300};}
  }
  function parse(src,parent){
    for(const m of src.matchAll(/<([a-zA-Z][\w-]*)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
      const [,tag,attrs,id]=m;
      if(!parent)assert.ok(!els[id],'duplicate ID '+id);
      const e=new Element(tag);e.id=id;if(parent)parent.appendChild(e);
      for(const a of attrs.matchAll(/([\w-]+)="([^"]*)"/g))e[a[1]]=a[2];
    }
    for(const m of src.matchAll(/<select[^>]*id="([^"]+)"[^>]*>(.*?)<\/select>/gs)){
      const opt=m[2].match(/<option value="([^"]+)" selected>/);assert.ok(opt);els[m[1]].value=opt[1];
    }
  }
  parse(html.split('<script')[0]);
  const document={getElementById(id){assert.ok(els[id],'missing ID '+id);return els[id];},
    createElement:tag=>new Element(tag),createElementNS:(_,tag)=>new Element(tag)};
  const context=vm.createContext({document});
  for(const m of html.matchAll(/<script(?: src="([^"]+)")?>(.*?)<\/script>/gs)){
    vm.runInContext(m[1]?fs.readFileSync(path.join(dir,m[1]),'utf8'):m[2],context,{filename:m[1]||name});
  }
  const event=(id,type,data)=>{const e=els[id];(e.events[type]||e['on'+type])(data);};
  const change=(id,val,type='input')=>{els[id].value=String(val);event(id,type);};
  const click=(id,data)=>event(id,'click',data);
  const check=(id,v)=>assert.equal(String(els[id].textContent),String(v),id);
  return {els,check,change,click};
}
{
  const {check,change,click,els}=lesson('01');
  check('m11',15);check('rank',1);check('det',0);check('contractB',63);
  change('a',0);change('b',0);check('rank',0);click('resetA');check('rank',1);
  change('x1',-2);check('contractB',-33);change('z0','');check('contractB','—');
  change('z0',1001);assert.ok(els.vectorError.textContent);click('resetB');check('contractB',63);
  change('dimB',4);check('allB',64);check('nzB',4);change('dim',1);check('priceOut','0.0000');
  click('resetC');check('priceOut','1.5000');
}
{
  const {check,change,click,els}=lesson('02');
  assert.match(els.sums.textContent,/C11 .* = 4/);assert.match(els.gcheck.textContent,/PASS/);
  change('a0',-3);change('shear',-4);assert.match(els.gcheck.textContent,/PASS/);
  click('resetG');click('resetAB');check('shearValue',1);
  for(const [id,r] of [['P','1, 1, 1'],['Q','1, 2, 2'],['Z','0, 0, 0']]){
    change('mapL',id,'change');assert.ok(els.cutline.textContent.includes('→ ('+r+')'));
  }
  click('resetMaps');assert.ok(els.cutline.textContent.includes('→ (2, 2, 2)'));
}
{
  const {els,check,change,click}=lesson('12');
  check('aQ','(2, 2, 2)');check('aF','(1, 2, 2)');check('aG',6);check('aH',6);
  change('ap',5);check('aF','(2, 2, 2)');click('merge');check('aQ','(1, 2, 2)');check('aH',1);
  click('normMinus');check('aG',1);assert.equal(els.am.value,'-1');click('norm6');check('aG',6);
  check('bV','1 → 3');check('bTest','Inconclusive');change('bk',2);check('bV','1 → 1');check('bTest','Yes');
  change('bk',1);change('bh',-3);check('bV','1 → ∞');check('bNew',0);
  check('cPairs',32);check('cFirst','(1, 3)');change('cb',2);check('cPairs',0);check('cFirst','None');
  assert.equal(els.strip.children.length,2);change('cb',120);check('cDrops',40);
  check('dCount','576 / 900');check('dModel','16/25');check('dGap',0);
  assert.equal(els.pairMap.children.length,4);assert.ok(els.pairDetail.textContent.includes('(6, 10)'));
  check('altCount','675 / 900');check('altRescue',99);check('altRatio','3/4');
  change('rowM',3);change('columnR',3);assert.match(els.altPair.textContent,/recovers/);
  change('rowM',6);change('columnR',6);assert.match(els.altPair.textContent,/fails at 2/);
  const rows=decodeURIComponent(els.csv.href.split(',')[1]).trim().split('\n');
  assert.equal(rows.length,901);assert.equal(rows[160],'6,10,2');assert.equal(rows[900],'30,30,2');
  click('pairMap',{clientX:25,clientY:15});assert.match(els.pairDetail.textContent,/\(2, 3\) passes/);
  change('rowM',31);assert.match(els.pairDetail.textContent,/coordinates/);
  click('short');check('dObs','19/25');check('dGap','3/25');click('addSeven');check('dCount','565 / 900');
  change('dn',120);change('dp',13);assert.equal(els.pairMap.children.length,7);check('dPeriod',30030);
  for(const [key,field,value] of [['A','am',''],['B','bk','0'],['C','cb','2.5'],['D','dn','121']]){
    change(field,value);assert.equal(els[key+'Panel'].hidden,true);assert.ok(els[key+'Error'].textContent);
    click('reset'+key);assert.equal(els[key+'Panel'].hidden,false);check(key+'Error','');
  }
  check('aG',6);check('bNew',8);check('cPairs',32);check('dCount','576 / 900');
}
console.log('PASS ATG-01, 02, 12 · simulated DOM, input changes, validation, SVG cells, CSV, resets');
