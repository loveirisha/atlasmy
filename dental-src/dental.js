import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {CAT} from './tools2.js';

const CSS=`#tools{position:fixed;inset:0;z-index:130;background:var(--bg);color:var(--text);display:flex;flex-direction:column}
#tools[hidden]{display:none}#tools .th{display:flex;gap:8px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--border)}
#tools h2{font-size:15px;flex:1}#tools .tb{display:flex;flex:1;min-height:0}
#tools .tl{width:300px;overflow:auto;border-right:1px solid var(--border);padding:8px}
#tools .tl select{width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--panel2);color:var(--text);font:inherit;font-size:13px;margin-bottom:6px}
#tools .it[hidden],#tools h4[hidden],#tools .tn button[hidden]{display:none}#tools .none{padding:12px 4px;font-size:13px;opacity:.7}
#tools .tl input{width:100%;padding:8px;border-radius:8px;border:1px solid var(--border);background:var(--panel2);color:var(--text)}
#tools h4{color:var(--accent);font-size:12px;margin:12px 0 5px}
#tools .it{display:flex;gap:8px;align-items:center;width:100%;text-align:left;background:none;color:var(--text);border:1px solid transparent;border-radius:8px;padding:3px;font-size:12.5px;cursor:pointer}
#tools .it img{width:64px;height:48px;flex-shrink:0;border-radius:6px;background:#1b2622}#tools .it.on{border-color:var(--accent);background:var(--panel2)}
#tools .tm{flex:1;display:flex;flex-direction:column;min-width:0}#tools .tv{flex:1;position:relative;min-height:0;background:radial-gradient(ellipse at 50% 45%,#3a4a46,#111917 75%)}
#tools canvas{position:absolute;inset:0;width:100%!important;height:100%!important;touch-action:none}
#tools .ti{flex-shrink:0;padding:10px 14px;font-size:13px;line-height:1.5;max-height:34%;overflow:auto;user-select:text}#tools .ti h3{font-size:16px;color:var(--accent2)}
#tools .tn{display:flex;gap:6px;flex-wrap:wrap;padding:8px 12px;border-top:1px solid var(--border)}#tools .tn button{min-height:36px}
@media(max-width:700px){#tools .tb{flex-direction:column-reverse}#tools .tn{padding:8px;gap:5px}#tools .tn button{padding:0 8px;font-size:12.5px}#tools .tl{width:100%;height:36%;border-right:0;border-top:1px solid var(--border)}}`;

let part=false,ui,renderer,scene,camera,controls,model,list=[],cur=0,dep,raf,home,envTex,thumbJob=0,io,busy=false;const inView=new Set();
const thumbs=new Map();
function build(t){const g=new THREE.Group();t.make(g);
  const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3());g.position.sub(c);
  const w=new THREE.Group();w.add(g);w.userData={size:b.getSize(new THREE.Vector3()),box:b,center:c};return w;}
function free(o){o.traverse(m=>m.geometry&&m.geometry.dispose());}
function fit(m,aspect,fov){const s=m.userData.size,t=Math.tan(fov*Math.PI/360);return Math.max(s.x/2/(t*aspect),s.y/2/t,s.z/2/t)*1.18+s.z/2;}
const DIR=new THREE.Vector3(.12,.38,1).normalize();
function view(p){part=p;const base=list[cur].dir?new THREE.Vector3(...list[cur].dir).normalize():DIR;const d=fit(model,camera.aspect,camera.fov),tg=new THREE.Vector3();let k=1;
  if(part){const b=model.userData.box,L=b.max.x-b.min.x,reach=Math.min(L*.42,4.6);tg.x=b.max.x-model.userData.center.x-reach*.42;k=Math.min(1,reach/L*1.25);
    // высота рабочей части: по вершинам у конца инструмента
    let lo=1e9,hi=-1e9;const v=new THREE.Vector3();model.updateMatrixWorld(true);model.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=3){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(v.x>tg.x){lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);}}});if(hi>lo)tg.y=(lo+hi)/2;}
  const dir=part?new THREE.Vector3(.45,.45,.8).normalize():base;
  controls.target.copy(tg);camera.position.copy(tg).addScaledVector(dir,d*k);controls.update();}
