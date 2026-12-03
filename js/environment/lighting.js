// js/environment/lighting.js — ধাপ ১০: আলোর ব্যবস্থা (সূর্য/চাঁদ, আশপাশের আলো, ছায়ার স্থিরতা)
// সূর্যের রং ও জোর সময় অনুযায়ী বদলায় (ভোরে-সন্ধ্যায় কমলা, দুপুরে সাদাটে, রাতে নীলচে চাঁদের আলো)।
// আশপাশের আলো (HemisphereLight) আকাশ-মাটির রং নিয়ে সময় ও আবহাওয়া অনুযায়ী বদলায়।
// নিচের LIGHT সংখ্যাগুলো বদলালেই আলো কমবেশি করা যায়।
var LIGHT={
  sun:2.2,        // দুপুরের সূর্যের জোর (বাড়ালে রোদ তীব্র, ছায়া গাঢ়)
  moon:.4,        // রাতের চাঁদের আলো
  hemiDay:.75,    // দিনের আশপাশের আলো (বাড়ালে ছায়ার ভেতরটা উজ্জ্বল)
  hemiNight:.28,  // রাতের আশপাশের আলো
  minElev:10,     // সূর্য সবচেয়ে নিচে থাকলে উচ্চতা (মিটার)
  maxElev:115     // দুপুরে সূর্যের উচ্চতা (মিটার)
};
function lmix(a,b,t){return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]}
function lsm(a,b,x){x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)}
// el: সূর্যের উচ্চতা (-১..১), dk: দিনের মাত্রা, w: ভোর-সন্ধ্যার মাত্রা, nk: রাতের মাত্রা
function lightStep(el,dk,w,nk){
  var day=el>0,se=Math.max(0,Math.min(1,el/.5)),I,c,sk,gk;
  // সূর্য/চাঁদ: দিগন্তের কাছে ধীরে ধীরে নিভে যায়, তাই সূর্য-চাঁদ বদলের সময় হঠাৎ ঝলক হয় না
  I=day?LIGHT.sun*lsm(0,.3,el):LIGHT.moon*lsm(0,.3,-el);
  I*=1-.65*rainK;
  c=day?[1,.5+.46*Math.pow(se,.7),.25+.63*se]:[.55,.66,1];
  c=lmix(c,[.78,.84,.92],.6*rainK);
  sun.intensity=I;sun.color.setRGB(c[0],c[1],c[2]);
  // আশপাশের আলো: আকাশের রং ওপর থেকে, মাটির প্রতিফলিত রং নিচ থেকে
  sk=lmix([.30,.38,.70],[.78,.88,1],dk);sk=lmix(sk,[1,.74,.58],.6*w);sk=lmix(sk,[.72,.76,.82],.5*rainK);
  gk=lmix([.07,.08,.13],[.46,.42,.35],dk);gk=lmix(gk,[.40,.28,.20],.5*w);
  HEMI.color.setRGB(sk[0],sk[1],sk[2]);HEMI.groundColor.setRGB(gk[0],gk[1],gk[2]);
  HEMI.intensity=(LIGHT.hemiNight+(LIGHT.hemiDay-LIGHT.hemiNight)*dk)*(1+.35*rainK*dk)}
// ছায়ার ম্যাপকে আলোর অক্ষে এক টেক্সেল করে সরানো, যাতে চললে ছায়ার কিনারা কাঁপে না
var _lL=new THREE.Vector3(),_lR=new THREE.Vector3(),_lU=new THREE.Vector3(),_lUp=new THREE.Vector3(0,1,0);
function lightSnap(){
  var t=sun.target.position,p=sun.position,tex=(shc.right-shc.left)/sun.shadow.mapSize.x,a,b,da,db;
  _lL.subVectors(p,t).normalize();_lR.crossVectors(_lUp,_lL);if(_lR.lengthSq()<1e-6)return;_lR.normalize();_lU.crossVectors(_lL,_lR);
  a=t.dot(_lR);b=t.dot(_lU);da=Math.round(a/tex)*tex-a;db=Math.round(b/tex)*tex-b;
  _lR.multiplyScalar(da);_lU.multiplyScalar(db);t.add(_lR).add(_lU);p.add(_lR).add(_lU)}
