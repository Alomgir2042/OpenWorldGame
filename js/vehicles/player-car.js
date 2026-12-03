// js/vehicles/player-car.js — আপনার গাড়ির চলার হিসাব
// simulation
var car,camA=0,shake=0,vis=0,roll=0;
function reset(){car={x:W/2,z:W/2,a:0,vx:0,vz:0,st:0};mode="car";if(typeof man!=="undefined"&&man)man.visible=false}reset();
function carStep(dt,I){
  var fx=Math.sin(car.a),fz=Math.cos(car.a),vf=car.vx*fx+car.vz*fz;
  var tg=(I.r?1:0)-(I.l?1:0),maxS=.55/(1+Math.pow(vf/8,2));
  car.st+=(tg*maxS-car.st)*Math.min(1,9*dt);vis+=(tg*.5-vis)*Math.min(1,10*dt);
  var na=car.a-car.st*vf/2.8*dt*(I.h?1.6:1);if(!hit(car.x,car.z,na))car.a=na;else vf*=.9;
  fx=Math.sin(car.a);fz=Math.cos(car.a);var lx=Math.cos(car.a),lz=-Math.sin(car.a);
  vf=car.vx*fx+car.vz*fz;var vl=car.vx*lx+car.vz*lz;
  if(I.g){vf+=(vf<0?26:15*(1-vf/50))*dt}
  if(I.b){if(vf>.5)vf-=26*dt;else vf=Math.max(vf-8*dt,-12)}
  vf-=(.003*vf*Math.abs(vf)+(Math.abs(vf)>.1?.25*Math.sign(vf):0))*dt;
  if(!I.g&&!I.b&&Math.abs(vf)<.6)vf*=Math.exp(-4*dt);
  vl*=Math.exp(-(I.h?1.5:9-2.8*rainK)*dt);if(I.h)vf*=Math.exp(-.6*dt);
  car.vx=vf*fx+vl*lx;car.vz=vf*fz+vl*lz;
  var nx=car.x+car.vx*dt,nz=car.z+car.vz*dt,sp=Math.hypot(car.vx,car.vz);
  if(!hit(nx,nz,car.a)){car.x=nx;car.z=nz}
  else if(!hit(nx,car.z,car.a)){car.x=nx;car.vz*=-.25;car.vx*=.8;shake=Math.max(shake,sp*.03)}
  else if(!hit(car.x,nz,car.a)){car.z=nz;car.vx*=-.25;car.vz*=.8;shake=Math.max(shake,sp*.03)}
  else{car.vx*=-.3;car.vz*=-.3;shake=Math.max(shake,sp*.04)}
  shake*=Math.exp(-6*dt);TAILM.emissiveIntensity=(I.b||I.h)?2.4:.5;
  roll+=((-Math.max(-.07,Math.min(.07,car.st*vf*.01)))-roll)*Math.min(1,6*dt);
  carG.position.set(car.x,0,car.z);carG.rotation.set(0,car.a,roll);
  wheels.forEach(function(w){w.s.rotation.x+=vf*dt/.36;if(w.f)w.p.rotation.y=-vis});
  car.vf=vf}
