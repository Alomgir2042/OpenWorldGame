// js/core/postfx.js — Post-processing (three.js r128 EffectComposer)
// ক্রম: দৃশ্য → [SSAO] → [Bloom] → রং-সমন্বয় (+গতির ঝাপসা, sRGB রূপান্তর) → [FXAA]
// প্রতিটি প্রভাব Graphics Settings থেকে চালু/বন্ধ হয়। CDN-এর স্ক্রিপ্ট লোড না হলে বা কিছু ভেঙে গেলে নিজে বন্ধ হয়ে সরাসরি রেন্ডারে ফিরে যায় (গেম থামে না)।
// দ্রষ্টব্য: Screen Space Reflections (SSRPass) r128-এ পরীক্ষামূলক ও ভারী, তাই ইচ্ছে করেই যোগ করা হয়নি; রাস্তা/কাচের প্রতিফলন reflections.js-এর আকাশ-ম্যাপ থেকে আসে।
var FX={on:false,fail:!!SAFE.fx,cfg:{grade:false,bloom:false,ssao:false,aa:"none",mblur:false},composer:null,P:{},msaa:0,aaMode:"none",fps:0,_n:0,_t:0};
function fxCaps(){var T=THREE;return {
  fx:!!(T.EffectComposer&&T.RenderPass&&T.ShaderPass&&T.CopyShader),
  bloom:!!(T.UnrealBloomPass&&T.LuminosityHighPassShader),
  ssao:!!(T.SSAOPass&&T.SSAOShader&&T.SimplexNoise),
  fxaa:!!T.FXAAShader,
  msaa:!!(T.WebGLMultisampleRenderTarget&&ren.capabilities.isWebGL2),
  half:!!(ren.capabilities.isWebGL2&&ren.extensions.has("EXT_color_buffer_float"))}}
// চূড়ান্ত পাস: রং-সমন্বয় + গতির ঝাপসা + ভিনিয়েট + sRGB রূপান্তর + ডিদারিং (৮-বিট ব্যান্ডিং কমায়)
var FX_GRADE={uniforms:{tDiffuse:{value:null},uExp:{value:1},uCon:{value:1},uSat:{value:1},uVig:{value:0},uBlur:{value:0},uTime:{value:0},
  uTint:{value:new THREE.Vector3(1,1,1)},uLift:{value:new THREE.Vector3(0,0,0)}},
  vertexShader:"varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}",
  fragmentShader:[
  "uniform sampler2D tDiffuse;uniform float uExp,uCon,uSat,uVig,uBlur,uTime;uniform vec3 uTint,uLift;varying vec2 vUv;",
  "vec3 toSRGB(vec3 c){c=max(c,vec3(0.0));return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));}",
  "void main(){",
  "  vec2 dir=vUv-0.5;float r=length(dir);",
  "  vec3 col=texture2D(tDiffuse,vUv).rgb;",
  // গতির ঝাপসা: পর্দার কেন্দ্র থেকে বাইরের দিকে ৫টি নমুনা, কিনারায় বেশি
  "  if(uBlur>0.001){vec3 acc=col;for(int i=1;i<6;i++){acc+=texture2D(tDiffuse,vUv-dir*uBlur*float(i)*r*0.4).rgb;}col=acc/6.0;}",
  "  col=(col*uExp+uLift)*uTint;",
  "  col=toSRGB(col);",
  "  float l=dot(col,vec3(0.2126,0.7152,0.0722));col=mix(vec3(l),col,uSat);",
  "  col=(col-0.5)*uCon+0.5;",
  "  col*=1.0-uVig*smoothstep(0.25,0.75,r);",
  "  col+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453)-0.5)/255.0;",
  "  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);",
  "}"].join("\n")};
function fxTarget(w,h,ms){var p={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,type:fxCaps().half?THREE.HalfFloatType:THREE.UnsignedByteType},t;
  if(ms>0&&fxCaps().msaa){t=new THREE.WebGLMultisampleRenderTarget(w,h,p);t.samples=ms;return t}
  return new THREE.WebGLRenderTarget(w,h,p)}
function fxPix(){var s=ren.getSize(new THREE.Vector2()),pr=ren.getPixelRatio();return {w:Math.max(1,Math.floor(s.x*pr)),h:Math.max(1,Math.floor(s.y*pr))}}
function fxBuild(){
  if(FX.composer)return true;if(FX.fail)return false;
  var C=fxCaps();if(!C.fx){FX.fail=true;console.info("post-processing স্ক্রিপ্ট লোড হয়নি; সরাসরি রেন্ডার চলছে");return false}
  try{var s=fxPix(),c=new THREE.EffectComposer(ren,fxTarget(s.w,s.h,FX.msaa)),P=FX.P={};
    c.addPass(P.render=new THREE.RenderPass(scene,cam));
    if(C.ssao){P.ssao=new THREE.SSAOPass(scene,cam,s.w,s.h);P.ssao.kernelRadius=3;P.ssao.minDistance=.0003;P.ssao.maxDistance=.0035;c.addPass(P.ssao)}
    if(C.bloom){P.bloom=new THREE.UnrealBloomPass(new THREE.Vector2(s.w,s.h),.3,.55,.9);c.addPass(P.bloom)}
    P.grade=new THREE.ShaderPass(FX_GRADE);c.addPass(P.grade);
    if(C.fxaa){P.fxaa=new THREE.ShaderPass(THREE.FXAAShader);c.addPass(P.fxaa)}
    FX.composer=c;fxResize();return true
  }catch(e){FX.fail=true;FX.composer=null;console.info("post-processing চালু হয়নি",e);return false}}
