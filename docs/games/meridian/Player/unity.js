/* ATG Meridian Unity Web • R14. All resources are relative to this gallery. */
window.startMeridianUnity = async function(canvas, report) {
  'use strict';
  const offer=document.getElementById('lighter');
  if(typeof createUnityInstance!=='function')throw Error('Unity loader unavailable.');
  const resource=path=>document.baseURI ? new URL(path,document.baseURI).href : path;
  const config={
    dataUrl:resource('Build/Web.data?v=r14'), frameworkUrl:resource('Build/Web.framework.js?v=r14'), codeUrl:resource('Build/Web.wasm?v=r14'),
    streamingAssetsUrl:resource('StreamingAssets'), companyName:'ATG', productName:'Meridian Orbital Observatory',
    productVersion:'R14', devicePixelRatio:Math.min(window.devicePixelRatio||1,1.6)
  };
  const receive=window.meridianPose;
  if(typeof receive!=='function')throw Error('Camera unavailable.');
  let first=false,linked=false,warning=false;
  window.meridianPose=function(x,z,yaw,pitch){
    if(![x,z,yaw,pitch].every(Number.isFinite))return;
    receive(x,z,yaw,pitch);
    if(!linked||first)return;
    first=true;
    offer.hidden=true;
    if(warning)document.getElementById('badge').hidden=true;
  };
  const instance=await createUnityInstance(canvas,config,p=>report('Opening the 3D gallery   '+Math.round(100*p)+'%'));
  if(!instance||typeof instance.SendMessage!=='function')throw Error('Unity controls unavailable.');
  setTimeout(()=>{
    if(first)return;
    warning=true;
    offer.hidden=false;
    const badge=document.getElementById('badge');
    badge.hidden=false;
    badge.textContent='The 3D gallery is taking longer than expected. You can switch to the 2D gallery below.';
  },30000);
  return {SendMessage(object,method,value){
    if(method==='Layout'&&!/^[1-9ABCDE]{135}$/.test(value))throw Error('Unexpected station map.');
    instance.SendMessage(object,method,value);
    if(method==='Lights'&&/^[0-2]{135}$/.test(value))linked=true;
  }};
};
