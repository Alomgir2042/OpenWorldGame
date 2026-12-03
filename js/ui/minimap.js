// js/ui/minimap.js — ছোট ম্যাপ
// minimap
var mmc=document.getElementById("mm"),mx=mmc.getContext("2d"),mbg=document.createElement("canvas");mbg.width=mbg.height=220;
(function(){var g=mbg.getContext("2d"),m=220/(W+2*R);g.fillStyle="#cfd6c4";g.fillRect(0,0,220,220);
  for(var i=0;i<N;i++)for(var j=0;j<N;j++)if(isPark(i,j)){g.fillStyle="#8fbf7a";g.fillRect((i*S+R+R)*m,(j*S+R+R)*m,(S-2*R)*m,(S-2*R)*m)}
  g.strokeStyle="#444";g.lineWidth=2;for(var k=0;k<=N;k++){var q=(k*S+R)*m;g.beginPath();g.moveTo(q,0);g.lineTo(q,220);g.moveTo(0,q);g.lineTo(220,q);g.stroke()}})();

