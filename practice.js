/* Раздел «Практика»: тренажёры */
;(()=>{
const el=(tag,parent,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent&&parent.append(e);return e};
const btn=(parent,text,fn,cls='tr-btn')=>{const b=el('button',parent,cls,text);b.type='button';b.onclick=fn;return b};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const num=v=>String(Math.round(v*100)/100).replace('.',',');

el('style',document.head).textContent=`
#tr{position:fixed;inset:0;z-index:250;background:var(--bg);color:var(--text);overflow-y:auto;overscroll-behavior:contain}
#tr[hidden],#tr [hidden]{display:none!important}
#tr .tr-wrap{max-width:640px;margin:0 auto;padding:0 14px 40px}
#tr .tr-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;padding:10px 0;background:var(--bg)}
#tr .tr-head h2{flex:1;margin:0;font-size:17px}
.tr-ic{min-width:40px;height:38px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:15px;cursor:pointer}
.tr-btn{display:block;width:100%;box-sizing:border-box;text-align:left;padding:12px 14px;margin:7px 0;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:14px;line-height:1.4;cursor:pointer}
.tr-btn small{display:block;opacity:.65;font-size:12px;margin-top:2px}
.tr-btn.ok{border-color:#4fd1a5;background:rgba(79,209,165,.2)}
.tr-btn.bad{border-color:#e4584f;background:rgba(228,88,79,.2)}
.tr-chip{padding:7px 12px;margin:0 6px 6px 0;border-radius:99px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:13px;cursor:pointer}
.tr-chip.on{background:var(--accent);border-color:var(--accent);color:#06130f;font-weight:600}
#tr h3{margin:18px 0 6px;font-size:14px;color:var(--accent)}
#tr p{font-size:14px;line-height:1.55;margin:8px 0}
#tr .tr-note{font-size:12px;opacity:.65}
#tr .tr-card{border:1px solid var(--border);border-radius:14px;background:var(--panel);padding:14px;margin:10px 0}
#tr .tr-big{font-size:22px;text-align:center;margin:18px 0;line-height:1.35}
#tr input[type=text]{width:100%;box-sizing:border-box;padding:12px;font-size:16px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text)}
#tr .tr-scroll{overflow-x:auto;border-radius:10px;border:1px solid var(--border);background:#fff}
#tr .tr-scroll svg{display:block}
#tr .tr-draw{display:block;width:100%;height:auto;border-radius:12px;background:var(--panel);border:1px solid var(--border)}
`;

const root=el('div',document.body);root.id='tr';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Практика');
const wrap=el('div',root,'tr-wrap'),head=el('div',wrap,'tr-head');
const back=btn(head,'‹',()=>api.back(),'tr-ic'),title=el('h2',head);
btn(head,'✕',()=>api.close(),'tr-ic').setAttribute('aria-label','Закрыть');back.setAttribute('aria-label','Назад');
const body=el('div',wrap);
const PAGES={},ORDER=[],LAZY=[];let cur='home',cleanups=[];
/* группы с пометкой «3D:» попадают в раздел «3D», остальные — в «Практику» */
const is3d=g=>g.startsWith('3D:');
const home=three=>{title.textContent=three?'3D':'Практика';const groups=new Map;
 for(const [group,name,desc,fn] of [...ORDER,...LAZY.flatMap(f=>f())])if(is3d(group)===three){const g=group.replace('3D:','');groups.has(g)||groups.set(g,[]);groups.get(g).push([name,desc,fn])}
 for(const [g,list] of groups){el('h3',body,null,g);for(const [name,desc,fn] of list){const b=btn(body,name,fn);el('small',b,null,desc)}}};
const clean=()=>{cleanups.forEach(f=>f());cleanups=[]};
const api={
 el,btn,store,rnd,pick,mix,num,
 onLeave:f=>cleanups.push(f),
 page(group,id,name,desc,render){PAGES[id]={name,group,render};ORDER.push([group,name,desc,()=>api.show(id)])},
 action(group,name,desc,fn,first){ORDER[first?'unshift':'push']([group,name,desc,fn])},
 lazy(f){LAZY.push(f)},
 show(id){clean();cur=id;body.textContent='';root.hidden=false;root.scrollTop=0;back.style.visibility=id==='home'||id==='home3d'?'hidden':'';
  if(PAGES[id]){title.textContent=PAGES[id].name;PAGES[id].render(body);return}
  home(id==='home3d')},
 back(){PAGES[cur]?api.show(is3d(PAGES[cur].group)?'home3d':'home'):api.close()},
 close(){clean();root.hidden=true}
};
window.PR=api;window.trBack=api.back;

/* общий вопрос с вариантами: q={q,opts:[верный,...],why,fig} */
const ask=(box,q,done)=>{el('p',box,null,q.q).style.fontWeight='600';q.fig&&q.fig(box);const list=el('div',box);let answered=false;
 for(const o of mix(q.opts)){const b=btn(list,o,()=>{if(answered)return;answered=true;const ok=o===q.opts[0];
  for(const x of list.children)if(x.textContent===q.opts[0])x.classList.add('ok');if(!ok)b.classList.add('bad');done(ok,o)})}};

/* ---------- ЭКГ ---------- */
const g=(t,m,w,a)=>a*Math.exp(-(((t-m)/w)**2));
const P=(t,at)=>g(t,at,.028,.16),QRS=(t,at)=>g(t,at-.028,.009,-.12)+g(t,at,.012,1.1)+g(t,at+.03,.011,-.28),T=(t,at)=>g(t,at+.27,.055,.28);
const WIDE=(t,at)=>g(t,at,.045,1.1)+g(t,at+.09,.04,-.6)+g(t,at+.3,.08,-.3);
const DUR=6;
const series=(step,from=.35)=>{const a=[];for(let t=from;t<DUR+1;t+=typeof step==='function'?step():step)a.push(t);return a};
const sum=(beats,f)=>t=>beats.reduce((s,b)=>Math.abs(t-b)<1?s+f(t,b):s,0);
const normal=(rr,pr=.16)=>sum(series(rr),(t,b)=>P(t,b-pr)+QRS(t,b)+T(t,b));
const RH=[
['Синусовый ритм',()=>normal(.8),'Перед каждым QRS есть зубец P, интервалы равные, 60–90 в минуту.'],
['Синусовая тахикардия',()=>normal(.48),'P перед каждым QRS, частота больше 90 в минуту.'],
['Синусовая брадикардия',()=>normal(1.35),'P перед каждым QRS, частота меньше 60 в минуту.'],
['Фибрилляция предсердий',()=>{const b=sum(series(()=>.42+Math.random()*.6),(t,x)=>QRS(t,x)+T(t,x)*.7);return t=>b(t)+.05*Math.sin(t*41)+.035*Math.sin(t*59+1)},'Нет зубцов P, мелкие волны на изолинии, интервалы R–R разные.'],
['Трепетание предсердий',()=>{const b=sum(series(.8,.5),(t,x)=>QRS(t,x));return t=>b(t)+.28*(((t/.2)%1)-.5)},'Пилообразные волны F около 300 в минуту, здесь проводится каждая четвёртая.'],
['Желудочковая экстрасистолия',()=>{const n=sum([.35,1.15,1.95,3.55,4.35,5.15],(t,b)=>P(t,b-.16)+QRS(t,b)+T(t,b)),e=sum([2.45],WIDE);return t=>n(t)+e(t)},'Преждевременный широкий деформированный QRS без P, после него пауза.'],
['Желудочковая тахикардия',()=>t=>.75*Math.sin(t*2*Math.PI*3)+.22*Math.sin(t*4*Math.PI*3+.8),'Частые широкие однотипные комплексы. Опасный ритм: может перейти в фибрилляцию.'],
['Фибрилляция желудочков',()=>{const a=Math.random()*6;return t=>(.42+.2*Math.sin(t*2.3+a))*Math.sin(t*29+Math.sin(t*5)*2)+.18*Math.sin(t*47+a)},'Хаотичные волны без комплексов. Остановка кровообращения: СЛР и дефибрилляция.'],
['Асистолия',()=>t=>.02*Math.sin(t*3)+.012*Math.sin(t*23),'Почти ровная линия. Остановка кровообращения: СЛР, разряд не показан.'],
['АВ-блокада I степени',()=>normal(.95,.32),'Интервал P–Q длиннее 0,2 с, но все P проводятся.'],
['АВ-блокада II степени, Мобитц I',()=>{const ps=series(.8,.2),pr=[.17,.27,.34];const p=sum(ps,P),q=sum(ps.flatMap((x,i)=>i%4<3?[x+pr[i%4]]:[]),(t,b)=>QRS(t,b)+T(t,b));return t=>p(t)+q(t)},'P–Q постепенно удлиняется, затем один комплекс выпадает.'],
['АВ-блокада II степени, Мобитц II',()=>{const ps=series(.75,.2),p=sum(ps,P),q=sum(ps.filter((x,i)=>i%3!==2).map(x=>x+.18),(t,b)=>QRS(t,b)+T(t,b));return t=>p(t)+q(t)},'P–Q постоянный, комплекс выпадает внезапно.'],
['АВ-блокада III степени',()=>{const p=sum(series(.68,.1),P),q=sum(series(1.6,.55),WIDE);return t=>p(t)+q(t)},'P идут в своём ритме, QRS в своём, более редком. Связи между ними нет.']];
const strip=(box,f)=>{const W=600,H=170,d=el('div',box,'tr-scroll');let grid='';
 for(let x=0;x<=W;x+=4)grid+=`<path d="M${x} 0V${H}" stroke="${x%20?'#f6d4d4':'#e89c9c'}" stroke-width="${x%20?.5:1}"/>`;
 for(let y=0;y<=H;y+=4)grid+=`<path d="M0 ${y}H${W}" stroke="${y%20?'#f6d4d4':'#e89c9c'}" stroke-width="${y%20?.5:1}"/>`;
 let line='';for(let x=0;x<=W;x++)line+=(x?'L':'M')+x+' '+(105-f(x/100)*50).toFixed(1);
 d.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="Лента ЭКГ">${grid}<path d="${line}" fill="none" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
 el('p',box,'tr-note','6 секунд, 25 мм/с. Ленту можно листать вбок.')};
const ecgQ=()=>{const i=rnd(RH.length),[n,make,why]=RH[i];return{q:'Какой это ритм?',opts:[n,...mix(RH.filter((_,j)=>j!==i)).slice(0,3).map(r=>r[0])],why,fig:b=>strip(b,make())}};
api.page('Тренажёры','ecg','📈 Тренажёр ЭКГ','13 ритмов: определите по ленте',box=>{let ok=0,all=0;
 const next=()=>{box.textContent='';el('p',box,'tr-note',`Верно: ${ok} из ${all}`);const q=ecgQ();ask(box,q,r=>{all++;ok+=r;el('div',box,'tr-card').textContent=q.why;btn(box,'Следующая лента ›',next)})};next()});

/* ---------- задачи на дозы ---------- */
const DOSE=[
()=>{const c=pick([2,5,10,25,50]),v=pick([.4,.5,1.5,2,3]),d=c*v;return{q:`Назначено ${num(d)} мг препарата. В 1 мл ампулы ${c} мг. Сколько мл набрать?`,a:v,u:'мл',s:`${num(d)} ÷ ${c} = ${num(v)} мл`}},
()=>{const d=pick([250000,400000,500000,600000,750000]);return{q:`Флакон антибиотика развели так, что в 1 мл 100 000 ЕД. Назначено ${d.toLocaleString('ru')} ЕД. Сколько мл набрать?`,a:d/1e5,u:'мл',s:`${d.toLocaleString('ru')} ÷ 100 000 = ${num(d/1e5)} мл`}},
()=>{const v=pick([200,250,400,500]),m=pick([60,90,120,180]),a=Math.round(v*20/(m));return{q:`Капельница: ${v} мл нужно ввести за ${m} минут. В 1 мл 20 капель. Сколько капель в минуту (округлите до целого)?`,a,u:'капель/мин',s:`${v} × 20 ÷ ${m} ≈ ${a} капель в минуту`}},
()=>{const n=pick([8,12,16,24,36,42]);return{q:`Инсулин 100 ЕД в 1 мл. Нужно ввести ${n} ЕД. Сколько это мл?`,a:n/100,u:'мл',s:`${n} ÷ 100 = ${num(n/100)} мл`}},
()=>{const w=pick([10,12,16,20,24]),k=pick([5,10,15]),c=pick([20,25,40,50]),mg=w*k;return{q:`Учебная задача. Ребёнок ${w} кг, назначено ${k} мг на кг. В 1 мл раствора ${c} мг. Сколько мл?`,a:Math.round(mg/c*100)/100,u:'мл',s:`${k} × ${w} = ${mg} мг; ${mg} ÷ ${c} = ${num(mg/c)} мл`}},
()=>{const l=pick([1,3,5,10]),c=pick([.5,1,2,3]),C=pick([10,20]),a=l*1000*c/C;return{q:`Нужно ${l} л рабочего раствора ${num(c)}%. Есть концентрат ${C}%. Сколько мл концентрата взять?`,a,u:'мл',s:`${l*1000} × ${num(c)} ÷ ${C} = ${num(a)} мл, остальное — вода (${num(l*1000-a)} мл)`}},
()=>{const p=pick([.9,5,10,40]),v=pick([100,200,400,500]),a=p*v/100;return{q:`Сколько граммов вещества в ${v} мл ${num(p)}% раствора?`,a,u:'г',s:`${num(p)} × ${v} ÷ 100 = ${num(a)} г`}}];
api.page('Тренажёры','dose','💊 Задачи на дозы','Каждый раз новые числа и разбор решения',box=>{let ok=0,all=0;
 const next=()=>{box.textContent='';el('p',box,'tr-note',`Верно: ${ok} из ${all}`);const t=pick(DOSE)();el('p',box,null,t.q).style.fontWeight='600';
  const i=el('input',box);i.type='text';i.inputMode='decimal';i.placeholder=`Ответ, ${t.u}`;const res=el('div',box);let answered=false;
  const check=()=>{const v=parseFloat(i.value.replace(',','.').replace(/\s/g,''));if(answered||isNaN(v))return;answered=true;const r=Math.abs(v-t.a)<=Math.max(.001,t.a*.005);all++;ok+=r;go.hidden=true;
   const c=el('div',res,'tr-card');el('p',c,null,r?'✓ Верно':`✗ Правильный ответ: ${num(t.a)} ${t.u}`);el('p',c,null,'Решение: '+t.s);btn(res,'Следующая задача ›',next)};
  const go=btn(box,'Проверить',check);i.onkeydown=e=>e.key==='Enter'&&check();
  el('p',box,'tr-note','Числа учебные, для тренировки расчётов. Не используйте их как назначения.')};next()});

/* ---------- латынь ---------- */
let CAT=null;
const catalog=async()=>CAT||(CAT=window.ASSETS?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.ASSETS['catalog.json']),c=>c.charCodeAt(0)))):await(await fetch('catalog.json')).json());
const terms=async layers=>{const seen=new Set(),out=[];for(const v of Object.values((await catalog()).s)){if(!v.la||!v.ru||seen.has(v.la)||seen.has(v.ru)||layers&&!layers.includes(v.l))continue;seen.add(v.la);seen.add(v.ru);out.push([v.ru,v.la])}return out};
const SETS=[['Кости',['skeleton']],['Мышцы',['muscles_superficial','muscles_deep']],['Артерии',['arteries']],['Вены',['veins']],['Органы',['organs','endocrine']],['Нервы',['nerves']]];
api.page('Тренажёры','latin','🃏 Латинские карточки','Трудные термины повторяются чаще',box=>{
 let set=store.get('trSet',0),rev=store.get('trRev',false),list=[],last='';const lv=store.get('trCards',{});
 const bar=el('div',box),dir=btn(box,'',()=>{rev=!rev;store.set('trRev',rev);next()}),area=el('div',box);
 SETS.forEach(([n],i)=>btn(bar,n,()=>{set=i;store.set('trSet',i);load()},'tr-chip'));
 const load=async()=>{[...bar.children].forEach((c,i)=>c.classList.toggle('on',i===set));area.textContent='Загружаю…';list=await terms(SETS[set][1]);next()};
 const next=()=>{dir.textContent=rev?'Направление: латынь → русский':'Направление: русский → латынь';area.textContent='';if(!list.length)return;
  const hard=list.filter(t=>lv[t[1]]===0),fresh=list.filter(t=>lv[t[1]]==null),soon=list.filter(t=>lv[t[1]]===1||lv[t[1]]===2);
  let pool=Math.random()<.4&&hard.length?hard:Math.random()<.25&&soon.length?soon:fresh.length?fresh:list;if(pool.length>1)pool=pool.filter(t=>t[1]!==last);
  const [ru,la]=pick(pool);last=la;const c=el('div',area,'tr-card');el('div',c,'tr-big',rev?la:ru);const ans=el('div',c,'tr-big');
  const show=btn(area,'Показать ответ',()=>{ans.textContent=rev?ru:la;ans.style.color='var(--accent)';show.remove();
   if(window.speechSynthesis)btn(area,'🔊 Произнести по-латыни',()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(la);u.lang='it-IT';u.rate=.85;speechSynthesis.speak(u)});
   const mark=ok=>{lv[la]=ok?Math.min(3,(lv[la]??0)+1):0;store.set('trCards',lv);next()};
   btn(area,'✓ Знал',()=>mark(true)).classList.add('ok');btn(area,'✗ Не знал',()=>mark(false)).classList.add('bad')});
  el('p',area,'tr-note',`Выучено: ${list.filter(t=>lv[t[1]]>=3).length} из ${list.length}. Трудных: ${hard.length}.`)};
 load()});

