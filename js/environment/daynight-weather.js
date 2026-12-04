// js/environment/daynight-weather.js — দিন-রাত, বৃষ্টি, আকাশ ও কুয়াশার হালনাগাদ
var RC=1200,rx=[],ry=[],rz=[],rpos=new Float32Array(RC*6),rain;
(function(){for(var i=0;i<RC;i++){rx.push(Math.random()*50-25);ry.push(Math.random()*28);rz.push(Math.random()*50-25)}
  var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.BufferAttribute(rpos,3));
  rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8c8d8,transparent:true,opacity:0}));rain.frustumCulled=false;rain.visible=false;scene.add(rain)})();
function envStep(dt){clk+=dt;tod=(tod+dt/10)%24;rainK+=((rainOn?1:0)-rainK)*Math.min(1,.6*dt);
  var ang=(tod-6)/12*Math.PI,el=Math.sin(ang),dk=Math.max(0,Math.min(1,(el+.1)/.35)),nk=1-dk,w=dk>0?Math.max(0,1-Math.abs(el)/.3):0;
  SC.setRGB(.03+.63*dk,.05+.75*dk,.12+.81*dk);if(w>0)SC.lerp(WC,w*.55);
  if(rainK>.01){var g2=.25+.75*dk;GC.setRGB(.5*g2,.54*g2,.58*g2);SC.lerp(GC,rainK*.75)}
  scene.background.copy(SC);scene.fog.color.copy(SC);scene.fog.near=(120-80*rainK-35*w)*FOGK;scene.fog.far=(650-330*rainK-130*w)*FOGK;
  SUNX=Math.cos(ang)*(el<0?-90:90);SUNY=LIGHT.minElev+Math.abs(el)*(LIGHT.maxElev-LIGHT.minElev);lightStep(el,dk,w,nk);
  
  
  LAMP.color.setRGB(.45+.55*nk,.45+.45*nk,.45+.2*nk);HLM.color.setRGB(.55+.45*nk,.55+.42*nk,.45+.3*nk);
  BMAT.emissive.setRGB(nk*.9,nk*.8,nk*.55);var ei=.15+.85*dk;PAINT.envMapIntensity=ei;GLASS.envMapIntensity=ei;HEADM.emissiveIntensity=.6+1.8*nk;var su=SKY.material.uniforms;su.hor.value.copy(SC);su.top.value.setRGB(.01+.24*dk,.02+.48*dk,.06+.84*dk);if(w>0)su.top.value.lerp(DUSK,w*.45);if(rainK>.01)su.top.value.lerp(GC,rainK*.75);su.sd.value.set(SUNX,SUNY,50).normalize();su.sc.value.copy(sun.color);su.nk.value=nk*(1-rainK*.8);su.tm.value=clk;su.cov.value=.46+.08*Math.sin(clk*.004)+.4*rainK;su.cdk.value=rainK;su.wg.value=w*(1-.6*rainK);su.cq.value=CLOUDQ;
  GMAT.roughness=.95-.6*rainK;GMAT.color.setRGB(1-.35*rainK,1-.35*rainK,1-.3*rainK);
  HL.forEach(function(l){l.intensity=Math.min(1,nk+rainK*.4*dk)*2.5});
  var tk=Math.floor(clk*2);
  if(tk!=lastTk){lastTk=tk;LH.forEach(function(h,i){LHM.setColorAt(i,CC.setHex(SIGC[sig(h[0],h[1],h[2])]))});LHM.instanceColor.needsUpdate=true;
    var hh=Math.floor(tod),mm=Math.floor((tod%1)*60);
    document.getElementById("hp").textContent="ধাপ ১৬ · 🕒 "+bn(("0"+hh).slice(-2))+":"+bn(("0"+mm).slice(-2))+(rainOn?" · ☔":"")}
  rain.visible=rainK>.02;
  if(rain.visible){rain.material.opacity=rainK*.45;var cp=cam.position;
    for(var i=0;i<RC;i++){ry[i]-=24*dt;if(ry[i]<0){ry[i]+=28;rx[i]=Math.random()*50-25;rz[i]=Math.random()*50-25}
      var x0=cp.x+rx[i],y0=cp.y+ry[i]-6,z0=cp.z+rz[i];rpos.set([x0,y0,z0,x0,y0+.9,z0],i*6)}
    rain.geometry.attributes.position.needsUpdate=true}}
