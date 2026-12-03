// js/ui/controls.js — কিবোর্ড ও টাচ বাটন
// controls
var K={},KM={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"g",w:"g",W:"g",ArrowDown:"b",s:"b",S:"b"," ":"h",Shift:"h"};
addEventListener("keydown",function(e){if(KM[e.key]){K[KM[e.key]]=1;e.preventDefault()}if(e.key=="r"||e.key=="R")reset();if(!e.repeat&&(e.key=="e"||e.key=="E"||e.key=="f"||e.key=="F"))toggle();if(e.key=="t"||e.key=="T")tod=(tod+2)%24;if(e.key=="p"||e.key=="P")rainOn=!rainOn;if(e.key=="c"||e.key=="C"){pcI=(pcI+1)%PCOL.length;setPaint(PCOL[pcI])}if(e.key=="v"||e.key=="V")nextPlayerCar()});
addEventListener("keyup",function(e){if(KM[e.key])K[KM[e.key]]=0});
document.querySelectorAll(".pad button,.eb").forEach(function(b){var k=b.dataset.k;
  b.addEventListener("pointerdown",function(e){e.preventDefault();K[k]=1;if(k=="e")toggle();b.classList.add("on")});
  ["pointerup","pointerleave","pointercancel"].forEach(function(v){b.addEventListener(v,function(){K[k]=0;b.classList.remove("on")})})});

