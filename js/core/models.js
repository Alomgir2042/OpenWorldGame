// js/core/models.js — বাস্তব 3D মডেল (.glb) লোড করার ব্যবস্থা। মডেল না থাকলে সাধারণ মডেলই চলে।
// file: assets/models/ ফোল্ডারের ফাইলের নাম, len: মিটারে দৈর্ঘ্য, rot: গাড়ি উল্টো চললে 180 দিন, body: গাড়ির রঙ-বদলের উপাদানের নাম
var MODELS={},FILECACHE={},PBODIES=[],
MODEL_CFG={player:{file:"car.glb",len:4.3,rot:180,body:"Kiri10_bodymat"},car:{file:"car.glb",len:4.3,rot:180,body:"Kiri10_bodymat"},
  bus:{file:"bus.glb",len:9.5,rot:0},cng:{file:"cng.glb",len:2.6,rot:0}};
function fitModel(src,len,rot){
  var o=new THREE.Group(),m=src.clone(true),b=new THREE.Box3(),v=new THREE.Vector3();o.add(m);
  b.setFromObject(o);b.getSize(v);
  if(v.x>v.z){m.rotation.y=Math.PI/2;b.setFromObject(o);b.getSize(v)}
  m.scale.multiplyScalar(len/v.z);b.setFromObject(o);b.getCenter(v);
  m.position.x-=v.x;m.position.z-=v.z;m.position.y-=b.min.y;
  o.rotation.y=(rot||0)*Math.PI/180;
  m.traverse(function(n){if(n.isMesh){n.castShadow=!(n.material&&n.material.transparent);n.receiveShadow=true}});
  return o}
function loadFile(file,cb){var f=FILECACHE[file];
  if(f){if(f.obj)cb(f.obj);else f.cbs.push(cb);return}
  f=FILECACHE[file]={obj:null,cbs:[cb]};
  if(!THREE.GLTFLoader){console.info("GLTFLoader লোড হয়নি");return}
  new THREE.GLTFLoader().load("assets/models/"+file,function(g){f.obj=g.scene;f.cbs.forEach(function(c){c(g.scene)})},undefined,
    function(){console.info("মডেল পাওয়া যায়নি: "+file+" (সাধারণ মডেল চলছে)")})}
// গাড়ির বডির উপাদান আলাদা করে নেয়, যাতে রঙ বদলানো যায় (প্রতিটি গাড়ির নিজস্ব রং)
function bodyMats(root,name,fn){var mt=null;if(!name)return;
  root.traverse(function(n){if(n.isMesh&&n.material&&n.material.name===name){if(!mt){mt=n.material.clone();fn(mt)}n.material=mt}})}
function setPaint(hex){PAINT.color.setHex(hex);PBODIES.forEach(function(m){m.color.setHex(hex)})}
// চাকা আলাদা করে ঘোরানো ও বাঁকানোর ব্যবস্থা (মডেলে চাকার নাম WheelStock_FL/FR/RL/RR থাকলে)
function rigWheels(m){var ok=0,list=[];carG.updateMatrixWorld(true);
  ["FL","FR","RL","RR"].forEach(function(k){var node=null;m.traverse(function(n){if(!node&&n.name&&n.name.slice(-12)==="WheelStock_"+k)node=n});
    if(!node)return;var b=new THREE.Box3().setFromObject(node),c=carG.worldToLocal(b.getCenter(new THREE.Vector3())),st=new THREE.Group(),sp=new THREE.Group();
    st.position.copy(c);carG.add(st);st.add(sp);st.updateMatrixWorld(true);sp.attach(node);list.push({p:st,s:sp,f:k[0]==="F"?1:0});ok++});
  if(ok==4){wheels.length=0;list.forEach(function(w){wheels.push(w)})}}
function loadAllModels(){
  var pc=MODEL_CFG.player;
  loadFile(pc.file,function(src){carG.traverse(function(n){if(n.isMesh)n.visible=false});
    var m=fitModel(src,pc.len,pc.rot);bodyMats(m,pc.body,function(mt){mt.color.copy(PAINT.color);PBODIES.push(mt)});
    carG.add(m);try{rigWheels(m)}catch(e){console.info("চাকা আলাদা করা যায়নি",e)}hint("বাস্তব গাড়ির মডেল লোড হয়েছে")});
  ["car","bus","cng"].forEach(function(ty){var c=MODEL_CFG[ty];
    loadFile(c.file,function(src){TR.forEach(function(t){if(t.type!=ty||t.sw)return;t.sw=1;t.m.traverse(function(n){if(n.isMesh)n.visible=false});
      var m=fitModel(src,c.len,c.rot);bodyMats(m,c.body,function(mt){mt.color.setHex(TC[Math.floor(Math.random()*TC.length)])});t.m.add(m)})})})}
