/* Биомеханика: движок. Настоящие модели костей и мышц, суставы, скелетная деформация мышц, WebGL. */
;(()=>{
const D2R=Math.PI/180;
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};

/* жёсткое преобразование: [9 элементов поворота по строкам, 3 смещения] */
const I=()=>[1,0,0,0,1,0,0,0,1,0,0,0];
const ap=(M,p)=>[M[0]*p[0]+M[1]*p[1]+M[2]*p[2]+M[9],M[3]*p[0]+M[4]*p[1]+M[5]*p[2]+M[10],M[6]*p[0]+M[7]*p[1]+M[8]*p[2]+M[11]];
const mm=(A,B)=>{const R=new Array(12);for(let r=0;r<3;r++)for(let c=0;c<3;c++)R[r*3+c]=A[r*3]*B[c]+A[r*3+1]*B[3+c]+A[r*3+2]*B[6+c];const t=ap(A,[B[9],B[10],B[11]]);R[9]=t[0];R[10]=t[1];R[11]=t[2];return R};
const inv=M=>{const R=[M[0],M[3],M[6],M[1],M[4],M[7],M[2],M[5],M[8],0,0,0],t=ap(R,[M[9],M[10],M[11]]);R[9]=-t[0];R[10]=-t[1];R[11]=-t[2];return R};
/* кватернионы [x,y,z,w] */
const qa=(ax,deg)=>{const h=deg*D2R/2,n=norm(ax),s=Math.sin(h);return[n[0]*s,n[1]*s,n[2]*s,Math.cos(h)]};
const qm=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const qR=([x,y,z,w])=>[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),0,0,0];
/* поворот вокруг точки c со смещением t */
const about=(q,c,t)=>{const R=qR(q),r=ap(R,c);R[9]=c[0]-r[0]+(t?t[0]:0);R[10]=c[1]-r[1]+(t?t[1]:0);R[11]=c[2]-r[2]+(t?t[2]:0);return R};
/* ось и угол матрицы поворота */
const axisAngle=M=>{let w,x,y,z;const tr=M[0]+M[4]+M[8];
 if(tr>0){const s=Math.sqrt(tr+1)*2;w=s/4;x=(M[7]-M[5])/s;y=(M[2]-M[6])/s;z=(M[3]-M[1])/s}
 else if(M[0]>M[4]&&M[0]>M[8]){const s=Math.sqrt(1+M[0]-M[4]-M[8])*2;w=(M[7]-M[5])/s;x=s/4;y=(M[1]+M[3])/s;z=(M[2]+M[6])/s}
 else if(M[4]>M[8]){const s=Math.sqrt(1+M[4]-M[0]-M[8])*2;w=(M[2]-M[6])/s;x=(M[1]+M[3])/s;y=s/4;z=(M[5]+M[7])/s}
 else{const s=Math.sqrt(1+M[8]-M[0]-M[4])*2;w=(M[3]-M[1])/s;x=(M[2]+M[6])/s;y=(M[5]+M[7])/s;z=s/4}
 if(w<0){w=-w;x=-x;y=-y;z=-z}const s=Math.hypot(x,y,z);return s<1e-6?[[1,0,0],0]:[[x/s,y/s,z/s],2*Math.atan2(s,w)]};
/* поворот точки p вокруг оси a на угол ang (радианы) с центром c */
const rot=(p,c,a,ang)=>{const x=p[0]-c[0],y=p[1]-c[1],z=p[2]-c[2],C=Math.cos(ang),S=Math.sin(ang),k=(a[0]*x+a[1]*y+a[2]*z)*(1-C);
 return[c[0]+x*C+(a[1]*z-a[2]*y)*S+a[0]*k,c[1]+y*C+(a[2]*x-a[0]*z)*S+a[1]*k,c[2]+z*C+(a[0]*y-a[1]*x)*S+a[2]*k]};

/* ---------- загрузка моделей ---------- */
const MESH={};let ready=null;const cat={};
const catalog=async()=>{const C=window.ASSETS?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.ASSETS['catalog.json']),c=>c.charCodeAt(0)))):await(await fetch('catalog.json')).json();cat.s=C.s;cat.p=C.p;return C};
const loaded={};
const file=async f=>loaded[f]||(loaded[f]=(async()=>{for(let i=0;!window.LOADGLB&&i<200;i++)await new Promise(r=>setTimeout(r,100));
 const parts=await window.LOADGLB(`models/normale/${f}.glb`),got={};
 for(const q of parts){const k=cat.p[q.name]||q.name;(got[k]||(got[k]=[])).push(q)}
 for(const k in got){if(MESH[k])continue;let n=0,t=0;for(const q of got[k]){n+=q.pos.length;t+=q.idx.length}
  const pos=new Float32Array(n),idx=new Uint32Array(t);let a=0,b=0;for(const q of got[k]){pos.set(q.pos,a);for(let i=0;i<q.idx.length;i++)idx[b+i]=q.idx[i]+a/3;a+=q.pos.length;b+=q.idx.length}
  MESH[k]={key:k,file:f,pos,idx}}})().catch(e=>{delete loaded[f];throw e}));
