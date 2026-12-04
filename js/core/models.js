// js/core/models.js — বাস্তব 3D মডেল (.glb): গাড়ি, মানুষ, বাস, সিএনজি। মডেল না পেলে নিজের তৈরি মডেলই চলে।
// গাড়ি: assets/models/car_*.glb (সামনে +Z, মাটিতে y=0, চাকা আলাদা pivot_XX/spin_XX নোড), মানুষ: man.glb (idle/walk/run অ্যানিমেশনসহ)
// গ্রাফিক্স মোড অনুযায়ী কতগুলো বাস্তব গাড়ি/মানুষ দেখাবে তা GFXM-এ (graphics.js) বসে।
var MODELS={},FILECACHE={},
CAR_FILES=[{f:"car_trinity.glb",n:"Trinity '03",w:.3},{f:"car_sialia.glb",n:"Sialia SW '68",w:.25},{f:"car_kiri.glb",n:"Kiri '10",w:.3},{f:"car_police.glb",n:"Police Interceptor",w:.15,police:true}],
MODEL_CFG={bus:{file:"bus.glb",len:9.5,rot:0},cng:{file:"cng.glb",len:2.6,rot:0}},MAN_FILE="man.glb",
GFXM={glb:46,npc:8},CAR_SRC=[],PLY={i:0,o:null,paint:[],col:-1},MAN={src:null,anims:null,pl:null},NPC={pool:[],of:{}},NPC_ZERO=new THREE.Matrix4().makeScale(0,0,0),
TRCOL=[0x1d4f91,0x8a1c1c,0xe8e8e8,0x1a1a1a,0x2e7d4f,0x6b6f76,0xe0b030,0x7a3d12,0xb3b8c0],
NSH=[0xb83a3a,0x2e6fb5,0xf0f0f0,0x3c8d5a,0xe0b030,0x6a4c93,0x222222,0xd97f2b],NPT=[0x222233,0x2f4a7a,0x6b5a45,0x111111,0x4a4a4a];
function mpk(a){return a[Math.floor(Math.random()*a.length)]}
// বাস/সিএনজির জন্য: মডেলের আকার মেপে দৈর্ঘ্য অনুযায়ী বসায়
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
  if(f){if(f.obj)cb(f.obj,f.anims);else f.cbs.push(cb);return}
  f=FILECACHE[file]={obj:null,anims:null,cbs:[cb]};
  if(!THREE.GLTFLoader){console.info("GLTFLoader লোড হয়নি");return}
  new THREE.GLTFLoader().load("assets/models/"+file,function(g){f.obj=g.scene;f.anims=g.animations;f.cbs.forEach(function(c){c(g.scene,g.animations)})},undefined,
    function(){console.info("মডেল পাওয়া যায়নি: "+file+" (সাধারণ মডেল চলছে)")})}
// স্বচ্ছ কাচ depth লিখলে পেছনের জিনিস কাটা পড়ে, তাই বন্ধ
function prepSrc(src){src.traverse(function(n){if(n.isMesh&&n.material&&n.material.transparent)n.material.depthWrite=false})}
function hideProc(g){var l=[];g.traverse(function(n){if(n.isMesh&&n.visible){n.visible=false;l.push(n)}});return l}
// ---------- গাড়ি ----------
function isPaint(m){return /body/i.test(m.name)&&!m.map}   // বডির রং-ম্যাটেরিয়াল (টেক্সচারহীন, শুধু রং) — রং বদলানো যায়
function carInstance(src,c,col,full){
  var o=src.clone(true),paint=[],ws=[];
  o.traverse(function(n){if(!n.isMesh)return;var m=n.material;
    if(isPaint(m)){m=n.material=m.clone();paint.push(m);if(col!=null)m.color.setHex(col)}
    n.castShadow=!!(full||/body/i.test(m.name));n.receiveShadow=!!full});
  if(full)["FL","FR","RL","RR"].forEach(function(k){var p=o.getObjectByName("pivot_"+k),s=o.getObjectByName("spin_"+k);if(p&&s)ws.push({p:p,s:s,f:k[0]=="F"?1:0})});
  return {o:o,paint:paint,wheels:ws}}
