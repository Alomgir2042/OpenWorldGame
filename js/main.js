// js/main.js — মূল লুপ
function step(dt){if(mode=="car")carStep(dt,K);else{carStep(dt,{h:1});footStep(dt)}envStep(dt);reflectStep(dt);trafficStep(dt);pedStep(dt);modelStep(dt);view(dt);lightSnap()}

for(var ti=0;ti<46;ti++)spawnT();


var last=performance.now(),t0=last;
function loop(t){var dt=Math.min((t-last)/1000,.05);last=t;step(dt);
  if(t-t0>9000)document.getElementById("hl").style.opacity=0;
  renderFrame(dt);requestAnimationFrame(loop)}
reflectInit();
loadAllModels();
requestAnimationFrame(loop);
