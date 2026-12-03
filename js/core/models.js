// js/core/models.js — বাস্তব 3D মডেল (.glb) লোড করার ব্যবস্থা। মডেল না থাকলে সাধারণ মডেলই চলে।
// file: assets/models/ ফোল্ডারের ফাইল, len: মিটারে দৈর্ঘ্য, rot: গাড়ি উল্টো চললে 180, body: রঙ বদলানোর উপাদানের নাম
var MODELS={},FILECACHE={},PBODIES=[],PWHEELS=[],PMODEL=null,pcar=0,POLDHIDE=false,
PCARS=[{file:"car.glb",body:"Kiri10_bodymat"},{file:"car_trinity.glb",body:"Trinity_03_bodymat"},{file:"car_sialia.glb",body:"SialiaSW68_body"}],
MODEL_CFG={player:{len:4.3,rot:180},car:{len:4.3,rot:180},bus:{file:"bus.glb",len:9.5,rot:0},cng:{file:"cng.glb",len:2.6,rot:0}};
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
// চাকা আলাদা করে ঘোরানো ও বাঁকানোর ব্যবস্থা (মডেলে চাকার নাম ...Wheel(Stock|Race)_FL/FR/RL/RR থাকলে)
function rigWheels(m){var list=[];carG.updateMatrixWorld(true);
  ["FL","FR","RL","RR"].forEach(function(k){var node=null;m.traverse(function(n){if(!node&&n.name&&new RegExp("Wheel(Stock|Race)_"+k+"$").test(n.name))node=n});
    if(!node)return;var b=new THREE.Box3().setFromObject(node),c=carG.worldToLocal(b.getCenter(new THREE.Vector3())),st=new THREE.Group(),sp=new THREE.Group();
    st.position.copy(c);carG.add(st);st.add(sp);st.updateMatrixWorld(true);sp.attach(node);list.push({p:st,s:sp,f:k[0]==="F"?1:0})});
  PWHEELS=list;if(list.length==4){wheels.length=0;list.forEach(function(w){wheels.push(w)})}}
// আপনার গাড়ি বদল (V চাপলে)
function setPlayerCar(i){var c=PCARS[i];
  loadFile(c.file,function(src){
    if(!POLDHIDE){carG.traverse(function(n){if(n.isMesh)n.visible=false});POLDHIDE=true}
    if(PMODEL)carG.remove(PMODEL);PWHEELS.forEach(function(w){carG.remove(w.p)});PWHEELS=[];PBODIES.length=0;
    var m=fitModel(src,MODEL_CFG.player.len,MODEL_CFG.player.rot);bodyMats(m,c.body,function(mt){mt.color.copy(PAINT.color);PBODIES.push(mt)});
    carG.add(m);PMODEL=m;try{rigWheels(m)}catch(e){console.info("চাকা আলাদা করা যায়নি",e)}pcar=i;hint("গাড়ি: "+c.file.replace(".glb","").replace("car_","")+" · V চেপে বদলান")})}
function nextPlayerCar(){setPlayerCar((pcar+1)%PCARS.length)}
function loadAllModels(){
  setPlayerCar(0);
  PCARS.forEach(function(c,k){
    loadFile(c.file,function(src){TR.forEach(function(t){if(t.type!=="car"||t.sw)return;if(t.mi===undefined)t.mi=Math.floor(Math.random()*PCARS.length);if(t.mi!==k)return;
      t.sw=1;t.m.traverse(function(n){if(n.isMesh)n.visible=false});
      var m=fitModel(src,MODEL_CFG.car.len,MODEL_CFG.car.rot);bodyMats(m,c.body,function(mt){mt.color.setHex(TC[Math.floor(Math.random()*TC.length)])});t.m.add(m)})})});
  ["bus","cng"].forEach(function(ty){var c=MODEL_CFG[ty];
    loadFile(c.file,function(src){TR.forEach(function(t){if(t.type!=ty||t.sw)return;t.sw=1;t.m.traverse(function(n){if(n.isMesh)n.visible=false});t.m.add(fitModel(src,c.len,c.rot))})})});
  if(typeof loadHuman==="function")loadHuman()}
