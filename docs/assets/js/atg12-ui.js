/* ATG-12. Four independent experiments. No storage or network access. */
(function(){
  'use strict';
  const A=ATG12, $=id=>document.getElementById(id);
  const put=(id,value)=>{$(id).textContent=String(value);};
  const ranks=a=>'('+a.join(', ')+')';
  const val=v=>v===null?'∞':String(v);
  function read(id) {
    const t=$(id).value.trim();
    if (!/^-?\d{1,6}$/.test(t)) throw Error('Enter a whole number in every field.');
    return Number(t);
  }
  function bind(key, defaults, draw) {
    const ids=Object.keys(defaults);
    function update(){
      try {
        draw(...ids.map(read));
        $(key+'Panel').hidden=false;
        put(key+'Error','');
      } catch (err) {
        $(key+'Panel').hidden=true;
        put(key+'Error',err.message);
      }
    }
    function set(values) {
      for (const [id,value] of Object.entries(values)) $(id).value=String(value);
      update();
    }
    ids.forEach(id=>$(id).addEventListener('input',update));
    $('reset'+key).addEventListener('click',()=>set(defaults));
    update();
    return set;
  }
  function table(id,lines){
    $(id).replaceChildren();
    for (const line of lines) {
      const row=document.createElement('tr');
      line.forEach((x,j)=>{
        const cell=document.createElement(j?'td':'th');
        if (!j) cell.setAttribute('scope','row');
        cell.textContent=String(x);
        row.appendChild(cell);
      });
      $(id).appendChild(row);
    }
  }
  function svg(id,tag,attrs){
    const e=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs)) e.setAttribute(k,String(v));
    $(id).appendChild(e);
  }
  const setA=bind('A',{am:6,ap:2},(m,p)=>{
    const s=A.family(m,p);
    put('aQ',ranks(s.ranks)); put('aF',ranks(s.localRanks));
    put('aH',s.height); put('aG',s.minorGcd);
    table('aRows',s.flattenings.map((f,i)=>['ABC'[i],f[0].join('  '),f[1].join('  '),s.ranks[i],s.localRanks[i]]));
    put('aResult',m===0?'The first cut has rank one already over ℚ. It stays one at every prime.':
        s.localRanks[0]===1?'The first cut drops because '+p+' divides '+m+'. The other two keep rank two.':
        'The determinant is a unit modulo '+p+'. All three cut ranks survive.');
    put('aResidue',s.reduced.join(', '));
  });
  $('norm6').addEventListener('click',()=>setA({am:A.normSeed(3,1,3)}));
  $('normMinus').addEventListener('click',()=>setA({am:A.normSeed(1,1,2)}));
  $('merge').addEventListener('click',()=>setA({am:0}));
  bind('B',{bm:6,bp:2,bk:1,bh:1},(m,p,k,h)=>{
    const s=A.perturb(m,p,k,h);
    put('bNew',s.next); put('bV',val(s.before)+' → '+val(s.after));
    put('bTest',s.guaranteed?'Yes':'Inconclusive'); put('bStable',s.stable?'Yes':'No');
    put('bResult','Both coefficients equal '+s.residue+' modulo '+p+'. Both first cuts have rank '+s.cut+
        ' there. The step size is '+s.step+'. '+(s.next===0?'The new map is singular over ℚ.':'The new map is invertible over ℚ.'));
  });
  bind('C',{cb:12,cp:3},(b,p)=>{
    const s=A.search(b,p);
    put('cDrops',s.drops.length); put('cPairs',s.pairs);
    put('cFirst',s.witness?ranks(s.witness):'None');
    put('cResult',s.witness?'Counterexample found. At 1 the reduced ranks are (2, 2, 2). At '+p+
        ' they are (1, 2, 2). Both rational profiles are (2, 2, 2).':
        'No witness in this range. Increase the bound to at least '+p+' to test a multiple of the prime.');
    put('cList',s.drops.length?s.drops.join(', '):'None');
    const strip=$('strip');
    strip.replaceChildren();
    for(let m=1;m<=b;m++){
      const e=document.createElement('span');
      e.textContent=String(m);
      const drop=s.drops.includes(m);
      e.className=drop?'drop':'kept';
      e.setAttribute('aria-label',m+', rank '+(drop?1:2));
      strip.appendChild(e);
    }
  });
  const colors=new Map([[0,'#62e2d1'],[2,'#f4c675'],[3,'#f18c80'],[5,'#b3a2ff'],
                        [7,'#78acff'],[11,'#ffeeb2'],[13,'#fcaad5']]);
  function map(id,s) {
    const n=s.n, groups=new Map();
    $(id).replaceChildren();
    $(id).setAttribute('viewBox','0 0 '+n+' '+n);
    s.codes.forEach((code,i)=>{
      const x=i%n, y=Math.floor(i/n);
      const d='M'+(x+.06)+' '+(y+.06)+'h.88v.88h-.88z';
      groups.set(code,(groups.get(code)||'')+d);
    });
    for(const [code,d] of groups) svg(id,'path',{fill:colors.get(code),d});
  }
  let survey;
  function inspect(){
    const s=survey;
    try {
      const m=read('rowM'),r=read('columnR');
      if (Math.min(m,r)<1||Math.max(m,r)>s.n) throw Error('Choose coordinates from 1 to '+s.n+'.');
      const failed=s.primes.filter(p=>m%p===0 && r%p===0);
      put('pairDetail','('+m+', '+r+') '+(failed.length?'loses both first cuts at '+failed.join(', ')+'.':'passes every tested prime.'));
      const altFailure=s.primes.find(p=>A.stackedRank(m,r,p,-1)<2);
      put('altPair','For ('+m+', '+r+') the revised design '+(altFailure?'fails at 2.':
        failed.length?'recovers a previously lost pair.':'still passes.'));
      const marker=$('marker');
      marker.setAttribute('viewBox','0 0 '+s.n+' '+s.n);
      marker.replaceChildren();
      for (const [stroke,width] of [['#09101c',.27],['#ffffff',.12]])
        svg('marker','rect',{x:r-1+.1,y:m-1+.1,width:.8,height:.8,fill:'none',stroke,'stroke-width':width});
    } catch(err) { $('marker').replaceChildren(); put('pairDetail',err.message); put('altPair',err.message); }
  }
  function choose(m,r) {
    $('rowM').value=String(m); $('columnR').value=String(r); inspect();
  }
  map('motif',A.pairSurvey(12,5));
  const setD=bind('D',{dn:30,dp:5},(n,p)=>{
    const s=A.pairSurvey(n,p);
    survey=s;
    put('dCount',s.count+' / '+s.total); put('dObs',A.str(s.observed)); put('dModel',A.str(s.density));
    put('dGap',A.str(s.gap)); put('dPeriod',s.period);
    put('dCheck','Inclusion–exclusion also gives '+s.check+'. '+(s.complete?
       'Both axes contain complete periods. The fractions must agree.':
       'The window ends partway through a period. Agreement is not guaranteed.'));
    put('dFactors',s.primes.map(q=>'('+ (q*q-1)+'/'+q**2+')').join(' × ')+' = '+A.str(s.density));
    map('pairMap',s);
    const alt=A.redesign(s);
    map('altMap',alt);
    put('altCount',alt.count+' / '+s.total);
    put('altRescue',alt.rescued);
    put('altRatio',A.str(alt.fraction));
    $('altMap').setAttribute('aria-label','With the difference reading '+alt.count+' pairs pass. Only even-even pairs fail.');
    $('pairMap').setAttribute('aria-label',n+' by '+n+' pair map. '+s.count+' of '+s.total+' pairs pass. Counts follow.');
    $('legend').replaceChildren();
    for(const [code,count] of s.totals){
      const item=document.createElement('li'),key=document.createElement('span');
      key.setAttribute('style','background:'+colors.get(code));
      item.appendChild(key);
      const label=document.createElement('span');
      label.textContent=(code?'First failure at '+code:'Pass')+' · '+count;
      item.appendChild(label); $('legend').appendChild(item);
    }
    for(const id of ['rowM','columnR']) $(id).max=String(n);
    choose(Math.min(6,n),Math.min(10,n));
    const link=$('csv');
    link.download='ATG12_N'+n+'_P'+p+'.csv';
    link.href='data:text/csv;charset=utf-8,'+encodeURIComponent(A.csv(s));
  });
  $('short').addEventListener('click',()=>setD({dn:5,dp:5}));
  $('addSeven').addEventListener('click',()=>setD({dn:30,dp:7}));
  for(const id of ['rowM','columnR']) $(id).addEventListener('input',inspect);
  $('pairMap').addEventListener('click',event=>{
    const b=$('pairMap').getBoundingClientRect(),n=survey.n;
    const cell=x=>Math.max(1,Math.min(n,1+Math.floor(n*x)));
    choose(cell((event.clientY-b.top)/b.height),cell((event.clientX-b.left)/b.width));
  });
})();
