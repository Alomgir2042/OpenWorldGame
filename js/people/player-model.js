// js/people/player-model.js — আসল মানুষের 3D মডেল (হাড়-কাঠামোসহ), হাঁটা-দৌড়ানোর অ্যানিমেশন কোড দিয়ে চালানো
var HM={ok:false,g:null,b:{}},HQ={H:new THREE.Quaternion(),P:new THREE.Quaternion(),I:new THREE.Quaternion(),D:new THREE.Quaternion(),S:new THREE.Quaternion(),X:new THREE.Vector3(1,0,0)};
function hmKey(n){var s=n.replace(/[^A-Za-z0-9]/g,""),m=[["LeftUpLeg","ul"],["RightUpLeg","ur"],["LeftLeg","ll"],["RightLeg","lr"],["LeftForeArm","fl"],["RightForeArm","fr"],["LeftArm","al"],["RightArm","ar"],["LeftFoot","ftl"],["LeftToeBase","tl"]];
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
  HM.b={};["ul","ur","ll","lr","fl","fr","al","ar"].forEach(function(k){HM.b[k]={n:bones[k],q0:bones[k].quaternion.clone()}});
  HM.g=g;HM.ok=true;hint("বাস্তব মানুষের মডেল লোড হয়েছে")}catch(e){console.info("মানুষের মডেল চালু হয়নি, সাধারণ মডেল চলছে:",e);man.traverse(function(n){if(n.isMesh)n.visible=true})}})}
function hmBone(k,D){var b=HM.b[k];if(!b)return;HM.g.getWorldQuaternion(HQ.H);b.n.parent.getWorldQuaternion(HQ.P);HQ.P.premultiply(HQ.H.invert());
  HQ.I.copy(HQ.P).invert();b.n.quaternion.copy(HQ.I).multiply(D).multiply(HQ.P).multiply(b.q0);b.n.updateMatrixWorld(true)}
function humanAnim(){if(!HM.ok)return;var v=Math.abs(foot.v),sp=Math.min(1,v/2.6),run=Math.min(1,Math.max(0,(v-2.6)/3.9)),ph=foot.t,s=Math.sin(ph),c=Math.cos(ph),
  A=(.5+.35*run)*sp,K=(1+.5*run)*sp,B=(.45+.3*run)*sp,E=.2+.5*sp*(.5+run);
  HM.g.updateMatrixWorld(true);function R(a){return HQ.S.setFromAxisAngle(HQ.X,a)}
  hmBone("ul",R(-A*s).clone());hmBone("ur",R(A*s).clone());hmBone("ll",R(K*Math.max(0,c)).clone());hmBone("lr",R(K*Math.max(0,-c)).clone());
  hmBone("al",R(B*s).clone().multiply(HM.dl));hmBone("ar",R(-B*s).clone().multiply(HM.dr));
  hmBone("fl",R(-E).clone());hmBone("fr",R(-E).clone());HM.g.position.y=Math.abs(c)*.03*sp}
