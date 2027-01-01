/* Раздел «Практика»: тренажёры */
;(()=>{
const el=(tag,parent,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent&&parent.append(e);return e};
const btn=(parent,text,fn,cls='tr-btn')=>{const b=el('button',parent,cls,text);b.type='button';b.onclick=fn;return b};
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const num=v=>String(Math.round(v*100)/100).replace('.',',');

/* ---------- общий прогресс всех тестов ---------- */
const PKEY='atlasScore',day=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const prog=()=>{const p=store.get(PKEY,null);return p&&p.t&&p.d?p:{t:{},d:{}}};
let asked=false;
const PROG=window.PROG={
 get:name=>prog().t[name]||{n:0,ok:0},
 line:name=>{const x=PROG.get(name);return `Всего ответов: ${x.n}, верно: ${x.ok}`+(x.n?` (${Math.round(x.ok/x.n*100)}%)`:'')},
 add(name,ok){const p=prog(),t=p.t[name]||(p.t[name]={n:0,ok:0}),d=p.d[day()]||(p.d[day()]=[0,0]);t.n++;t.ok+=ok?1:0;t.ts=Date.now();d[0]++;d[1]+=ok?1:0;store.set(PKEY,p);window.atlasOnAnswer?.(d[0]);
  if(!asked){asked=true;navigator.storage?.persist?.().catch(()=>{})}}
};
const OURS=/^(atlas|bio|st|tr|phys)/;
const backup=()=>{const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(OURS.test(k))data[k]=localStorage.getItem(k)}return JSON.stringify({app:'atlas',v:1,date:day(),data})};
const restore=text=>{const b=JSON.parse(text.trim());if(b?.app!=='atlas'||!b.data)throw 0;for(const [k,v] of Object.entries(b.data))if(OURS.test(k)&&typeof v==='string')localStorage.setItem(k,v)};
const works=()=>{try{localStorage.setItem('atlasProbe','1');localStorage.removeItem('atlasProbe');return true}catch{return false}};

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
const home=three=>{title.textContent=three?'3D':'Практика';three||window.atlasHomeTop?.(body);const groups=new Map;
 for(const [group,name,desc,fn] of [...ORDER,...LAZY.flatMap(f=>f())])if(is3d(group)===three){const g=group.replace('3D:','');groups.has(g)||groups.set(g,[]);groups.get(g).push([name,desc,fn])}
 const find=el('input',body,'tr-find');find.type='search';find.placeholder=three?'🔍 Найти раздел':'🔍 Поиск по сайту';find.setAttribute('aria-label',find.placeholder.slice(3));
 const hits=el('div',body);
 const closed=new Set(store.get('atlasMenu',[])),boxes=[];
 for(const [g,list] of groups){const d=el('details',body,'tr-group');d.open=!closed.has(g);const sum=el('summary',d,null,`${g} · ${list.length}`);
  sum.onclick=()=>setTimeout(()=>{if(find.value)return;d.open?closed.delete(g):closed.add(g);store.set('atlasMenu',[...closed])});
  boxes.push([g,d,list.map(([name,desc,fn])=>{const b=btn(d,name,fn);el('small',b,null,desc);return[b,(g+' '+name+' '+desc).toLowerCase().replace(/ё/g,'е')]})])}
 const none=el('p',body,'tr-note','Ничего не найдено');none.hidden=true;
 find.oninput=()=>{const w=find.value.trim().toLowerCase().replace(/ё/g,'е');let any=false;for(const [g,d,items] of boxes){let n=0;for(const [b,t] of items){b.hidden=!t.includes(w);b.hidden||n++}d.hidden=!n;d.open=w?true:!closed.has(g);any=any||n>0}hits.textContent='';const found=!three&&window.atlasSearch?.(hits,w);none.hidden=any||!!found}};
el('style',document.head).textContent=`#tr .tr-find{width:100%;box-sizing:border-box;padding:12px 14px;margin:8px 0;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:16px;user-select:text;-webkit-user-select:text}#tr .tr-group summary{cursor:pointer;color:var(--accent2,#55d6a5);font-weight:700;padding:12px 2px;font-size:16px}#tr .tr-group .tr-btn[hidden],#tr .tr-group[hidden]{display:none!important}`;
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
 for(const o of mix(q.opts)){const b=btn(list,o,()=>{if(answered)return;answered=true;const ok=o===q.opts[0];window.atlasMiss?.(ok,{src:document.querySelector('#tr h2').textContent.replace(/^\S+\s/,''),q:q.q,a:q.opts[0],w:q.opts.slice(1),why:q.why,fig:q.f});
  for(const x of list.children)if(x.textContent===q.opts[0])x.classList.add('ok');if(!ok)b.classList.add('bad');done(ok,o)})}};