function setPlayerModel(i,quiet){
  var c=CAR_FILES[i];if(!c)return;
  loadFile(c.f,function(src){
    if(!CAR_SRC[i]){prepSrc(src);CAR_SRC[i]=src}
    if(PLY.o){carG.remove(PLY.o);PLY.o=null}
    carG.traverse(function(n){if(n.isMesh)n.visible=false});   // নিজের তৈরি মডেল লুকানো (আলো/স্পটলাইট থাকে)
    var ins=carInstance(src,c,c.police?null:PAINT.color.getHex(),true);carG.add(ins.o);PLY.o=ins.o;PLY.paint=ins.paint;PLY.col=PAINT.color.getHex();PLY.i=i;PLY.police=!!c.police;
    wheels.length=0;ins.wheels.forEach(function(w){wheels.push(w)});
    try{localStorage.setItem("dhaka3d.car",String(i))}catch(e){}
    if(!quiet)hint(c.n+" (V: অন্য গাড়ি)")})}
addEventListener("keydown",function(e){if(!e.repeat&&(e.key=="v"||e.key=="V"))setPlayerModel((PLY.i+1)%CAR_FILES.length)});
// শহরের গাড়িগুলোকে মডেল ও রং দেওয়া; GFXM.glb এর বেশি হলে সাধারণ মডেলে ফেরা (হালকা রাখতে)
function trafficAssign(){var tot=0,i;CAR_FILES.forEach(function(c){tot+=c.w});
  TR.forEach(function(t){if(t.type=="car"&&t.pick===undefined){var r=Math.random()*tot,k=0;while(k<CAR_FILES.length-1&&(r-=CAR_FILES[k].w)>0)k++;t.pick=k;t.col=mpk(TRCOL)}})}
function swapTraffic(){var cnt=0;
  TR.forEach(function(t){if(t.type!="car"||t.pick===undefined)return;cnt++;var src=CAR_SRC[t.pick],want=cnt<=GFXM.glb&&src;
    if(want&&!t.glb){var c=CAR_FILES[t.pick],ins=carInstance(src,c,c.police?null:t.col,false);t.proc=hideProc(t.m);t.m.add(ins.o);t.glb=ins.o}
    else if(!want&&t.glb){t.m.remove(t.glb);t.glb=null;(t.proc||[]).forEach(function(n){n.visible=true})}})}
// ---------- মানুষ (skinned, অ্যানিমেশনসহ) ----------
function manInst(){var o=THREE.SkeletonUtils?THREE.SkeletonUtils.clone(MAN.src):MAN.src.clone(true),mixer=new THREE.AnimationMixer(o),act={},h;
  MAN.anims.forEach(function(a){act[a.name]=mixer.clipAction(a)});
  o.traverse(function(n){if(n.isMesh){n.castShadow=true;n.frustumCulled=false}});
  h={o:o,mixer:mixer,act:act,cur:"",ped:-1};manPlay(h,"idle",1);return h}
function manPlay(h,name,ts){var a=h.act[name];if(!a)return;
  if(h.cur!==name){a.reset().setEffectiveWeight(1).fadeIn(.2).play();if(h.cur)h.act[h.cur].fadeOut(.2);h.cur=name}
  a.setEffectiveTimeScale(ts)}
function manAnim(h,v,dt){var n=v<.25?"idle":v<3.4?"walk":"run";manPlay(h,n,n=="idle"?1:n=="walk"?Math.max(.6,v/1.5):v/3.9);h.mixer.update(dt)}
function npcTint(h){h.o.traverse(function(n){if(!n.isMesh)return;var m=n.material=n.material.clone();
  if(m.name=="Topmat")m.color.setHex(mpk(NSH)).lerp(new THREE.Color(1,1,1),.45);
  else if(m.name=="Bottommat")m.color.setHex(mpk(NPT)).lerp(new THREE.Color(1,1,1),.3);
  else if(m.name=="Hatmat"&&Math.random()<.5)n.visible=false})}
