// js/core/camera-view.js — ক্যামেরা অনুসরণ, ঘড়ি, ম্যাপের আপডেট
function angd(a){return Math.atan2(Math.sin(a),Math.cos(a))}
// ক্যামেরা থেকে চরিত্র পর্যন্ত পথে দালান/মাটি পড়লে কতটুকু পর্যন্ত খালি তা বের করে (0..1)
function camClip(tx,ty,tz,cx,cy,cz){for(var i=1;i<=14;i++){var f=i/14,x=tx+(cx-tx)*f,y=ty+(cy-ty)*f,z=tz+(cz-tz)*f;if(y<.35||(y<9&&solid(x,z)))return (i-1)/14}return 1}
function view(dt){var cr=mode=="car",X=cr?car.x:foot.x,Z=cr?car.z:foot.z,Aa=cr?car.a:foot.a,ab=cr?Math.abs(car.vf):Math.abs(foot.v),px,py,pz,lx,ly,lz,fo=cr?0:foot.y*.4-.55*foot.cr,ty=1.5+fo;
  if(cr){camA+=angd(Aa-camA)*Math.min(1,4*dt);
    if(!LK.on||performance.now()-LK.last>900){var fd=Math.exp(-3*dt);LK.cy*=fd;LK.cp*=fd;if(Math.abs(LK.cy)<.002)LK.cy=0;if(Math.abs(LK.cp)<.002)LK.cp=0}
    var ag=camA+LK.cy,dist=8.5*(CFG.dist/3.8)+ab*.06;px=X-Math.sin(ag)*dist;pz=Z-Math.cos(ag)*dist;py=3.3+ab*.012-LK.cp*6;lx=X+Math.sin(ag)*6;ly=1.5+LK.cp*5;lz=Z+Math.cos(ag)*6}
  else if(LK.on){camA=LK.yaw;var pt=LK.pitch,cp=Math.cos(pt);ty=1.55+fo;px=X-Math.sin(camA)*cp*CFG.dist;pz=Z-Math.cos(camA)*cp*CFG.dist;py=ty-Math.sin(pt)*CFG.dist;lx=X;ly=ty;lz=Z}
  else{camA+=angd(Aa-camA)*Math.min(1,6*dt);px=X-Math.sin(camA)*(CFG.dist+.5);pz=Z-Math.cos(camA)*(CFG.dist+.5);py=2.4+fo;lx=X+Math.sin(camA)*3;ly=1.5+fo;lz=Z+Math.cos(camA)*3}
  var cf=camClip(X,ty,Z,px,py,pz);if(cf<1){cf=Math.max(cf,.1);px=X+(px-X)*cf;py=ty+(py-ty)*cf;pz=Z+(pz-Z)*cf}
  if(py<.4)py=.4;
  cam.position.set(px+(Math.random()-.5)*shake,py+(Math.random()-.5)*shake,pz);cam.lookAt(lx,ly,lz);
  cam.fov=cr?CFG.fov+Math.min(ab,50)*.3:CFG.fov-4;cam.updateProjectionMatrix();SKY.position.copy(cam.position);treesStep();
  sun.position.set(X+SUNX,SUNY,Z+50);sun.target.position.set(X,0,Z);
  document.getElementById("kmh").textContent=bn(Math.round(ab*3.6));
  mx.clearRect(0,0,220,220);mx.drawImage(mbg,0,0);var m=220/(W+2*R),px=(X+R)*m,pz=(Z+R)*m;
  if(!cr){var cx=(car.x+R)*m,cz=(car.z+R)*m;mx.fillStyle="#fc0";mx.fillRect(cx-4,cz-4,8,8)}
  mx.fillStyle="#e22";mx.beginPath();mx.arc(px,pz,6,0,7);mx.fill();mx.strokeStyle="#e22";mx.lineWidth=3;mx.beginPath();mx.moveTo(px,pz);mx.lineTo(px+Math.sin(Aa)*16,pz+Math.cos(Aa)*16);mx.stroke()}