/* ---------- мой прогресс ---------- */
api.page('Прогресс','progress','📊 Мой прогресс','Общий результат по всем тестам и резервная копия',box=>{
 const p=prog(),list=Object.entries(p.t).sort((a,b)=>b[1].ts-a[1].ts),n=list.reduce((s,[,x])=>s+x.n,0),ok=list.reduce((s,[,x])=>s+x.ok,0);
 const bar=(parent,name,v,max,text)=>{const r=el('div',parent);r.style.margin='10px 0';el('p',r,null,`${name}: ${text}`).style.margin='0 0 4px';const g=el('progress',r);g.max=max||1;g.value=v;g.style.cssText='width:100%;accent-color:var(--accent)'};
 if(!works())el('div',box,'tr-card','⚠ Этот браузер не даёт сохранять данные: прогресс пропадёт после выхода. Откройте сайт в Chrome по обычной ссылке.');
 window.atlasHomeTop?.(box);const c=el('div',box,'tr-card');el('div',c,'tr-big',n?`Верно ${ok} из ${n} (${Math.round(ok/n*100)}%)`:'Пока нет ответов');
 const today=p.d[day()]||[0,0];let streak=0;for(let d=new Date;;d.setDate(d.getDate()-1)){if(p.d[day(d)])streak++;else if(day(d)!==day())break}
 el('p',c,null,`Сегодня: ${today[1]} из ${today[0]}. Дней подряд: ${streak}.`);
 if(list.length){el('h3',box,null,'По тестам');for(const [name,x] of list)bar(box,name,x.ok,x.n,`${x.ok} из ${x.n} (${Math.round(x.ok/x.n*100)}%)`)}
 const extra=el('div',box),lv=store.get('trCards',{}),atlas=Object.values(store.get('atlasProgress7',{})),med=Object.entries(store.get('atlasTests',{})),bio=+store.get('bioBest',0);
 el('h3',extra,null,'Что выучено');
 el('p',extra,null,`Латинские карточки: выучено ${Object.values(lv).filter(v=>v>=2).length}, в работе ${Object.values(lv).filter(v=>v===1).length}, трудных ${Object.values(lv).filter(v=>v===0).length}.`);
 el('p',extra,null,`Тренажёр атласа: освоено структур ${atlas.filter(x=>x.streak>=2).length}, с ошибками ${atlas.filter(x=>x.miss).length}.`);
 if(bio)el('p',extra,null,`Биомеханика, лучший результат: ${bio}%.`);
 for(const [k,v] of med)el('p',extra,null,`Медицина, «${k}», лучший результат: ${v[0]} из ${v[1]}.`);

 el('h3',box,null,'Резервная копия');
 el('p',box,'tr-note','Прогресс сохраняется в этом браузере и остаётся после выхода и обновления сайта. Он пропадёт, если очистить данные браузера, и не переносится сам на другой телефон или в другой браузер. Для этого сохраните копию.');
 const msg=el('p',null),ta=el('textarea',null);ta.rows=3;ta.placeholder='Сюда вставьте сохранённый код';ta.style.cssText='width:100%;box-sizing:border-box;padding:10px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:16px;user-select:text;-webkit-user-select:text';
 btn(box,'💾 Сохранить копию в файл',()=>{const a=el('a',document.body);a.href=URL.createObjectURL(new Blob([backup()],{type:'application/json'}));a.download=`atlas-progress-${day()}.json`;a.click();a.remove();msg.textContent='Файл отправлен в загрузки.'});
 btn(box,'📋 Скопировать код копии',()=>{const t=backup();ta.value=t;ta.focus();ta.select();ta.setSelectionRange(0,t.length);
  const done=()=>{msg.textContent='✓ Код скопирован. Вставьте его, например, в заметки и сохраните.'};
  msg.textContent='Код в поле ниже. Если он не скопировался сам: долгое нажатие на поле → «Выделить всё» → «Копировать».';
  let ok=false;try{ok=document.execCommand('copy')}catch{}if(ok)done();else navigator.clipboard?.writeText(t).then(done,()=>{})});
 box.append(msg,ta);
 const load=t=>{if(!confirm('Заменить прогресс на этом устройстве данными из копии?'))return;try{restore(t)}catch{msg.textContent='Это не похоже на копию прогресса.';return}location.reload()};
 const file=el('input',null);file.type='file';file.accept='.json,application/json,text/plain';file.hidden=true;file.onchange=()=>file.files[0]?.text().then(load);
 btn(box,'Восстановить из кода',()=>{if(!ta.value.trim()){msg.textContent='Сначала вставьте код в поле.';msg.scrollIntoView({block:'nearest'});return}load(ta.value)});btn(box,'📂 Восстановить из файла',()=>file.click());box.append(file);
 btn(box,'🗑 Обнулить статистику тестов',()=>{if(confirm('Обнулить статистику всех тестов и латинские карточки?')){for(const k of [PKEY,'trCards','atlasTests','bioBest','atlasProgress7'])localStorage.removeItem(k);location.reload()}})});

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
const ecgQ=()=>{const i=rnd(RH.length),[n,make,why]=RH[i];return{q:'Какой это ритм?',opts:[n,...mix(RH.filter((_,j)=>j!==i)).slice(0,3).map(r=>r[0])],why,fig:b=>strip(b,make()),f:['ecg',i]}};
(window.FIGS||(window.FIGS={})).ecg=i=>b=>strip(b,RH[i][1]());
(window.QB||(window.QB={})).ecg=()=>{const q=ecgQ();return{q:q.q,a:q.opts[0],w:q.opts.slice(1),why:q.why,fig:q.f}};
api.page('Тренажёры','ecg','📈 Тренажёр ЭКГ','13 ритмов: определите по ленте',box=>{
 const next=()=>{box.textContent='';const score=el('p',box,'tr-note',PROG.line('Тренажёр ЭКГ'));const q=ecgQ();ask(box,q,r=>{PROG.add('Тренажёр ЭКГ',r);score.textContent=PROG.line('Тренажёр ЭКГ');el('div',box,'tr-card').textContent=q.why;btn(box,'Следующая лента ›',next)})};next()});

