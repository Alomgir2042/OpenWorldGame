// js/ui/menu.js — পজ মেনু (ESC) ও সেটিংস: কন্ট্রোল, মাউস, গ্রাফিক্স, শব্দ, গেমপ্লে। সব পছন্দ ব্রাউজারে সেভ হয়।
var PAUSE={on:false,wasLook:false,tab:"controls"},BL=null,PMV="main";
function $(id){return document.getElementById(id)}
function el(t,c,h){var e=document.createElement(t);if(c)e.className=c;if(h!==undefined)e.innerHTML=h;return e}
var KN={ArrowUp:"↑",ArrowDown:"↓",ArrowLeft:"←",ArrowRight:"→",Space:"স্পেস",ShiftLeft:"Shift",ShiftRight:"Shift (ডান)",ControlLeft:"Ctrl",ControlRight:"Ctrl (ডান)",Minus:"-",Equal:"=",BracketLeft:"[",BracketRight:"]",Escape:"Esc",Tab:"Tab",Enter:"Enter",Backquote:"`",Comma:",",Period:".",Slash:"/",Semicolon:";",Quote:"'",Backslash:"\\"};
function kname(c){return KN[c]||String(c).replace(/^Key/,"").replace(/^Digit/,"").replace(/^Numpad/,"Num ")}
var ACTN={fwd:"সামনে",back:"পিছনে",left:"বামে",right:"ডানে",brake:"লাফ / হ্যান্ডব্রেক",sprint:"দৌড়",crouch:"বসা",autorun:"অটো-রান",interact:"ইন্টারঅ্যাক্ট",vehicle:"গাড়িতে ওঠা-নামা",look:"মাউস লক",reset:"শুরুতে ফেরা",paint:"গাড়ির রং",nextcar:"গাড়ি বদল",time:"সময় বদল",rain:"বৃষ্টি",sensdn:"সংবেদনশীলতা কমানো",sensup:"সংবেদনশীলতা বাড়ানো",inv:"ওপর-নিচ উল্টো",camnear:"ক্যামেরা কাছে",camfar:"ক্যামেরা দূরে"};
// ---------- ছোট UI-সরঞ্জাম ----------
function row(l,c){var r=el("div","pr");r.appendChild(el("span","pl",l));r.appendChild(c);return r}
function btn(t,c,f){var b=el("button",c||"pb",t);b.type="button";if(f)b.onclick=f;return b}
function slider(min,max,step,val,fmt,set){var w=el("div","ps"),i=el("input"),o=el("output");i.type="range";i.min=min;i.max=max;i.step=step;i.value=val;o.textContent=fmt(val);
  i.oninput=function(){var v=+i.value;o.textContent=fmt(v);set(v);cfgSave()};w.appendChild(i);w.appendChild(o);return w}
