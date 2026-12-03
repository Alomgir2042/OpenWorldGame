// js/world/roads.js — রাস্তার মাঝের দাগ
// lane dashes
(function(){var V=[],H=[];for(var k=0;k<=N;k++)for(var j=0;j<N;j++)for(var t=j*S+R+6;t<(j+1)*S-R-3;t+=9){V.push([k*S,t]);H.push([t,k*S])}
  var mt=new THREE.MeshStandardMaterial({color:0xf2efe2,roughness:.8}),d=new THREE.Object3D();
  [[V,.3,3.5],[H,3.5,.3]].forEach(function(z){var im=new THREE.InstancedMesh(new THREE.BoxGeometry(z[1],.04,z[2]),mt,z[0].length);
    z[0].forEach(function(p,i){d.position.set(p[0],.03,p[1]);d.updateMatrix();im.setMatrixAt(i,d.matrix)});scene.add(im)})})();

