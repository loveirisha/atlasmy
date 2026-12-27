/* Биомеханика: отрисовка и интерфейс раздела */
;(()=>{
const G=window.BIOG,{sub,add,mul,dot,cross,len,norm,clamp,ap}=G;
const el=(tag,parent,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent&&parent.append(e);return e};
const btn=(parent,text,fn,cls='bio-btn')=>{const b=el('button',parent,cls,text);b.type='button';b.onclick=fn;return b};

el('style',document.head).textContent=`
#bio{position:fixed;inset:0;z-index:260;background:var(--bg);color:var(--text);display:flex;flex-direction:column}
#bio[hidden],#bio [hidden]{display:none!important}
.bio-head{display:flex;align-items:center;gap:8px;padding:8px 12px;flex:none}
.bio-head h2{flex:1;margin:0;font-size:17px;line-height:1.25}
.bio-ic{min-width:40px;height:38px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:15px;cursor:pointer}
.bio-main{flex:1;display:flex;flex-direction:column;min-height:0}
.bio-stage{position:relative;flex:none;height:46vh;min-height:210px;background:radial-gradient(circle at 50% 35%,#2a3546,#0d1117 75%);overflow:hidden}
.bio-stage canvas{display:block;width:100%;height:100%;touch-action:none;cursor:grab}
.bio-read{position:absolute;left:10px;top:8px;max-width:62%;font-size:13px;font-weight:600;color:#fff;background:rgba(0,0,0,.55);padding:5px 10px;border-radius:10px;pointer-events:none;white-space:pre-line}
.bio-read:empty{display:none}
.bio-views{position:absolute;right:6px;top:6px;display:flex;flex-direction:column;gap:5px}
.bio-views button{width:40px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.5);color:#fff;font-size:12px;cursor:pointer;padding:0}
.bio-lab{position:absolute;transform:translate(-50%,-50%);font-size:12px;font-weight:600;color:#fff;background:rgba(0,0,0,.65);border-radius:8px;padding:2px 7px;pointer-events:none;white-space:nowrap}
.bio-load{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#cfd8e3;font-size:14px;text-align:center;padding:20px}
.bio-ctl{display:flex;align-items:center;gap:8px;padding:8px 12px;flex:none;border-bottom:1px solid var(--border)}
.bio-ctl input[type=range]{flex:1;min-width:0;accent-color:var(--accent)}
.bio-panel{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:8px 14px 40px;min-height:0}
.bio-panel p,.bio-panel li{font-size:14px;line-height:1.55}
.bio-panel p{margin:8px 0}
.bio-panel ul,.bio-panel ol{margin:6px 0;padding-left:20px}
.bio-panel h3{margin:16px 0 4px;font-size:14px;color:var(--accent)}
.bio-panel table{width:100%;border-collapse:collapse;font-size:13px;margin:8px 0}
.bio-panel td,.bio-panel th{border:1px solid var(--border);padding:5px 7px;text-align:left;vertical-align:top}
.bio-note{font-size:12px!important;opacity:.65}
.bio-chips{display:flex;gap:6px;overflow-x:auto;padding:2px 0 8px;scrollbar-width:none}
.bio-chips::-webkit-scrollbar{display:none}
.bio-chip{flex:none;padding:8px 12px;border-radius:99px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}
@media (min-width:900px){#bio .bio-chips{flex-wrap:wrap}}
.bio-chip.on{background:var(--accent);border-color:var(--accent);color:#06130f;font-weight:600}
.bio-btn{display:block;width:100%;box-sizing:border-box;text-align:left;padding:12px 14px;margin:7px 0;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:14px;line-height:1.4;cursor:pointer}
.bio-btn small{display:block;opacity:.65;font-size:12px;margin-top:2px}
.bio-btn.ok{border-color:#4fd1a5;background:rgba(79,209,165,.2)}
.bio-btn.bad{border-color:#e4584f;background:rgba(228,88,79,.2)}
.bio-mus{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.bio-mus button{display:flex;align-items:center;gap:6px;padding:6px 10px;border-radius:10px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:12.5px;cursor:pointer;text-align:left}
.bio-mus button.on{border-color:#fff;box-shadow:0 0 0 1px #fff}
.bio-mus i{width:10px;height:10px;border-radius:50%;flex:none}
.bio-checks{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:13px;margin:4px 0}
.bio-checks label{display:flex;align-items:center;gap:6px;padding:4px 0}
.bio-field{display:block;font-size:13px;margin:10px 0}
.bio-field input{width:100%;accent-color:var(--accent)}
.bio-plain .bio-stage,.bio-plain .bio-ctl{display:none}
.bio-home{max-width:640px;margin:0 auto}
@media (min-width:900px){
 .bio-main{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(360px,1fr);grid-template-rows:minmax(0,1fr) auto}
 .bio-stage{height:auto;min-height:0;grid-column:1;grid-row:1}
 .bio-ctl{grid-column:1;grid-row:2;border-bottom:0}
 .bio-panel{grid-column:2;grid-row:1/3;border-left:1px solid var(--border)}
 .bio-plain.bio-main{display:flex;flex-direction:column}.bio-plain .bio-panel{border-left:0}
}
@media (max-height:520px) and (min-width:600px) and (max-width:899px){
 .bio-main{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:minmax(0,1fr) auto}
 .bio-stage{height:auto;min-height:0;grid-column:1;grid-row:1}.bio-ctl{grid-column:1;grid-row:2}.bio-panel{grid-column:2;grid-row:1/3}
 .bio-plain.bio-main{display:flex;flex-direction:column}
}`;

/* ---------- окно ---------- */
const root=el('div',document.body);root.id='bio';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Биомеханика');
const head=el('div',root,'bio-head');
const backB=btn(head,'‹',()=>api.back(),'bio-ic');backB.setAttribute('aria-label','Назад');
const title=el('h2',head);
btn(head,'✕',()=>api.close(),'bio-ic').setAttribute('aria-label','Закрыть');
const main=el('div',root,'bio-main'),stage=el('div',main,'bio-stage'),canvas=el('canvas',stage);
const read=el('div',stage,'bio-read'),views=el('div',stage,'bio-views'),labels=el('div',stage),loading=el('div',stage,'bio-load');
const ctl=el('div',main,'bio-ctl'),panel=el('div',main,'bio-panel');
const playB=btn(ctl,'⏸',()=>{playing=!playing;syncPlay();kick()},'bio-ic');playB.setAttribute('aria-label','Пауза или пуск');
const range=el('input',ctl);range.type='range';range.setAttribute('aria-label','Положение движения');
const speedB=btn(ctl,'1×',()=>{speed=speed===1?.5:speed===.5?2:1;speedB.textContent=(speed===.5?'½':speed)+'×'},'bio-ic');speedB.setAttribute('aria-label','Скорость');

/* ---------- WebGL ---------- */
let gl=null,prog,loc={},U32=true;
const VS=`attribute vec3 aP;attribute vec3 aN;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec3 vW;void main(){vec4 w=uM*vec4(aP,1.0);vW=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;gl_Position=uVP*w;}`;
const FS=`precision mediump float;varying vec3 vN;varying vec3 vW;uniform vec3 uColor;uniform float uAlpha;uniform float uGlow;uniform float uFlat;uniform vec3 uEye;
void main(){if(uFlat>0.5){gl_FragColor=vec4(uColor*uAlpha,uAlpha);return;}
vec3 n=normalize(vN);vec3 v=normalize(uEye-vW);vec3 c=uColor;if(dot(n,v)<0.0){n=-n;c=mix(c,vec3(0.45,0.12,0.1),0.35);}
vec3 key=normalize(v+vec3(0.35,0.7,0.15));float d=max(dot(n,key),0.0);float h=0.36+0.2*n.y;float s=pow(max(dot(reflect(-key,n),v),0.0),24.0)*0.18;
float rim=pow(1.0-max(dot(n,v),0.0),3.0)*0.18;vec3 col=c*(h+d*0.62)+vec3(s+rim)+c*uGlow;gl_FragColor=vec4(col*uAlpha,uAlpha);}`;
const initGL=()=>{if(gl)return true;const o={antialias:true,alpha:true,premultipliedAlpha:true};
 gl=canvas.getContext('webgl2',o);if(!gl){gl=canvas.getContext('webgl',o);if(gl)U32=!!gl.getExtension('OES_element_index_uint')}
 if(!gl||!U32){gl=null;return false}
 const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x};
 prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
 for(const n of['aP','aN'])loc[n]=gl.getAttribLocation(prog,n);for(const n of['uVP','uM','uColor','uAlpha','uGlow','uFlat','uEye'])loc[n]=gl.getUniformLocation(prog,n);
 gl.enableVertexAttribArray(loc.aP);gl.enableVertexAttribArray(loc.aN);return true};
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;drawables.clear()});
canvas.addEventListener('webglcontextrestored',()=>{gl=null;drawables.clear();if(scene){initGL();poseDirty=true;kick()}});
const M4=M=>new Float32Array([M[0],M[3],M[6],0,M[1],M[4],M[7],0,M[2],M[5],M[8],0,M[9],M[10],M[11],1]);
const IDENT=M4(G.I());
const persp=(fov,asp,n,f)=>{const t=1/Math.tan(fov/2);return[t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]};
const look=(e,c)=>{const z=norm(sub(e,c)),x=norm(cross([0,1,0],z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
const mm4=(a,b)=>{const r=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];r[i*4+j]=s}return r};
const buf=(data,target,usage)=>{const b=gl.createBuffer();gl.bindBuffer(target,b);gl.bufferData(target,data,usage||gl.STATIC_DRAW);return b};

/* ---------- камера ---------- */
const cam={yaw:0,pitch:.05,dist:3,c:[0,.9,0]};let VP=IDENT,eye=[0,0,3];
const camera=()=>{const w=canvas.clientWidth||1,h=canvas.clientHeight||1,asp=w/h;eye=[cam.c[0]+cam.dist*Math.sin(cam.yaw)*Math.cos(cam.pitch),cam.c[1]+cam.dist*Math.sin(cam.pitch),cam.c[2]+cam.dist*Math.cos(cam.yaw)*Math.cos(cam.pitch)];
 VP=mm4(persp(30*G.D2R,asp,.02,30),look(eye,cam.c))};
const project=p=>{const x=VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12],y=VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13],w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return[(x/w+1)/2*canvas.clientWidth,(1-y/w)/2*canvas.clientHeight]};
let userCam=false;
const frame=(lo,hi,yaw,pitch)=>{const c=mul(add(lo,hi),.5),d=sub(hi,lo),asp=(canvas.clientWidth||360)/(canvas.clientHeight||360),k=Math.tan(15*G.D2R);
 cam.c=c;cam.yaw=yaw*G.D2R;cam.pitch=(pitch||0)*G.D2R;const wide=Math.abs(Math.cos(cam.yaw))*d[0]+Math.abs(Math.sin(cam.yaw))*d[2];
 cam.dist=Math.max(d[1]/(2*k),wide/(2*k*asp))*1.14+Math.max(d[0],d[2])/2;userCam=false};
