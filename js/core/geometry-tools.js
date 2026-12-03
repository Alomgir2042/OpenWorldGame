// js/core/geometry-tools.js — জ্যামিতি জোড়া লাগানোর সরঞ্জাম (গাছ ও মানুষের জন্য)
function MX(x,y,z,sx,sy,sz){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion(),new THREE.Vector3(sx||1,sy||sx||1,sz||sx||1))}
function MXR(x,y,z,rx,ry,rz){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1))}
function TB(){this.P=[];this.C=[]}
TB.prototype.geo=function(g,m,c,jit,shade){
  g=g.index?g.toNonIndexed():g.clone();var a=g.attributes.position.array,i;
  if(jit)for(i=0;i<a.length;i+=3){var h=Math.sin(Math.round(a[i]*50)*12.9898+Math.round(a[i+1]*50)*78.233+Math.round(a[i+2]*50)*37.719)*43758.5453,f=1+jit*((h-Math.floor(h))-.5);a[i]*=f;a[i+1]*=f;a[i+2]*=f}
  g.applyMatrix4(m);g.computeVertexNormals();
  var p=g.attributes.position.array,n=g.attributes.normal.array;
  for(i=0;i<p.length;i+=3){this.P.push(p[i],p[i+1],p[i+2]);var s=shade?.72+.38*(n[i+1]*.5+.5):1;this.C.push(c[0]*s,c[1]*s,c[2]*s)}
  return this};
TB.prototype.tri=function(a,b,c,col){this.P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);for(var i=0;i<3;i++)this.C.push(col[0],col[1],col[2]);return this};
TB.prototype.build=function(){var g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(this.P,3));g.setAttribute("color",new THREE.Float32BufferAttribute(this.C,3));g.computeVertexNormals();return g};
