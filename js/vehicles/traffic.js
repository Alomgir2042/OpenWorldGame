// js/vehicles/traffic.js — শহরের গাড়ি, বাস, সিএনজি
var TR=[],DIRS=[[0,1],[1,0],[0,-1],[-1,0]],MC={},GL=new THREE.MeshStandardMaterial({color:0x121c26,roughness:.1,metalness:.9}),BK=new THREE.MeshStandardMaterial({color:0x151515,roughness:.9});
function mat(c){return MC[c]||(MC[c]=new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.5}))}
function tb(g,w,h,d,x,y,z,m,sh){var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=!!sh;g.add(o)}
function mkTraffic(t){var g=new THREE.Group(),cols=[0x2a5db0,0xd8d8d8,0x2b2b2b,0xb53a2e,0x8a8f96,0xe3c14a,0x3c7d5a,0x7b4a9c];
  if(t.type=="bus"){var c=[0xb5322e,0x2a6bb0,0xe0a82e][Math.floor(Math.random()*3)];tb(g,2.5,2.5,9.5,0,1.75,0,mat(c),1);tb(g,2.54,.8,9.1,0,2.25,0,GL);tb(g,2.3,.3,9.2,0,.45,0,BK)}
  else if(t.type=="cng"){var gc=mat(0x2e8b57);tb(g,1.3,.8,2.6,0,.75,0,gc,1);tb(g,1.2,.9,1.6,0,1.45,.1,gc,1);tb(g,1.3,.1,2.2,0,1.95,0,BK,1);tb(g,1.1,.3,2.4,0,.3,0,BK)}
  else{var cc=mat(cols[Math.floor(Math.random()*cols.length)]);tb(g,1.9,.6,4.4,0,.65,0,cc,1);tb(g,1.7,.5,2.1,0,1.15,-.25,GL);tb(g,1.62,.06,1.9,0,1.42,-.25,cc,1);tb(g,1.8,.3,4.2,0,.3,0,BK)}
  var fz=t.L/2+.02,hx=t.type=="bus"?1:t.type=="cng"?.5:.6,hy=t.type=="bus"?1:.8;[-1,1].forEach(function(sx){tb(g,.4,.16,.08,sx*hx,hy,fz,HLM);tb(g,.4,.16,.08,sx*hx,hy,-fz,TLM)});
  return g}
function laneSet(t){var d=DIRS[t.d];if(d[0]==0)t.x=Math.round(t.x/S)*S+d[1]*3.5;else t.z=Math.round(t.z/S)*S-d[0]*3.5}
function spawnT(){var r=Math.random(),t={d:Math.floor(Math.random()*4),x:0,z:0,s:0,s0:8+Math.random()*6,wait:0,ig:0,a:0};
  t.type=r<.12?"bus":r<.38?"cng":"car";t.L=t.type=="bus"?9.5:t.type=="cng"?2.6:4.4;
  do{var g=Math.floor(Math.random()*(N+1))*S,q=Math.random()*W,dx=DIRS[t.d][0],dz=DIRS[t.d][1];
    if(dx==0){t.x=g+dz*3.5;t.z=q}else{t.z=g-dx*3.5;t.x=q}}while(Math.hypot(t.x-car.x,t.z-car.z)<50);
  t.s=t.s0;t.a=Math.atan2(dx,dz);t.m=mkTraffic(t);scene.add(t.m);TR.push(t)}
