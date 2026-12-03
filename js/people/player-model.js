// js/people/player-model.js — আসল মানুষের 3D মডেল (হাড়-কাঠামোসহ), হাঁটা-দৌড়ানোর অ্যানিমেশন কোড দিয়ে চালানো
var HM={ok:false,g:null,b:{}},HQ={H:new THREE.Quaternion(),P:new THREE.Quaternion(),I:new THREE.Quaternion(),D:new THREE.Quaternion(),S:new THREE.Quaternion(),X:new THREE.Vector3(1,0,0)};
function hmKey(n){if(/Spine_\d+$/.test(n))return"sp";if(/Head_\d+$/.test(n))return"hd";var s=n.replace(/[^A-Za-z0-9]/g,""),m=[["LeftUpLeg","ul"],["RightUpLeg","ur"],["LeftLeg","ll"],["RightLeg","lr"],["LeftForeArm","fl"],["RightForeArm","fr"],["LeftArm","al"],["RightArm","ar"],["LeftFoot","ftl"],["LeftToeBase","tl"]];
  for(var i=0;i<m.length;i++)if(s.indexOf(m[i][0])>=0)return m[i][1];return null}
function loadHuman(){loadFile("man.glb",function(src){try{
  var g=new THREE.Group(),bones={};man.traverse(function(n){if(n.isMesh)n.visible=false});
  g.add(src);man.add(g);man.updateMatrixWorld(true);
  src.traverse(function(n){if(n.isBone){var k=hmKey(n.name);if(k&&!bones[k])bones[k]=n};if(n.isMesh){n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false}});
  ["ul","ur","ll","lr","fl","fr","al","ar","ftl","tl"].forEach(function(k){if(!bones[k])throw new Error("হাড় পাওয়া যায়নি: "+k)});
  var bx=new THREE.Box3().setFromObject(src),sz=bx.getSize(new THREE.Vector3());src.scale.multiplyScalar(1.78/sz.y);g.updateMatrixWorld(true);
  bx.setFromObject(src);var c=bx.getCenter(new THREE.Vector3());src.position.x-=c.x;src.position.z-=c.z;src.position.y-=bx.min.y;g.updateMatrixWorld(true);
  var pa=new THREE.Vector3(),pb=new THREE.Vector3();bones.ftl.getWorldPosition(pa);bones.tl.getWorldPosition(pb);g.worldToLocal(pa);g.worldToLocal(pb);
  g.rotation.y=-Math.atan2(pb.x-pa.x,pb.z-pa.z);g.updateMatrixWorld(true);
  function arm(a,f){var A=g.worldToLocal(a.getWorldPosition(new THREE.Vector3())),F=g.worldToLocal(f.getWorldPosition(new THREE.Vector3())),d=F.sub(A).normalize();
    return new THREE.Quaternion().setFromUnitVectors(d,new THREE.Vector3(Math.sign(d.x)*.2,-1,0).normalize())}
  HM.dl=arm(bones.al,bones.fl);HM.dr=arm(bones.ar,bones.fr);
  HM.b={};["ul","ur","ll","lr","fl","fr","al","ar","sp","hd"].forEach(function(k){if(bones[k])HM.b[k]={n:bones[k],q0:bones[k].quaternion.clone()}});HM.s={A:0,K:0,B:0,E:.2,cr:0,up:0,dn:0,ld:0,ru:0};
  HM.g=g;HM.ok=true;hint("বাস্তব মানুষের মডেল লোড হয়েছে")}catch(e){console.info("মানুষের মডেল চালু হয়নি, সাধারণ মডেল চলছে:",e);man.traverse(function(n){if(n.isMesh)n.visible=true})}})}
function hmBone(k,D){var b=HM.b[k];if(!b)return;HM.g.getWorldQuaternion(HQ.H);b.n.parent.getWorldQuaternion(HQ.P);HQ.P.premultiply(HQ.H.invert());
  HQ.I.copy(HQ.P).invert();b.n.quaternion.copy(HQ.I).multiply(D).multiply(HQ.P).multiply(b.q0);b.n.updateMatrixWorld(true)}
function humanAnim(dt){if(!HM.ok)return;dt=dt||.016;var S=HM.s,v=Math.abs(foot.v),gr=foot.y<=.002,sp=Math.min(1,v/2.6),run=Math.min(1,Math.max(0,(v-2.6)/3.9)),key,
  tg={A:Math.max((.5+.35*run)*sp*(1-.35*foot.cr),foot.turn?.35:0),K:(1+.5*run)*sp,B:(.45+.3*run)*sp,E:.2+.5*sp*(.5+run),cr:foot.cr,up:(!gr&&foot.vy>0)?1:0,dn:(!gr&&foot.vy<=0)?1:0,ld:foot.ls>0?Math.min(1,foot.ls/.25):0,ru:run*sp},
  k=Math.min(1,14*dt);for(key in tg)S[key]+=(tg[key]-S[key])*k; // নড়াচড়া মসৃণভাবে মেশানো
  var a=1-Math.max(S.up,S.dn),s=Math.sin(foot.t),c=Math.cos(foot.t),Ar=S.A*a,Kr=S.K*a,Br=S.B*a,sq=S.cr+.6*S.ld,
  th=-.95*sq-.6*S.up-.3*S.dn,kn=1.75*sq+1.0*S.up+.6*S.dn;
  HM.g.updateMatrixWorld(true);function R(x){return HQ.S.setFromAxisAngle(HQ.X,x).clone()}
  hmBone("sp",R(.28*sq+.12*S.ru));
  hmBone("ul",R(-Ar*s+th));hmBone("ur",R(Ar*s+th));hmBone("ll",R(Kr*Math.max(0,c)+kn));hmBone("lr",R(Kr*Math.max(0,-c)+kn));
  hmBone("al",R(Br*s-.5*S.up-.25*S.dn-.2*sq).multiply(HM.dl));hmBone("ar",R(-Br*s-.5*S.up-.25*S.dn-.2*sq).multiply(HM.dr));
  hmBone("fl",R(-S.E));hmBone("fr",R(-S.E));
  if(HM.b.hd){var dy=LK.on?Math.max(-1,Math.min(1,Math.atan2(Math.sin(LK.yaw-foot.a),Math.cos(LK.yaw-foot.a))))*.7:0,dp=LK.on?-LK.pitch*.6:0;
    hmBone("hd",new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),dy).multiply(R(dp)))}
  HM.g.position.y=-.34*sq+Math.abs(c)*.03*sp*a}
