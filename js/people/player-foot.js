// js/people/player-foot.js — হাঁটা, গাড়িতে ওঠা-নামা
var mode="car",foot={x:0,z:0,a:0,v:0,t:0,vx:0,vz:0,y:0,vy:0,cr:0,ls:0,jb:0,turn:false,tw:false,st:""},man=new THREE.Group(),legs=[],arms=[];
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
var STN={idle:"দাঁড়ানো",walk:"হাঁটা",run:"দৌড়",sprint:"দ্রুত দৌড়",jump:"লাফ",fall:"পড়ছে",land:"নামা",crouch:"বসা",cwalk:"বসে হাঁটা",turn:"ঘোরা"};
function footJump(){if(mode=="foot")foot.jb=.15}
function footStep(dt){
  var gr=foot.y<=.001&&foot.vy<=0;
  foot.cr+=((IN.crouch?1:0)-foot.cr)*Math.min(1,10*dt);
  if(foot.jb>0){foot.jb-=dt;if(gr&&foot.ls<=0){IN.crouch=false;foot.vy=6.2;foot.y=.002;foot.jb=0;gr=false}} // লাফ (সামান্য আগে চাপলেও কাজ করে)
  if(!gr){foot.vy-=20*dt;foot.y+=foot.vy*dt;if(foot.y<=0){var hv=-foot.vy;foot.y=0;foot.vy=0;gr=true;if(hv>3)foot.ls=Math.min(.45,.12+hv*.025)}} // মাধ্যাকর্ষণ ও নামা
  if(foot.ls>0)foot.ls-=dt;
  var sprint=IN.sprint&&!IN.crouch,base=IN.crouch?1.4:(sprint?6.5:2.6)*1,slow=foot.ls>0?.5:1,ak=Math.min(1,(gr?10:2.2)*dt);
  if(LK.on){ // মাউস লক মোড: ক্যামেরার দিক ধরে চলা, শরীর চলার দিকে ঘোরে
    var ix=(K.r?1:0)-(K.l?1:0),iz=((K.g||IN.auto)?1:0)-(K.b?1:0),len=Math.hypot(ix,iz),yw=LK.yaw,tvx=0,tvz=0;
    if(len>0){var sp=base*slow*(iz<0?.65:1);tvx=(Math.sin(yw)*iz-Math.cos(yw)*ix)/len*sp;tvz=(Math.cos(yw)*iz+Math.sin(yw)*ix)/len*sp}
    foot.vx+=(tvx-foot.vx)*ak;foot.vz+=(tvz-foot.vz)*ak;foot.v=Math.hypot(foot.vx,foot.vz);
    if(foot.v>.4&&gr){var ta=Math.atan2(foot.vx,foot.vz);foot.a+=Math.atan2(Math.sin(ta-foot.a),Math.cos(ta-foot.a))*Math.min(1,12*dt)}
  }else{ // সাধারণ মোড: A D দিয়ে শরীর ঘোরানো
    foot.a+=((K.l?1:0)-(K.r?1:0))*2.4*dt;
    var spd=((K.g||IN.auto)?1:0)-(K.b?.5:0),tv=spd*base*slow;foot.v+=(tv-foot.v)*ak;
    foot.vx=Math.sin(foot.a)*foot.v;foot.vz=Math.cos(foot.a)*foot.v}
  // জায়গায় দাঁড়িয়ে ঘোরা
  foot.turn=false;
  if(gr&&foot.v<.4){
    if(LK.on){var dY=Math.atan2(Math.sin(LK.yaw-foot.a),Math.cos(LK.yaw-foot.a));
      if(Math.abs(dY)>1.1||foot.tw){foot.tw=Math.abs(dY)>.12;foot.a+=Math.sign(dY)*Math.min(Math.abs(dY),3.2*dt);foot.turn=foot.tw}}
    else if(K.l||K.r)foot.turn=true}else foot.tw=false;
  var nx=foot.x+foot.vx*dt,nz=foot.z+foot.vz*dt;
  function bl(x,z){return solid(x+.4,z+.4)||solid(x-.4,z+.4)||solid(x+.4,z-.4)||solid(x-.4,z-.4)||Math.hypot(x-car.x,z-car.z)<2.3}
  if(!bl(nx,nz)){foot.x=nx;foot.z=nz}else if(!bl(nx,foot.z))foot.x=nx;else if(!bl(foot.x,nz))foot.z=nz;
  foot.t+=Math.abs(foot.v)*dt*2.2+(foot.turn?3.2*dt:0);
  var sw=Math.sin(foot.t)*Math.min(1,Math.abs(foot.v)/2)*.7;
  legs[0].rotation.x=sw;legs[1].rotation.x=-sw;arms[0].rotation.x=-sw;arms[1].rotation.x=sw;knees[0].rotation.x=Math.max(0,sw)*1.2;knees[1].rotation.x=Math.max(0,-sw)*1.2;elbows[0].rotation.x=elbows[1].rotation.x=-.25-Math.abs(sw)*.5;
  man.position.set(foot.x,foot.y+(gr?Math.abs(Math.sin(foot.t))*.04*Math.min(1,Math.abs(foot.v)/2):0),foot.z);man.rotation.y=foot.a;
  if(typeof HM==="undefined"||!HM.ok)man.scale.y=1-.3*foot.cr;
  if(typeof humanAnim==="function")humanAnim(dt);
  var st;if(!gr)st=foot.vy>0?"jump":"fall";else if(foot.ls>0)st="land";else if(foot.v>.4)st=IN.crouch?"cwalk":(foot.v>5.5?"sprint":foot.v>3?"run":"walk");else st=foot.turn?"turn":(IN.crouch?"crouch":"idle");
  if(st!==foot.st){foot.st=st;var el=document.getElementById("stt");if(el)el.textContent=STN[st]}
  if(Math.hypot(foot.x-car.x,foot.z-car.z)<5)hint("F চাপুন (ফোনে 🚪): গাড়িতে উঠুন")}
function toggle(){
  if(mode=="car"){if(Math.hypot(car.vx,car.vz)>7){hint("আগে গাড়ি ধীর করুন");return}
    var L=[[Math.cos(car.a),-Math.sin(car.a)],[-Math.cos(car.a),Math.sin(car.a)]],ok=false;
    for(var i=0;i<2&&!ok;i++){var x=car.x+L[i][0]*2.7,z=car.z+L[i][1]*2.7;
      if(!solid(x+.5,z+.5)&&!solid(x-.5,z-.5)&&!solid(x+.5,z-.5)&&!solid(x-.5,z+.5)){foot.x=x;foot.z=z;ok=true}}
    if(!ok){hint("এখানে নামার জায়গা নেই");return}
    foot.a=car.a;foot.v=0;foot.vx=foot.vz=0;foot.y=0;foot.vy=0;foot.cr=0;foot.ls=0;IN.crouch=false;LK.yaw=camA;mode="foot";man.visible=true;man.position.set(foot.x,0,foot.z);hint("হাঁটুন: W A S D · দৌড়: Shift · মাউস দিয়ে ঘুরতে L চাপুন")}
  else if(Math.hypot(foot.x-car.x,foot.z-car.z)<5){mode="car";man.visible=false;foot.v=0;foot.vx=foot.vz=0;LK.cy=LK.cp=0;foot.st="";man.scale.y=1;var e2=document.getElementById("stt");if(e2)e2.textContent=""}
  else hint("গাড়ির কাছে যান")}
