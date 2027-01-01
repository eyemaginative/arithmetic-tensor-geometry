'use strict';
// A collection is a local game record, not an authentication or ownership service.
const Archive=(()=>{
 const key='atg.archives.v1',legacy='atg.meridian.routes.v1',format='meridian-observer/1';
 const make=name=>({name,route:{wins:{},place:'13-0'},extras:[],copies:{},edition:1,revision:0,backup:-1});
 const requireOk=(b,s='Invalid or incompatible Meridian save.')=>{if(!b)throw Error(s)};
 const title=v=>String(v||'').trim().slice(0,28)||'Observer';
 function open(store,nav,wings){
  const empty=nav.create(wings,null),scores=empty.rooms.filter(r=>r.list!=='Studio'),bonuses=['7-3','9-6','10-6','11-6','12-6','13-6'];
  const list=a=>scores.filter(r=>a.route.wins[r.key]).map(r=>r.key).concat(a.extras);
  function verify(o){
    requireOk(o?.edition===1&&typeof o.name==='string'&&o.route?.wins&&typeof o.route.wins==="object"&&!Array.isArray(o.route.wins)&&Array.isArray(o.extras)&&o.copies&&typeof o.copies==="object"&&!Array.isArray(o.copies)&&!o.trades);
    const d=make(title(o.name));
    const legal=nav.create(wings,{getItem:()=>JSON.stringify(o.route)});
    requireOk(Object.keys(o.route.wins).length===Object.keys(legal.wins).length&&empty.by.has(o.route.place)&&legal.allowed(legal.by.get(o.route.place)));
    d.route={wins:{...legal.wins},place:o.route.place};
    for(const id of o.extras){requireOk(bonuses.includes(id)&&legal.allowed(legal.by.get(id))&&!d.extras.includes(id));d.extras.push(id)}
    const owned=list(d);
    for(const [id,n] of Object.entries(o.copies)){requireOk(owned.includes(id)&&Number.isSafeInteger(n)&&n>=0&&n<=999999);d.copies[id]=n}
    for(const k of ['revision','backup']){requireOk(Number.isSafeInteger(o[k])&&o[k]>=-1);d[k]=o[k]}
    return d
  }
  function restore(raw){
   requireOk(typeof raw==='string'&&raw.length<140000);
   const v=JSON.parse(raw);
   if(v?.format===format)return verify(v.data);
   // Accept a single old Meridian route file. Never request the browser's full storage.
   requireOk(v?.wins&&Object.keys(v).every(k=>['wins','place'].includes(k)));
   return verify({...make('Legacy pilot'),route:v})
  }
  let db={selected:0,slots:[make('Observer 1')]},snapshot=null,persistent=false,error='';
  function save(){
   if(error)return;
   try{
    requireOk((store.getItem(key)??null)===snapshot,'Save changed in another tab. Export this session and reload.');
    const next=JSON.stringify(db);store.setItem(key,next);snapshot=next;persistent=true
   }catch(e){persistent=false;error=e.message.includes('another tab')?e.message:'Storage unavailable. Export a backup before leaving.'}
  }
  try{
    snapshot=store.getItem(key)??null;
    // Preview progress can import a same-origin release, but never write back.
    const existing=snapshot;
    if(existing!==null){
      const raw=JSON.parse(existing);
      requireOk(Number.isInteger(raw.selected)&&raw.slots?.[raw.selected]&&raw.slots.length<=12);
      db={selected:raw.selected,slots:raw.slots.map(verify)}
    }else{
      const v=store.getItem(legacy);if(v)db.slots[0]=restore(v)
    }
    if(snapshot===null)save();else persistent=true;
  }catch(e){error='Existing save unreadable or storage disabled. Using a temporary session. Export before closing.'}
  const current=()=>db.slots[db.selected];
  const change=()=>{current().revision++;save()};
  // Changes of observer reload the gallery. In-flight callbacks still belong to the original observer.
  const owner=current();
  const checkOwner=()=>requireOk(owner===current(),"Reload the selected profile.");
  const adapter={
   getItem:()=>JSON.stringify(owner.route),
   setItem:(k,s)=>{checkOwner();owner.route=JSON.parse(s);change()}
  };
  function reward(id,already){
   checkOwner();const p=owner;
   if(bonuses.includes(id)&&!p.extras.includes(id)){
    requireOk(p.route.wins[empty.by.get(id).need]);p.extras.push(id);already=false;
   }
   requireOk(list(p).includes(id));
   if(already)p.copies[id]=Math.min(999999,(p.copies[id]||0)+1);
   if(already||bonuses.includes(id))change();
   return already?'Spare print':'New print'
  }
  function select(index){
   requireOk(persistent&&db.slots[index],'Save your session to a file first.');db.selected=index;save()
  }
  function add(name,raw){
   requireOk(persistent&&db.slots.length<12,'Up to twelve profiles per browser. Local storage must be available.');
   const p=raw?restore(raw):make(title(name));p.backup=-1;db.slots.push(p);select(db.slots.length-1)
  }
  function reset(confirmation){
   requireOk(confirmation==='RESET','Type RESET to confirm.');
   db.slots[db.selected]=make(current().name);save()
  }
  return {adapter,current,reward,select,add,reset,restore,list:()=>list(current()),rename(s){current().name=title(s);change()},
   dump(){return JSON.stringify({format,data:current()},null,2)},mark(){current().backup=current().revision;save()},
   get persistent(){return persistent},get error(){return error},get selected(){return db.selected},get names(){return db.slots.map(p=>p.name)}}
 }
 return {open};
})();
if(typeof module==='object')module.exports=Archive;