function fxDispose(){var c=FX.composer;if(!c)return;try{c.renderTarget1.dispose();c.renderTarget2.dispose();for(var k in FX.P)if(FX.P[k]&&FX.P[k].dispose)FX.P[k].dispose()}catch(e){}FX.composer=null;FX.P={}}
function fxResize(){var c=FX.composer;if(!c)return;var s=fxPix();c.setSize(s.w,s.h);var f=FX.P.fxaa;if(f)f.material.uniforms["resolution"].value.set(1/s.w,1/s.h)}
addEventListener("resize",function(){if(FX.composer)fxResize()});
// c = {grade,bloom,ssao,aa:"none"|"fxaa"|"msaa",mblur}
function fxConfigure(c){
  var C=fxCaps(),aa=c.aa;if(aa==="msaa"&&!C.msaa)aa="fxaa";if(aa==="fxaa"&&!C.fxaa)aa="none";
  FX.cfg=c;FX.aaMode=aa;
  if(!(c.grade||c.bloom||c.ssao||c.mblur||aa!=="none")||FX.fail){FX.on=false;return}
  var ms=aa==="msaa"?4:0;if(FX.composer&&FX.msaa!==ms)fxDispose();FX.msaa=ms;
  if(!fxBuild()){FX.on=false;return}
  var P=FX.P;if(P.ssao)P.ssao.enabled=!!c.ssao;if(P.bloom)P.bloom.enabled=!!c.bloom;if(P.fxaa)P.fxaa.enabled=(aa==="fxaa");
  FX.on=true}
function fxClamp(v){return Math.max(0,Math.min(1,v))}
// প্রতি ফ্রেমে: সময়/আবহাওয়া/গতি অনুযায়ী রং-সমন্বয় ও ব্লুম
function fxStep(dt){
  var P=FX.P,c=FX.cfg,U=P.grade.uniforms,el=Math.sin((tod-6)/12*Math.PI),dk=fxClamp((el+.1)/.35),nk=1-dk,w=dk>0?Math.max(0,1-Math.abs(el)/.3):0,sp=0;
  if(c.grade){
    // দিনে সামান্য উষ্ণ, সূর্যাস্তে কমলা, রাতে নীলচে, বৃষ্টিতে ফ্যাকাশে
    U.uTint.value.set(1+.07*w-.08*nk-.02*rainK,.99-.02*w-.01*nk,.97-.09*w+.13*nk+.03*rainK);
    U.uLift.value.set(.004*nk,.006*nk,.014*nk);
    U.uExp.value=1+.06*nk;U.uCon.value=1.06-.05*rainK;U.uSat.value=1.08+.1*w-.1*nk-.16*rainK;U.uVig.value=.2+.12*nk}
  else{U.uTint.value.set(1,1,1);U.uLift.value.set(0,0,0);U.uExp.value=1;U.uCon.value=1;U.uSat.value=1;U.uVig.value=0}
  if(c.mblur&&mode==="car")sp=Math.abs(car.vf);
  U.uBlur.value=fxClamp((sp-12)/45)*.03;U.uTime.value=(clk%50)*7.13;
  if(P.bloom&&c.bloom){P.bloom.threshold=.8+.17*dk;P.bloom.strength=.5-.3*dk;P.bloom.radius=.55}}
// রেন্ডার: post-processing চালু থাকলে composer, নইলে সরাসরি
function renderFrame(dt){
  var t=performance.now();FX._n++;if(t-FX._t>500){FX.fps=Math.round(FX._n*1000/(t-FX._t));FX._n=0;FX._t=t}
  if(FX.on&&FX.composer&&!FX.fail){
    try{fxStep(dt);var ps=FX.composer.passes,i,last=-1;for(i=0;i<ps.length;i++){if(ps[i].enabled)last=i;ps[i].renderToScreen=false}if(last>=0)ps[last].renderToScreen=true;
      FX.composer.render(dt);return}
    catch(e){FX.fail=true;FX.on=false;ren.setRenderTarget(null);console.info("post-processing বন্ধ হলো, সরাসরি রেন্ডারে ফিরছে",e)}}
  ren.render(scene,cam)}