const P=new Map;let pinch=0;
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);pinch=0});
canvas.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const n=[e.clientX,e.clientY];P.set(e.pointerId,n);userCam=true;
 if(P.size===1){if(e.shiftKey||e.buttons===2)panBy(n[0]-o[0],n[1]-o[1]);else{cam.yaw-=(n[0]-o[0])*.01;cam.pitch=clamp(cam.pitch+(n[1]-o[1])*.008,-1.35,1.35)}}
 else{const a=[...P.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch)cam.dist=clamp(cam.dist*pinch/d,.12,9);pinch=d;panBy((n[0]-o[0])/2,(n[1]-o[1])/2)}kick()});
const panBy=(dx,dy)=>{const s=cam.dist*2*Math.tan(15*G.D2R)/(canvas.clientHeight||300),r=[Math.cos(cam.yaw),0,-Math.sin(cam.yaw)];cam.c=add(cam.c,add(mul(r,-dx*s),[0,dy*s,0]))};
const up=e=>{P.delete(e.pointerId);pinch=0};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
canvas.addEventListener('wheel',e=>{e.preventDefault();userCam=true;cam.dist=clamp(cam.dist*Math.exp(e.deltaY*.001),.12,9);kick()},{passive:false});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
for(const[t,y,l]of[['Сп',0,'Вид спереди'],['Бок',90,'Вид сбоку'],['Сз',180,'Вид сзади']])btn(views,t,()=>{cam.yaw=y*G.D2R;cam.pitch=.04;kick()},'').setAttribute('aria-label',l);
btn(views,'+',()=>{cam.dist=clamp(cam.dist/1.25,.12,9);userCam=true;kick()},'').setAttribute('aria-label','Приблизить');
btn(views,'−',()=>{cam.dist=clamp(cam.dist*1.25,.12,9);userCam=true;kick()},'').setAttribute('aria-label','Отдалить');
btn(views,'⟲',()=>{refit();kick()},'').setAttribute('aria-label','Исходный вид');

