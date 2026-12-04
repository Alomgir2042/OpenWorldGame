// js/ui/controls.js — ইনপুট ব্যবস্থা: বাটন-তালিকা (বদলানো যায়), মাউস লক ও ক্যামেরা ঘোরানো, দৌড়ের চালু-বন্ধ
var K={},IN={sprint:false,crouch:false,auto:false},LK={on:false,yaw:0,pitch:-.12,cy:0,cp:0,last:0,byUser:false},CFG={sens:.0022,invY:false,dist:3.8,sx:1,sy:1,cs:1,fov:62,sprintHold:false,crouchHold:false,guide:true,fps:0,shadow:"auto",tex:"auto",res:"auto",aa:"auto"};
var CFG_DEF=JSON.parse(JSON.stringify(CFG));
(function(){try{var s=JSON.parse(localStorage.getItem("dhaka3d.ctl")||"{}");for(var k in s)if(k in CFG)CFG[k]=s[k]}catch(e){}})();
function cfgSave(){try{localStorage.setItem("dhaka3d.ctl",JSON.stringify(CFG))}catch(e){}}
// কোন কাজ কোন বাটনে (e.code ব্যবহার করা হয়, তাই বাংলা কিবোর্ডেও চলে)
var BIND={fwd:["KeyW","ArrowUp"],back:["KeyS","ArrowDown"],left:["KeyA","ArrowLeft"],right:["KeyD","ArrowRight"],brake:["Space"],
  sprint:["ShiftLeft","ShiftRight"],crouch:["ControlLeft","ControlRight","KeyC"],autorun:["KeyQ"],interact:["KeyE"],vehicle:["KeyF"],reset:["KeyR"],
  paint:["KeyB"],nextcar:["KeyV"],time:["KeyT"],rain:["KeyP"],look:["KeyL"],sensdn:["BracketLeft"],sensup:["BracketRight"],inv:["KeyY"],camnear:["Minus"],camfar:["Equal"]},
HOLD={fwd:"g",back:"b",left:"l",right:"r",brake:"h"},CODE={};
var BIND0=JSON.parse(JSON.stringify(BIND));try{var _b=JSON.parse(localStorage.getItem("dhaka3d.bind")||"{}");for(var _k in _b)if(BIND[_k]&&Array.isArray(_b[_k])&&_b[_k].length)BIND[_k]=_b[_k]}catch(e){}
function bindSave(){try{localStorage.setItem("dhaka3d.bind",JSON.stringify(BIND))}catch(e){}}
function bindBuild(){CODE={};for(var a in BIND)BIND[a].forEach(function(c){CODE[c]=a})}bindBuild();
var ACT={
  sprint:function(){IN.sprint=!IN.sprint;if(IN.sprint)IN.crouch=false;hint(IN.sprint?"দৌড়: চালু (আবার Shift চাপলে বন্ধ)":"দৌড়: বন্ধ")},
  crouch:function(){if(mode!="foot"){hint("বসা শুধু হেঁটে চলার সময়");return}if(foot.y>.05)return;IN.crouch=!IN.crouch;if(IN.crouch)IN.sprint=false;hint(IN.crouch?"বসা: চালু":"দাঁড়ানো")},
  brake:function(){if(mode=="foot")footJump()},
  interact:function(){hint(mode=="foot"&&Math.hypot(foot.x-car.x,foot.z-car.z)<5?"গাড়িতে উঠতে F চাপুন":"কাছে ইন্টারঅ্যাক্ট করার মতো কিছু নেই")},
  vehicle:function(){IN.auto=false;toggle()},autorun:function(){if(mode!="foot"){hint("অটো-রান শুধু হেঁটে চলার সময়");return}IN.auto=!IN.auto;hint(IN.auto?"অটো-রান: চালু (S চাপলে বন্ধ)":"অটো-রান: বন্ধ")},reset:function(){reset()},nextcar:function(){nextPlayerCar()},
  paint:function(){pcI=(pcI+1)%PCOL.length;setPaint(PCOL[pcI])},time:function(){tod=(tod+2)%24},rain:function(){rainOn=!rainOn},look:function(){lookToggle()},
  sensdn:function(){CFG.sens=Math.max(.0004,CFG.sens/1.18);cfgSave();hint("মাউস সংবেদনশীলতা: "+bn(Math.round(CFG.sens*10000)))},
  sensup:function(){CFG.sens=Math.min(.012,CFG.sens*1.18);cfgSave();hint("মাউস সংবেদনশীলতা: "+bn(Math.round(CFG.sens*10000)))},
  inv:function(){CFG.invY=!CFG.invY;cfgSave();hint(CFG.invY?"ওপর-নিচ উল্টো: চালু":"ওপর-নিচ উল্টো: বন্ধ")},
  camnear:function(){CFG.dist=Math.max(1.6,CFG.dist-.4);cfgSave();hint("ক্যামেরার দূরত্ব: "+bn(CFG.dist.toFixed(1)))},
  camfar:function(){CFG.dist=Math.min(9,CFG.dist+.4);cfgSave();hint("ক্যামেরার দূরত্ব: "+bn(CFG.dist.toFixed(1)))}};