function show(i){cur=(i+list.length)%list.length;const t=list[cur];
  if(model){scene.remove(model);free(model);}model=build(t);scene.add(model);part=false;
  ui.querySelector('.ti').innerHTML=`<h3></h3><p></p><p></p>`;const[h,a,b]=ui.querySelector('.ti').children;h.textContent=t.name;a.textContent='Назначение: '+t.use;b.textContent='Как узнать: '+t.look;
  ui.querySelector('[data-a=part]').hidden=!!t.dev;ui.querySelector('[data-a=all]').hidden=!!t.dev;resize();view(false);
  ui.querySelectorAll('.it').forEach(e=>{const on=+e.dataset.i===cur;e.classList.toggle('on',on);if(on)e.scrollIntoView({block:'nearest'});});}
const visible=()=>[...ui.querySelectorAll('.it')].filter(b=>!b.hidden).map(b=>+b.dataset.i);
function step(d){const v=visible();if(!v.length)return;const k=v.indexOf(cur);if(k>=0)show(v[(k+d+v.length)%v.length]);else show(d>0?(v.find(i=>i>cur)??v[0]):([...v].reverse().find(i=>i<cur)??v[v.length-1]));}
const norm=s=>s.toLowerCase().replace(/ё/g,'е');
function filter(){const q=norm(ui.querySelector('input').value.trim()),g=ui.querySelector('select').value;let n=0;
  ui.querySelectorAll('.it').forEach(b=>{const t=list[+b.dataset.i];b.hidden=!((!g||t.grp===g)&&(!q||norm(t.name+' '+t.grp).includes(q)));if(!b.hidden)n++;});
  ui.querySelectorAll('h4').forEach(h=>{let e=h.nextElementSibling,any=false;while(e&&e.classList.contains('it')){any=any||!e.hidden;e=e.nextElementSibling;}h.hidden=!any;});
  ui.querySelector('.none').hidden=n>0;}
function resize(){const v=ui.querySelector('.tv'),w=v.clientWidth||1,h=v.clientHeight||1;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
let rt,tcam,px,cv;
function thumb(t){if(thumbs.has(t))return thumbs.get(t);
  if(!rt){rt=new THREE.WebGLRenderTarget(192,144,{samples:4});tcam=new THREE.PerspectiveCamera(30,4/3,.1,500);px=new Uint8Array(192*144*4);cv=document.createElement('canvas');cv.width=192;cv.height=144;}
  const m=build(t),s=new THREE.Scene();s.environment=envTex;s.background=new THREE.Color(0x33423e);s.add(m);light(s);
  tcam.position.copy(t.dir?new THREE.Vector3(...t.dir).normalize():DIR).multiplyScalar(fit(m,4/3,30)*(t.dev?1.14:.95));tcam.lookAt(0,0,0);renderer.setRenderTarget(rt);renderer.render(s,tcam);renderer.readRenderTargetPixels(rt,0,0,192,144,px);renderer.setRenderTarget(null);free(m);
  const x=cv.getContext('2d'),d=x.createImageData(192,144);for(let y=0;y<144;y++)d.data.set(px.subarray((143-y)*768,(144-y)*768),y*768);
  // в буфер пишется линейный цвет — переводим в sRGB
  for(let k=0;k<d.data.length;k++)if(k%4!==3)d.data[k]=Math.round(255*Math.pow(Math.min(1,d.data[k]/255),1/2.2));x.putImageData(d,0,0);const u=cv.toDataURL();thumbs.set(t,u);return u;}
/* рисуем миниатюры только для тех строк, что сейчас на экране */
function pump(job){if(job!==thumbJob||ui.hidden){busy=false;return;}let b;
  for(const e of inView){if(e.isConnected&&!e.hidden&&!e.firstChild.getAttribute('src')){b=e;break;}}
  if(!b){busy=false;return;}b.firstChild.src=thumb(list[+b.dataset.i]);setTimeout(()=>pump(job),16);}
function thumbsStart(){const job=++thumbJob;inView.clear();busy=false;io&&io.disconnect();
  io=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?inView.add(e.target):inView.delete(e.target);
    if(!busy){busy=true;setTimeout(()=>pump(job),60);}},{root:ui.querySelector('.tl'),rootMargin:'200px 0px'});
  ui.querySelectorAll('.it').forEach(b=>io.observe(b));}