/* ---------- сетки сцены ---------- */
const drawables=new Map;
/* drawable: {m, pos (текущие), nrm, pb, nb, ib, n} */
const drawable=(id,pos,idx,dynamic)=>{let d=drawables.get(id);if(d)return d;const nrm=G.normals(pos,idx,new Float32Array(pos.length));
 d={rest:pos,idx,pos:dynamic?pos.slice():pos,nrm,n:idx.length,ib:buf(idx,gl.ELEMENT_ARRAY_BUFFER)};d.pb=buf(d.pos,gl.ARRAY_BUFFER,dynamic?gl.DYNAMIC_DRAW:null);d.nb=buf(d.nrm,gl.ARRAY_BUFFER,dynamic?gl.DYNAMIC_DRAW:null);drawables.set(id,d);return d};
const upload=d=>{G.normals(d.pos,d.idx,d.nrm);gl.bindBuffer(gl.ARRAY_BUFFER,d.pb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.pos);gl.bindBuffer(gl.ARRAY_BUFFER,d.nb);gl.bufferSubData(gl.ARRAY_BUFFER,0,d.nrm)};
const paint=(d,M,color,alpha,glow,flat,ibo,count)=>{gl.bindBuffer(gl.ARRAY_BUFFER,d.pb);gl.vertexAttribPointer(loc.aP,3,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,d.nb);gl.vertexAttribPointer(loc.aN,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,d.ib);gl.uniformMatrix4fv(loc.uM,false,M);gl.uniform3fv(loc.uColor,color);gl.uniform1f(loc.uAlpha,alpha);gl.uniform1f(loc.uGlow,glow||0);gl.uniform1f(loc.uFlat,flat?1:0);gl.drawElements(gl.TRIANGLES,count||d.n,gl.UNSIGNED_INT,0)};