function sel(opts,val,set){var s=el("select");opts.forEach(function(o){var p=el("option");p.value=o[0];p.textContent=o[1];s.appendChild(p)});s.value=val;s.onchange=function(){set(s.value);cfgSave()};return s}
function chk(val,set){var c=el("input");c.type="checkbox";c.checked=val;c.onchange=function(){set(c.checked);cfgSave()};return c}
function note(t){return el("p","pn",t)}
// ---------- গ্রাফিক্স: নিজস্ব পছন্দ আগের সেটিংয়ের ওপর বসে ----------
function gfxOverrides(){
  if(CFG.shadow!=="auto"){var z=+CFG.shadow;sun.shadow.mapSize.set(z,z);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  if(CFG.tex!=="auto"&&GQ[CFG.tex]){var t=gfxTex(GQ[CFG.tex]);GFX.tex=JSON.stringify(t);setTextureQuality(t)}
  if(CFG.res!=="auto"){ren.setPixelRatio(Math.min(window.devicePixelRatio||1,+CFG.res));rsz();if(FX.composer)fxResize()}
  if(CFG.aa!=="auto"){var f={};for(var k in GQ[GFX.cur].fx)f[k]=GQ[GFX.cur].fx[k];f.aa=CFG.aa;fxConfigure(f)}}
// ---------- বাটন বদলানো ----------
function bindListen(a,b){BL={a:a,b:b};b.textContent="কী চাপুন…";b.classList.add("on")}
function pmMsg(t){var m=$("pmMsg");if(m)m.textContent=t||""}
function bindSet(c){var a=BL.a,other=null,k;for(k in BIND)if(k!==a&&BIND[k].indexOf(c)>=0)other=k;
  if(other&&BIND[other].length<2){pmMsg("এই বাটন '"+ACTN[other]+"'-এ লাগে। আগে ওটা বদলান।");return}
  if(other)BIND[other]=BIND[other].filter(function(x){return x!==c});
  BIND[a]=[c].concat(BIND[a].slice(1).filter(function(x){return x!==c}));bindBuild();bindSave();guidePaint();pmMsg(other?"'"+ACTN[other]+"' থেকে এই বাটন সরানো হলো।":"")}
// ---------- ট্যাব ----------
function tabControls(b){b.appendChild(note("বাটনের নামে ক্লিক করে নতুন বাটন চাপুন। Esc চাপলে বাতিল। একটা বাটন দুই কাজে থাকবে না।"));
  Object.keys(BIND).forEach(function(a){var k=btn(BIND[a].map(kname).join(" / "),"kb");k.onclick=function(){bindListen(a,k)};b.appendChild(row(ACTN[a]||a,k))});
  var f=el("div","pf");f.appendChild(btn("🖱 মাউস লক চালু/বন্ধ","pb",function(){pauseClose();lookToggle()}));
  f.appendChild(btn("↺ বাটন ডিফল্টে ফেরান","pb",function(){BIND=JSON.parse(JSON.stringify(BIND0));bindBuild();bindSave();guidePaint();tabShow("controls")}));b.appendChild(f)}
function tabMouse(b){
  b.appendChild(row("সার্বিক সংবেদনশীলতা",slider(1,20,.5,CFG.sens/.00044,function(v){return bn(v.toFixed(1))},function(v){CFG.sens=v*.00044})));
  b.appendChild(row("আনুভূমিক (ডান-বাম)",slider(.2,2,.05,CFG.sx,function(v){return "×"+bn(v.toFixed(2))},function(v){CFG.sx=v})));
  b.appendChild(row("উলম্ব (ওপর-নিচ)",slider(.2,2,.05,CFG.sy,function(v){return "×"+bn(v.toFixed(2))},function(v){CFG.sy=v})));
  b.appendChild(row("গাড়ির ক্যামেরা সংবেদনশীলতা",slider(.2,2,.05,CFG.cs,function(v){return "×"+bn(v.toFixed(2))},function(v){CFG.cs=v})));
  b.appendChild(row("ওপর-নিচ উল্টো (Invert Y)",chk(CFG.invY,function(v){CFG.invY=v})));
  var f=el("div","pf");f.appendChild(btn("↺ মাউস ডিফল্টে ফেরান","pb",function(){["sens","sx","sy","cs","invY"].forEach(function(k){CFG[k]=CFG_DEF[k]});cfgSave();tabShow("mouse")}));b.appendChild(f)}
function tabGfx(b){var q=el("div","tabs");["low","medium","high","ultra"].forEach(function(k){var x=btn(GQ[k].bn+" · "+GQ[k].en,"");x.className=GFX.cur===k?"on":"";x.onclick=function(){CFG.shadow=CFG.tex=CFG.res=CFG.aa="auto";cfgSave();gfxApply(k,false);tabShow("gfx")};q.appendChild(x)});b.appendChild(q);
  b.appendChild(row("ছায়ার মান",sel([["auto","স্বয়ংক্রিয়"],["1024","নিম্ন (১০২৪)"],["2048","মাঝারি (২০৪৮)"],["4096","উচ্চ (৪০৯৬)"]],CFG.shadow,function(v){CFG.shadow=v;gfxApply(GFX.cur,false);gfxOverrides()})));
  b.appendChild(row("টেক্সচারের মান",sel([["auto","স্বয়ংক্রিয়"],["low","নিম্ন"],["medium","মাঝারি"],["high","উচ্চ"],["ultra","আল্ট্রা"]],CFG.tex,function(v){CFG.tex=v;if(v==="auto")gfxApply(GFX.cur,false);else gfxOverrides()})));
  b.appendChild(row("রেজোলিউশন",sel([["auto","স্বয়ংক্রিয়"],["0.5","৫০%"],["0.75","৭৫%"],["1","১০০%"],["1.5","১৫০%"],["2","২০০%"]],CFG.res,function(v){CFG.res=v;gfxApply(GFX.cur,false);gfxOverrides()})));
  b.appendChild(row("অ্যান্টি-অ্যালিয়াসিং",sel([["auto","স্বয়ংক্রিয়"],["none","বন্ধ"],["fxaa","FXAA"],["msaa","MSAA"]],CFG.aa,function(v){CFG.aa=v;gfxApply(GFX.cur,false);gfxOverrides()})));
  b.appendChild(row("FPS সীমা",sel([["0","সীমাহীন"],["30","৩০"],["60","৬০"],["90","৯০"]],String(CFG.fps),function(v){CFG.fps=+v})));
  b.appendChild(note("V-Sync ব্রাউজার নিজে নিয়ন্ত্রণ করে, গেম থেকে বদলানো যায় না। তার বদলে FPS সীমা দেওয়া হলো। FPS এখন: "+(FX.fps||"–")))}
function tabAudio(b){b.appendChild(note("⚠ গেমে এখনো কোনো শব্দ নেই (ইঞ্জিন, পায়ের আওয়াজ, শহরের আওয়াজ ধাপ ৫-এ আসবে)। তাই নিচের স্লাইডার এখন কাজ করে না।"));
  var w=el("div","pdis");[["মাস্টার ভলিউম"],["মিউজিক"],["সাউন্ড ইফেক্ট"],["পরিবেশের শব্দ"]].forEach(function(x){var s=slider(0,100,1,80,function(v){return bn(v)+"%"},function(){});s.querySelector("input").disabled=true;w.appendChild(row(x[0],s))});b.appendChild(w)}
function tabGame(b){
  b.appendChild(row("ক্যামেরা মোড",sel([["third","তৃতীয় পুরুষ (পিছন থেকে)"],["first","প্রথম পুরুষ (আসছে)"]],"third",function(){})));b.lastChild.querySelector("option[value=first]").disabled=true;
  b.appendChild(row("ক্যামেরার দূরত্ব",slider(1.6,9,.2,CFG.dist,function(v){return bn(v.toFixed(1))},function(v){CFG.dist=v})));
  b.appendChild(row("দৃষ্টিক্ষেত্র (FOV)",slider(50,95,1,CFG.fov,function(v){return bn(v)+"°"},function(v){CFG.fov=v})));
  b.appendChild(row("দৌড়",sel([["toggle","একবার চাপলে চালু/বন্ধ"],["hold","চেপে ধরলে"]],CFG.sprintHold?"hold":"toggle",function(v){CFG.sprintHold=v==="hold";IN.sprint=false})));
  b.appendChild(row("বসা",sel([["toggle","একবার চাপলে চালু/বন্ধ"],["hold","চেপে ধরলে"]],CFG.crouchHold?"hold":"toggle",function(v){CFG.crouchHold=v==="hold";IN.crouch=false})));
  b.appendChild(row("পর্দায় কন্ট্রোল গাইড",chk(CFG.guide,function(v){CFG.guide=v;guidePaint()})));
  b.appendChild(note("অটো-রান: "+kname(BIND.autorun[0])+" চাপলে নিজে সামনে চলতে থাকে, S চাপলে থামে।"))}
var TABS=[["controls","🎮 কন্ট্রোল",tabControls],["mouse","🖱 মাউস",tabMouse],["gfx","🖥 গ্রাফিক্স",tabGfx],["audio","🔊 শব্দ",tabAudio],["game","⚙ গেমপ্লে",tabGame]];
function tabShow(id){PAUSE.tab=id;BL=null;var t=$("pmTabs"),b=$("pmBody");t.innerHTML="";b.innerHTML="";
  TABS.forEach(function(x){var k=btn(x[1],"");k.className=x[0]===id?"on":"";k.onclick=function(){tabShow(x[0])};t.appendChild(k);if(x[0]===id)x[2](b)});pmMsg("")}
function pmView(v){PMV=v;$("pmMain").hidden=v!=="main";$("pmSet").hidden=v!=="set"}
function openSet(tab){pmView("set");tabShow(tab||PAUSE.tab)}
// ---------- বিরতি ----------
function pauseOpen(wasLook){if(PAUSE.on)return;PAUSE.on=true;PAUSE.wasLook=!!wasLook||LK.on;if(LK.on){LK.byUser=true;try{document.exitPointerLock()}catch(e){}}
  for(var k in K)K[k]=0;pmView("main");$("pm").hidden=false}
function pauseClose(){PAUSE.on=false;BL=null;$("pm").hidden=true}
function resetAll(){CFG=JSON.parse(JSON.stringify(CFG_DEF));BIND=JSON.parse(JSON.stringify(BIND0));bindBuild();bindSave();cfgSave();gfxApply(gfxStart(),false);guidePaint();tabShow(PAUSE.tab)}
// ---------- পর্দার গাইড ----------
function guidePaint(){var g=$("guide");if(!g)return;g.hidden=!CFG.guide;var B=function(a){return kname(BIND[a][0])};
  g.innerHTML="<b>"+B("fwd")+" "+B("left")+" "+B("back")+" "+B("right")+"</b> চলা<br><b>"+B("brake")+"</b> লাফ<br><b>"+B("sprint")+"</b> দৌড়<br><b>"+B("crouch")+"</b> বসা<br><b>"+B("interact")+"</b> ইন্টারঅ্যাক্ট<br><b>"+B("vehicle")+"</b> গাড়িতে ওঠা/নামা<br><b>"+B("look")+"</b> মাউস লক<br><b>ESC</b> বিরতি"}
// ---------- তৈরি ----------
(function(){var p=el("div");p.id="pm";p.hidden=true;
  p.innerHTML='<div class="pbox" id="pmMain"><div class="pt">⏸ বিরতি<small>খেলা থেমে আছে</small></div><div class="pm-main" id="pmBtns"></div></div>'+
   '<div class="pbox" id="pmSet" hidden><div class="pt">⚙ সেটিংস<small id="pmFps"></small></div><div class="tabs" id="pmTabs"></div><div id="pmBody"></div><div class="pm-msg" id="pmMsg"></div><div class="pf" id="pmFoot"></div></div>';
  document.body.appendChild(p);
  var B=$("pmBtns"),m=[["▶ খেলা চালিয়ে যান","pb go",function(){pauseClose();if(PAUSE.wasLook)lookToggle()}],["⚙ সেটিংস","pb",function(){openSet("controls")}],["🎮 কন্ট্রোল","pb",function(){openSet("controls")}],["🖥 গ্রাফিক্স","pb",function(){openSet("gfx")}],["🔊 শব্দ","pb",function(){openSet("audio")}],
    ["↻ গেম নতুন করে শুরু","pb warn",function(){reset();pauseClose()}],["🏠 প্রধান মেনু (পেজ আবার লোড)","pb warn",function(){if(confirm("প্রধান মেনু নেই — গেম নতুন করে লোড হবে। ঠিক আছে?"))location.reload()}]];
  m.forEach(function(x){B.appendChild(btn(x[0],x[1],x[2]))});
  var F=$("pmFoot");F.appendChild(btn("← পিছনে","pb",function(){pmView("main")}));F.appendChild(btn("↺ সব ডিফল্টে ফেরান","pb warn",function(){if(confirm("সব সেটিংস ও বাটন ডিফল্টে ফিরবে। ঠিক আছে?"))resetAll()}));F.appendChild(btn("▶ খেলুন","pb go",function(){pauseClose();if(PAUSE.wasLook)lookToggle()}));
  var g=el("div");g.id="guide";document.body.appendChild(g);
  var tb=$("tb");if(tb){var pb=btn("⏸","");pb.id="pb";pb.title="বিরতি (ESC)";pb.setAttribute("aria-label","বিরতি");pb.onclick=function(){PAUSE.on?pauseClose():pauseOpen(false)};tb.appendChild(pb)}
  p.addEventListener("pointerdown",function(e){if(e.target===p&&PMV==="main")pauseClose()});
  setInterval(function(){var f=$("pmFps");if(f&&PAUSE.on)f.textContent="FPS: "+(FX.fps||"–")},500);
  // Esc: বিরতি খোলা/বন্ধ; বাটন বদলানোর সময় বাটন ধরা
  addEventListener("keydown",function(e){
    if(BL){e.preventDefault();e.stopPropagation();var c=e.code;if(c!=="Escape")bindSet(c);var t=PAUSE.tab;BL=null;tabShow(t);return}
    if(e.code==="Escape"){var gp=$("gp");if(gp&&!gp.hidden)return;e.preventDefault();if(PAUSE.on)pauseClose();else pauseOpen(false)}},true);
  guidePaint();gfxOverrides()})();
