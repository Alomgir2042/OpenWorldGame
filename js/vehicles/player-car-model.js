// js/vehicles/player-car-model.js — আপনার গাড়ির 3D মডেল: বাঁকানো বডি, আধা-স্বচ্ছ কাচ ও ভেতরের সিট, হেড/টেইল লাইট, বিস্তারিত চাকা
var wheels=[],carG=new THREE.Group(),PAINT,GLASS,HEADM,TAILM,pcI=0,
PCOL=[0xb3201a,0x1d4f91,0x1a1a1a,0xe8e8e8,0xf2c200,0x2e7d4f,0x6b6f76];
carG.rotation.order="YXZ";
function makeEnv(){var f=[],i,c,g,gr;
  for(i=0;i<6;i++){c=document.createElement("canvas");c.width=c.height=64;g=c.getContext("2d");
    if(i==2){g.fillStyle="#bfd8f0";g.fillRect(0,0,64,64)}else if(i==3){g.fillStyle="#6f7468";g.fillRect(0,0,64,64)}
    else{gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,"#9cc4ec");gr.addColorStop(.5,"#eaf2f8");gr.addColorStop(.52,"#7c8174");gr.addColorStop(1,"#5a5e55");g.fillStyle=gr;g.fillRect(0,0,64,64)}
    f.push(c)}
  var t=new THREE.CubeTexture(f);t.needsUpdate=true;t.encoding=THREE.sRGBEncoding;return t}
function extS(s,w,bev){var d=w-2*bev,g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:bev,bevelSize:bev,bevelSegments:5,curveSegments:10});
  g.translate(0,0,-d/2);g.rotateY(-Math.PI/2);return g}
function bodyShape(){var s=new THREE.Shape();s.moveTo(-2.0,.38);s.lineTo(2.0,.38);s.quadraticCurveTo(2.14,.38,2.14,.52);s.quadraticCurveTo(2.14,.68,2.0,.72);
  s.bezierCurveTo(1.6,.78,1.3,.8,.95,.84);s.lineTo(-1.3,.85);s.bezierCurveTo(-1.75,.85,-2.0,.82,-2.1,.7);s.quadraticCurveTo(-2.15,.5,-2.0,.38);return s}
function cabinShape(){var s=new THREE.Shape();s.moveTo(1.05,.88);s.bezierCurveTo(.8,1.1,.6,1.3,.42,1.38);s.lineTo(-.45,1.4);s.bezierCurveTo(-.8,1.3,-1.1,1.1,-1.38,.9);s.lineTo(1.05,.88);return s}

// ছোট অংশগুলো ম্যাটেরিয়াল-ভিত্তিক একটা mesh-এ জোড়া লাগানো হয় (draw call কম, গাড়ি হালকা থাকে)
function Tm(x,y,z,rx,ry,rz){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),new THREE.Vector3(1,1,1))}
function MG(parts){var pa=[],na=[],ua=[];
  parts.forEach(function(q){var g=q[0].index?q[0].toNonIndexed():q[0].clone();g.applyMatrix4(q[1]);
    var a=g.attributes.position.array,b=g.attributes.normal.array,c=g.attributes.uv?g.attributes.uv.array:null,i;
    for(i=0;i<a.length;i++){pa.push(a[i]);na.push(b[i])}
    for(i=0;i<a.length/3*2;i++)ua.push(c?c[i]:0);g.dispose()});
  var o=new THREE.BufferGeometry();o.setAttribute("position",new THREE.Float32BufferAttribute(pa,3));
  o.setAttribute("normal",new THREE.Float32BufferAttribute(na,3));o.setAttribute("uv",new THREE.Float32BufferAttribute(ua,2));return o}