/* вспомогательные фигуры (оси, дуги, стрелки): пересоздаются каждый кадр */
let shapes=[],tags=[];
const shape=(pos,idx,color,alpha,flat,top)=>shapes.push({pos:new Float32Array(pos),idx:new Uint32Array(idx),color,alpha,flat,top});
const tube=(a,b,r,color,o={})=>{const d=norm(sub(b,a)),u=norm(cross(d,Math.abs(d[1])<.9?[0,1,0]:[1,0,0])),v=cross(d,u),pos=[],idx=[],N=10,r2=o.r2==null?r:o.r2;
 for(let i=0;i<=N;i++){const t=i/N*2*Math.PI,n=add(mul(u,Math.cos(t)),mul(v,Math.sin(t)));pos.push(...add(a,mul(n,r)),...add(b,mul(n,r2)))}
 for(let i=0;i<N;i++){const k=i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}
 const c=pos.length/3;pos.push(...a,...b);for(let i=0;i<N;i++)idx.push(c,i*2+2,i*2,c+1,i*2+1,i*2+3);
 shape(pos,idx,color,o.alpha==null?1:o.alpha,o.flat,o.top)};
const arrow=(a,b,color,r=.006,o={})=>{const d=norm(sub(b,a)),h=Math.min(len(sub(b,a))*.45,r*6),m=sub(b,mul(d,h));tube(a,m,r,color,o);tube(m,b,r*2.8,color,{...o,r2:0})};
const fan=(c,pts,color,alpha=.35)=>{const pos=[...c],idx=[];for(const p of pts)pos.push(...p);for(let i=1;i<pts.length;i++)idx.push(0,i,i+1);if(pts.length>1)shape(pos,idx,color,alpha,true,true)};
const quad=(a,b,c,d,color,alpha)=>shape([...a,...b,...c,...d],[0,1,2,0,2,3],color,alpha,true);
const label=(p,text)=>tags.push([p,text]);
const drawShapes=list=>{for(const s of list){const n=G.normals(s.pos,s.idx,new Float32Array(s.pos.length)),d={pb:buf(s.pos,gl.ARRAY_BUFFER),nb:buf(n,gl.ARRAY_BUFFER),ib:buf(s.idx,gl.ELEMENT_ARRAY_BUFFER),n:s.idx.length};
 paint(d,IDENT,s.color,s.alpha,0,s.flat);gl.deleteBuffer(d.pb);gl.deleteBuffer(d.nb);gl.deleteBuffer(d.ib)}};

/* ---------- сцена ---------- */
let scene=null,value=0,playing=true,speed=1,phase=0,poseDirty=true,raf=0,last=0,W=null,L=null,picked=null,showAll=false,showMus=true,showLig=true,token=0;
const ROLE={a:[.96,.2,.14],s:[1,.56,.1],n:[.2,.55,.98],t:[.62,.42,.96],x:[.66,.3,.27],w:[1,.95,.6]};
const ROLENAME={a:'основные',s:'помогают',n:'антагонисты (растягиваются)',t:'удерживают сустав',x:'показаны'};
const BONECOL=[.9,.86,.76],CART=[.55,.75,.86],LIG=[.85,.87,.6],TOOTH=[.97,.96,.92];
const sideKey=(k,s)=>G.MESH[k+'_'+s]?k+'_'+s:G.MESH[k]?k:null;
const sided=(list,s)=>(list||[]).map(k=>sideKey(k,s)).filter(Boolean);
/* разбор «кто к чему крепится» */
const SKIN=new Map,MW=new Map,AXD=new Map;
const skinOf=(k,s)=>{let x=SKIN.get(k);if(x!==undefined)return x;const base=k.replace(/_[lr]$/,''),side=/_r$/.test(k)?'r':/_l$/.test(k)?'l':(s||'l');
 const sp=window.BIOD.skin(base);if(!sp){SKIN.set(k,null);return null}
 const nm=n=>!n?n:n==='spine'?n:G.SEG[n+'_'+side]?n+'_'+side:n;
 let chain=sp[1]?sp[1].flatMap(n=>n==='fingers'?[2,3,4,5].flatMap(f=>[1,2,3].map(j=>`f${f}_${j}_${side}`)):n==='thumb'?['th2_'+side,'th3_'+side]:[nm(n)]):null;
 chain=chain&&chain.filter(n=>G.SEG[n]);
 x={a:nm(sp[0]),b:chain,o:sp[2]&&sided(sp[2],side),i:sp[3]&&sided(sp[3],side),fingers:sp[1]&&sp[1].includes('fingers')?side:null};
 /* непарные мышцы с обеих сторон */
 SKIN.set(k,x);return x};
const weightsOf=k=>{let w=MW.get(k);if(w)return w;const sk=skinOf(k),p=G.MESH[k].pos;w=G.weights(sk,p);
 if(sk.fingers){const s=sk.fingers,n=p.length/3,base=[2,3,4,5].map(f=>G.SEG[`f${f}_1_${s}`].c);
  for(let v=0;v<n;v++){let best=0,d=1e9;base.forEach((c,i)=>{const q=Math.abs(p[v*3]-c[0]);if(q<d){d=q;best=i+2}});for(const j of w.j){const m=/^f(\d)_/.exec(j.seg);if(m&&+m[1]!==best)j.w[v]=0}}}
 MW.set(k,w);return w};
