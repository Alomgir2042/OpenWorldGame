// js/people/player-foot.js — হাঁটা, গাড়িতে ওঠা-নামা
var mode="car",foot={x:0,z:0,a:0,v:0,t:0,vx:0,vz:0},man=new THREE.Group(),legs=[],arms=[];
var knees=[],elbows=[];
(function(){var M=function(c,r){return new THREE.MeshStandardMaterial({color:c,roughness:r||.8})},SK=M(0xb07a56,.7),SH=M(0x2e6fb5),JN=M(0x2b3a55,.85),HR=M(0x111111,.6),SO=M(0x1a1a1a,.7);
  function cyl(rt,rb,h,m,par,x,y,z){var o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,12),m);o.position.set(x,y,z);o.castShadow=true;par.add(o);return o}
  function sph(r,m,par,x,y,z,sx,sy,sz){var o=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);o.position.set(x,y,z);o.scale.set(sx||1,sy||1,sz||1);o.castShadow=true;par.add(o);return o}
  cyl(.2,.17,.62,SH,man,0,1.15,0).scale.z=.62;sph(.1,SH,man,-.24,1.41,0);sph(.1,SH,man,.24,1.41,0);sph(.18,JN,man,0,.86,0,1,.55,.7);
  cyl(.055,.06,.14,SK,man,0,1.52,0);sph(.115,SK,man,0,1.66,0,1,1.18,1.05);sph(.122,HR,man,0,1.705,-.016,1,.95,1.06);
  sph(.015,HR,man,-.04,1.675,.105);sph(.015,HR,man,.04,1.675,.105);sph(.02,SK,man,0,1.645,.122);sph(.025,SK,man,-.115,1.66,0,.6,1,1);sph(.025,SK,man,.115,1.66,0,.6,1,1);
  [-1,1].forEach(function(s){
    var lg=new THREE.Group(),kn=new THREE.Group();lg.position.set(s*.1,.86,0);man.add(lg);
    cyl(.085,.065,.4,JN,lg,0,-.2,0);kn.position.set(0,-.4,0);lg.add(kn);sph(.066,JN,kn,0,0,0);cyl(.062,.045,.38,JN,kn,0,-.19,0);
    var sh=new THREE.Mesh(new THREE.BoxGeometry(.1,.07,.26),SO);sh.position.set(0,-.4,.05);sh.castShadow=true;kn.add(sh);
    legs.push(lg);knees.push(kn);
    var ar=new THREE.Group(),el=new THREE.Group();ar.position.set(s*.28,1.42,0);man.add(ar);
    cyl(.055,.048,.3,SH,ar,0,-.15,0);sph(.056,SH,ar,0,0,0);el.position.set(0,-.3,0);el.rotation.x=-.25;ar.add(el);
    sph(.045,SK,el,0,0,0);cyl(.043,.036,.27,SK,el,0,-.135,0);sph(.04,SK,el,0,-.29,0,1,1.2,.8);
    arms.push(ar);elbows.push(el)});
  man.visible=false;scene.add(man)})();
function hint(t){var e=document.getElementById("hl");e.textContent=t;e.style.opacity=1;t0=performance.now()}
function footStep(dt){
  var sprint=IN.sprint;
  if(LK.on){ // মাউস লক মোড: ক্যামেরার দিক ধরে চলা (W A S D), শরীর চলার দিকে ঘোরে
    var ix=(K.r?1:0)-(K.l?1:0),iz=(K.g?1:0)-(K.b?1:0),len=Math.hypot(ix,iz),yw=LK.yaw,tvx=0,tvz=0;
    if(len>0){var sp=(sprint?6.5:2.6)*(iz<0?.65:1);tvx=(Math.sin(yw)*iz-Math.cos(yw)*ix)/len*sp;tvz=(Math.cos(yw)*iz+Math.sin(yw)*ix)/len*sp}
    var kk=Math.min(1,10*dt);foot.vx+=(tvx-foot.vx)*kk;foot.vz+=(tvz-foot.vz)*kk;foot.v=Math.hypot(foot.vx,foot.vz);
    if(foot.v>.4){var ta=Math.atan2(foot.vx,foot.vz);foot.a+=Math.atan2(Math.sin(ta-foot.a),Math.cos(ta-foot.a))*Math.min(1,12*dt)}
  }else{ // সাধারণ মোড: আগের মতো (A D দিয়ে শরীর ঘোরানো)
    foot.a+=((K.l?1:0)-(K.r?1:0))*2.4*dt;
    var spd=(K.g?1:0)-(K.b?.5:0),tv=spd*(sprint?6.5:2.6);foot.v+=(tv-foot.v)*Math.min(1,10*dt);
    foot.vx=Math.sin(foot.a)*foot.v;foot.vz=Math.cos(foot.a)*foot.v}
  var nx=foot.x+foot.vx*dt,nz=foot.z+foot.vz*dt;
  function bl(x,z){return solid(x+.4,z+.4)||solid(x-.4,z+.4)||solid(x+.4,z-.4)||solid(x-.4,z-.4)||Math.hypot(x-car.x,z-car.z)<2.3}
  if(!bl(nx,nz)){foot.x=nx;foot.z=nz}else if(!bl(nx,foot.z))foot.x=nx;else if(!bl(foot.x,nz))foot.z=nz;
  foot.t+=Math.abs(foot.v)*dt*2.2;var sw=Math.sin(foot.t)*Math.min(1,Math.abs(foot.v)/2)*.7;
  legs[0].rotation.x=sw;legs[1].rotation.x=-sw;arms[0].rotation.x=-sw;arms[1].rotation.x=sw;knees[0].rotation.x=Math.max(0,sw)*1.2;knees[1].rotation.x=Math.max(0,-sw)*1.2;elbows[0].rotation.x=elbows[1].rotation.x=-.25-Math.abs(sw)*.5;
  man.position.set(foot.x,Math.abs(Math.sin(foot.t))*.04*Math.min(1,Math.abs(foot.v)/2),foot.z);man.rotation.y=foot.a;if(typeof humanAnim==="function")humanAnim();
  if(Math.hypot(foot.x-car.x,foot.z-car.z)<5)hint("F চাপুন (ফোনে 🚪): গাড়িতে উঠুন")}
function toggle(){
  if(mode=="car"){if(Math.hypot(car.vx,car.vz)>7){hint("আগে গাড়ি ধীর করুন");return}
    var L=[[Math.cos(car.a),-Math.sin(car.a)],[-Math.cos(car.a),Math.sin(car.a)]],ok=false;
    for(var i=0;i<2&&!ok;i++){var x=car.x+L[i][0]*2.7,z=car.z+L[i][1]*2.7;
      if(!solid(x+.5,z+.5)&&!solid(x-.5,z-.5)&&!solid(x+.5,z-.5)&&!solid(x-.5,z+.5)){foot.x=x;foot.z=z;ok=true}}
    if(!ok){hint("এখানে নামার জায়গা নেই");return}
    foot.a=car.a;foot.v=0;foot.vx=foot.vz=0;LK.yaw=camA;mode="foot";man.visible=true;man.position.set(foot.x,0,foot.z);hint("হাঁটুন: W A S D · দৌড়: Shift · মাউস দিয়ে ঘুরতে L চাপুন")}
  else if(Math.hypot(foot.x-car.x,foot.z-car.z)<5){mode="car";man.visible=false;foot.v=0;foot.vx=foot.vz=0;LK.cy=LK.cp=0}
  else hint("গাড়ির কাছে যান")}
