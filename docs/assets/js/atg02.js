/* ATG-02 bounded exact-integer browser demonstrations. MIT. */
const ATG02 = (() => {
  const mul=(a,b)=>a.map(r=>b[0].map((_,k)=>r.reduce((s,v,j)=>s+v*b[j][k],0)));
  const det=a=>a[0][0]*a[1][1]-a[0][1]*a[1][0];
  const rank2=a=>{if(!a.flat().some(v=>v!==0))return 0;for(let i=0;i<a[0].length;i++)for(let j=i+1;j<a[0].length;j++)if(a[0][i]*a[1][j]-a[0][j]*a[1][i]!==0)return 2;return 1;};
  const maps={I:[[1,0],[0,1]],S:[[0,1],[1,0]],H:[[1,1],[0,1]],P:[[1,0],[0,0]],Q:[[1,1],[0,0]],Z:[[0,0],[0,0]]};
  const d2=()=>[1,0,0,0,0,0,0,1];
  const transform=(t,a,b,c)=>Array.from({length:8},(_,n)=>{const i=n>>2,j=(n>>1)&1,k=n&1;return t.reduce((s,v,m)=>s+v*a[i][m>>2]*b[j][(m>>1)&1]*c[k][m&1],0);});
  const flatten=(t,axis)=>[0,1].map(i=>[0,1,2,3].map(n=>{const k=[];let p=0;for(let a=0;a<3;a++)k.push(a===axis?i:(p++===0?n>>1:n&1));return t[4*k[0]+2*k[1]+k[2]];}));
  const ranks=t=>[0,1,2].map(i=>rank2(flatten(t,i)));
  return {mul,det,rank2,maps,d2,transform,flatten,ranks};
})();
if(typeof module!=="undefined" && module.exports)module.exports=ATG02;