/* ---------- задачи на дозы ---------- */
const DOSE=[
()=>{const c=pick([2,5,10,25,50]),v=pick([.4,.5,1.5,2,3]),d=c*v;return{q:`Назначено ${num(d)} мг препарата. В 1 мл ампулы ${c} мг. Сколько мл набрать?`,a:v,u:'мл',s:`${num(d)} ÷ ${c} = ${num(v)} мл`}},
()=>{const d=pick([250000,400000,500000,600000,750000]);return{q:`Флакон антибиотика развели так, что в 1 мл 100 000 ЕД. Назначено ${d.toLocaleString('ru')} ЕД. Сколько мл набрать?`,a:d/1e5,u:'мл',s:`${d.toLocaleString('ru')} ÷ 100 000 = ${num(d/1e5)} мл`}},
()=>{const v=pick([200,250,400,500]),m=pick([60,90,120,180]),a=Math.round(v*20/(m));return{q:`Капельница: ${v} мл нужно ввести за ${m} минут. В 1 мл 20 капель. Сколько капель в минуту (округлите до целого)?`,a,u:'капель/мин',s:`${v} × 20 ÷ ${m} ≈ ${a} капель в минуту`}},
()=>{const n=pick([8,12,16,24,36,42]);return{q:`Инсулин 100 ЕД в 1 мл. Нужно ввести ${n} ЕД. Сколько это мл?`,a:n/100,u:'мл',s:`${n} ÷ 100 = ${num(n/100)} мл`}},
()=>{const w=pick([10,12,16,20,24]),k=pick([5,10,15]),c=pick([20,25,40,50]),mg=w*k;return{q:`Учебная задача. Ребёнок ${w} кг, назначено ${k} мг на кг. В 1 мл раствора ${c} мг. Сколько мл?`,a:Math.round(mg/c*100)/100,u:'мл',s:`${k} × ${w} = ${mg} мг; ${mg} ÷ ${c} = ${num(mg/c)} мл`}},
()=>{const l=pick([1,3,5,10]),c=pick([.5,1,2,3]),C=pick([10,20]),a=l*1000*c/C;return{q:`Нужно ${l} л рабочего раствора ${num(c)}%. Есть концентрат ${C}%. Сколько мл концентрата взять?`,a,u:'мл',s:`${l*1000} × ${num(c)} ÷ ${C} = ${num(a)} мл, остальное — вода (${num(l*1000-a)} мл)`}},
()=>{const p=pick([.9,5,10,40]),v=pick([100,200,400,500]),a=p*v/100;return{q:`Сколько граммов вещества в ${v} мл ${num(p)}% раствора?`,a,u:'г',s:`${num(p)} × ${v} ÷ 100 = ${num(a)} г`}}];
api.page('Тренажёры','dose','💊 Задачи на дозы','Каждый раз новые числа и разбор решения',box=>{let prev=-1;
 const next=()=>{box.textContent='';root.scrollTop=0;const score=el('p',box,'tr-note',PROG.line('Задачи на дозы'));let k=rnd(DOSE.length);if(k===prev)k=(k+1)%DOSE.length;prev=k;const t=DOSE[k]();el('p',box,null,t.q).style.fontWeight='600';
  const i=el('input',box);i.type='text';i.inputMode='decimal';i.placeholder=`Ответ, ${t.u}`;const res=el('div',box);let answered=false;
  const check=()=>{const v=parseFloat(i.value.replace(',','.').replace(/\s/g,''));if(answered)return;if(isNaN(v)){res.textContent='Введите число.';return}res.textContent='';answered=true;const r=Math.abs(v-t.a)<=Math.max(.001,t.a*.005);PROG.add('Задачи на дозы',r);window.atlasMiss?.(r,{src:'Задачи на дозы',q:t.q,a:t.a,u:t.u,why:t.s,num:1});score.textContent=PROG.line('Задачи на дозы');go.hidden=true;i.readOnly=true;i.blur();
   const c=el('div',res,'tr-card');el('p',c,null,r?'✓ Верно':`✗ Правильный ответ: ${num(t.a)} ${t.u}`);el('p',c,null,'Решение: '+t.s);btn(res,'Следующая задача ›',next);c.scrollIntoView({block:'nearest'})};
  const go=btn(box,'Проверить',check);i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();check()}};
  el('p',box,'tr-note','Числа учебные, для тренировки расчётов. Не используйте их как назначения.')};next()});

