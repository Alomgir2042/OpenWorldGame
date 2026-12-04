// js/core/camera-view.js — ক্যামেরা অনুসরণ, ঘড়ি, ম্যাপের আপডেট
function view(dt){var cr=mode=="car",X=cr?car.x:foot.x,Z=cr?car.z:foot.z,Aa=cr?car.a:foot.a,ab=cr?Math.abs(car.vf):Math.abs(foot.v);
  var d=Math.atan2(Math.sin(Aa-camA),Math.cos(Aa-camA));camA+=d*Math.min(1,(cr?4:6)*dt);
  var dist=cr?8.5+ab*.06:4.3,hh=cr?3.3+ab*.012:2.4,lk=cr?6:3;
  cam.position.set(X-Math.sin(camA)*dist+(Math.random()-.5)*shake,hh+(Math.random()-.5)*shake,Z-Math.cos(camA)*dist);
  cam.lookAt(X+Math.sin(camA)*lk,1.5,Z+Math.cos(camA)*lk);
  cam.fov=cr?62+Math.min(ab,50)*.3:58;cam.updateProjectionMatrix();SKY.position.copy(cam.position);treesStep();
  sun.position.set(X+SUNX,SUNY,Z+50);sun.target.position.set(X,0,Z);
  document.getElementById("kmh").textContent=bn(Math.round(ab*3.6));
  mx.clearRect(0,0,220,220);mx.drawImage(mbg,0,0);var m=220/(W+2*R),px=(X+R)*m,pz=(Z+R)*m;
  if(!cr){var cx=(car.x+R)*m,cz=(car.z+R)*m;mx.fillStyle="#fc0";mx.fillRect(cx-4,cz-4,8,8)}
  mx.fillStyle="#e22";mx.beginPath();mx.arc(px,pz,6,0,7);mx.fill();mx.strokeStyle="#e22";mx.lineWidth=3;mx.beginPath();mx.moveTo(px,pz);mx.lineTo(px+Math.sin(Aa)*16,pz+Math.cos(Aa)*16);mx.stroke()}
