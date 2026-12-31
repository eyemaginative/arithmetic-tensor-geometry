'use strict';
// Store full card images and a single, versioned JSON record together.
// Portable ZIP with no network requests or external compression dependency.
const Album=(()=>{
 const table=Uint32Array.from({length:256},(_,n)=>{
   let u=n;for(let j=0;j<8;j++)u=u&1?(u>>>1)^0xedb88320:u>>>1;return u>>>0
 });
 function crc(bytes){
   let s=0xffffffff;
   for(const u of bytes)s=table[(s^u)&255]^(s>>>8);
   return (~s)>>>0
 }
 function zip(){
   const enc=new TextEncoder(),files=[],inventory=[];
   let offset=0,tail=0,count=0;
   function add(name,b){
     const file=enc.encode(name),data=typeof b==='string'?enc.encode(b):b;
     const buf=new ArrayBuffer(30),a=new DataView(buf);
     a.setUint32(0,0x04034b50,true);a.setUint16(4,20,true);a.setUint16(6,2048,true);
     a.setUint16(12,33,true);a.setUint32(14,crc(data),true);
     a.setUint32(18,data.length,true);a.setUint32(22,data.length,true);a.setUint16(26,file.length,true);
     const idx=new ArrayBuffer(46),v=new DataView(idx);
     v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);
     new Uint8Array(idx).set(new Uint8Array(buf,4),6);v.setUint32(42,offset,true);
     inventory.push(idx,file);files.push(buf,file,new Blob([data]));
     offset+=30+file.length+data.length;tail+=46+file.length;count++
   }
   function finish(){
     const end=new ArrayBuffer(22),v=new DataView(end);v.setUint32(0,0x06054b50,true);
     v.setUint16(8,count,true);v.setUint16(10,count,true);v.setUint32(12,tail,true);v.setUint32(16,offset,true);
     return new Blob([...files,...inventory,end],{type:'application/zip'})
   }
   return {add,finish}
 }
 async function collect(data,records,render,tell){
   const z=zip();
   z.add('Meridian.json',data);
   z.add('Read me.txt','These images are yours to keep offline. To load the saved progress, extract Meridian.json and choose Profile > Restore as new profile in Meridian R9. Keep this backup private if it includes your name.\r\n');
   let i=0;
   const index=[];
   for(const r of records){
     const file='Cards/R'+r.key+'-'+r.name.replace(/[^a-z0-9]+/gi,'-')+'.png';
     tell(++i,records.length);
     const image=await render(r);
     z.add(file,new Uint8Array(await image.arrayBuffer()));
     index.push({file,id:r.key,title:r.name,geometry:r.kind,edition:r.rare?'Rare':'Common'})
   }
   z.add('Catalogue.json',JSON.stringify(index,null,2));
   return z.finish()
 }
 return {collect}
})();
if(typeof module==='object')module.exports=Album;
