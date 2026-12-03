// js/core/models.js — বাস্তব 3D মডেল (.glb) লোড করার ব্যবস্থা। মডেল না থাকলে সাধারণ মডেলই চলে।
// file: assets/models/ ফোল্ডারের ফাইলের নাম, len: মিটারে দৈর্ঘ্য, rot: গাড়ি উল্টো চললে 180 দিন
var MODELS={},FILECACHE={},
MODEL_CFG={player:{file:"car.glb",len:4.4,rot:0},car:{file:"car.glb",len:4.4,rot:0},bus:{file:"bus.glb",len:9.5,rot:0},cng:{file:"cng.glb",len:2.6,rot:0}};
function fitModel(src,len,rot){
  var o=new THREE.Group(),m=src.clone(true),b=new THREE.Box3(),v=new THREE.Vector3();o.add(m);
  b.setFromObject(o);b.getSize(v);
  if(v.x>v.z){m.rotation.y=Math.PI/2;b.setFromObject(o);b.getSize(v)}
  m.scale.multiplyScalar(len/v.z);b.setFromObject(o);b.getCenter(v);
  m.position.x-=v.x;m.position.z-=v.z;m.position.y-=b.min.y;
  o.rotation.y=(rot||0)*Math.PI/180;
  m.traverse(function(n){if(n.isMesh){n.castShadow=true;n.receiveShadow=true}});
  return o}
function loadFile(file,cb){var f=FILECACHE[file];
  if(f){if(f.obj)cb(f.obj);else f.cbs.push(cb);return}
  f=FILECACHE[file]={obj:null,cbs:[cb]};
  if(!THREE.GLTFLoader){console.info("GLTFLoader লোড হয়নি");return}
  new THREE.GLTFLoader().load("assets/models/"+file,function(g){f.obj=g.scene;f.cbs.forEach(function(c){c(g.scene)})},undefined,
    function(){console.info("মডেল পাওয়া যায়নি: "+file+" (সাধারণ মডেল চলছে)")})}
function loadAllModels(){
  var pc=MODEL_CFG.player;
  loadFile(pc.file,function(src){carG.traverse(function(n){if(n.isMesh)n.visible=false});carG.add(fitModel(src,pc.len,pc.rot));hint("বাস্তব গাড়ির মডেল লোড হয়েছে")});
  ["car","bus","cng"].forEach(function(ty){var c=MODEL_CFG[ty];
    loadFile(c.file,function(src){TR.forEach(function(t){if(t.type!=ty||t.sw)return;t.sw=1;t.m.traverse(function(n){if(n.isMesh)n.visible=false});t.m.add(fitModel(src,c.len,c.rot))})})})}