function light(s){const a=new THREE.DirectionalLight(0xffffff,1.1);a.position.set(4,8,6);s.add(a);const b=new THREE.DirectionalLight(0xbfe4ff,.5);b.position.set(-6,-2,-5);s.add(b);}
function init(){
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  ui=document.createElement('div');ui.id='tools';ui.hidden=true;ui.setAttribute('role','dialog');ui.setAttribute('aria-modal','true');
  ui.innerHTML=`<div class="th"><h2></h2><button class="ctrl-btn" id="toolsClose">✕ Назад</button></div>
  <div class="tb"><div class="tl"><select aria-label="Задача"></select><input type="search" placeholder="Найти инструмент" aria-label="Найти инструмент"><div></div><p class="none" hidden>Ничего не найдено. Выберите «Все задачи» или измените запрос.</p></div>
  <div class="tm"><div class="tv"></div><div class="ti"></div><div class="tn"><button class="ctrl-btn" data-a="prev">← Пред.</button><button class="ctrl-btn" data-a="next">След. →</button><button class="ctrl-btn" data-a="part">Рабочая часть</button><button class="ctrl-btn" data-a="all">Целиком</button></div></div></div>`;
  document.body.appendChild(ui);
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.82;
  ui.querySelector('.tv').appendChild(renderer.domElement);
  scene=new THREE.Scene();const p=new THREE.PMREMGenerator(renderer);envTex=p.fromScene(new RoomEnvironment(renderer),.04).texture;scene.environment=envTex;light(scene);
  camera=new THREE.PerspectiveCamera(30,1,.1,500);controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.minDistance=2;controls.maxDistance=200;
  ui.querySelector('#toolsClose').onclick=close;
  ui.querySelector('.tn').onclick=e=>{const a=e.target.dataset.a;if(a==='prev')step(-1);else if(a==='next')step(1);else if(a)view(a==='part');};
  ui.querySelector('input').oninput=filter;
  ui.querySelector('select').onchange=()=>{filter();ui.querySelector('.tl').scrollTop=0;const v=visible();if(v.length&&!v.includes(cur))show(v[0]);ui.querySelector('.tl').scrollTop=0;};
  addEventListener('keydown',e=>{if(ui.hidden)return;e.stopImmediatePropagation();if(e.key==='Escape')close();else if(e.target.tagName!=='INPUT'&&e.target.tagName!=='SELECT'){if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1);}},true);
  new ResizeObserver(()=>{if(!ui.hidden&&model){resize();view(part);}}).observe(ui.querySelector('.tv'));
}
export function close(){if(!ui)return;ui.hidden=true;cancelAnimationFrame(raf);thumbJob++;}
export function open(which){
  if(!ui)init();dep=which;list=CAT.filter(t=>t.dep===which);ui.hidden=false;
  ui.querySelector('h2').textContent=(which==='dent'?'Стоматологические приборы':'Хирургические инструменты')+` · ${list.length}`;
  const box=ui.querySelector('.tl>div');box.innerHTML='';ui.querySelector('input').value='';ui.querySelector('.none').hidden=true;ui.querySelector('.tl').scrollTop=0;let g;
  const sel=ui.querySelector('select'),count=new Map();for(const t of list)count.set(t.grp,(count.get(t.grp)||0)+1);
  sel.textContent='';sel.add(new Option(`Все задачи (${list.length})`,''));for(const[n,c]of count)sel.add(new Option(`${n} (${c})`,n));
  list.forEach((t,i)=>{if(t.grp!==g){g=t.grp;const h=document.createElement('h4');h.textContent=g;box.appendChild(h);}
    const b=document.createElement('button');b.className='it';b.dataset.i=i;b.innerHTML='<img alt=""><span></span>';b.lastChild.textContent=t.name;b.onclick=()=>show(i);box.appendChild(b);});
  show(0);thumbsStart();cancelAnimationFrame(raf);const loop=()=>{controls.update();renderer.render(scene,camera);raf=requestAnimationFrame(loop);};loop();
}
export const _test={CAT,show:i=>show(i),view:p=>view(p),thumb:i=>thumb(list[i])};