const axisOf=k=>{let a=AXD.get(k);if(a)return a;const d=G.axisData(G.MESH[k].pos),sk=skinOf(k);d.wt=G.weights(sk,d.line);
 if(sk.fingers)for(const j of d.wt.j)if(/^f/.test(j.seg))j.w.fill(0);d.rest=G.pathLen(d.line);AXD.set(k,d);return d};

const moveList=(v)=>scene.pose?scene.pose(v):[];
/* поза с учётом опоры на пол */
let FEET=null;
const solve=v=>{const m=moveList(v).slice();let w=G.pose(m);
 if(scene.ground){if(!FEET){FEET=[];for(const s of['l','r'])for(const k of['calcaneus_'+s,'distal_phalanx_of_big_toe_'+s,'fifth_metatarsal_bone_'+s,'first_metatarsal_bone_'+s]){const V=G.verts(k);for(let i=0;i<V.length;i+=6)FEET.push([G.BONE[k],V[i]])}}
  let lo=1e9;for(const[seg,p]of FEET){const y=ap(w[seg],p)[1];if(y<lo)lo=y}
  m.push({s:'pelvis',t:[0,G.SEG.pelvis.info.floor-lo,0]});w=G.pose(m)}
 return{m,w}};

/* список того, что рисуется в этой сцене */
let items=[];
const buildItems=()=>{const s=scene,side=s.side||'l';items=[];const skip=new Set(s.hide||[]);
 const special=new Map((s.split||[]).map(x=>[x.key,x]));
 for(const k in G.MESH){const m=G.MESH[k];if(skip.has(k))continue;const info=G.cat.s[k]||{};
  if(m.file==='digerente'){if(!s.teeth||info.k!=='teeth_body')continue;items.push({k,type:'bone',seg:/^lower/.test(k)?'jaw':'head',color:TOOTH});continue}
  if(m.file!=='scheletro')continue;
  const isDisc=/^intervertebral_disk|^articular_disc|symphysis|meniscus/.test(k);
  if(info.l==='ligaments'&&!isDisc)continue;
  const sp=special.get(k);if(sp){items.push({k,type:'split',sp,color:BONECOL});continue}
  const color=isDisc||/cartilage/.test(k)?CART:BONECOL;
  const seg=G.BONE[k];
  if(seg)items.push({k,type:'bone',seg,color});else if(skinOf(k))items.push({k,type:'skin',color,bone:true});else items.push({k,type:'bone',seg:'T5',color})}
 
 const lig=sided(s.lig,side);for(const k of lig){if(items.some(i=>i.k===k)){const it=items.find(i=>i.k===k);it.color=LIG;it.glow=.25;continue}items.push({k,type:G.BONE[k]?'bone':skinOf(k)?'skin':'bone',seg:G.BONE[k]||'pelvis',color:LIG,lig:true,glow:.2})}
 /* мышцы: все участвующие в сцене */
 const names=new Map;for(const e of s.muscles||[]){const sides=e.side?[e.side]:s.bothSides?['l','r']:[side];for(const sd of sides){const k=sideKey(e.m,sd);if(k&&G.MESH[k]&&!names.has(k))names.set(k,{...e,k,sd})}}
 for(const[k,e]of names){const sk=skinOf(k,e.sd);if(sk)items.push({k,type:'muscle',e})}
 if(s.ghost!==false)for(const k in G.MESH){const m=G.MESH[k];if(m.file!=='muscoli'||names.has(k))continue;const l=(G.cat.s[k]||{}).l;if(l!=='muscles_superficial')continue;if(skinOf(k))items.push({k,type:'ghost'})}
};

const poseItems=()=>{const{m,w}=solve(value);W=w;L=G.locals(m);
 for(const it of items){
  if(it.type==='skin'||it.type==='muscle'||(it.type==='ghost'&&showAll)){const mesh=G.MESH[it.k],d=drawable(it.k,mesh.pos,mesh.idx,true),sk=skinOf(it.k),wt=weightsOf(it.k);
   let src=mesh.pos;const wf=warpOf(it.k);if(wf){src=it.wtmp||(it.wtmp=new Float32Array(mesh.pos.length));wf(mesh.pos,src,value)}
   if(it.type==='muscle'){const a=axisOf(it.k),now=G.pathLen(G.deform(sk,a.wt,W,L,a.line,new Float32Array(a.line.length)));it.len=now/a.rest;const act=scene.act?scene.act(it.e,value,dir):it.e.a||0;
    const k=clamp(Math.sqrt(a.rest/now),.86,1.4)-1+(it.e.role!=='n'?.07*act:0);
    const from=src;src=it.tmp||(it.tmp=new Float32Array(mesh.pos.length));for(let i=0;i<src.length;i++)src[i]=from[i]+a.radial[i]*k}
   G.deform(sk,wt,W,L,src,d.pos);upload(d)}
  if(it.type==='split'&&!drawables.has(it.k+'#0'))splitMesh(it);
  if(it.type==='bone'&&warpOf(it.k)){const mesh=G.MESH[it.k],d=drawable(it.k+'~',mesh.pos,mesh.idx,true);warpOf(it.k)(mesh.pos,d.pos,value);upload(d)}}
 poseDirty=false};