/* ---------- латынь ---------- */
let CAT=null;
const catalog=async()=>CAT||(CAT=window.ASSETS?JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(window.ASSETS['catalog.json']),c=>c.charCodeAt(0)))):await(await fetch('catalog.json')).json());
const terms=async layers=>{const seen=new Set(),out=[];for(const v of Object.values((await catalog()).s)){if(!v.la||!v.ru||seen.has(v.la)||seen.has(v.ru)||layers&&!layers.includes(v.l))continue;seen.add(v.la);seen.add(v.ru);out.push([v.ru,v.la])}return out};
const SETS=[['Кости',['skeleton']],['Мышцы',['muscles_superficial','muscles_deep']],['Артерии',['arteries']],['Вены',['veins']],['Органы',['organs','endocrine']],['Нервы',['nerves']]];
(window.QB||(window.QB={})).latin=async n=>{const list=await terms(['skeleton','muscles_superficial','muscles_deep','arteries','veins','organs','nerves']);return mix(list).slice(0,n).map(([ru,la])=>({q:'Латинское название: '+ru,a:la,w:mix(list.filter(t=>t[1]!==la)).slice(0,3).map(t=>t[1])}))};
(window.QB).dose=()=>{const t=pick(DOSE)();return{q:t.q,a:t.a,u:t.u,why:t.s,num:1}};
api.page('Тренажёры','latin','🃏 Латинские карточки','Трудные термины повторяются чаще',box=>{
 let set=store.get('trSet',0),rev=store.get('trRev',false),list=[],last='';const lv=store.get('trCards',{});
 const bar=el('div',box),dir=btn(box,'',()=>{rev=!rev;store.set('trRev',rev);next()}),area=el('div',box);
 SETS.forEach(([n],i)=>btn(bar,n,()=>{set=i;store.set('trSet',i);load()},'tr-chip'));
 const load=async()=>{[...bar.children].forEach((c,i)=>c.classList.toggle('on',i===set));area.textContent='Загружаю…';list=await terms(SETS[set][1]);next()};
 const next=()=>{dir.textContent=rev?'Направление: латынь → русский':'Направление: русский → латынь';area.textContent='';if(!list.length)return;
  const hard=list.filter(t=>lv[t[1]]===0),fresh=list.filter(t=>lv[t[1]]==null),soon=list.filter(t=>lv[t[1]]===1);
  const no=a=>a.filter(t=>t[1]!==last);
  const h2=no(hard),s2=no(soon);let pool=Math.random()<.35&&h2.length?h2:Math.random()<.4&&s2.length?s2:fresh.length?fresh:no(list);if(!pool.length)pool=list;
  const [ru,la]=pick(pool);last=la;const c=el('div',area,'tr-card');el('div',c,'tr-big',rev?la:ru);const ans=el('div',c,'tr-big');
  const show=btn(area,'Показать ответ',()=>{ans.textContent=rev?ru:la;ans.style.color='var(--accent)';show.remove();
   if(window.speechSynthesis)btn(area,'🔊 Произнести по-латыни',()=>{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(la);u.lang='it-IT';u.rate=.85;speechSynthesis.speak(u)});
   const mark=ok=>{Object.assign(lv,store.get('trCards',{}));lv[la]=ok?Math.min(3,(lv[la]??0)+1):0;store.set('trCards',lv);PROG.add('Латинские карточки',ok);window.atlasMiss?.(ok,{src:'Латинские карточки',q:'Латинское название: '+ru,a:la,w:mix(list.filter(t=>t[1]!==la)).slice(0,3).map(t=>t[1])});next()};
   btn(area,'✓ Знал',()=>mark(true)).classList.add('ok');btn(area,'✗ Не знал',()=>mark(false)).classList.add('bad')});
  const seen=list.filter(t=>lv[t[1]]!=null).length,done=list.filter(t=>lv[t[1]]>=2).length,stat=el('div',area,'tr-card');
  el('p',stat,null,PROG.line('Латинские карточки'));el('p',stat,null,`«${SETS[set][0]}»: пройдено ${seen} из ${list.length}, выучено ${done}, трудных ${hard.length}.`);
  const g=el('progress',stat);g.max=list.length;g.value=seen;g.style.cssText='width:100%;accent-color:var(--accent)';el('p',stat,'tr-note','Выучено — два раза «Знал» подряд.')};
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