function plateTex(){var c=document.createElement("canvas");c.width=256;c.height=66;var g=c.getContext("2d");
  g.fillStyle="#f6f6f0";g.fillRect(0,0,256,66);g.strokeStyle="#222";g.lineWidth=3;g.strokeRect(3,3,250,60);
  g.fillStyle="#1a1a1a";g.textAlign="center";g.font="bold 19px 'Hind Siliguri','Noto Sans Bengali',sans-serif";g.fillText("ঢাকা মেট্রো-গ",128,24);
  g.font="bold 30px 'Hind Siliguri','Noto Sans Bengali',sans-serif";g.fillText("১২-৩৪৫৬",128,55);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t}
(function(){
  var ENV=makeEnv();
  PAINT=new THREE.MeshPhysicalMaterial({color:PCOL[0],metalness:.55,roughness:.28,clearcoat:1,clearcoatRoughness:.08,envMap:ENV,envMapIntensity:1});
  // কাচ: গাঢ় নীলচে, আধা-স্বচ্ছ (ভেতরের সিট দেখা যায়), ক্লিয়ারকোটে আকাশের প্রতিফলন
  GLASS=new THREE.MeshPhysicalMaterial({color:0x101c28,metalness:.7,roughness:.04,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.5,depthWrite:false,envMap:ENV,envMapIntensity:1});
  var DARK=new THREE.MeshStandardMaterial({color:0x121212,roughness:.7,metalness:.1}),TIRE=new THREE.MeshStandardMaterial({color:0x151515,roughness:.92}),
  RIM=new THREE.MeshStandardMaterial({color:0xc9ced4,metalness:.95,roughness:.22,envMap:ENV}),
  DISC=new THREE.MeshStandardMaterial({color:0x6a6e73,metalness:.8,roughness:.45}),CAL=new THREE.MeshStandardMaterial({color:0xc01818,roughness:.5,metalness:.3}),
  CHR=new THREE.MeshStandardMaterial({color:0xd8dadd,metalness:1,roughness:.18,envMap:ENV}),
  LENS=new THREE.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.03,transparent:true,opacity:.26,depthWrite:false,clearcoat:1,envMap:ENV}),
  AMB=new THREE.MeshStandardMaterial({color:0x7a3a00,emissive:0xff8c1a,emissiveIntensity:.5}),REV=new THREE.MeshStandardMaterial({color:0xeeeeee,roughness:.3}),
  INT=new THREE.MeshStandardMaterial({color:0x1c1d20,roughness:.9}),PLATE=new THREE.MeshStandardMaterial({map:plateTex(),roughness:.5});
  HEADM=new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff4cc,emissiveIntensity:.6});
  TAILM=new THREE.MeshStandardMaterial({color:0x550000,emissive:0xff1a1a,emissiveIntensity:.5});
  function BX(w,h,d){return new THREE.BoxGeometry(w,h,d)}
  function CY(r,h,n){return new THREE.CylinderGeometry(r,r,h,n||12)}
  function mk(g,m,x,y,z,sh){var o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=!!sh;carG.add(o);return o}
  var DK=[],CH=[],PT=[],HD=[],TL=[],LN=[],AM=[],IN=[],RV=[];
  function add(list,g,x,y,z,rx,ry,rz){list.push([g,Tm(x,y,z,rx,ry,rz)])}
  function flush(list,mat,sh){if(list.length){var o=new THREE.Mesh(MG(list),mat);o.castShadow=!!sh;carG.add(o);return o}}
  // বডি, কাচের কেবিন, ছাদ
  mk(extS(bodyShape(),1.86,.08),PAINT,0,0,0,true);
  var cab=mk(extS(cabinShape(),1.56,.03),GLASS,0,0,0,true);cab.renderOrder=2;
  add(PT,BX(1.58,.05,.95),0,1.425,-.05);
  [-1,1].forEach(function(s){
    add(PT,BX(.05,.5,.07),s*.76,1.14,-.32);                                   // মাঝের থাম
    add(DK,BX(.012,.46,.02),s*.945,.62,.7);add(DK,BX(.012,.46,.02),s*.945,.62,-.3);add(DK,BX(.012,.46,.02),s*.945,.62,-1.25); // দরজার ফাঁক
    add(PT,BX(.12,.1,.2),s*1.0,.98,.6);add(DK,BX(.08,.03,.05),s*.96,.93,.62);  // সাইড আয়না
    var ar=new THREE.TorusGeometry(.4,.035,6,18,Math.PI);add(DK,ar,s*.94,.34,1.4,0,Math.PI/2,0);add(DK,ar.clone(),s*.94,.34,-1.35,0,Math.PI/2,0); // চাকার খিলান
    add(CH,BX(.012,.025,2.5),s*.95,.93,-.1);add(CH,BX(.02,.03,.14),s*.955,.78,.55);add(CH,BX(.02,.03,.14),s*.955,.78,-.45); // জানালার ক্রোম রেখা, দরজার হাতল
    add(DK,BX(.03,.1,2.5),s*.95,.42,0);                                       // সাইড স্কার্ট
    // হেডলাইট: কালো খোল, ভেতরে দুটি বাল্ব, ওপরে স্বচ্ছ লেন্স, নিচে DRL ও টার্ন সিগন্যাল
    add(DK,BX(.52,.18,.06),s*.62,.68,2.185);add(CH,BX(.3,.08,.02),s*.62,.71,2.22);
    add(HD,CY(.04,.03,12),s*.54,.7,2.235,Math.PI/2,0,0);add(HD,CY(.04,.03,12),s*.7,.7,2.235,Math.PI/2,0,0);
    add(LN,BX(.5,.16,.025),s*.62,.68,2.248);add(HD,BX(.42,.02,.02),s*.62,.585,2.25);add(AM,BX(.12,.05,.02),s*.8,.585,2.225);
    add(HD,BX(.1,.08,.04),s*.7,.42,2.24);                                    // ফগ ল্যাম্প
    // টেইললাইট: ক্লাস্টার, ভেতরে কালো রেখা, রিভার্স লাইট
    add(TL,BX(.5,.14,.04),s*.62,.74,-2.215);add(DK,BX(.46,.02,.02),s*.62,.74,-2.24);add(RV,BX(.14,.05,.02),s*.82,.66,-2.22);add(TL,BX(.06,.04,.02),s*.8,.36,-2.255);
    add(CH,CY(.04,.2,12),s*.5,.3,-2.2,Math.PI/2,0,0);                         // দুই এক্সহস্ট
  });
  add(TL,BX(.9,.03,.02),0,.78,-2.255);                                       // পেছনের LED বার
  add(DK,BX(.9,.14,.06),0,.58,2.24);add(DK,BX(1.1,.1,.06),0,.4,2.24);add(CH,BX(1.0,.03,.05),0,.66,2.25); // গ্রিল
  [.53,.57,.61].forEach(function(y){add(CH,BX(.84,.012,.02),0,y,2.275)});     // গ্রিলের পাতি
  add(DK,BX(1.7,.12,.1),0,.36,-2.2);add(DK,BX(1.7,.12,4.0),0,.3,0);add(DK,BX(1.5,.05,.2),0,.31,2.2); // বাম্পার, নিচের অংশ, সামনের ঠোঁট
  add(DK,BX(1.6,.012,.012),0,.8,1.1);add(DK,BX(1.5,.012,.012),0,.85,-1.55);  // বনেট ও বুটের ফাঁক
  add(DK,BX(1.0,.012,2.2),0,.915,.5);add(DK,CY(.008,.5,5),-.7,1.62,-1.0);    // কাচের নিচের কালো অংশ, অ্যান্টেনা
  add(CH,BX(.1,.08,.04),0,.5,2.3);                                           // সামনের প্রতীক
  // ভেতরের অংশ: ড্যাশবোর্ড, স্টিয়ারিং, সিট (কাচ আধা-স্বচ্ছ, তাই দেখা যায়)
  add(IN,BX(1.34,.1,.34),0,.94,.78);add(IN,BX(.4,.08,.1),.4,1.0,.74);add(IN,new THREE.TorusGeometry(.15,.014,8,16),.4,1.03,.55,.9,0,0);
  [-.4,.4].forEach(function(x){add(IN,BX(.5,.12,.5),x,.95,.1);add(IN,BX(.5,.42,.1),x,1.1,-.22,-.18,0,0);add(IN,BX(.24,.12,.07),x,1.32,-.25,-.18,0,0)});
  add(IN,BX(1.3,.12,.5),0,.95,-.85);add(IN,BX(1.3,.4,.1),0,1.1,-1.16,-.15,0,0);
  [-.35,.35].forEach(function(x){add(IN,BX(.26,.11,.07),x,1.3,-1.18,-.15,0,0)});
  flush(PT,PAINT,true);flush(DK,DARK);flush(CH,CHR);flush(HD,HEADM);flush(TL,TAILM);flush(LN,LENS).renderOrder=2;flush(AM,AMB);flush(RV,REV);flush(IN,INT);
  // নাম্বার প্লেট
  mk(BX(.5,.13,.02),PLATE,0,.5,2.26);mk(BX(.5,.13,.02),PLATE,0,.55,-2.26);
  // চাকা: টায়ার (গোলাকার পাশ), অ্যালয় রিম (১০ স্পোক, লাগ নাট), ব্রেক ডিস্ক, লাল ক্যালিপার (স্টিয়ারিংয়ের সাথে ঘোরে, চাকার সাথে ঘোরে না)
  var tp=[[.22,-.115],[.285,-.125],[.325,-.105],[.342,-.06],[.345,0],[.342,.06],[.325,.105],[.285,.125],[.22,.115]].map(function(a){return new THREE.Vector2(a[0],a[1])});
  [[-.86,1.4,1],[.86,1.4,1],[-.86,-1.35,0],[.86,-1.35,0]].forEach(function(q){
    var sx=q[0]<0?-1:1,pv=new THREE.Group(),sp=new THREE.Group(),tg=new THREE.LatheGeometry(tp,28),rim=[],dsc=[],k,m;
    tg.rotateZ(Math.PI/2);var tire=new THREE.Mesh(tg,TIRE);tire.castShadow=true;sp.add(tire);
    function RXm(a,off){return new THREE.Matrix4().makeTranslation(sx*.1,0,0).multiply(new THREE.Matrix4().makeRotationX(a)).multiply(new THREE.Matrix4().makeTranslation(0,off,0))}
    rim.push([CY(.215,.03,28),Tm(sx*.085,0,0,0,0,Math.PI/2)]);rim.push([new THREE.TorusGeometry(.215,.012,6,28),Tm(sx*.09,0,0,0,Math.PI/2,0)]);
    for(k=0;k<10;k++)rim.push([BX(.03,.17,.045),RXm(k*Math.PI/5,.12)]);
    rim.push([CY(.05,.05,16),Tm(sx*.11,0,0,0,0,Math.PI/2)]);
    for(k=0;k<5;k++)rim.push([CY(.012,.02,8),new THREE.Matrix4().makeTranslation(sx*.125,0,0).multiply(new THREE.Matrix4().makeRotationX(k*Math.PI*2/5)).multiply(new THREE.Matrix4().makeTranslation(0,.075,0)).multiply(new THREE.Matrix4().makeRotationZ(Math.PI/2))]);
    sp.add(new THREE.Mesh(MG(rim),RIM));
    dsc.push([CY(.2,.02,28),Tm(sx*.05,0,0,0,0,Math.PI/2)]);dsc.push([CY(.09,.05,16),Tm(sx*.065,0,0,0,0,Math.PI/2)]);sp.add(new THREE.Mesh(MG(dsc),DISC));
    pv.add(sp);m=new THREE.Mesh(BX(.07,.12,.09),CAL);m.position.set(sx*.06,.14,-.1);pv.add(m);
    pv.position.set(q[0],.34,q[1]);carG.add(pv);wheels.push({p:pv,s:sp,f:q[2]})});
  scene.add(carG)})();
