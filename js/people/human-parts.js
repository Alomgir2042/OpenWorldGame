// js/people/human-parts.js — মানুষের শরীরের মসৃণ অংশ (শহরের মানুষের জন্য)। সাদা = রং পরে বসে, কালো = চুল/জুতা।
function humanParts(){var W1=[1,1,1],K=[.07,.07,.07],S=function(r,x,y,z,sx,sy,sz,c,b){b.geo(new THREE.SphereGeometry(r,10,7),MX(x,y,z,sx,sy,sz),c)},
  C=function(a,bb,h,x,y,z,c,b,sz){b.geo(new THREE.CylinderGeometry(a,bb,h,10),MX(x,y,z,1,1,sz||1),c)};
  var t=new TB();C(.2,.17,.62,0,0,0,W1,t,.62);S(.1,-.24,.27,0,1,1,1,W1,t);S(.1,.24,.27,0,1,1,1,W1,t);C(.055,.06,.14,0,.36,0,W1,t);
  var hd=new TB();S(.115,0,0,0,1,1.18,1.05,W1,hd);S(.122,0,.045,-.016,1,.95,1.06,K,hd);S(.015,-.04,.015,.105,1,1,1,[0,0,0],hd);S(.015,.04,.015,.105,1,1,1,[0,0,0],hd);
  S(.02,0,-.015,.12,1,1,1,W1,hd);S(.025,-.115,0,0,.6,1,1,W1,hd);S(.025,.115,0,0,.6,1,1,W1,hd);
  var lg=new TB();C(.085,.065,.4,0,-.2,0,W1,lg);S(.066,0,-.4,0,1,1,1,W1,lg);C(.062,.045,.38,0,-.59,0,W1,lg);lg.geo(new THREE.BoxGeometry(.1,.07,.26),MX(0,-.8,.05),[.1,.1,.1]);
  var am=new TB();C(.055,.048,.3,0,-.15,0,W1,am);S(.056,0,0,0,1,1,1,W1,am);S(.045,0,-.3,0,1,1,1,W1,am);C(.043,.036,.27,0,-.435,0,W1,am);S(.04,0,-.6,0,1,1.2,.8,W1,am);
  var L=lg.build(),A=am.build();return [t.build(),hd.build(),L,L,A,A]}
