// js/world/ground.js — মাটি, ফুটপাত, রাস্তা: দানাদার পিচ, লেনের দাগ, কার্ব
(function(){var S2=(innerWidth>900&&!/Mobi|Android/.test(navigator.userAgent))?4096:2048,c=document.createElement("canvas");c.width=c.height=S2;
  var g=c.getContext("2d"),T=W+400,k=S2/T,i,j,l,q,sg;
  function X(v){return (v+200)*k}
  g.fillStyle="#a3a398";g.fillRect(0,0,S2,S2);
  for(i=0;i<N;i++)for(j=0;j<N;j++)if(isPark(i,j)){g.fillStyle="#6f9a5a";g.fillRect(X(i*S+R),X(j*S+R),(S-2*R)*k,(S-2*R)*k)}
  g.fillStyle="#bdbbb2";for(l=0;l<=N;l++){q=l*S;g.fillRect(X(q-R),0,2*R*k,S2);g.fillRect(0,X(q-R),S2,2*R*k)}
  g.fillStyle="#33373c";for(l=0;l<=N;l++){q=l*S;g.fillRect(X(q-A),0,2*A*k,S2);g.fillRect(0,X(q-A),S2,2*A*k)}
  g.fillStyle="rgba(0,0,0,.14)";for(l=0;l<=N;l++){q=l*S;for(sg=-1;sg<=1;sg+=2){g.fillRect(X(q+sg*3.5-1.1),0,2.2*k,S2);g.fillRect(0,X(q+sg*3.5-1.1),S2,2.2*k)}}
  for(l=0;l<=N;l++){q=l*S;for(sg=-1;sg<=1;sg+=2){
    g.fillStyle="#d8d6ce";g.fillRect(X(q+sg*A+(sg>0?0:-.35)),0,.35*k,S2);g.fillRect(0,X(q+sg*A+(sg>0?0:-.35)),S2,.35*k);
    g.fillStyle="#1f2226";g.fillRect(X(q+sg*A+(sg>0?-.3:0)),0,.3*k,S2);g.fillRect(0,X(q+sg*A+(sg>0?-.3:0)),S2,.3*k)}}
  var n=S2*S2/60,b;for(b=0;b<2;b++){g.fillStyle=b?"rgba(0,0,0,.07)":"rgba(255,255,255,.05)";for(i=0;i<n/2;i++)g.fillRect(Math.random()*S2,Math.random()*S2,1+Math.random()*1.5,1+Math.random()*1.5)}
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
  var m=new THREE.Mesh(new THREE.PlaneGeometry(T,T),GMAT=new THREE.MeshStandardMaterial({map:t,roughness:.9}));
  m.rotation.x=-Math.PI/2;m.position.set(W/2,0,W/2);m.receiveShadow=true;scene.add(m);
  var o=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshStandardMaterial({color:0x8a9a7a,roughness:1}));
  o.rotation.x=-Math.PI/2;o.position.set(W/2,-.1,W/2);scene.add(o)})();
