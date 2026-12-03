// js/world/trees.js — গাছ: আম/কাঁঠাল ধরনের ঝোপালো গাছ, নারকেল গাছ, কৃষ্ণচূড়া
function treeBroad(){var b=new TB(),br=[.33,.24,.17],lf=[[.2,.45,.15],[.25,.52,.17],[.16,.38,.14]];
  b.geo(new THREE.CylinderGeometry(.2,.4,3.4,7),MX(0,1.7,0),br,0,true);
  b.geo(new THREE.CylinderGeometry(.1,.2,1.6,5),MXR(.7,3.6,0,0,0,-.7),br,0,true);
  [[0,5,0,2.5],[1.8,4.4,.4,1.9],[-1.7,4.5,-.5,2],[.3,6.3,.4,1.7],[-.4,4.3,1.7,1.7],[.6,4.5,-1.8,1.7],[1.2,5.6,1.1,1.4]].forEach(function(p,i){
    b.geo(new THREE.IcosahedronGeometry(1,i?0:1),MX(p[0],p[1],p[2],p[3],p[3]*.85,p[3]),lf[i%3],.35,true)});
  return b.build()}
function treeFlower(){var b=new TB(),br=[.3,.22,.16],G=[.24,.5,.17],Rd=[.88,.25,.12],Or=[.92,.4,.12];
  b.geo(new THREE.CylinderGeometry(.18,.36,3.2,7),MX(0,1.6,0),br,0,true);
  b.geo(new THREE.CylinderGeometry(.09,.18,1.8,5),MXR(1,3.4,0,0,0,-.9),br,0,true);b.geo(new THREE.CylinderGeometry(.09,.18,1.8,5),MXR(-1,3.4,0,0,0,.9),br,0,true);
  [[0,4.5,0,2.6,G],[2.1,4.1,.5,2,Rd],[-2.1,4.1,-.4,2.1,Or],[.4,4,2.2,1.8,Rd],[-.5,4.1,-2.2,1.8,G],[0,5.1,0,1.9,Rd]].forEach(function(p,i){
    b.geo(new THREE.IcosahedronGeometry(1,i?0:1),MX(p[0],p[1],p[2],p[3],p[3]*.5,p[3]),p[4],.4,true)});
  return b.build()}
function treePalm(){var b=new TB(),br=[.42,.36,.3],gr=[.24,.5,.2],H=7.5,i;
  for(i=0;i<6;i++){var x0=.025*i*i,x1=.025*(i+1)*(i+1),sg=H/6;
    b.geo(new THREE.CylinderGeometry(.15-.012*(i+1),.15-.012*i,sg+.05,6),MXR((x0+x1)/2,sg*i+sg/2,0,0,0,-Math.atan((x1-x0)/sg)),br,0,true)}
  var tx=.9,ty=H;
  for(i=0;i<9;i++){var a=i/9*Math.PI*2+.3,dx=Math.cos(a),dz=Math.sin(a),prev=null,s;
    for(s=0;s<=4;s++){var t=s/4,o=t*3.4,cy=ty+.5*Math.sin(t*1.8)-t*t*1.7,w=.5*Math.sin(Math.PI*(.12+t*.75)),cx=tx+dx*o,cz=dz*o,L=[cx-dz*w,cy,cz+dx*w],Rr=[cx+dz*w,cy,cz-dx*w];
      if(prev)b.tri(prev[0],prev[1],L,gr).tri(prev[1],Rr,L,gr);prev=[L,Rr]}}
  [[.2,-.2,.1],[-.15,-.25,.15],[0,-.3,-.2]].forEach(function(p){b.geo(new THREE.IcosahedronGeometry(.22,0),MX(tx+p[0],ty+p[1],p[2]),[.3,.2,.1],0,true)});
  return b.build()}
var TG=[treeBroad(),treePalm(),treeFlower()],TMAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,side:THREE.DoubleSide}),TCH=[];
(function(){var CZ=420,bk={},k,t,sd,i,j,q;
  function add(sp,x,z,sc){var key=Math.floor(x/CZ)+"_"+Math.floor(z/CZ)+"_"+sp;(bk[key]=bk[key]||{sp:sp,L:[]}).L.push([x,z,sc])}
  for(k=0;k<=N;k++)for(t=15;t<=W;t+=30)for(sd=-1;sd<=1;sd+=2){var m=t%S;if(Math.min(m,S-m)<20)continue;
    var h=(k*7+((t/30)|0)*3)%10,sp=h<5?0:h<8?1:2,o=k*S+sd*11.8,sc=.8+Math.random()*.4;add(sp,o,t,sc);add(sp,t,o,sc)}
  for(i=0;i<N;i++)for(j=0;j<N;j++)if(isPark(i,j))for(q=0;q<18;q++)
    add(Math.floor(Math.random()*3),i*S+R+8+Math.random()*(S-2*R-16),j*S+R+8+Math.random()*(S-2*R-16),1.1+Math.random()*.5);
  var o2=new THREE.Object3D();
  Object.keys(bk).forEach(function(key){var B=bk[key],im=new THREE.InstancedMesh(TG[B.sp],TMAT,B.L.length),sx=0,sz=0;
    B.L.forEach(function(p,n){o2.position.set(p[0],0,p[1]);o2.rotation.y=Math.random()*6.28;o2.scale.setScalar(p[2]);o2.updateMatrix();im.setMatrixAt(n,o2.matrix);sx+=p[0];sz+=p[1]});
    im.frustumCulled=false;im.castShadow=true;im.receiveShadow=true;im.userData.c=[sx/B.L.length,sz/B.L.length];scene.add(im);TCH.push(im)})})();
function treesStep(){var cx=cam.position.x,cz=cam.position.z;TCH.forEach(function(im){var d=Math.hypot(im.userData.c[0]-cx,im.userData.c[1]-cz);im.visible=d<640;im.castShadow=d<200})}
