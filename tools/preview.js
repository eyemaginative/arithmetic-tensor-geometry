/* Original vector artwork for ATG-12. Run with Node and redirect stdout to a .svg file. */
'use strict';
const C=require('../docs/assets/js/atg12.js'),s=C.pairSurvey(30,5);
const colors={0:'#65e1d0',2:'#f6c976',3:'#ff9582',5:'#b7a7fc'};
function rect(x,y,w,h,fill,r=0){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" rx="'+r+'"/>';}
function text(x,y,size,label,fill='#eff7ff',weight=600,space=0){
  return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+fill+'" font-weight="'+weight+'" letter-spacing="'+space+'">'+label+'</text>';
}
const out=['<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" font-family="Inter,DejaVu Sans,sans-serif">',
  rect(0,0,1200,630,'#0e1b2b'),rect(0,0,10,630,colors[0]),
  text(64,74,20,'ATG  /  12     •     MATHEMATICS LAB',colors[2],750,2),
  text(60,173,66,'Original research','#f1f6ff',750,-2),
  text(60,245,66,'and applications','#f1f6ff',750,-2),
  text(64,317,30,'Can two measurements','#cddbea',500),
  text(64,357,30,'back each other up?','#cddbea',500),
  rect(64,405,510,2,'#344960'),
  text(60,496,72,s.count+' / '+s.total,colors[0],720,-2),
  text(64,552,24,'pairs pass at primes 2, 3 and 5','#d0deeb',500),
  rect(639,38,516,516,'#1b2b40',16)];
s.codes.forEach((p,i)=>out.push(rect(658+(i%30)*16,57+Math.floor(i/30)*16,14,14,colors[p],2.2)));
let x=647;
for(const [p,label,step] of [[0,'Pass',98],[2,'First at 2',137],[3,'First at 3',145],[5,'First at 5',120]]){
  out.push(rect(x,577,14,14,colors[p],2),text(x+22,591,18,label,'#d7e4ef',550));
  x+=step;
}
out.push('</svg>');
console.log(out.join('\n'));
