// js/main.js — মূল লুপ
function step(dt){if(mode=="car")carStep(dt,K);else{carStep(dt,{h:1});footStep(dt)}envStep(dt);reflectStep(dt);trafficStep(dt);pedStep(dt);view(dt);lightSnap()}

for(var ti=0;ti<46;ti++)spawnT();


var last=performance.now(),t0=last;
var lastDraw=0;
function loop(t){if(CFG.fps&&t-lastDraw<1000/CFG.fps-2){requestAnimationFrame(loop);return}lastDraw=t;var dt=Math.min((t-last)/1000,.05);last=t;if(!PAUSE.on)step(dt);
  if(t-t0>9000)document.getElementById("hl").style.opacity=0;
  renderFrame(dt);selfCheck();requestAnimationFrame(loop)}
reflectInit();
loadAllModels();
requestAnimationFrame(loop);