function setManModel(){
  if(!MAN.src||MAN.pl)return;
  MAN.pl=manInst();man.traverse(function(n){if(n.isMesh)n.visible=false});man.add(MAN.pl.o)}   // নিজের তৈরি মানুষ লুকিয়ে বাস্তব মানুষ
function npcSync(){
  if(!MAN.src)return;
  while(NPC.pool.length<GFXM.npc){var h=manInst();npcTint(h);h.o.visible=false;scene.add(h.o);NPC.pool.push(h)}
  while(NPC.pool.length>GFXM.npc){var x=NPC.pool.pop();if(x.ped>=0)delete NPC.of[x.ped];scene.remove(x.o)}}
// কাছের পথচারীদের (৪০ মিটারের মধ্যে) জায়গায় বাস্তব মানুষ বসে; তাদের সাধারণ রূপ লুকানো থাকে
function npcStep(dt){
  if(!MAN.src||!NPC.pool.length)return;
  var fx=mode=="car"?car.x:foot.x,fz=mode=="car"?car.z:foot.z,cand=[],i,k,want={},used=false;
  for(i=0;i<PN;i++){var p=PD[i];if(p.lie>0)continue;var cp=pp(p,p.s),dx=cp[0]-fx,dz=cp[1]-fz,d2=dx*dx+dz*dz;if(d2<1600)cand.push([d2,i,cp])}
  cand.sort(function(a,b){return a[0]-b[0]});cand.length=Math.min(cand.length,NPC.pool.length);
  cand.forEach(function(c){want[c[1]]=c});
  NPC.pool.forEach(function(h){if(h.ped>=0&&!want[h.ped]){delete NPC.of[h.ped];h.ped=-1;h.o.visible=false}});
  cand.forEach(function(c){if(NPC.of[c[1]]===undefined){var h=null,j;for(j=0;j<NPC.pool.length;j++)if(NPC.pool[j].ped<0){h=NPC.pool[j];break}
    if(h){h.ped=c[1];NPC.of[c[1]]=h;h.o.visible=true}}});
  for(var key in NPC.of){var h=NPC.of[key],c=want[key],p=PD[key];if(!c)continue;
    h.o.position.set(c[2][0],0,c[2][1]);h.o.rotation.y=p.h;h.o.scale.setScalar(p.sc);
    manAnim(h,p.wait>0?0:(p.flee>0?4.2:p.v),dt);
    for(k=0;k<6;k++)PIM[k].setMatrixAt(+key,NPC_ZERO);used=true}
  if(used)PIM.forEach(function(m){m.instanceMatrix.needsUpdate=true})}
// প্রতি ফ্রেমে: C চাপলে গাড়ির রং বদল, হাঁটার অ্যানিমেশন, কাছের মানুষ
function modelStep(dt){
  if(PLY.o&&!PLY.police){var h=PAINT.color.getHex();if(h!==PLY.col){PLY.col=h;PLY.paint.forEach(function(m){m.color.setHex(h)})}}
  if(MAN.pl&&mode=="foot")manAnim(MAN.pl,Math.abs(foot.v),dt);
  npcStep(dt)}
function loadAllModels(){
  try{PLY.i=parseInt(localStorage.getItem("dhaka3d.car"))||0}catch(e){}
  if(!CAR_FILES[PLY.i])PLY.i=0;
  setPlayerModel(PLY.i,true);
  trafficAssign();
  CAR_FILES.forEach(function(c,ci){loadFile(c.f,function(src){if(!CAR_SRC[ci]){prepSrc(src);CAR_SRC[ci]=src}swapTraffic()})});
  ["bus","cng"].forEach(function(ty){var c=MODEL_CFG[ty];
    loadFile(c.file,function(src){TR.forEach(function(t){if(t.type!=ty||t.sw)return;t.sw=1;t.m.traverse(function(n){if(n.isMesh)n.visible=false});t.m.add(fitModel(src,c.len,c.rot))})})});
  loadFile(MAN_FILE,function(src,anims){MAN.src=src;MAN.anims=anims;setManModel();npcSync()})}
