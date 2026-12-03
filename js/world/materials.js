// js/world/materials.js — ধাপ ১১: বাস্তব ম্যাটেরিয়াল ও টেক্সচার (PBR)
// দালানের দেয়াল+কাচের জানালা (albedo/normal/roughness/metalness/emissive), রাস্তার পিচ,
// ফুটপাতের স্ল্যাব, গাড়ির রং (মেটালিক ফ্লেক + ক্লিয়ারকোট) ও কাচ।
// সব টেক্সচার কোড থেকেই বানানো হয় (কোনো ছবি ডাউনলোড লাগে না)। মাপ ছোট রাখা: মোবাইলে ৫১২, ডেস্কটপে ১০২৪।
// টেক্সচারের মান বদলাতে setTextureQuality({facade,detail,pave,flake,anis}) ডাকুন (Graphics Settings এটাই করে)।
// বন্ধ করতে MAT_ON=false করুন (আগের টেক্সচারে ফিরে যাবে)।
var MAT_ON=!SAFE.mat,MATQ={facade:(typeof BIG!=="undefined"&&BIG)?1024:512,detail:512,pave:256,flake:256,anis:8}; // শুরুর মান; আসল মান Graphics Settings (graphics.js) setTextureQuality()-তে পাঠায়
function mkRnd(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function cl255(v){return Math.max(0,Math.min(255,Math.round(v*255)))}
// পুনরাবৃত্তি-নিরাপদ (tileable) নয়েজ: ধার ছাড়িয়ে মিলে যায়, তাই টাইল জোড়ায় দাগ পড়ে না
function pNoise(sz,n,rnd){var g=new Float32Array(n*n),o=new Float32Array(sz*sz),i,x,y;for(i=0;i<g.length;i++)g[i]=rnd();
  for(y=0;y<sz;y++){var fy=y/sz*n,y0=Math.floor(fy),ty=fy-y0;ty=ty*ty*(3-2*ty);var ya=(y0%n)*n,yb=((y0+1)%n)*n;
    for(x=0;x<sz;x++){var fx=x/sz*n,x0=Math.floor(fx),tx=fx-x0;tx=tx*tx*(3-2*tx);var xa=x0%n,xb=(x0+1)%n;
      o[y*sz+x]=(g[ya+xa]*(1-tx)+g[ya+xb]*tx)*(1-ty)+(g[yb+xa]*(1-tx)+g[yb+xb]*tx)*ty}}
  return o}
function fbmN(sz,cells,w,rnd){var o=new Float32Array(sz*sz),k,i,t,tw=0;
  for(k=0;k<cells.length;k++){t=pNoise(sz,cells[k],rnd);for(i=0;i<o.length;i++)o[i]+=t[i]*w[k];tw+=w[k]}
  for(i=0;i<o.length;i++)o[i]/=tw;return o}
// উচ্চতা-ম্যাপ থেকে: R=উজ্জ্বলতা, G/B=মাটির সমতলে (x,z) ঢাল। শেডারে নরমাল নাড়াতে ব্যবহার হয়
function packDetail(lum,h,sz,k){var d=new Uint8Array(sz*sz*4),x,y,i,l,r,u,dn,gx,gz;
  for(y=0;y<sz;y++){u=((y+sz-1)%sz)*sz;dn=((y+1)%sz)*sz;
    for(x=0;x<sz;x++){l=(x+sz-1)%sz;r=(x+1)%sz;
      gx=-(h[y*sz+r]-h[y*sz+l])*.5*k;gz=-(h[dn+x]-h[u+x])*.5*k;i=(y*sz+x)*4;
      d[i]=cl255(lum[y*sz+x]);d[i+1]=cl255(.5+.5*Math.max(-1,Math.min(1,gx)));d[i+2]=cl255(.5+.5*Math.max(-1,Math.min(1,gz)));d[i+3]=255}}
  return d}
// পিচঢালা রাস্তা: মিহি দানা + ছোট পাথরকুচি (টাইল ৬ মিটার)
function genAsphalt(sz){var rnd=mkRnd(11),n1=fbmN(sz,[16,32,64],[.5,.3,.2],rnd),h=new Float32Array(sz*sz),lum=new Float32Array(sz*sz),i,p,dx,dy,cx,cy,rad,sh,d,v,ix;
  for(i=0;i<h.length;i++){h[i]=(n1[i]-.5)*1.5+(rnd()-.5)*.8+.5;lum[i]=.5+(n1[i]-.5)*.5+(rnd()-.5)*.28}
  for(p=0;p<sz*sz/260;p++){cx=(rnd()*sz)|0;cy=(rnd()*sz)|0;rad=1+rnd()*1.8;sh=.4+rnd()*.7;
    for(dy=-2;dy<=2;dy++)for(dx=-2;dx<=2;dx++){d=Math.sqrt(dx*dx+dy*dy);if(d<rad){v=(1-d/rad)*sh;ix=((cy+dy+sz)%sz)*sz+((cx+dx+sz)%sz);h[ix]+=v*.6;lum[ix]+=v*.25}}}
  for(i=0;i<lum.length;i++)lum[i]=Math.max(.15,Math.min(.85,lum[i]));
  return packDetail(lum,h,sz,1.1)}
// বড় মাপের ময়লা, জলকাদার জায়গা ও ফাটল (টাইল ৩৭ মিটার): R=ময়লা, G=জল জমার মাস্ক, B=ফাটল
function genMacro(sz){var a=fbmN(sz,[3,6,12,24],[.4,.3,.2,.1],mkRnd(23)),b=fbmN(sz,[4,8,16],[.5,.3,.2],mkRnd(37)),c=fbmN(sz,[6,12,24],[.5,.3,.2],mkRnd(41)),d=new Uint8Array(sz*sz*4),i,v,w,cr;
  for(i=0;i<a.length;i++){v=.5+(a[i]-.5)*1.8;w=.5+(b[i]-.5)*2.4;cr=Math.max(0,1-Math.abs(c[i]-.6)/.012)*Math.max(0,Math.min(1,(a[i]-.5)/.06));
    d[i*4]=cl255(v);d[i*4+1]=cl255(w);d[i*4+2]=cl255(cr);d[i*4+3]=255}
  return d}
// ফুটপাতের স্ল্যাব: ৪×৪ স্ল্যাব, মাঝে খাঁজ (টাইল ২.৪ মিটার, স্ল্যাব ৬০ সেমি)
function genPave(sz){var rnd=mkRnd(53),sl=sz/4,h=new Float32Array(sz*sz),lum=new Float32Array(sz*sz),base=[],i,x,y,e,lx,ly,sx,sy,gw=Math.max(2,sz/90);
  for(i=0;i<16;i++)base.push(.5+(rnd()-.5)*.28);
  var nz=fbmN(sz,[16,48],[.6,.4],rnd);
  for(y=0;y<sz;y++)for(x=0;x<sz;x++){sx=Math.floor(x/sl);sy=Math.floor(y/sl);lx=x%sl;ly=y%sl;e=Math.min(lx,ly,sl-1-lx,sl-1-ly);i=y*sz+x;
    h[i]=Math.min(1,e/(gw*1.6))*.9+(nz[i]-.5)*.12+(rnd()-.5)*.05;
    lum[i]=e<gw*.6?.18:base[sy*4+sx]*(.9+(nz[i]-.5)*.5+(rnd()-.5)*.1)}
  return packDetail(lum,h,sz,2.4)}
// দালানের দেয়াল: ৪ তলা × ৪ জানালার ১৬মি টাইল। albedo, emissive, normal, ORM(G=roughness, B=metalness)
function genFacade(FS){
  var r=mkRnd(2026),s=FS/256,k,q,rr;
  function mk(){var c=document.createElement("canvas");c.width=c.height=FS;var g=c.getContext("2d");g.scale(s,s);return {c:c,g:g}}
  var A=mk(),E=mk(),H=mk(),O=mk();
  A.g.fillStyle="#d9d6cf";A.g.fillRect(0,0,256,256);
  E.g.fillStyle="#000";E.g.fillRect(0,0,256,256);
  H.g.fillStyle="rgb(128,128,128)";H.g.fillRect(0,0,256,256);
  O.g.fillStyle="rgb(255,215,0)";O.g.fillRect(0,0,256,256);
  function R4(x,y,w,h,a,hc,o){if(a){A.g.fillStyle=a;A.g.fillRect(x,y,w,h)}
    if(hc!=null){H.g.fillStyle="rgb("+hc+","+hc+","+hc+")";H.g.fillRect(x,y,w,h)}
    if(o){O.g.fillStyle="rgb(255,"+o[0]+","+o[1]+")";O.g.fillRect(x,y,w,h)}}
  // বৃষ্টির দাগ: ওপর থেকে নামা লম্বা ছোপ (টাইলের উপর-নিচ মিলিয়ে)
  for(k=0;k<26;k++){var sx=r()*256,sw=1.5+r()*5,sl=40+r()*130,sy=r()*256,al=.03+r()*.07;
    [0,-256].forEach(function(off){var gr=A.g.createLinearGradient(0,sy+off,0,sy+off+sl);gr.addColorStop(0,"rgba(70,60,50,0)");gr.addColorStop(.25,"rgba(70,60,50,"+al+")");gr.addColorStop(1,"rgba(70,60,50,0)");A.g.fillStyle=gr;A.g.fillRect(sx,sy+off,sw,sl)})}
  // তলার স্ল্যাব-রেখা
  for(rr=0;rr<4;rr++){var by=rr*64+58;R4(0,by,256,5,"rgba(0,0,0,.16)",90);R4(0,by-1,256,1,"rgba(255,255,255,.18)",165)}
  // জানালা
  for(rr=0;rr<4;rr++)for(q=0;q<4;q++){
    var x=q*64+14,y=rr*64+12,lt=r()<.4,cur=r()<.35,grill=r()<.3,ac=r()<.25,curW=r()<.5?14:36,curH=r()*14+8,curC=["#c9a27e","#a85a4a","#d8d2c0"][Math.floor(r()*3)],ec=r()<.12?"#cfe3ff":(r()<.5?"#ffd890":"#ffe2a8"),gr,eg;
    R4(x-5,y-6,46,3,"#c4c0b7",175,[200,0]);
    R4(x-3,y-3,42,42,"#4d565e",192,[110,190]);
    gr=A.g.createLinearGradient(0,y,0,y+36);
    if(lt){gr.addColorStop(0,"#ffeab0");gr.addColorStop(1,"#e9b866")}else{gr.addColorStop(0,"#86a8c4");gr.addColorStop(.5,"#44607a");gr.addColorStop(1,"#26394b")}
    A.g.fillStyle=gr;A.g.fillRect(x,y,36,36);
    H.g.fillStyle="rgb(60,60,60)";H.g.fillRect(x,y,36,36);
    O.g.fillStyle=lt?"rgb(255,90,0)":"rgb(255,22,150)";O.g.fillRect(x,y,36,36);
    if(lt){eg=E.g.createLinearGradient(0,y,0,y+36);eg.addColorStop(0,ec);eg.addColorStop(1,"#d99a4a");E.g.fillStyle=eg;E.g.fillRect(x,y,36,36)}
    A.g.fillStyle="rgba(255,255,255,"+(lt?.1:.17)+")";A.g.beginPath();A.g.moveTo(x+3,y+33);A.g.lineTo(x+17,y+3);A.g.lineTo(x+25,y+3);A.g.lineTo(x+11,y+33);A.g.closePath();A.g.fill();
    R4(x+17,y,2,36,"#6d747b",172,[110,200]);R4(x,y+21,36,2,"#6d747b",172,[110,200]);
    if(lt){E.g.fillStyle="#000";E.g.fillRect(x+17,y,2,36);E.g.fillRect(x,y+21,36,2)}
    if(cur){A.g.fillStyle=curC;A.g.fillRect(x,y,curW,curH);O.g.fillStyle="rgb(255,215,0)";O.g.fillRect(x,y,curW,curH);H.g.fillStyle="rgb(95,95,95)";H.g.fillRect(x,y,curW,curH);
      if(lt){E.g.fillStyle="rgba(0,0,0,.55)";E.g.fillRect(x,y,curW,curH)}}
    if(grill){for(k=0;k<6;k++)R4(x+3+k*6,y,1.2,36,"#2b3034",218,[90,220]);R4(x,y+27,36,1.4,"#2b3034",218,[90,220])}
    R4(x-5,y+39,46,4,"#c9c6bd",205,[190,0]);R4(x-5,y+43,46,3,"rgba(0,0,0,.2)",null);
    if(ac){R4(x+24,y+44,16,9,"#a9adb0",195,[140,130]);R4(x+27,y+47,10,3,"#555",150,[150,60]);R4(x+30,y+53,3,10,"rgba(40,35,30,.13)",null)}}
  var id,d,i,m,fb,h,N,ng,od,n2,x2,y2,l,rt,up,dn,nx,ny,nl;
  // দেয়ালের দানা ও ছোপ
  id=A.g.getImageData(0,0,FS,FS);d=id.data;fb=fbmN(FS,[6,12],[.6,.4],r);
  for(i=0;i<FS*FS;i++){m=(.9+.2*fb[i])*(1+(r()-.5)*.07);d[i*4]*=m;d[i*4+1]*=m;d[i*4+2]*=m}
  A.g.putImageData(id,0,0);
  // উচ্চতা → নরমাল ম্যাপ
  id=H.g.getImageData(0,0,FS,FS);d=id.data;h=new Float32Array(FS*FS);n2=fbmN(FS,[24,64],[.5,.5],r);
  for(i=0;i<h.length;i++)h[i]=d[i*4]/255+(n2[i]-.5)*.05+(r()-.5)*.012;
  N=document.createElement("canvas");N.width=N.height=FS;ng=N.getContext("2d");od=ng.createImageData(FS,FS);
  for(y2=0;y2<FS;y2++){up=((y2+FS-1)%FS)*FS;dn=((y2+1)%FS)*FS;
    for(x2=0;x2<FS;x2++){l=(x2+FS-1)%FS;rt=(x2+1)%FS;
      nx=-(h[y2*FS+rt]-h[y2*FS+l])*2;ny=(h[dn+x2]-h[up+x2])*2;nl=1/Math.sqrt(nx*nx+ny*ny+1);i=(y2*FS+x2)*4;
      od.data[i]=cl255(nx*nl*.5+.5);od.data[i+1]=cl255(ny*nl*.5+.5);od.data[i+2]=cl255(nl*.5+.5);od.data[i+3]=255}}
  ng.putImageData(od,0,0);
  return {albedo:A.c,emissive:E.c,orm:O.c,normal:N}}
// গাড়ির রঙের মেটালিক ফ্লেক (ছোট এলোমেলো নরমাল) ও ক্লিয়ারকোটের হালকা অমসৃণতা
function genFlake(sz){var rnd=mkRnd(61),d=new Uint8Array(sz*sz*4),x,y,dx,dy,nx,ny,l,i,b=2;
  for(y=0;y<sz;y+=b)for(x=0;x<sz;x+=b){nx=(rnd()-.5)*.9;ny=(rnd()-.5)*.9;l=1/Math.sqrt(nx*nx+ny*ny+1);
    for(dy=0;dy<b;dy++)for(dx=0;dx<b;dx++){i=((y+dy)*sz+x+dx)*4;d[i]=cl255(nx*l*.5+.5);d[i+1]=cl255(ny*l*.5+.5);d[i+2]=cl255(l*.5+.5);d[i+3]=255}}
  return d}
function genPeel(sz){var n=fbmN(sz,[16,32],[.6,.4],mkRnd(71)),d=new Uint8Array(sz*sz*4),x,y,i,gx,gy,l;
  for(y=0;y<sz;y++)for(x=0;x<sz;x++){gx=(n[y*sz+(x+1)%sz]-n[y*sz+(x+sz-1)%sz])*6;gy=(n[((y+1)%sz)*sz+x]-n[((y+sz-1)%sz)*sz+x])*6;l=1/Math.sqrt(gx*gx+gy*gy+1);
    i=(y*sz+x)*4;d[i]=cl255(-gx*l*.5+.5);d[i+1]=cl255(-gy*l*.5+.5);d[i+2]=cl255(l*.5+.5);d[i+3]=255}
  return d}

// ---------- ম্যাটেরিয়ালে প্রয়োগ ----------
var MATS={tf:null,fl:null,pl:null,q:null},UNI={dAsp:{value:null},dMac:{value:null},dPav:{value:null}};
function dtex(d,sz,an){var t=new THREE.DataTexture(d,sz,sz,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=an;t.needsUpdate=true;return t}
function ctex(c,srgb,an){var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=an;if(srgb)t.encoding=THREE.sRGBEncoding;return t}
function killTex(t){if(t&&t.dispose)t.dispose()}
// একবারের সেটআপ: রাস্তার শেডার, গাড়ির রঙের ধরন, শহরের গাড়ির রং, কাচ
(function(){
  if(!MAT_ON||typeof THREE==="undefined"||typeof BMAT==="undefined")return;
  // রাস্তা (পিচ) ও ফুটপাত: মাটির টেক্সচারের ওপর বিশ্ব-স্থানাঙ্কে বসানো ডিটেইল (এক বড় ছবি বাড়ানো লাগে না)
  try{var f=function(v){return v.toFixed(1)},SS=f(S),AA=f(A),RR=f(R);
    GMAT.onBeforeCompile=function(sh){
      sh.uniforms.dAsp=UNI.dAsp;sh.uniforms.dMac=UNI.dMac;sh.uniforms.dPav=UNI.dPav;
      sh.vertexShader=sh.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;")
        .replace("#include <begin_vertex>","#include <begin_vertex>\nvWP=(modelMatrix*vec4(transformed,1.0)).xyz;");
      sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\nvarying vec3 vWP;uniform sampler2D dAsp,dMac,dPav;")
        .replace("#include <map_fragment>","#include <map_fragment>\n"+
          "vec2 gp=vWP.xz;vec2 gm=mod(gp,"+SS+");gm=min(gm,"+SS+"-gm);float gd=min(gm.x,gm.y);\n"+
          "float wR=1.0-smoothstep("+AA+"-0.08,"+AA+"+0.08,gd);\n"+
          "float wS=smoothstep("+AA+"-0.08,"+AA+"+0.08,gd)*(1.0-smoothstep("+RR+"-0.08,"+RR+"+0.08,gd));\n"+
          "float wO=1.0-wR-wS;\n"+
          "vec4 tA=texture2D(dAsp,gp*0.1667);vec4 tM=texture2D(dMac,gp*0.027);vec4 tP=texture2D(dPav,gp*0.4167);\n"+
          "float wet=clamp((0.95-roughness)/0.6,0.0,1.0);\n"+
          "float pud=wet*smoothstep(0.58,0.72,tM.g)*wR;float crk=tM.b*wR;\n"+
          "float aR=(0.65+0.7*tA.r)*(0.8+0.4*tM.r)*(1.0-0.45*crk);\n"+
          "float aS=(0.55+0.9*tP.r)*(0.88+0.24*tM.r);\n"+
          "float aO=0.9+0.2*tM.r;\n"+
          "diffuseColor.rgb*=(aR*wR+aS*wS+aO*wO)*(1.0-0.4*pud)*(1.0-0.15*wet*wR);")
        .replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+
          "roughnessFactor*=mix(1.0,0.88+0.24*(1.0-tA.r),wR);roughnessFactor=mix(roughnessFactor,0.05,pud);roughnessFactor=clamp(roughnessFactor+0.12*crk,0.04,1.0);")
        .replace("#include <normal_fragment_maps>","#include <normal_fragment_maps>\n"+
          "vec2 gn=((tA.gb-0.5)*2.0)*0.5*wR*(1.0-pud)+((tP.gb-0.5)*2.0)*0.8*wS;\n"+
          "normal=normalize(normal+(viewMatrix*vec4(gn.x,0.0,gn.y,0.0)).xyz);")};
    GMAT.customProgramCacheKey=function(){return "ground-detail-v1"};GMAT.needsUpdate=true
  }catch(e){console.info("রাস্তা/ফুটপাতের শেডার চালু হয়নি",e)}
  // গাড়ির রং: মেটালিক ফ্লেক + ক্লিয়ারকোট (টেক্সচার setTextureQuality-তে বসে); শহরের গাড়ির রংও একই ধাঁচে
  try{PAINT.metalness=.6;PAINT.roughness=.34;PAINT.clearcoat=1;PAINT.clearcoatRoughness=.04;PAINT.normalScale.set(.35,.35);PAINT.clearcoatNormalScale.set(.12,.12);
    if(typeof mat==="function"&&typeof MC!=="undefined"){var phys=(typeof BIG!=="undefined"&&BIG);
      mat=function(c){return MC[c]||(MC[c]=phys?new THREE.MeshPhysicalMaterial({color:c,metalness:.55,roughness:.34,clearcoat:1,clearcoatRoughness:.06,normalMap:MATS.tf,normalScale:new THREE.Vector2(.3,.3)}):new THREE.MeshStandardMaterial({color:c,metalness:.55,roughness:.38,normalMap:MATS.tf,normalScale:new THREE.Vector2(.3,.3)}))}}
  }catch(e){console.info("গাড়ির রঙের ম্যাটেরিয়াল চালু হয়নি",e)}
  // শহরের গাড়ির কাচ (আপনার গাড়ির কাচ player-car-model.js-এই তৈরি)
  try{if(typeof GL!=="undefined"){GL.color.setHex(0x14202c);GL.roughness=.05;GL.metalness=.85}}catch(e){console.info("কাচ চালু হয়নি",e)}
})();
// টেক্সচারের মান প্রয়োগ: দালান, রাস্তা/ফুটপাত, গাড়ির রং। আগের টেক্সচার মুছে নতুন বানায়, তাই বারবার ডাকা নিরাপদ
function setTextureQuality(q){
  if(!MAT_ON||typeof THREE==="undefined"||typeof BMAT==="undefined")return;
  var an=Math.min(q.anis||4,ren.capabilities.getMaxAnisotropy()),old;MATS.q=q;
  try{var F=genFacade(q.facade);
    old=[BMAT.map,BMAT.emissiveMap,BMAT.normalMap,BMAT.roughnessMap];
    BMAT.map=ctex(F.albedo,1,an);BMAT.emissiveMap=ctex(F.emissive,1,an);BMAT.normalMap=ctex(F.normal,0,an);BMAT.normalScale.set(.8,.8);
    BMAT.roughnessMap=BMAT.metalnessMap=ctex(F.orm,0,an);BMAT.roughness=1;BMAT.metalness=1;BMAT.needsUpdate=true;old.forEach(killTex)
  }catch(e){console.info("দালানের টেক্সচার চালু হয়নি",e)}
  try{old=[UNI.dAsp.value,UNI.dMac.value,UNI.dPav.value];
    UNI.dAsp.value=dtex(genAsphalt(q.detail),q.detail,an);UNI.dMac.value=dtex(genMacro(q.detail),q.detail,an);UNI.dPav.value=dtex(genPave(q.pave),q.pave,an);old.forEach(killTex)
  }catch(e){console.info("রাস্তার টেক্সচার চালু হয়নি",e)}
  try{old=[MATS.fl,MATS.pl,MATS.tf];
    MATS.fl=dtex(genFlake(q.flake),q.flake,an);MATS.pl=dtex(genPeel(128),128,an);MATS.pl.repeat.set(2,2);MATS.tf=MATS.fl.clone();MATS.tf.repeat.set(6,6);MATS.tf.needsUpdate=true;
    PAINT.normalMap=MATS.fl;PAINT.clearcoatNormalMap=MATS.pl;PAINT.needsUpdate=true;
    if(typeof MC!=="undefined")for(var k in MC)MC[k].normalMap=MATS.tf;
    killTex(old[0]);killTex(old[1]);killTex(old[2])
  }catch(e){console.info("গাড়ির রঙের টেক্সচার চালু হয়নি",e)}}
// Graphics Settings ছাড়া চালালেও যেন আপগ্রেড থাকে: লোড শেষে একবার ডিফল্ট মানে বানানো
addEventListener("load",function(){if(!MATS.q)setTextureQuality(MATQ)});
