// js/core/config.js — ধ্রুবক সংখ্যা, র‍্যান্ডম, ধাক্কা পরীক্ষার ফাংশন

var S=120,R=12,A=9,N=14,W=S*N;
var rnd=(function(s){return function(){s=(s*16807)%2147483647;return s/2147483647}})(7);
function bn(n){return String(n).replace(/\d/g,function(d){return "০১২৩৪৫৬৭৮৯"[d]})}
function isPark(i,j){return (i*5+j*3)%11==0&&i>0&&j>0&&i<N-1&&j<N-1}
function solid(px,pz){if(px<-R||pz<-R||px>W+R||pz>W+R)return true;
  var dx=((px%S)+S)%S,dz=((pz%S)+S)%S;if(Math.min(dx,S-dx)<R||Math.min(dz,S-dz)<R)return false;
  return !isPark(Math.floor(px/S),Math.floor(pz/S))}
function hit(px,pz,a){var f=Math.sin(a),g=Math.cos(a),C=[[-.95,-2.2],[.95,-2.2],[-.95,2.2],[.95,2.2],[0,2.3]];
  for(var i=0;i<C.length;i++){if(solid(px+f*C[i][1]+g*C[i][0],pz+g*C[i][1]-f*C[i][0]))return true}return false}

