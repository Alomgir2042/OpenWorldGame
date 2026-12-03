// js/core/selfcheck.js — স্বয়ংক্রিয় পরীক্ষা: দিনের বেলা রাস্তা/দালান কালো দেখালে ফিচার একে একে বন্ধ করে ঠিক করে
// ক্রম: ১) আকাশ-প্রতিফলন  ২) বাস্তব টেক্সচার (PBR)  ৩) ছবির প্রভাব (post-processing)। কোনটা বন্ধ করে ঠিক হলো তা পর্দায় লেখা আসে।
var SCK={f:0,stage:0,ok:0,done:false,names:["আকাশ-প্রতিফলন","বাস্তব টেক্সচার","ছবির প্রভাব"]};
function scLum(gl,fx,fy){var b=new Uint8Array(4);gl.readPixels(Math.floor(gl.drawingBufferWidth*fx),Math.floor(gl.drawingBufferHeight*fy),1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);return b[0]+b[1]+b[2]}
// কালো? — নিচের দিকের পাঁচ জায়গা প্রায় কালো আর ওপরে আকাশ উজ্জ্বল হলে কালো ধরা হয়
function scBlack(){var gl=ren.getContext(),P=[[.18,.1],[.5,.07],[.82,.1],[.1,.28],[.9,.28]],mx=0,sky=0,i;
  ren.setRenderTarget(null);
  for(i=0;i<P.length;i++)mx=Math.max(mx,scLum(gl,P[i][0],P[i][1]));
  [.3,.5,.7].forEach(function(x){sky=Math.max(sky,scLum(gl,x,.97))});
  return mx<12&&sky>150}
function scMats(fn){var seen=[];function z(m){if(m&&seen.indexOf(m)<0){seen.push(m);fn(m)}}
  [BMAT,GMAT,typeof PAINT!=="undefined"?PAINT:null,typeof GLASS!=="undefined"?GLASS:null].forEach(z);
  if(typeof MC!=="undefined")for(var k in MC)z(MC[k]);
  function walk(o){o.traverse(function(n){if(n.isMesh)(Array.isArray(n.material)?n.material:[n.material]).forEach(z)})}
  walk(carG);if(typeof TR!=="undefined")TR.forEach(function(t){walk(t.m)})}
function scStage(n){
  if(n==0){REFL_ON=false;reflFail=true;SAFE.refl=1;scMats(function(m){if(m.isMeshStandardMaterial){m.envMap=null;m.needsUpdate=true}})}
  else if(n==1){MAT_ON=false;SAFE.mat=1;
    BMAT.normalMap=null;BMAT.roughnessMap=null;BMAT.metalnessMap=null;BMAT.roughness=.7;BMAT.metalness=0;BMAT.needsUpdate=true;
    GMAT.onBeforeCompile=function(){};GMAT.customProgramCacheKey=function(){return"plain-ground"};GMAT.needsUpdate=true;
    scMats(function(m){if(m.normalMap!==undefined&&m!==BMAT){m.normalMap=null;if(m.clearcoatNormalMap!==undefined)m.clearcoatNormalMap=null;m.needsUpdate=true}})}
  else{FX.fail=true;FX.on=false;SAFE.fx=1;ren.setRenderTarget(null)}
  safeSave()}
function selfCheck(){
  if(SCK.done)return;SCK.f++;if(SCK.f<45||SCK.f%10)return;
  var el=Math.sin((tod-6)/12*Math.PI);if(el<.35||rainK>.2)return; // রাতে/বৃষ্টিতে এমনিতেই অন্ধকার, তাই পরীক্ষা নয়
  try{
    if(!scBlack()){SCK.ok++;if(SCK.ok>=3){SCK.done=true;if(SCK.stage)hint("ডায়াগনস্টিক: "+SCK.names[SCK.stage-1]+" বন্ধ করে কালো পর্দা ঠিক হয়েছে")}return}
    SCK.ok=0;
    if(SCK.stage>=3){SCK.done=true;hint("কালো পর্দা এখনো আছে — অন্য কারণ হতে পারে, স্ক্রিনশটসহ জানান");console.info("selfcheck: সব ফিচার বন্ধ করেও কালো");return}
    scStage(SCK.stage);hint("কালো পর্দা ধরা পড়েছে: "+SCK.names[SCK.stage]+" বন্ধ করা হলো…");console.info("selfcheck: বন্ধ →",SCK.names[SCK.stage]);
    SCK.stage++;SCK.f=0
  }catch(e){SCK.done=true;console.info("selfcheck বন্ধ",e)}}
