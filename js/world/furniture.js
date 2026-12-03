// js/world/furniture.js — ট্রাফিক বাতি, জেব্রা ক্রসিং, বাতিস্তম্ভ, গাছ
function sig(gx,gz,ax){var t=(clk+((gx*7+gz*3)%4)*6)%24,u=ax?(t+12)%24:t;return u<10?0:u<12?1:2}
function inst(geo,mt,L,cast,col){var im=new THREE.InstancedMesh(geo,mt,L.length),o=new THREE.Object3D();
  L.forEach(function(p,i){o.position.set(p[0],p[1],p[2]);o.scale.set(p[3]||1,p[3]||1,p[3]||1);o.updateMatrix();im.setMatrixAt(i,o.matrix);if(col)im.setColorAt(i,CC.setHex(p[4]))});
  im.castShadow=!!cast;im.frustumCulled=false;if(col)im.instanceColor.needsUpdate=true;scene.add(im);return im}
(function(){var P=[],H=[],ZA=[],XA=[],LP=[],LHd=[],TK=[],TF=[],gx,gz,k,t,s,sx,sz,sd,GR=[0x2f6b2f,0x3f7f3a,0x4f8f45,0x2b5a35];
  for(gx=0;gx<=N;gx++)for(gz=0;gz<=N;gz++){
    for(sx=-1;sx<=1;sx+=2)for(sz=-1;sz<=1;sz+=2){P.push([gx*S+sx*11,2.5,gz*S+sz*11]);H.push([gx*S+sx*11,5.3,gz*S+sz*11,1,0x777777]);LH.push([gx,gz,sx*sz>0?0:1])}
    for(s=-1;s<=1;s+=2){var cz=gz*S+s*15.5,cx=gx*S+s*15.5;
      for(k=-8;k<=8.01;k+=1.6){if(cz>=0&&cz<=W)ZA.push([gx*S+k,.04,cz]);if(cx>=0&&cx<=W)XA.push([cx,.04,gz*S+k])}}}
  inst(new THREE.BoxGeometry(.25,5,.25),new THREE.MeshStandardMaterial({color:0x2a2a2a}),P,false,false);
  LHM=inst(new THREE.BoxGeometry(.6,.6,.6),new THREE.MeshBasicMaterial({color:0xffffff}),H,false,true);
  var wm=new THREE.MeshStandardMaterial({color:0xe8e8e0,roughness:.8});
  inst(new THREE.BoxGeometry(.7,.03,3),wm,ZA,false,false);inst(new THREE.BoxGeometry(3,.03,.7),wm,XA,false,false);
  for(k=0;k<=N;k++)for(t=0;t<=W;t+=30)for(sd=-1;sd<=1;sd+=2){var m=t%S,o=k*S+sd*10.7;
    if(Math.min(m,S-m)>17){LP.push([o,3.3,t],[t,3.3,o]);LHd.push([o,6.7,t],[t,6.7,o])}
  }
  inst(new THREE.BoxGeometry(.18,6.6,.18),new THREE.MeshStandardMaterial({color:0x3a3a3a}),LP,false,false);
  inst(new THREE.BoxGeometry(.5,.22,.5),LAMP,LHd,false,false);
  [-.6,.6].forEach(function(x){var sl=new THREE.SpotLight(0xfff0cc,0,70,.5,.6,1.2),tg=new THREE.Object3D();sl.position.set(x,.8,2);tg.position.set(x*.5,0,22);carG.add(sl,tg);sl.target=tg;HL.push(sl)})})();
