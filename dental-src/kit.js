// Набор «деталей» для процедурных моделей инструментов. Единицы — сантиметры, рабочий конец смотрит в +X.
import * as THREE from 'three';
export const V=(x,y=0,z=0)=>new THREE.Vector3(x,y,z);

function tex(draw,rx,ry){const c=document.createElement('canvas');c.width=c.height=64;draw(c.getContext('2d'));
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t;}
const knurlTex=tex(g=>{g.fillStyle='#000';g.fillRect(0,0,64,64);for(let i=0;i<64;i++)for(let j=0;j<64;j++){
  const a=Math.abs(((i+j)%16)-8)/8,b=Math.abs(((i-j+64)%16)-8)/8,h=Math.round(255*Math.min(a,b));g.fillStyle=`rgb(${h},${h},${h})`;g.fillRect(i,j,1,1);}},1,1);
const m=o=>new THREE.MeshStandardMaterial(Object.assign({side:THREE.DoubleSide,envMapIntensity:1},o));
export const MAT={
  steel:m({color:0xc6ccd1,metalness:1,roughness:.27}),
  satin:m({color:0xc3c8cc,metalness:1,roughness:.42}),
  knurl:m({color:0xb9bfc4,metalness:1,roughness:.4,bumpMap:knurlTex,bumpScale:6}),
  dark:m({color:0x4a4f55,metalness:.9,roughness:.45}),
  gold:m({color:0xd8ad52,metalness:1,roughness:.3}),
  black:m({color:0x17191c,metalness:.2,roughness:.55}),
  white:m({color:0xeef0ee,metalness:0,roughness:.4}),
  blue:m({color:0x2f6fb5,metalness:0,roughness:.45}),
  rubber:m({color:0x3c4a52,metalness:0,roughness:.8}),
  glass:new THREE.MeshPhysicalMaterial({color:0xdff3ff,metalness:0,roughness:.05,transparent:true,opacity:.32,side:THREE.DoubleSide,depthWrite:false}),
  liquid:m({color:0x9fd3e8,transparent:true,opacity:.55,roughness:.2}),
  mirror:m({color:0xffffff,metalness:1,roughness:.02}),
};

const lerp=(a,b,t)=>a+(b-a)*t;
// значение по опорным точкам [[t,v],...] с плавными переходами
export function ramp(k){if(typeof k==='number')return()=>k;return t=>{if(t<=k[0][0])return k[0][1];
  for(let i=1;i<k.length;i++)if(t<=k[i][0]){let u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]||1);u=u*u*(3-2*u);return lerp(k[i-1][1],k[i][1],u);}
  return k[k.length-1][1];};}

function curveOf(pts,tension){const p=pts.map(q=>V(q[0],q[1]||0,q[2]||0));
  return p.length===2?new THREE.LineCurve3(p[0],p[1]):new THREE.CatmullRomCurve3(p,false,'centripetal',tension??.5);}
function frame(curve,u,ref){const T=curve.getTangentAt(u).normalize();
  const S=ref.clone().addScaledVector(T,-ref.dot(T));if(S.lengthSq()<1e-6)S.set(0,1,0).addScaledVector(T,-T.y);S.normalize();
  return{T,S,B:new THREE.Vector3().crossVectors(T,S).normalize()};}