/* перелом: делим треугольники кости плоскостью */
const splitMesh=it=>{const mesh=G.MESH[it.k],p=mesh.pos,sp=it.sp,c=sp.point(),n=norm(sp.normal()),A=[],B=[];
 for(let i=0;i<mesh.idx.length;i+=3){let s=0;for(let j=0;j<3;j++){const v=mesh.idx[i+j]*3;s+=(p[v]-c[0])*n[0]+(p[v+1]-c[1])*n[1]+(p[v+2]-c[2])*n[2]}(s>0?B:A).push(mesh.idx[i],mesh.idx[i+1],mesh.idx[i+2])}
 drawable(it.k+'#0',p,new Uint32Array(A),false);drawable(it.k+'#1',p,new Uint32Array(B),false)};

let dir=1;
const warpOf=k=>scene&&scene.warp&&scene.warp[k];
/* кости вне изучаемой области рисуем прозрачными */
const dimOf=it=>{if(scene.dimKey){const a=scene.dimKey(it.k);if(a!=null)return a}if(scene.dimBones)return scene.dimBones===true?.3:scene.dimBones;if(!scene.bright)return 0;const seg=it.seg||(false)||G.BONE[it.k]||'T5';return scene.bright.test(seg)?0:.15};
const render=()=>{if(!gl||!scene||!W)return;const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr);
 if(!w||!h)return;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.depthMask(true);
 camera();gl.useProgram(prog);gl.uniformMatrix4fv(loc.uVP,false,VP);gl.uniform3fv(loc.uEye,eye);
 shapes=[];tags=[];
 if(scene.extra)scene.extra(ctx,value);
 const later=[],pulse=.5+.5*Math.sin(phase*7);
 for(const it of items){
  if(scene.hideIf&&scene.hideIf(it.k,value))continue;const tint=scene.paint&&scene.paint(it.k,value);
  if(it.type==='bone'){const mesh=G.MESH[it.k],d=warpOf(it.k)?drawables.get(it.k+'~'):drawable(it.k,mesh.pos,mesh.idx,false);if(!d)continue;const hot=scene.glowBones&&scene.glowBones.includes(it.k);
   const M=M4(W[it.seg]||G.I()),dm=dimOf(it);if(dm&&!hot)later.push([d,M,it.color,dm,0]);else paint(d,M,tint||(hot?[1,.75,.35]:it.color),1,tint?.15:hot?.2:it.glow||0)}
  else if(it.type==='split'){const a=drawables.get(it.k+'#0'),b=drawables.get(it.k+'#1');if(!a)continue;paint(a,M4(W[it.sp.a]),it.color,1,0);paint(b,M4(W[it.sp.b]),[1,.72,.5],1,.08)}
  else if(it.type==='skin'){const d=drawables.get(it.k);if(!d)continue;if(it.lig&&!showLig)continue;const dm=it.bone&&dimOf(it);if(dm)later.push([d,IDENT,it.color,dm,0]);else paint(d,IDENT,tint||it.color,1,tint?.2:it.glow||0)}
  else if(it.type==='muscle'){const d=drawables.get(it.k);if(!d||!showMus)continue;const e=it.e,act=scene.act?scene.act(e,value,dir):e.a||0,role=e.role||'x';
   const base=[.55,.26,.25],col=ROLE[role].map((c,i)=>base[i]+(c-base[i])*clamp(.3+act*.8,0,1));let glow=role==='a'||role==='s'?act*(.12+.14*pulse):act*.05,alpha=1;
   if(scene.emg){col.splice(0,3,...[.52,.4,.42].map((c,i)=>c+(ROLE[role][i]-c)*act));alpha=scene.alpha||(.4+.6*act);glow=act*(.08+.1*pulse)}
   else if(scene.alpha)alpha=scene.alpha;
   if(picked){if(picked===it.k.replace(/_[lr]$/,'')){glow=.35+.25*pulse;alpha=1}else{alpha=.16}}
   else if(role==='n')alpha=.5;
   if(alpha<1)later.push([d,IDENT,col,alpha,glow]);else paint(d,IDENT,col,1,glow)}
  else if(it.type==='ghost'&&showAll){const d=drawables.get(it.k);if(d)later.push([d,IDENT,[.72,.34,.3],.13,0])}}
 drawShapes(shapes.filter(s=>s.alpha>=1&&!s.top));
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 for(const[d,M,c,a,g]of later)paint(d,M,c,a,g);
 drawShapes(shapes.filter(s=>s.alpha<1&&!s.top));
 gl.disable(gl.DEPTH_TEST);drawShapes(shapes.filter(s=>s.top));gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
 while(labels.children.length>tags.length)labels.lastChild.remove();
 /* подписи не налезают друг на друга, на строку показаний и на кнопки видов */
 const cw=canvas.clientWidth,ch=canvas.clientHeight,used=[];
 const r=scene.read?scene.read(value,dir,ctx):'';if(read.textContent!==r)read.textContent=r;
 if(r)used.push([10,8,10+read.offsetWidth,8+read.offsetHeight]);
 used.push([cw-58,0,cw,views.offsetTop+views.offsetHeight]);
 tags.forEach(([p,t],i)=>{const e=labels.children[i]||el('div',labels,'bio-lab'),[px,py]=project(p);if(e.textContent!==t)e.textContent=t;
  const hw=e.offsetWidth/2+2,hh=e.offsetHeight/2+2;let x=clamp(px,hw,cw-hw),y=clamp(py,hh,ch-hh);
  const hit=(x,y)=>used.find(u=>x+hw>u[0]&&x-hw<u[2]&&y+hh>u[1]&&y-hh<u[3]);
  if(hit(x,y)){let best=null;for(let d=1;d<=14&&!best;d++)for(const[dx,dy]of[[0,1],[0,-1],[-1,0],[1,0],[-1,1],[1,1]]){const nx=clamp(x+dx*d*hw*.5,hw,cw-hw),ny=clamp(y+dy*d*hh*1.05,hh,ch-hh);if(!hit(nx,ny)){best=[nx,ny];break}}if(best)[x,y]=best}
  used.push([x-hw,y-hh,x+hw,y+hh]);e.style.left=x+'px';e.style.top=y+'px'})};