/* кнопка в шапке */
/* setTimeout: сначала другие обработчики load собирают шапку */
addEventListener('load',()=>setTimeout(()=>{const open=()=>api.show('home');const row=document.querySelector('header .row2')||document.querySelector('header');
 const b=el('button',null,'phys-open tr-open','🎓 Практика');b.type='button';b.onclick=e=>{e.stopPropagation();open()};
 const phys=row.querySelector('.phys-open');phys?phys.after(b):row.append(b);
 const c=el('button',null,'d3-open','🧊 3D');c.type='button';c.onclick=e=>{e.stopPropagation();api.show('home3d')};row.append(c);
 /* значки в отдельных span, чтобы на узком телефоне их можно было спрятать */
 for(const x of [document.getElementById('btnMed'),phys,b,c]){if(!x)continue;const m=x.textContent.trim().match(/^(\S+)\s+(.*)$/);if(!m)continue;x.textContent='';el('span',x,'ic',m[1]+' ');x.append(m[2])}
 el('style',document.head).textContent=`
header .row2 .d3-open{order:1!important;height:36px;border-radius:12px;border:1px solid var(--accent);background:var(--panel2);color:var(--accent2);font:inherit;font-size:12px;font-weight:700;padding:0 14px;cursor:pointer;white-space:nowrap}
@media(max-width:600px){header .row2{gap:4px!important}
header .row2>:is(#btnMed,.phys-open,.d3-open){flex:1 0 auto!important;justify-content:center;text-align:center;min-width:0;font-size:11.5px!important;padding:0 6px!important;white-space:nowrap}
header>.atlas-switcher{order:3!important;flex:0 0 104px;min-width:0}
header>.atlas-switcher #atlasMenuBtn{width:100%;height:36px;padding:0 4px;border-radius:12px;border:1px solid var(--accent);background:var(--panel2);color:var(--accent2);font-size:10.5px;font-weight:700;line-height:1.05;white-space:normal;overflow:hidden;overflow-wrap:anywhere;text-align:center}
header>.atlas-switcher .atlas-menu{left:auto!important;right:0!important}}
@media(max-width:380px){header .row2 .ic{display:none}}`;
 const atlas=document.querySelector('.atlas-switcher'),narrow=matchMedia('(max-width:600px)');
 const place=()=>{if(narrow.matches)row.before(atlas);else row.append(atlas)};
 if(atlas){narrow.addEventListener('change',place);place()}},0));
})();
