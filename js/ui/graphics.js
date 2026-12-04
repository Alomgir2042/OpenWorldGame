// js/ui/graphics.js — Graphics Settings: নিম্ন / মাঝারি / উচ্চ / আল্ট্রা
// প্রতিটি মোড বদলায়: ছায়া, টেক্সচার, আলো, রেন্ডার, ইফেক্ট ও বাস্তব মডেলের সংখ্যা (গাড়ি/মানুষ)। ⚙ বাটন বা G চাপলে প্যানেল খোলে।
// পছন্দ ব্রাউজারে (localStorage) জমা থাকে। প্রথমবার: মোবাইল → নিম্ন, কম্পিউটার → উচ্চ।
var GQ={
  low:{bn:"নিম্ন",en:"Low",pr:.75,fog:.65,sh:1024,shr:50,tex:{facade:256,detail:256,pave:128,flake:128,anis:2},rg:12,hl:false,rain:400,cloud:2,glb:0,npc:0,
    fx:{grade:false,bloom:false,ssao:false,aa:"none",mblur:false}},
  medium:{bn:"মাঝারি",en:"Medium",pr:1,fog:.85,sh:2048,shr:70,tex:{facade:512,detail:512,pave:256,flake:256,anis:4},rg:4,hl:true,rain:800,cloud:3,glb:14,npc:4,
    fx:{grade:true,bloom:false,ssao:false,aa:"fxaa",mblur:false}},
  high:{bn:"উচ্চ",en:"High",pr:1.5,fog:1,sh:4096,shr:70,tex:{facade:1024,detail:512,pave:256,flake:256,anis:8},rg:2.5,hl:true,rain:1200,cloud:4,glb:30,npc:8,
    fx:{grade:true,bloom:true,ssao:false,aa:"fxaa",mblur:false}},
  ultra:{bn:"আল্ট্রা",en:"Ultra",pr:2,fog:1.15,sh:4096,shr:90,tex:{facade:2048,detail:1024,pave:512,flake:512,anis:16},rg:1.5,hl:true,rain:1200,cloud:5,glb:46,npc:12,
    fx:{grade:true,bloom:true,ssao:true,aa:"msaa",mblur:true}}};
var GFX={cur:"",tex:null,key:"dhaka3d.gfx"};
function gfxStart(){var s=null;try{s=localStorage.getItem(GFX.key)}catch(e){}return GQ[s]?s:(BIG?"high":"low")}
// মোবাইলে বড় টেক্সচার/ছায়া সীমিত
function gfxTex(q){var t=q.tex;if(!BIG&&t.facade>1024)t={facade:1024,detail:512,pave:256,flake:256,anis:Math.min(t.anis,8)};return t}
function gfxRows(q){var C=fxCaps(),t=gfxTex(q),f=q.fx,aa=f.aa==="msaa"?(C.msaa?"MSAA ×৪":"FXAA"):f.aa==="fxaa"?"FXAA":"নেই",e=[];
  function on(flag,name,ok){if(flag)e.push(ok?name:name+" (লোড হয়নি)")}
  on(f.grade,"রং-সমন্বয়",C.fx);on(f.bloom,"ব্লুম",C.bloom);on(f.ssao,"অ্যাম্বিয়েন্ট অক্লুশন",C.ssao);on(f.mblur,"গতির ঝাপসা",C.fx);
  return {sh:Math.min(q.sh,BIG?4096:2048)+"px ছায়া · পরিসর "+q.shr+" মি",
    tex:"দালান "+t.facade+"px · রাস্তা "+t.detail+"px · অ্যানিসো ×"+t.anis,
    lt:"প্রতিফলন "+q.rg+" সে. পরপর · হেডলাইটের আলো "+(q.hl?"চালু":"বন্ধ"),
    rd:"রেজোলিউশন ×"+q.pr+" · দৃশ্যদূরত্ব "+Math.round(q.fog*100)+"% · AA: "+aa,
    fx:(e.length?e.join(", ")+" · ":"")+"মেঘ "+q.cloud+" স্তর · বৃষ্টি "+q.rain,
    md:"বাস্তব শহরের গাড়ি "+q.glb+"টি · কাছের বাস্তব মানুষ "+q.npc+"জন"}}
