// js/environment/sky.js — আকাশ: রঙের ঢাল, সূর্য/চাঁদ ও আলোর ছটা, সূর্যাস্তের রং, চলমান মেঘ, রাতের তারা
// সব হিসাব একটা shader-এ। রং, সূর্যের দিক, মেঘের পরিমাণ ইত্যাদি daynight-weather.js প্রতি ফ্রেমে uniform-এ পাঠায়।
var DUSK=new THREE.Color(.30,.22,.46); // সন্ধ্যার আকাশের ওপরের দিকের বেগুনি আভা
var SKY_FRAG=[
"varying vec3 d;",
"uniform vec3 top,hor,sc,sd,wc;",
"uniform float nk,tm,cov,cdk,wg,cq;",
"float h3(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}",
"float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}",
"float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
"  return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}",
// মেঘের নয়েজ: cq অক্টেভ (গ্রাফিক্স সেটিংস অনুযায়ী ২-৫)
"float fbm(vec2 p){float a=.5,s=0.,n=0.;for(int i=0;i<5;i++){if(float(i)>=cq)break;s+=a*vn(p);n+=a;p=p*2.03+vec2(17.1,9.2);a*=.5;}return s/n;}",
"void main(){",
"  vec3 v=normalize(d);float y=max(v.y,0.);",
// আকাশের মূল ঢাল ও দিগন্তের কুয়াশা
"  vec3 c=mix(hor,top,pow(y,.5));",
"  c=mix(c,hor*1.06+.02,exp(-y*10.)*.3);",
"  if(v.y<0.)c=mix(hor,hor*.55,1.-smoothstep(-.35,0.,v.y));",
"  float s=max(dot(v,sd),0.);",
// সূর্যাস্ত/সূর্যোদয়: সূর্যের দিকের দিগন্তে উষ্ণ রঙের পটি
"  vec2 vh=normalize(v.xz+vec2(1e-4)),sh=normalize(sd.xz+vec2(1e-4));",
"  float az=max(dot(vh,sh),0.);",
"  float band=exp(-y*5.5)*(.2+.8*pow(az,2.2));",
"  c=mix(c,wc,clamp(wg*band*1.15,0.,1.));",
// সূর্য/চাঁদের চারপাশের ছটা ও চাকতি
"  c+=sc*(pow(s,6.)*.12+pow(s,40.)*.3);",
"  c+=sc*smoothstep(.99925,.9996,s)*mix(5.,2.2,nk);",
// তারা (ঝিকমিক করে)
"  vec3 sp=floor(v*260.);",
"  c+=vec3(step(.9975,h3(sp)))*smoothstep(.55,1.,nk)*(.65+.35*sin(tm*2.7+h3(sp+3.)*40.))*smoothstep(.05,.3,v.y);",
// মেঘ: আকাশে সমতল মেঘ-স্তরে প্রক্ষেপ, বাতাসে ভেসে যায়
"  if(v.y>.005){",
"    vec2 p=v.xz/(v.y+.18)*1.15+vec2(tm*.010,tm*.004);",
"    float n=fbm(p*1.6);",
"    float cl=smoothstep(1.-cov,1.-cov+.30,n);",
"    float lit=clamp(.5+(n-fbm(p*1.6+sh*.22))*3.2,0.,1.);",   // সূর্যমুখী দিক উজ্জ্বল, উল্টো দিক ছায়া
"    float day=1.-nk;",
"    vec3 lc=sc*(.55+.45*day)+vec3(.12)*day;",
"    vec3 dc=mix(top,hor,.45)*.9+vec3(.07)*day;",
"    vec3 col=mix(dc,lc,lit);",
"    col=mix(col,vec3(.36,.39,.44)*(1.-.65*nk),cdk*.75);",     // বৃষ্টিতে ধূসর ভারী মেঘ
"    col*=1.-.55*nk;",
"    col+=sc*pow(s,24.)*(1.-cl*.0)*.18*(1.-cdk);",              // মেঘের কিনারায় রুপালি ঝিলিক
"    c=mix(c,col,cl*smoothstep(0.,.2,v.y));",                   // দিগন্তের কাছে মেঘ কুয়াশায় মিশে যায়
"  }",
"  gl_FragColor=vec4(c,1.);",
"}"].join("\n");
var SKY=new THREE.Mesh(new THREE.SphereGeometry(900,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
  uniforms:{top:{value:new THREE.Color(.25,.5,.9)},hor:{value:new THREE.Color(.7,.8,.93)},sd:{value:new THREE.Vector3(0,1,0)},nk:{value:0},sc:{value:new THREE.Color(1,.9,.7)},
    tm:{value:0},cov:{value:.45},cdk:{value:0},wg:{value:0},wc:{value:new THREE.Color(1,.5,.22)},cq:{value:4}},
  vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
  fragmentShader:SKY_FRAG}));
SKY.renderOrder=-1;SKY.frustumCulled=false;scene.add(SKY);