const load=async more=>{if(!ready)ready=catalog().then(()=>Promise.all([file('scheletro'),file('muscoli')])).catch(e=>{ready=null;throw e});await ready;if(more)await file(more)};
const verts=k=>{const m=MESH[k];if(!m)return[];const a=[];for(let i=0;i<m.pos.length;i+=3)a.push([m.pos[i],m.pos[i+1],m.pos[i+2]]);return a};
const normals=(pos,idx,out)=>{out.fill(0);for(let i=0;i<idx.length;i+=3){const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
 for(const v of[a,b,c]){out[v]+=nx;out[v+1]+=ny;out[v+2]+=nz}}return out};
const mean=V=>{const s=[0,0,0];for(const v of V){s[0]+=v[0];s[1]+=v[1];s[2]+=v[2]}return mul(s,1/(V.length||1))};
const ext=(V,k)=>{let a=1e9,b=-1e9;for(const v of V){if(v[k]<a)a=v[k];if(v[k]>b)b=v[k]}return[a,b]};
const topPart=(V,f)=>{const[a,b]=ext(V,1);return V.filter(v=>v[1]>b-(b-a)*f)};
const botPart=(V,f)=>{const[a,b]=ext(V,1);return V.filter(v=>v[1]<a+(b-a)*f)};
/* сфера по точкам методом наименьших квадратов: центр головки кости */
const sphere=V=>{const A=[0,1,2,3].map(()=>[0,0,0,0,0]),m=mean(V);for(const v of V){const p=sub(v,m),r=[2*p[0],2*p[1],2*p[2],1],y=dot(p,p);for(let i=0;i<4;i++){for(let j=0;j<4;j++)A[i][j]+=r[i]*r[j];A[i][4]+=r[i]*y}}
 for(let i=0;i<4;i++){let p=i;for(let r=i+1;r<4;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];for(let r=0;r<4;r++)if(r!==i){const k=A[r][i]/(A[i][i]||1e-12);for(let c=i;c<5;c++)A[r][c]-=k*A[i][c]}}
 return add(m,[A[0][4]/A[0][0],A[1][4]/A[1][1],A[2][4]/A[2][2]])};