function trafficStep(dt){var i,j,t,u;
  for(i=0;i<TR.length;i++){t=TR[i];var dx=DIRS[t.d][0],dz=DIRS[t.d][1],tgt=t.s0;
    if(t.ig>0)t.ig-=dt;else{var best=99;
      for(j=-1;j<TR.length;j++){var ox,oz,r;
        if(j<0){if(mode=="car"){ox=car.x;oz=car.z;r=2.2}else{ox=foot.x;oz=foot.z;r=.5}}else{if(j==i)continue;u=TR[j];ox=u.x;oz=u.z;r=u.L/2}
        var rx=ox-t.x,rz=oz-t.z,f=rx*dx+rz*dz,l=rx*dz-rz*dx;
        if(f>0&&f<24&&Math.abs(l)<2.3){var gp=f-t.L/2-r;if(gp<best)best=gp}}
      if(best<18)tgt=Math.min(tgt,Math.max(0,(best-3)*.9))}
    var ax=dx==0?0:1,nl=ax==0?(dz>0?(Math.floor(t.z/S)+1)*S:Math.ceil(t.z/S)*S):(dx>0?(Math.floor(t.x/S)+1)*S:Math.ceil(t.x/S)*S),dl=ax==0?(dz>0?nl-t.z:t.z-nl):(dx>0?nl-t.x:t.x-nl);
    if(nl>=0&&nl<=W&&dl>.01){var st=sig(ax==0?Math.round(t.x/S):Math.round(nl/S),ax==0?Math.round(nl/S):Math.round(t.z/S),ax),fg=dl-17-t.L/2;
      if(st>0&&fg>(st==1?7:-1.5)&&fg<40)tgt=Math.min(tgt,Math.max(0,fg*.9))}
    t.s+=Math.max(-14*dt,Math.min(3.5*dt,tgt-t.s));
    if(t.s<.3&&tgt<.3)t.wait+=dt;else t.wait=0;if(t.wait>3.5){t.ig=3;t.wait=0}
    var ox0=t.x,oz0=t.z;t.x+=dx*t.s*dt;t.z+=dz*t.s*dt;
    if(dx==0){var k0=Math.floor(oz0/S),k1=Math.floor(t.z/S);
      if(k0!=k1&&Math.random()<.35){var iz=Math.max(k0,k1)*S;if(iz>=0&&iz<=W){t.d=Math.random()<.5?1:3;t.x=Math.round(t.x/S)*S;t.z=iz;laneSet(t)}}}
    else{var j0=Math.floor(ox0/S),j1=Math.floor(t.x/S);
      if(j0!=j1&&Math.random()<.35){var ix=Math.max(j0,j1)*S;if(ix>=0&&ix<=W){t.d=Math.random()<.5?0:2;t.z=Math.round(t.z/S)*S;t.x=ix;laneSet(t)}}}
    if(t.x<-R-40)t.x=W+R+40;if(t.x>W+R+40)t.x=-R-40;if(t.z<-R-40)t.z=W+R+40;if(t.z>W+R+40)t.z=-R-40;
    var ah=Math.atan2(DIRS[t.d][0],DIRS[t.d][1]);t.a+=Math.atan2(Math.sin(ah-t.a),Math.cos(ah-t.a))*Math.min(1,6*dt);
    t.m.position.set(t.x,0,t.z);t.m.rotation.y=t.a;
    if(mode=="car"){var ex=car.x-t.x,ez=car.z-t.z,d=Math.hypot(ex,ez),rr=2+(t.L<3?1.5:t.L/2*.85);
      if(d<rr&&d>.01){var nx=ex/d,nz=ez/d,vn=car.vx*nx+car.vz*nz;
        if(vn<0){car.vx-=1.5*vn*nx;car.vz-=1.5*vn*nz;shake=Math.max(shake,Math.min(1.2,-vn*.05))}
        var px=car.x+nx*(rr-d)*.5,pz=car.z+nz*(rr-d)*.5;if(!hit(px,pz,car.a)){car.x=px;car.z=pz}
        car.vx*=.97;car.vz*=.97;t.s*=.5}}
    else{var fx=foot.x-t.x,fz=foot.z-t.z,fl=fx*dx+fz*dz,fll=fx*dz-fz*dx;
      if(Math.abs(fl)<t.L/2+.5&&Math.abs(fll)<1.4){var fd=Math.hypot(fx,fz)||1,qx=foot.x+fx/fd*.5,qz=foot.z+fz/fd*.5;
        if(!solid(qx,qz)){foot.x=qx;foot.z=qz}if(t.s>2)hint("সাবধান! গাড়ি আসছে")}}}}
