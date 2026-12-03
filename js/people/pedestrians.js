// js/people/pedestrians.js — ফুটপাতের মানুষ
var PD=[],PN=90,LP=S-21,PIM=[],PM4=new THREE.Matrix4(),PT=new THREE.Matrix4(),PR=new THREE.Matrix4(),PB=new THREE.Matrix4(),PV=new THREE.Vector3();
(function(){var defs=[0,1,2,3,4,5],PG=humanParts(),mt=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,vertexColors:true});
  defs.forEach(function(d,i){var g=PG[i];
    var im=new THREE.InstancedMesh(g,mt,PN);im.castShadow=true;im.frustumCulled=false;scene.add(im);PIM.push(im)});
  var skin=[0xd9a577,0xc68642,0xa86e42,0xe3b58a],shirt=[0xb83a3a,0x2e6fb5,0xf0f0f0,0x3c8d5a,0xe0b030,0x6a4c93,0x222222,0xd97f2b,0x8fb8d8,0xc47aa0],pant=[0x222233,0x2f4a7a,0x6b5a45,0x111111,0x4a4a4a];
  function pk(a){return a[Math.floor(Math.random()*a.length)]}
  for(var i=0;i<PN;i++){var p={bi:Math.floor(Math.random()*N),bj:Math.floor(Math.random()*N),s:Math.random()*4*LP,dir:Math.random()<.5?1:-1,v:1.1+Math.random()*.5,off:Math.random()*1.6-.8,sc:.92+Math.random()*.16,wait:0,lie:0,flee:0,ph:Math.random()*6,h:0},sk=pk(skin),sh=pk(shirt);
    PD.push(p);PIM[0].setColorAt(i,new THREE.Color(sh));PIM[1].setColorAt(i,new THREE.Color(sk));
    var pc=new THREE.Color(pk(pant));PIM[2].setColorAt(i,pc);PIM[3].setColorAt(i,pc);
    var ac=new THREE.Color(Math.random()<.5?sh:sk);PIM[4].setColorAt(i,ac);PIM[5].setColorAt(i,ac)}
  PIM.forEach(function(m){m.instanceColor.needsUpdate=true})})();
function pp(p,s){s=((s%(4*LP))+4*LP)%(4*LP);var k=Math.floor(s/LP),u=s-k*LP,x0=p.bi*S+10.5,x1=x0+LP,z0=p.bj*S+10.5,z1=z0+LP,x,z,hx,hz;
  if(k==0){x=x0+u;z=z0;hx=1;hz=0}else if(k==1){x=x1;z=z0+u;hx=0;hz=1}else if(k==2){x=x1-u;z=z1;hx=-1;hz=0}else{x=x0;z=z1-u;hx=0;hz=-1}
  return [x+hz*p.off,z-hx*p.off,hx,hz]}
function put(i,k,px,py,pz,sw){PT.makeTranslation(px,py,pz);PM4.copy(PB).multiply(PT);if(sw){PR.makeRotationX(sw);PM4.multiply(PR)}PIM[k].setMatrixAt(i,PM4)}
function pedStep(dt){var cs=mode=="car"?Math.hypot(car.vx,car.vz):0;
  for(var i=0;i<PN;i++){var p=PD[i];
    if(p.lie>0){p.lie-=dt;if(p.lie<=0)p.flee=3}
    if(p.flee>0)p.flee-=dt;
    var cp=pp(p,p.s),d=mode=="car"?Math.hypot(cp[0]-car.x,cp[1]-car.z):99;
    if(p.lie<=0){
      if(d<6&&cs>4&&p.flee<=0){var a1=pp(p,p.s+1),a2=pp(p,p.s-1);p.dir=Math.hypot(a1[0]-car.x,a1[1]-car.z)>Math.hypot(a2[0]-car.x,a2[1]-car.z)?1:-1;p.flee=3}
      if(d<2.2&&cs>3){p.lie=2.5;car.vx*=.85;car.vz*=.85;hint("সাবধান! রাস্তার মানুষকে বাঁচিয়ে চালান")}}
    var sp=0;
    if(p.lie<=0){if(p.wait>0)p.wait-=dt;else{sp=p.flee>0?4.2:p.v;if(Math.random()<.1*dt)p.wait=2+Math.random()*5;if(Math.random()<.02*dt)p.dir*=-1}}
    p.s+=p.dir*sp*dt;p.ph+=sp*dt*2.6;
    cp=pp(p,p.s);var ah=Math.atan2(cp[2]*p.dir,cp[3]*p.dir);p.h+=Math.atan2(Math.sin(ah-p.h),Math.cos(ah-p.h))*Math.min(1,10*dt);
    PB.makeRotationY(p.h);if(p.lie>0){PR.makeRotationX(-1.5);PB.multiply(PR)}
    PB.scale(PV.set(p.sc,p.sc,p.sc));PB.setPosition(cp[0],p.lie>0?.25:0,cp[1]);
    var sw=Math.sin(p.ph)*.6*Math.min(1,sp/1.2);
    put(i,0,0,1.14,0);put(i,1,0,1.65,0);put(i,2,-.11,.82,0,sw);put(i,3,.11,.82,0,-sw);put(i,4,-.28,1.42,0,-sw);put(i,5,.28,1.42,0,sw)}
  PIM.forEach(function(m){m.instanceMatrix.needsUpdate=true})}