function typing(){var t=(document.activeElement||{}).tagName;return /INPUT|TEXTAREA|SELECT/.test(t||"")}
addEventListener("keydown",function(e){
  var a=CODE[e.code];if(!a||typing()||(typeof PAUSE!=="undefined"&&PAUSE.on))return;
  if((e.ctrlKey||e.metaKey||e.altKey)&&e.code.indexOf("Control")!==0)return; // Ctrl+Shift+R ইত্যাদি ব্রাউজারের শর্টকাট আটকাবে না
  e.preventDefault();
  if(a=="back")IN.auto=false;
  if(a=="sprint"&&CFG.sprintHold){IN.sprint=true;IN.crouch=false;return}
  if(a=="crouch"&&CFG.crouchHold){if(mode=="foot"&&foot.y<=.05){IN.crouch=true;IN.sprint=false}return}
  if(HOLD[a])K[HOLD[a]]=1;if(!e.repeat&&ACT[a])ACT[a]()});
addEventListener("keyup",function(e){var a=CODE[e.code];if(a&&HOLD[a])K[HOLD[a]]=0;if(a=="sprint"&&CFG.sprintHold)IN.sprint=false;if(a=="crouch"&&CFG.crouchHold)IN.crouch=false;if(a&&!typing())e.preventDefault()});
addEventListener("blur",function(){for(var k in K)K[k]=0});
// মাউস লক (Pointer Lock)
function lkPaint(){var b=document.getElementById("lk");if(!b)return;b.classList.toggle("on",LK.on);b.textContent=LK.on?"🖱 মাউস লক চালু (ESC: মুক্ত)":"🖱 ক্যামেরা লক (L)"}
function lookToggle(){try{if(document.pointerLockElement===ren.domElement){LK.byUser=true;document.exitPointerLock()}else{var p=ren.domElement.requestPointerLock();if(p&&p.catch)p.catch(function(){hint("মাউস লক হয়নি — একটু পরে আবার চেষ্টা করুন")})}}catch(e){hint("এই ব্রাউজারে মাউস লক চলছে না")}}
document.addEventListener("pointerlockchange",function(){var was=LK.on;LK.on=document.pointerLockElement===ren.domElement;if(LK.on){LK.yaw=camA;LK.last=performance.now()}lkPaint();
  if(was&&!LK.on&&!LK.byUser&&typeof pauseOpen==="function")pauseOpen(true);else hint(LK.on?"মাউস নাড়িয়ে চারদিকে দেখুন। ছাড়তে ESC":"মাউস মুক্ত। আবার লক করতে L");LK.byUser=false});
document.addEventListener("pointerlockerror",function(){hint("মাউস লক হয়নি — আবার চেষ্টা করুন")});
addEventListener("mousemove",function(e){if(!LK.on)return;
  var dx=Math.max(-150,Math.min(150,e.movementX||0)),dy=Math.max(-150,Math.min(150,e.movementY||0)),s=CFG.sens,iy=CFG.invY?-1:1;
  if(mode=="car"){LK.cy=Math.max(-3.14,Math.min(3.14,LK.cy-dx*s*CFG.cs));LK.cp=Math.max(-.5,Math.min(.5,LK.cp-dy*s*iy*CFG.cs));LK.last=performance.now()}
  else{LK.yaw-=dx*s*CFG.sx;LK.pitch=Math.max(-.85,Math.min(.7,LK.pitch-dy*s*iy*CFG.sy))}});
(function(){var b=document.getElementById("lk");if(b)b.addEventListener("click",function(){lookToggle();b.blur()});lkPaint()})();
// ফোনের বাটন (ধাপ ৪-এ নতুন করে সাজানো হবে)
document.querySelectorAll(".pad button,.eb").forEach(function(b){var k=b.dataset.k;
  b.addEventListener("pointerdown",function(e){e.preventDefault();K[k]=1;if(k=="e")toggle();b.classList.add("on")});
  ["pointerup","pointerleave","pointercancel"].forEach(function(v){b.addEventListener(v,function(){K[k]=0;b.classList.remove("on")})})});