const ctx={tube,arrow,fan,quad,label,G,get W(){return W},get dir(){return dir},
 len:k=>items.find(i=>i.k===k)?.len,
 box(c,[w,h,d],color){const p=[];for(const x of[-w/2,w/2])for(const y of[-h/2,h/2])for(const z of[-d/2,d/2])p.push(c[0]+x,c[1]+y,c[2]+z);shape(p,[0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3],color,1)},
 /* точка покоя, перенесённая вместе с сегментом */
 at:(seg,p)=>ap(W[seg],p),
 pt:(bone,p)=>ap(W[G.BONE[bone]],p),
 /* дуга движения: где была контрольная точка на всём пути от 0 до v */
 arc(seg,tip,v,v0=0,color=[1,.8,.2],k=.6,pivotSeg){const pts=[];let pivot=null;for(let i=0;i<=24;i++){const{w}=solve(v0+(v-v0)*i/24);const c=ap(w[pivotSeg||seg],G.SEG[pivotSeg||seg].c),q=ap(w[seg],tip);if(!pivot)pivot=c;pts.push(add(c,mul(sub(q,c),k)))}
  if(Math.abs(v-v0)>2){fan(ap(W[pivotSeg||seg],G.SEG[pivotSeg||seg].c),pts,color,.3);for(let i=1;i<pts.length;i++)tube(pts[i-1],pts[i],.0035,color,{flat:true,top:true})}},
 solve};

/* ---------- цикл анимации ---------- */
const needsLoop=()=>scene&&playing&&scene.mode!=='none';
const loop=t=>{raf=0;if(root.hidden||!scene)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;
 if(needsLoop()){phase+=dt*speed;const d=scene.dur||4,u=(phase/d)%1;
  if(scene.mode==='loop'){value=scene.min+(scene.max-scene.min)*u;dir=1}
  else if(scene.mode==='ramp'){/* только в одну сторону, затем сначала */const f=u<.12?0:u>.82?1:(u-.12)/.7,x=f*f*(3-2*f);value=scene.min+(scene.max-scene.min)*x;dir=1}
  else{/* туда – пауза – обратно – пауза */
   const e=x=>x*x*(3-2*x);let f;if(u<.4){f=e(u/.4);dir=1}else if(u<.52){f=1;dir=0}else if(u<.92){f=1-e((u-.52)/.4);dir=-1}else{f=0;dir=0}
   value=scene.min+(scene.max-scene.min)*f}
  range.value=value;poseDirty=true}
 if(poseDirty)poseItems();render();
 if(needsLoop()||picked)raf=requestAnimationFrame(loop);else if(picked)phase+=dt};
const kick=()=>{if(!raf&&!root.hidden&&scene&&items.length){raf=requestAnimationFrame(t=>{if(!needsLoop())phase+=.016;loop(t)})}};
const syncPlay=()=>{playB.textContent=playing?'⏸':'▶'};
range.oninput=()=>{playing=false;syncPlay();const v=+range.value;dir=v>value?1:v<value?-1:dir;value=v;poseDirty=true;kick()};
new ResizeObserver(()=>{if(scene&&items.length&&!root.hidden){if(!userCam)refit();kick()}}).observe(stage);

const refit=()=>{if(!scene||!W)return;
 if(scene.box){const[c,r]=scene.box();frame([c[0]-r,c[1]-r,c[2]-r],[c[0]+r,c[1]+r,c[2]+r],scene.yaw??0,scene.pitch??4);return}const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],side=scene.side||'l';
 const vals=scene.fit||[scene.min??0,scene.max??0,((scene.min??0)+(scene.max??0))/2];
 for(const v of vals){const{w}=solve(v);for(const k0 of scene.focus||['frontal_bone','calcaneus','humerus']){const k=sideKey(k0,side);if(!k)continue;const seg=G.BONE[k]||'T5',p=G.MESH[k].pos;for(let i=0;i<p.length;i+=3*5){const q=ap(w[seg]||w.T5,[p[i],p[i+1],p[i+2]]);for(let a=0;a<3;a++){if(q[a]<lo[a])lo[a]=q[a];if(q[a]>hi[a])hi[a]=q[a]}}}
  if(scene.focus2)for(const[seg,pt]of scene.focus2()){const q=ap(w[seg],pt);for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],q[a]);hi[a]=Math.max(hi[a],q[a])}}}
 if(lo[0]>hi[0])return;frame(lo,hi,scene.yaw??0,scene.pitch??4);if(scene.zoom)cam.dist*=scene.zoom};

