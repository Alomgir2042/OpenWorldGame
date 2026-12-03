// js/core/engine.js — রেন্ডারার, ক্যামেরা, আলো
var scene=new THREE.Scene();scene.background=new THREE.Color(0xa9cdee);scene.fog=new THREE.Fog(0xa9cdee,120,650);
var cam=new THREE.PerspectiveCamera(65,1,.5,1500);
var ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio||1,2));
ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;ren.outputEncoding=THREE.sRGBEncoding;
ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;ren.domElement.className="gl";document.body.prepend(ren.domElement);
function rsz(){ren.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener("resize",rsz);rsz();
var HEMI=new THREE.HemisphereLight(0xdceeff,0x6b6f62,.8);scene.add(HEMI);
var sun=new THREE.DirectionalLight(0xfff0d8,1.4);sun.castShadow=true;var BIG=innerWidth>900&&!/Mobi|Android/.test(navigator.userAgent);sun.shadow.mapSize.set(BIG?4096:2048,BIG?4096:2048);
var shc=sun.shadow.camera;shc.left=shc.bottom=-70;shc.right=shc.top=70;shc.near=10;shc.far=320;sun.shadow.bias=-.0004;sun.shadow.normalBias=.05;scene.add(sun,sun.target);