function grid(rows,cols,fn,caps,uvScale){const pos=[],uv=[],idx=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){const p=fn(i/rows,j%cols);pos.push(p.x,p.y,p.z);uv.push(i/rows*uvScale[0],j/cols*uvScale[1]);}
  const n=cols+1;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){const a=i*n+j,b=a+n;idx.push(a,b,a+1,b,b+1,a+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const parts=[g];
  if(caps)for(const end of[0,rows]){const c=[],ci=[];let cx=0,cy=0,cz=0;
    for(let j=0;j<cols;j++){const k=(end*n+j)*3;c.push(pos[k],pos[k+1],pos[k+2]);cx+=pos[k];cy+=pos[k+1];cz+=pos[k+2];}
    c.push(cx/cols,cy/cols,cz/cols);for(let j=0;j<cols;j++)ci.push(cols,j,(j+1)%cols);
    const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(c,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(new Array((cols+1)*2).fill(0),2));h.setIndex(ci);h.computeVertexNormals();parts.push(h);}
  return parts;}
function meshes(g,geos,mat){for(const q of geos)g.add(new THREE.Mesh(q,mat));return g;}

// Стержень переменного сечения вдоль кривой. a — полуширина поперёк плоскости изгиба (ось ref), b — полутолщина в плоскости.
export function sweep(g,pts,a,b,o={}){const c=curveOf(pts,o.tension),ref=o.ref||V(0,0,1),ra=ramp(a),rb=ramp(b??a),e=2/(o.sq||2),N=o.sides||24,L=c.getLength();
  const sg=(x)=>Math.sign(x)*Math.pow(Math.abs(x),e);
  return meshes(g,grid(o.seg||Math.max(16,Math.min(160,Math.round(L*14))),N,(u,j)=>{const{S,B}=frame(c,u,ref),th=j/N*Math.PI*2;
    return c.getPointAt(u).addScaledVector(S,ra(u)*sg(Math.cos(th))).addScaledVector(B,rb(u)*sg(Math.sin(th)));},true,[o.tile||L*3,o.around||3]),o.mat||MAT.steel);}

// Желобоватая щёчка/лезвие: вогнутость смотрит в сторону dir по оси ref. w — полуширина, th — толщина, d — глубина желоба.
// tip: 'round' | 'point' | 'flat' | 'two'
export function trough(g,pts,w,th,d,dir,o={}){const c=curveOf(pts,o.tension),ref=o.ref||V(0,0,1),rw=ramp(w),rt=ramp(th),rd=ramp(d),K=12,tip=o.tip||'round',L=c.getLength();
  const cut=o.cut??Math.min(.45,(typeof w==='number'?w:w[w.length-1][1])*1.5/L);
  const end=v=>{const x=Math.abs(v);if(tip==='flat')return 1;if(tip==='point')return 1-cut*Math.pow(x,.9);
    if(tip==='two')return 1-cut*(1-Math.abs(x-.65)/.65);return 1-cut*(1-Math.sqrt(Math.max(0,1-x*x*.97)));};
  return meshes(g,grid(o.seg||70,K*2+2,(u,j)=>{const inner=j>K,k=inner?K*2+1-j:j,v=k/K*2-1,t=u*end(v),{S,B}=frame(c,Math.min(1,t),ref);
    const depth=rd(t)*(v*v-.5),thick=inner?rt(t)*(1-.55*Math.pow(Math.abs(v),4)):0;
    return c.getPointAt(Math.min(1,t)).addScaledVector(B,v*rw(t)).addScaledVector(S,dir*(depth+thick-rt(t)/2));},true,[4,1]),o.mat||MAT.steel);}

// плоская деталь по контуру [[x,y],...]
export function plate(g,outline,depth,o={}){const s=new THREE.Shape(outline.map(p=>new THREE.Vector2(p[0],p[1])));
  for(const h of o.holes||[])s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],p[1]))));
  const bv=o.bevel??Math.min(.04,depth*.35);
  const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.005,depth-bv*2),bevelEnabled:bv>0,bevelSize:bv,bevelThickness:bv,bevelSegments:2,curveSegments:24,bevelOffset:-bv});
  q.translate(0,0,-Math.max(.005,depth-bv*2)/2);const me=new THREE.Mesh(q,o.mat||MAT.steel);if(o.pos)me.position.set(...o.pos);if(o.rot)me.rotation.set(...o.rot);g.add(me);return me;}
export function mesh(g,geo,mat,pos,rot){const me=new THREE.Mesh(geo,mat||MAT.steel);if(pos)me.position.set(...pos);if(rot)me.rotation.set(...rot);g.add(me);return me;}
export const ball=(g,p,r,mat,s)=>{const m_=mesh(g,new THREE.SphereGeometry(r,24,16),mat,p);if(s)m_.scale.set(...s);return m_;};
export const box=(g,p,s,mat,rot)=>mesh(g,new THREE.BoxGeometry(...s),mat,p,rot);
export const cyl=(g,a,b,r1,r2,mat,sides=28)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),me=mesh(g,new THREE.CylinderGeometry(r2??r1,r1,d.length(),sides),mat);
  me.position.copy(A).addScaledVector(d,.5);me.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return me;};
export const cone=(g,a,b,r,mat)=>cyl(g,a,b,r,.004,mat,16);
// тело вращения вокруг оси X: профиль [[x,r],...]
export function lathe(g,prof,mat,o={}){const q=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(Math.max(.001,p[1]),p[0])),o.sides||40);q.rotateZ(-Math.PI/2);
  const me=mesh(g,o.flat?q.toNonIndexed():q,mat,o.pos);if(o.flat)me.geometry.computeVertexNormals();if(o.scale)me.scale.set(...o.scale);return me;}
export function screw(g,p,r,h){cyl(g,[p[0],p[1]-h,p[2]],[p[0],p[1]+h,p[2]],r,r,MAT.satin);for(const s of[1,-1])box(g,[p[0],p[1]+s*(h+.002),p[2]],[r*1.6,.012,r*.28],MAT.dark);}