/* ---------- скелет ---------- */
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const TOE=['big_toe','second_toe','third_toe','fourth_toe','little_toe'],FIN=['thumb','index_finger','middle_finger','ring_finger','little_finger'];
const SPINE=['L5','L4','L3','L2','L1','T12','T11','T10','T9','T8','T7','T6','T5','T4','T3','T2','T1','C7','C6','C5','C4','C3','C2','C1','head'];
const vkey=s=>s==='C1'?'atlas':s==='C2'?'axis':`${ORD[+s.slice(1)-1]}_${{L:'lumbar',T:'thoracic',C:'cervical'}[s[0]]}_vertebra`;
const dkey=s=>s==='C2'?'intervertebral_disk_of_axis':s==='T12'?'intervertebral_disk':`intervertebral_disk_of_${vkey(s)}`;
const SEG={},BONE={};let ORDER=[];
const seg=(name,parent,c,dir)=>{SEG[name]={name,parent,c,dir:dir||[0,-1,0]};ORDER.push(name)};
const bone=(k,s)=>{if(MESH[k])BONE[k]=s};
let built=false;
const rig=()=>{if(built)return;built=true;
 const hipC={},sh={},info={};
 for(const s of['l','r']){const sg=s==='l'?1:-1;
  const F=verts('femur_'+s),[fa,fb]=ext(F,1);hipC[s]=sphere(F.filter(v=>v[1]>fb-.048&&v[0]*sg<.078));
  const H=verts('humerus_'+s),T=topPart(H,.14),mx=mean(T)[0];sh[s]=sphere(T.filter(v=>(v[0]-mx)*sg<.006));}
 info.hip=mul(add(hipC.l,hipC.r),.5);
 seg('pelvis',null,info.hip);
 /* позвоночник: центр движения — диск под позвонком */
 let prev='pelvis';
 for(const s of SPINE){let c;
  if(s==='head'){const a=verts('atlas');c=add(mean(a),[0,.008,0])}
  else if(s==='C1'){const a=topPart(verts('axis'),.22);c=mean(a)}
  else{const d=verts(dkey(s));c=d.length?mean(d):add(mean(verts(vkey(s))),[0,-.012,.015])}
  seg(s,prev,c,[0,1,0]);if(s!=='head')bone(vkey(s),s);prev=s}
 bone('sacrum','pelvis');bone('hip_bone_l','pelvis');bone('hip_bone_r','pelvis');bone('coccyx','pelvis');
 for(const k of['frontal_bone','occipital_bone','ethmoid','sphenoid_bone','vomer'])bone(k,'head');
 for(const s of['l','r']){const sg=s==='l'?1:-1,S=n=>n+'_'+s;
  for(const k of['parietal_bone','temporal_bone','maxilla','nasal_bone','zygomatic_bone','lacrimal_bone','palatine_bone','inferior_nasal_concha'])bone(S(k),'head');
  bone(S('articular_disc_of_temporomandibular_joint'),'head');
  for(let i=0;i<12;i++)bone(S(ORD[i]+'_rib'),'T'+(i+1));
  /* ключица, лопатка, рука */
  const C=verts(S('clavicle'));const xs=C.map(v=>v[0]*sg),lo=Math.min(...xs),hi=Math.max(...xs);
  const sc=mean(C.filter(v=>v[0]*sg<lo+.015)),ac=mean(C.filter(v=>v[0]*sg>hi-.015));
  seg(S('clavicle'),'T2',sc,norm(sub(ac,sc)));seg(S('clavD'),S('clavicle'),mul(add(sc,ac),.5));bone(S('clavicle'),S('clavicle'));
  seg(S('scapula'),S('clavD'),ac);bone(S('scapula'),S('scapula'));
  const H=verts(S('humerus')),low=botPart(H,.075),lx=low.map(v=>v[0]*sg),med=low[lx.indexOf(Math.min(...lx))],lat=low[lx.indexOf(Math.max(...lx))];
  const el=mean(botPart(H,.05));let eax=norm(sub(lat,med));if(eax[0]<0)eax=mul(eax,-1);
  seg(S('humerus'),S('scapula'),sh[s],norm(sub(el,sh[s])));bone(S('humerus'),S('humerus'));
  const R=verts(S('radius')),U=verts(S('ulna'));const rh=mean(topPart(R,.06)),uh=mean(botPart(U,.06));
  const wr=add(mean([...verts(S('lunate')),...verts(S('scaphoid'))]),[0,.006,0]);
  seg(S('ulna'),S('humerus'),el,norm(sub(wr,el)));bone(S('ulna'),S('ulna'));SEG[S('ulna')].axis=eax;
  seg(S('radius'),S('ulna'),rh,norm(sub(uh,rh)));bone(S('radius'),S('radius'));
  seg(S('radiusD'),S('radius'),add(mean(botPart(R,.14)),[0,0,0]));
  seg(S('hand'),S('radiusD'),wr,norm(sub(mean(verts(S('third_metacarpal_bone'))),wr)));
  for(const k of['capitate','hamate','lunate','scaphoid','pisiform','trapezium','trapezoid','triquetral'])bone(S(k),S('hand'));
  for(let i=1;i<5;i++)bone(S(ORD[i]+'_metacarpal_bone'),S('hand'));
  /* большой палец */
  const m1=verts(S('first_metacarpal_bone'));seg(S('th1'),S('hand'),mean(topPart(m1,.18)));bone(S('first_metacarpal_bone'),S('th1'));
  const tp=verts(S('proximal_phalanx_of_thumb'));seg(S('th2'),S('th1'),mean(topPart(tp,.18)));bone(S('proximal_phalanx_of_thumb'),S('th2'));
  const td=verts(S('distal_phalanx_of_thumb'));seg(S('th3'),S('th2'),mean(topPart(td,.25)));bone(S('distal_phalanx_of_thumb'),S('th3'));
  FIN.slice(1).forEach((f,i)=>{let par=S('hand');['proximal','middle','distal'].forEach((q,j)=>{const k=S(`${q}_phalanx_of_${f}`),V=verts(k);if(!V.length)return;const n=S(`f${i+2}_${j+1}`);seg(n,par,mean(topPart(V,.16)));bone(k,n);par=n})});
  /* нога */
  const Fm=verts(S('femur')),kn=mean(botPart(Fm,.055)),fl=botPart(Fm,.09),fx=fl.map(v=>v[0]*sg);
  let kax=norm(sub(fl[fx.indexOf(Math.max(...fx))],fl[fx.indexOf(Math.min(...fx))]));if(kax[0]<0)kax=mul(kax,-1);
  const an=mean(verts(S('talus')));
  seg(S('femur'),'pelvis',hipC[s],norm(sub(kn,hipC[s])));bone(S('femur'),S('femur'));
  seg(S('tibia'),S('femur'),kn,norm(sub(an,kn)));bone(S('tibia'),S('tibia'));bone(S('fibula'),S('tibia'));SEG[S('tibia')].axis=[1,0,0];
  seg(S('patella'),S('femur'),kn);bone(S('patella'),S('patella'));
  seg(S('foot'),S('tibia'),an,[0,-.35,.94]);
  for(const k of['talus','calcaneus','cuboid_bone','intermediate_cuneiform_bone','lateral_cuneiform_bone','medial_cuneiform_bone','navicular_bone_of_foot','sesamoid_bone_of_foot'])bone(S(k),S('foot'));
  for(let i=0;i<5;i++)bone(S(ORD[i]+'_metatarsal_bone'),S('foot'));
  const mt=[];for(const t of TOE){const V=verts(S('proximal_phalanx_of_'+t));if(V.length){const z=ext(V,2)[0];mt.push(mean(V.filter(v=>v[2]<z+.008)))}}
  seg(S('toes'),S('foot'),mean(mt),[0,0,1]);
  for(const t of TOE)for(const q of['proximal','middle','distal'])bone(S(`${q}_phalanx_of_${t}`),S('toes'));
 }
 /* челюсть */
 const md=verts('mandible'),mz=ext(md,2),cz=(mz[0]+mz[1])/2,cond={};
 for(const s of['l','r']){const sg=s==='l'?1:-1,side=md.filter(v=>v[0]*sg>.02&&v[2]<cz-.004),t=ext(side,1)[1];cond[s]=mean(side.filter(v=>v[1]>t-.007))}
 seg('jaw','head',mul(add(cond.l,cond.r),.5),[0,-.5,.87]);bone('mandible','jaw');SEG.jaw.cond=cond;
 seg('disc_l','head',cond.l);seg('disc_r','head',cond.r);
 for(const s of['l','r'])BONE['articular_disc_of_temporomandibular_joint_'+s]='disc_'+s;
 /* мелкие диски и связки менисков: каждый едет со своей костью, а не с грудной клеткой */
 bone('interpubic_disc','pelvis');
 for(const s of['l','r']){bone('articular_disc_of_acromioclavicular_joint_'+s,'scapula_'+s);bone('articular_disc_of_distal_radio_ulnar_joint_'+s,'radius_'+s);
  for(const m of['lateral','medial'])for(const e of['anterior','posterior'])bone(`${e}_meniscotibial_ligament_${m}_meniscus_${s}`,'tibia_'+s);
  bone('meniscopatellar_ligament_'+s,'tibia_'+s)}
 info.floor=Math.min(ext(verts('calcaneus_l'),1)[0],ext(verts('distal_phalanx_of_big_toe_l'),1)[0]);
 SEG.pelvis.info=info;
};

