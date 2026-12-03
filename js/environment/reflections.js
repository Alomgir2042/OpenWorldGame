// js/environment/reflections.js — ধাপ ৯: আকাশ থেকে বাস্তব প্রতিফলন (environment map)
// আকাশের shader থেকে একটা প্রতিফলন-ম্যাপ বানায় এবং সময়/আবহাওয়া বদলালে নিজে হালনাগাদ করে।
// গাড়ির রং-কাচ-ক্রোম, শহরের গাড়ি, .glb মডেল, দালানের গায়ে আভা ও বৃষ্টিতে ভেজা রাস্তার চকচকে ভাব দেয়।
// বন্ধ করতে চাইলে নিচের REFL_ON=false করুন (আগের মতো স্থির প্রতিফলনে ফিরে যাবে)।
var REFL_ON=!SAFE.refl,REFL_GAP=(typeof BIG!=="undefined"&&BIG)?2.5:4,reflPMREM,reflScene,reflGround,reflTarget=null,reflTimer=0,reflFail=false;
function reflectInit(){
  if(!REFL_ON)return;
  try{
    reflPMREM=new THREE.PMREMGenerator(ren);
    reflScene=new THREE.Scene();
    // একই আকাশ shader, ছোট গোলকে (shader দিক ধরে কাজ করে, তাই মাপ বদলালে ফল একই)
    var sm=new THREE.Mesh(new THREE.SphereGeometry(1,24,12),SKY.material);sm.scale.setScalar(40);sm.renderOrder=-1;sm.frustumCulled=false;reflScene.add(sm);
    // নিচের দিকে মাটির রং, নইলে গাড়ির নিচে আকাশ প্রতিফলিত হবে
    reflGround=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshBasicMaterial({color:0x6b6e68,fog:false}));
    reflGround.rotation.x=-Math.PI/2;reflGround.position.y=-1.5;reflScene.add(reflGround);
    reflectBuild()
  }catch(e){reflFail=true;console.info("প্রতিফলন-ম্যাপ চালু হয়নি, আগের ব্যবস্থা চলছে",e)}}
function reflLevels(){
  var el=Math.sin((tod-6)/12*Math.PI),dk=Math.max(0,Math.min(1,(el+.1)/.35));return {dk:dk,ei:.15+.85*dk}}
function reflApply(tex){
  var L=reflLevels(),seen=[];
  function reg(m,k){if(!m||!m.isMeshStandardMaterial||seen.indexOf(m)>=0)return;seen.push(m);
    m.envMap=tex;m.envMapIntensity=k;if(!m.userData.reflOn){m.userData.reflOn=1;m.needsUpdate=true}}
  function glossy(m){return m&&m.isMeshStandardMaterial&&(m.envMap||m.metalness>.3||m.roughness<.6)}
  function walk(o,k){o.traverse(function(n){if(!n.isMesh)return;var ms=Array.isArray(n.material)?n.material:[n.material];
    ms.forEach(function(m){if(glossy(m)||m.userData.reflOn)reg(m,k)})})}
  walk(carG,L.ei);
  for(var i=0;i<TR.length;i++)walk(TR[i].m,L.ei*.85);
  if(typeof PAINT!=="undefined")reg(PAINT,L.ei);if(typeof GLASS!=="undefined")reg(GLASS,L.ei);
  // দালান: হালকা আভা; রাস্তা: শুকনো থাকলে প্রায় নেই, বৃষ্টিতে ভিজলে আকাশের ঝিলিক
  reg(BMAT,.12+.5*L.dk);
  reg(GMAT,.05+.75*rainK*(.4+.6*L.dk))}
function reflectBuild(){
  var L=reflLevels(),g=.2+.8*L.dk;
  reflGround.material.color.setRGB(.42*g,.43*g,.4*g);
  var old=reflTarget;reflTarget=reflPMREM.fromScene(reflScene,0,.1,100);
  reflApply(reflTarget.texture);
  if(old)old.dispose()}
function reflectStep(dt){
  if(!REFL_ON||reflFail)return;
  reflTimer+=dt;if(reflTimer<REFL_GAP)return;reflTimer=0;
  try{reflectBuild()}catch(e){reflFail=true;console.info("প্রতিফলন হালনাগাদ বন্ধ",e)}}