/* показать сцену в 3D */
const show=async s=>{const my=++token;cancelAnimationFrame(raf);raf=0;scene=null;items=[];picked=null;labels.textContent='';read.textContent='';if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}
 ctl.hidden=s.mode==='none';loading.hidden=false;loading.textContent='Загружаю 3D-модель…';
 try{await G.load(s.teeth?'digerente':null);G.rig()}catch(e){if(my===token){loading.textContent='Не удалось загрузить модель. Проверьте интернет и откройте раздел ещё раз.'}console.error(e);return false}
 if(my!==token||root.hidden)return false;
 if(!initGL()){loading.textContent='Этот браузер не поддерживает 3D (WebGL). Тексты ниже доступны.';return false}
 if(typeof s==='function')return false;
 s.prepare&&s.prepare();
 scene=s;const lo=s.min??0,hi=s.max??0;range.min=lo;range.max=hi;range.step=(hi-lo)/200||1;value=s.start??lo;range.value=value;phase=0;dir=1;
 playing=s.mode!=='none'&&s.play!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;if(!playing&&s.start==null&&s.mode!=='none'){value=hi;range.value=hi}syncPlay();
 buildItems();poseItems();refit();loading.hidden=true;render();kick();last=performance.now();return true};
const stop=()=>{token++;cancelAnimationFrame(raf);raf=0;scene=null;items=[];labels.textContent=''};

/* ---------- навигация ---------- */
let current=null,cleanup=[];
const clean=()=>{cleanup.forEach(f=>f());cleanup=[];stop()};
const api={
 el,btn,panel,
 get scene(){return scene},get value(){return value},
 state:()=>({page:current,value,playing,items:items.length,ready:!!scene&&loading.hidden}),
 set:v=>{playing=false;syncPlay();value=v;range.value=v;poseDirty=true;kick()},
 view:(yaw,pitch)=>{cam.yaw=yaw*G.D2R;cam.pitch=(pitch||0)*G.D2R;kick()},
 onLeave:f=>cleanup.push(f),
 show,kick,
 redraw:()=>{poseDirty=true;kick()},
 pick:k=>{picked=picked===k?null:k;kick();return picked},
 toggles:(box,o={})=>{const row=el('div',box,'bio-checks');const mk=(t,v,f)=>{const l=el('label',row);const c=el('input',l);c.type='checkbox';c.checked=v;l.append(t);c.onchange=()=>{f(c.checked);poseDirty=true;kick()}};
  mk('Мышцы',showMus,v=>showMus=v);if(o.all!==false)mk('Все мышцы полупрозрачно',showAll,v=>showAll=v);if(o.lig)mk('Связки',showLig,v=>showLig=v)},
 /* список мышц с цветами: нажатие выделяет мышцу на модели */
 legend(box,list){const roles=['a','s','t','n','x'];for(const r of roles){const L=list.filter(e=>(e.role||'x')===r);if(!L.length)continue;
   const seen=new Set,h=el('h3',box,null,({a:'Основные мышцы',s:'Помогают',t:'Удерживают и направляют',n:'Антагонисты (растягиваются)',x:'Мышцы'})[r]);h.style.color=`rgb(${ROLE[r].map(c=>Math.round(c*255))})`;
   const wrap=el('div',box,'bio-mus');for(const e of L){if(seen.has(e.m))continue;seen.add(e.m);const name=e.label||(G.cat.s?.[e.m+'_l']||G.cat.s?.[e.m])?.ru||window.BIOD.ru[e.m]||e.m;
    const b=btn(wrap,'',()=>{const on=api.pick(e.m)===e.m;box.querySelectorAll('.bio-mus button').forEach(x=>x.classList.remove('on'));b.classList.toggle('on',on);if(on&&innerWidth<900)panel.scrollTop=0},'');
    el('i',b).style.background=h.style.color;b.append(name)}}},
 open(){root.hidden=false;api.go('home')},
 go(id,arg){clean();current=id;panel.textContent='';panel.scrollTop=0;backB.style.visibility=id==='home'?'hidden':'';
  const page=window.BIOD.pages[id];title.textContent=page?page.title:'Биомеханика';
  const plain=!page||!!page.plain;main.classList.toggle('bio-plain',plain);
  if(page)page.render(panel,arg);else window.BIOD.home(panel)},
 plain(v){main.classList.toggle('bio-plain',v)},
 back(){if(current&&current!=='home')api.go('home');else api.close()},
 close(){clean();current=null;root.hidden=true;window.dispatchEvent(new Event('bio-close'))}
};
window.BIO=api;
document.addEventListener('visibilitychange',()=>{if(!document.hidden){last=performance.now();kick()}});
})();