/* ---------- поза ---------- */
/* motions: [{s:'humerus_l',ax:[1,0,0],a:угол°,t:[смещение],c:[другой центр]}] — поворот в системе родителя */
const pose=motions=>{const local={};for(const m of motions){const s=SEG[m.s];if(!s)continue;const M=about(m.a?qa(m.ax,m.a):[0,0,0,1],m.c||s.c,m.t);local[m.s]=local[m.s]?mm(M,local[m.s]):M}
 const W={};for(const n of ORDER){const s=SEG[n],P=s.parent?W[s.parent]:null,L=local[n];W[n]=P?(L?mm(P,L):P):(L||I())}return W};

/* ---------- мышцы и связки ---------- */
const rot3=(W,n)=>W[n]||I();
/* высота -> пара соседних позвонков */
let spineY=null;
const spineAt=y=>{if(!spineY)spineY=[SEG.pelvis.c[1]+.04,...SPINE.map(n=>SEG[n].c[1])];const names=['pelvis',...SPINE];
 if(y<=spineY[1]-.02)return['pelvis','pelvis',0];
 for(let i=0;i<SPINE.length;i++){const a=SEG[SPINE[i]].c[1];const b=i+1<SPINE.length?SEG[SPINE[i+1]].c[1]:a+.03;if(y<b){const f=smooth(a-.012,a+.012,y);if(y<a+.012)return[names[i],SPINE[i],f];const g=smooth(b-.012,b+.012,y);return[SPINE[i],SPINE[Math.min(i+1,SPINE.length-1)],g]}}
 return['head','head',0]};