function gfxApply(name,init){
  var q=GQ[name];if(!q)return;GFX.cur=name;
  // রেন্ডার: রেজোলিউশন, দৃশ্যদূরত্ব
  ren.setPixelRatio(Math.min(window.devicePixelRatio||1,q.pr));rsz();if(FX.composer)fxResize();FOGK=q.fog;CLOUDQ=q.cloud;
  // ছায়া: ম্যাপের মাপ ও পরিসর (পরিসর ছোট = বেশি ধারালো)
  var sz=Math.min(q.sh,BIG?4096:2048);sun.shadow.mapSize.set(sz,sz);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
  shc.left=shc.bottom=-q.shr;shc.right=shc.top=q.shr;shc.updateProjectionMatrix();
  // আলো: প্রতিফলন-ম্যাপ হালনাগাদের ব্যবধান, হেডলাইটের স্পটলাইট
  REFL_GAP=q.rg;HL.forEach(function(l){l.visible=q.hl});
  // ইফেক্ট: post-processing, বৃষ্টির ফোঁটা (মেঘের মান CLOUDQ-তে)
  RC=q.rain;rain.geometry.setDrawRange(0,RC*2);fxConfigure(q.fx);
  // মডেল: বাস্তব শহুরে গাড়ি ও কাছের মানুষের সংখ্যা (বেশি হলে ভারী)
  GFXM.glb=q.glb;GFXM.npc=q.npc;swapTraffic();npcSync();
  // টেক্সচার: ভারী, তাই বদলালে প্যানেলে খবর দেখিয়ে একটু পরে বানাই
  var t=gfxTex(q),key=JSON.stringify(t);
  if(GFX.tex!==key){GFX.tex=key;
    if(init)setTextureQuality(t);
    else{gfxNote("টেক্সচার তৈরি হচ্ছে…");setTimeout(function(){setTextureQuality(t);gfxNote("")},60)}}
  try{localStorage.setItem(GFX.key,name)}catch(e){}
  gfxPaint()}
// ---------- UI ----------
function gfxNote(s){var n=document.getElementById("g_note");if(n)n.textContent=s}
function gfxPaint(){var q=GQ[GFX.cur],r=gfxRows(q),i;
  document.querySelectorAll("#gp .gm button").forEach(function(b){b.classList.toggle("on",b.dataset.q===GFX.cur)});
  ["sh","tex","lt","rd","fx","md"].forEach(function(k){var e=document.getElementById("g_"+k);if(e)e.textContent=r[k]})}
function gfxToggle(show){var p=document.getElementById("gp");if(!p)return;p.hidden=show===undefined?!p.hidden:!show;if(!p.hidden)gfxPaint()}
function gfxBuildUI(){
  var p=document.createElement("div");p.id="gp";p.hidden=true;
  p.innerHTML='<div class="gbox"><div class="gh"><b>⚙ গ্রাফিক্স সেটিংস</b><button id="gx" aria-label="বন্ধ">✕</button></div>'+
    '<div class="gm">'+["low","medium","high","ultra"].map(function(k){return '<button data-q="'+k+'">'+GQ[k].bn+'<small>'+GQ[k].en+'</small></button>'}).join("")+'</div>'+
    '<ul class="gl"><li><b>ছায়া</b><span id="g_sh"></span></li><li><b>টেক্সচার</b><span id="g_tex"></span></li><li><b>আলো</b><span id="g_lt"></span></li>'+
    '<li><b>রেন্ডার</b><span id="g_rd"></span></li><li><b>ইফেক্ট</b><span id="g_fx"></span></li><li><b>মডেল</b><span id="g_md"></span></li></ul>'+
    '<div class="gf">FPS: <b id="g_fps">–</b> <span id="g_note"></span></div><div class="gt">কম FPS হলে নিচের মোড বেছে নিন। বন্ধ করতে G বা Esc।</div>'+
    '<div class="gt">মডেল: গাড়ি — Daniel Zhabotinsky, মানুষ — Saitam (CC BY 4.0, Sketchfab)। বিস্তারিত CREDITS.md-এ।</div></div>';
  document.body.appendChild(p);
  p.addEventListener("pointerdown",function(e){if(e.target===p)gfxToggle(false)});
  document.getElementById("gx").addEventListener("click",function(){gfxToggle(false)});
  p.querySelectorAll(".gm button").forEach(function(b){b.addEventListener("click",function(){gfxApply(b.dataset.q,false)})});
  var tb=document.getElementById("tb");if(tb){var g=document.createElement("button");g.id="gb";g.textContent="⚙";g.title="গ্রাফিক্স (G)";g.setAttribute("aria-label","গ্রাফিক্স সেটিংস");
    g.addEventListener("click",function(){gfxToggle()});tb.appendChild(g)}
  addEventListener("keydown",function(e){if(e.key==="g"||e.key==="G")gfxToggle();else if(e.key==="Escape")gfxToggle(false)});
  setInterval(function(){var f=document.getElementById("g_fps");if(f&&!p.hidden)f.textContent=FX.fps||"–"},500)}
gfxBuildUI();gfxApply(gfxStart(),true);
