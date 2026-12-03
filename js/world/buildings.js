// js/world/buildings.js — দালান: জানালার ফ্রেম ও কাচ, কার্নিশ, এসি, পর্দা, ছাদের অংশ, নিচে হালকা ছায়া
(function(){
  var TS=256,c=document.createElement("canvas"),ec=document.createElement("canvas");c.width=c.height=ec.width=ec.height=TS;
  var g=c.getContext("2d"),eg=ec.getContext("2d"),r,q,i;
  g.fillStyle="#d9d6cf";g.fillRect(0,0,TS,TS);
  for(i=0;i<900;i++){g.fillStyle=rnd()<.5?"rgba(255,255,255,.07)":"rgba(0,0,0,.06)";g.fillRect(rnd()*TS,rnd()*TS,1+rnd()*2,1+rnd()*2)}
  eg.fillStyle="#000";eg.fillRect(0,0,TS,TS);
  for(r=0;r<4;r++){g.fillStyle="rgba(0,0,0,.16)";g.fillRect(0,r*64+58,TS,5);g.fillStyle="rgba(255,255,255,.18)";g.fillRect(0,r*64+57,TS,1);
    for(q=0;q<4;q++){var x=q*64+14,y=r*64+12,lt=rnd()<.3,gr=g.createLinearGradient(0,y,0,y+36);
      g.fillStyle="#5d6770";g.fillRect(x-3,y-3,42,42);
      if(lt){gr.addColorStop(0,"#ffeab0");gr.addColorStop(1,"#e9b866")}else{gr.addColorStop(0,"#86a8c4");gr.addColorStop(.5,"#44607a");gr.addColorStop(1,"#26394b")}
      g.fillStyle=gr;g.fillRect(x,y,36,36);
      g.fillStyle="rgba(255,255,255,.18)";g.fillRect(x+3,y+3,14,30);
      g.fillStyle="#6d747b";g.fillRect(x+17,y,2,36);
      if(rnd()<.35){g.fillStyle=["#c9a27e","#a85a4a","#d8d2c0"][Math.floor(rnd()*3)];g.fillRect(x,y,rnd()<.5?14:36,rnd()*14+8)}
      g.fillStyle="#b9b6ae";g.fillRect(x-4,y+39,44,4);
      if(rnd()<.25){g.fillStyle="#a9adb0";g.fillRect(x+24,y+44,16,9);g.fillStyle="#555";g.fillRect(x+27,y+47,10,3)}
      if(lt){eg.fillStyle="#ffd890";eg.fillRect(x,y,36,36)}}}
  var et=new THREE.CanvasTexture(ec);et.wrapS=et.wrapT=THREE.RepeatWrapping;et.encoding=THREE.sRGBEncoding;
  var wt=new THREE.CanvasTexture(c);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;wt.encoding=THREE.sRGBEncoding;wt.anisotropy=8;
  var P=[],Nr=[],U=[],Cc=[],I=[],off=0,pal=[[.93,.9,.85],[.85,.88,.92],[.9,.82,.75],[.8,.84,.8],[.95,.95,.95],[.78,.72,.68],[.8,.5,.42],[.92,.86,.7]];
  function addBox(w,hh,d,cx,y0,cz,col,tn){var G=new THREE.BoxGeometry(w,hh,d);G.translate(cx,y0+hh/2,cz);
    var p=G.attributes.position.array,n=G.attributes.normal.array,u=G.attributes.uv.array,ix=G.index.array,v,k;
    for(v=0;v<24;v++){var f=Math.floor(v/4);
      if(f==2||f==3){u[v*2]=.01;u[v*2+1]=.01}else{u[v*2]*=(f<2?d:w)/16;u[v*2+1]=u[v*2+1]*hh/16+y0/16}
      var ao=(f==2?1.05:.55+.45*Math.min(1,p[v*3+1]/18))*tn;Cc.push(col[0]*ao,col[1]*ao,col[2]*ao)}
    for(k=0;k<p.length;k++){P.push(p[k]);Nr.push(n[k])}
    for(k=0;k<u.length;k++)U.push(u[k]);
    for(k=0;k<ix.length;k++)I.push(ix[k]+off);off+=24}
  for(var i2=0;i2<N;i2++)for(var j=0;j<N;j++){if(isPark(i2,j))continue;
    var tall=Math.max(.15,1.15-Math.hypot(i2-N/2+.5,j-N/2+.5)/(N/2));
    for(var a=0;a<2;a++)for(var b=0;b<2;b++){
      var w=34+rnd()*10,d=34+rnd()*10,hh=8+rnd()*38*tall+(rnd()<.1*tall?60+rnd()*70:0),col=pal[Math.floor(rnd()*8)],tn=.9+rnd()*.15,
          cx=i2*S+R+24+a*48,cz=j*S+R+24+b*48,top=hh;
      addBox(w,hh,d,cx,0,cz,col,tn);
      if(hh>28){var h2=5+rnd()*12;addBox(w*.72,h2,d*.72,cx,hh,cz,col,tn);top=hh+h2}
      addBox(4,2.6,4,cx+w*.12,top,cz-d*.12,[.7,.7,.72],1)}}
  var BG=new THREE.BufferGeometry();BG.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
  BG.setAttribute("normal",new THREE.Float32BufferAttribute(Nr,3));BG.setAttribute("uv",new THREE.Float32BufferAttribute(U,2));
  BG.setAttribute("color",new THREE.Float32BufferAttribute(Cc,3));BG.setIndex(I);
  var bm=new THREE.Mesh(BG,BMAT=new THREE.MeshStandardMaterial({map:wt,vertexColors:true,roughness:.7,emissive:0x000000,emissiveMap:et}));
  bm.castShadow=bm.receiveShadow=true;scene.add(bm)})();