const spineApply=(W,p,h)=>{const a=ap(rot3(W,h[0]),p);if(h[0]===h[1]||!h[2])return a;const b=ap(rot3(W,h[1]),p);return[a[0]+(b[0]-a[0])*h[2],a[1]+(b[1]-a[1])*h[2],a[2]+(b[2]-a[2])*h[2]]};
/* расстояние до набора костей (по прореженным вершинам) */
const cloud=keys=>{const out=[];for(const k of keys){const m=MESH[k];if(!m)continue;const step=Math.max(1,Math.floor(m.pos.length/3/220));for(let i=0;i<m.pos.length;i+=3*step)out.push(m.pos[i],m.pos[i+1],m.pos[i+2])}return out};
const dist=(C,x,y,z)=>{let d=1e9;for(let i=0;i<C.length;i+=3){const a=C[i]-x,b=C[i+1]-y,c=C[i+2]-z,q=a*a+b*b+c*c;if(q<d)d=q}return Math.sqrt(d)};
/* spec: {a:сегмент начала|'spine', b:[цепь сегментов прикрепления], o:[кости начала], i:[кости прикрепления]} */
const weights=(sk,p)=>{const n=p.length/3,u=new Float32Array(n),j=[],h=[];
 const O=sk.a&&sk.o?cloud(sk.o):null,In=O?cloud(sk.i):null;
 for(let v=0;v<n;v++){const x=p[v*3],y=p[v*3+1],z=p[v*3+2];
  if(O){const dO=dist(O,x,y,z),dI=dist(In,x,y,z);u[v]=smooth(.1,.9,dO/(dO+dI||1))}else u[v]=1}
 const chain=sk.b||[];
 for(let k=1;k<chain.length;k++){const s=SEG[chain[k]],w=new Float32Array(n),half=/^(radiusD|radius_|patella)/.test(chain[k])?0:/^(hand|foot|toes|th|f\d)/.test(chain[k])?.018:.04;
  for(let v=0;v<n;v++){const d=(p[v*3]-s.c[0])*s.dir[0]+(p[v*3+1]-s.c[1])*s.dir[1]+(p[v*3+2]-s.c[2])*s.dir[2];
   w[v]=chain[k].startsWith('radius_')?clamp(d/.22,0,1):smooth(-half,half||.02,d)}
  j.push({seg:chain[k],w})}
 if(sk.a==='spine')for(let v=0;v<n;v++)h.push(spineAt(p[v*3+1]));
 return{u,j,h}};
/* деформация набора точек по позе */
const deform=(sk,wt,W,L,p,out)=>{const n=p.length/3,chain=sk.b;
 if(!chain){for(let v=0;v<n;v++){const q=spineApply(W,[p[v*3],p[v*3+1],p[v*3+2]],wt.h[v]);out[v*3]=q[0];out[v*3+1]=q[1];out[v*3+2]=q[2]}return out}
 const base=chain[0],baseM=W[base];let A=null,rel=null,aa=null,tres=null,c=SEG[base].c;
 const spine=sk.a==='spine';
 if(sk.a&&!spine){A=W[sk.a];rel=mm(inv(A),baseM);aa=axisAngle(rel);const rc=rot(c,c,aa[0],aa[1]),r0=rot([0,0,0],c,aa[0],aa[1]);tres=[rel[9]-r0[0],rel[10]-r0[1],rel[11]-r0[2]]}
 const loc=wt.j.map(x=>({w:x.w,L:L[x.seg],seg:x.seg}));
 for(let v=0;v<n;v++){let q=[p[v*3],p[v*3+1],p[v*3+2]];
  for(let k=loc.length-1;k>=0;k--){const l=loc[k],f=l.w[v];if(!f||!l.L)continue;const r=l.L.r;q=rot(q,l.L.c,r[0],r[1]*f);if(l.L.t){q[0]+=l.L.t[0]*f;q[1]+=l.L.t[1]*f;q[2]+=l.L.t[2]*f}}
  const u=wt.u[v];let res;
  if(!sk.a)res=ap(baseM,q);
  else if(spine){const h=wt.h[v];const a=u<1?spineApply(W,q,h):null,b=u>0?ap(baseM,q):null;
   if(!a)res=b;else if(!b)res=a;else{
    /* дуга вокруг сустава, чтобы мышца не «проваливалась» при больших углах */
    const R=mm(inv(W[h[1]]),baseM),x=axisAngle(R),t0=rot([0,0,0],c,x[0],x[1]);let s=rot(q,c,x[0],x[1]*u);s=[s[0]+(R[9]-t0[0])*u,s[1]+(R[10]-t0[1])*u,s[2]+(R[11]-t0[2])*u];res=spineApply(W,s,h)}}
  else{if(u<=0)res=ap(A,q);else if(u>=1)res=ap(baseM,q);else{let s=rot(q,c,aa[0],aa[1]*u);s[0]+=tres[0]*u;s[1]+=tres[1]*u;s[2]+=tres[2]*u;res=ap(A,s)}}
  out[v*3]=res[0];out[v*3+1]=res[1];out[v*3+2]=res[2]}
 return out};
