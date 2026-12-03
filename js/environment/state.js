// js/environment/state.js — সময়, আবহাওয়া ও আলোর অবস্থা
var FOGK=1,CLOUDQ=4,tod=9,clk=0,rainOn=false,rainK=0,GMAT,BMAT,SUNX=70,SUNY=110,lastTk=-1,SC=new THREE.Color(),WC=new THREE.Color(1,.55,.3),GC=new THREE.Color(),CC=new THREE.Color(),LHM,LH=[],HL=[],
 HLM=new THREE.MeshBasicMaterial({color:0x999999}),TLM=new THREE.MeshBasicMaterial({color:0xaa1111}),LAMP=new THREE.MeshBasicMaterial({color:0x777777}),SIGC=[0x2cff6a,0xffc933,0xff3030];