/* локальные повороты суставов для частичных долей */
const locals=(motions)=>{const M={};for(const m of motions){const s=SEG[m.s];if(!s)continue;const R=about(m.a?qa(m.ax,m.a):[0,0,0,1],m.c||s.c,m.t);M[m.s]=M[m.s]?mm(R,M[m.s]):R}
 const L={};for(const k in M){const c=SEG[k].c,x=axisAngle(M[k]),t0=rot([0,0,0],c,x[0],x[1]);L[k]={c,r:x,t:[M[k][9]-t0[0],M[k][10]-t0[1],M[k][11]-t0[2]]}}return L};
/* центральная линия мышцы: для утолщения при укорочении */
const axisData=(pos)=>{const n=pos.length/3,c=[0,0,0];for(let i=0;i<pos.length;i++)c[i%3]+=pos[i]/n;
 const C=[0,0,0,0,0,0,0,0,0];for(let i=0;i<n;i++){const d=[pos[i*3]-c[0],pos[i*3+1]-c[1],pos[i*3+2]-c[2]];for(let a=0;a<3;a++)for(let b=0;b<3;b++)C[a*3+b]+=d[a]*d[b]}
 let e=[.3,1,.2];for(let k=0;k<30;k++)e=norm([C[0]*e[0]+C[1]*e[1]+C[2]*e[2],C[3]*e[0]+C[4]*e[1]+C[5]*e[2],C[6]*e[0]+C[7]*e[1]+C[8]*e[2]]);
 const t=new Float32Array(n);let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){t[i]=(pos[i*3]-c[0])*e[0]+(pos[i*3+1]-c[1])*e[1]+(pos[i*3+2]-c[2])*e[2];lo=Math.min(lo,t[i]);hi=Math.max(hi,t[i])}
 const B=9,sum=[...Array(B)].map(()=>[0,0,0,0]);for(let i=0;i<n;i++){t[i]=(t[i]-lo)/(hi-lo||1);const b=Math.min(B-1,Math.floor(t[i]*B));for(let a=0;a<3;a++)sum[b][a]+=pos[i*3+a];sum[b][3]++}
 const line=sum.filter(s=>s[3]).map(s=>[s[0]/s[3],s[1]/s[3],s[2]/s[3]]);
 const radial=new Float32Array(n*3);for(let i=0;i<n;i++){const f=clamp(t[i]*line.length-.5,0,line.length-1),a=Math.floor(f),b=Math.min(line.length-1,a+1),k=f-a;for(let d=0;d<3;d++)radial[i*3+d]=(pos[i*3+d]-(line[a][d]*(1-k)+line[b][d]*k))*Math.sin(Math.PI*clamp(t[i],0,1))}
 const lp=new Float32Array(line.length*3);line.forEach((v,i)=>lp.set(v,i*3));return{radial,line:lp}};
const pathLen=a=>{let l=0;for(let i=3;i<a.length;i+=3)l+=Math.hypot(a[i]-a[i-3],a[i+1]-a[i-2],a[i+2]-a[i-1]);return l};

window.BIOG={D2R,sub,add,mul,dot,cross,len,norm,clamp,smooth,I,ap,mm,inv,qa,about,rot,MESH,SEG,BONE,SPINE,ORD,cat,load,rig,pose,locals,weights,deform,axisData,pathLen,normals,verts,mean,ext,topPart,botPart};
})();
