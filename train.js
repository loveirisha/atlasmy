/* Тренажёры: зубная формула, рецепты, пульс и дыхание, экзамен по билетам */
;(()=>{
const api=window.PR,{el,btn,store,mix,rnd,pick}=api,PROG=window.PROG;
el('style',document.head).textContent=`
#tr .tn-jaw{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:3px;margin:2px 0 8px;max-width:520px}
#tr .tn-t{min-height:48px;padding:2px 0;border-radius:8px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-family:inherit;font-size:11px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center}
#tr .tn-t b{font-size:15px;min-height:18px;color:var(--accent)}
#tr .tn-t.ok{border:2px solid #55d6a5}#tr .tn-t.bad{border:2px solid #ff6b66}
#tr .tn-in{display:block;width:100%;box-sizing:border-box;padding:12px;font-size:17px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);user-select:text;-webkit-user-select:text;margin:4px 0 8px}
#tr .tn-line{display:block;width:100%;text-align:left;font-family:Georgia,serif;font-size:16px}
#tr .tn-rp{font-family:Georgia,serif;font-size:16px;white-space:pre-line}
#tr .tn-anim{display:block;width:100%;max-width:340px;margin:6px auto;height:190px}
#tr .tn-time{font-size:30px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}
#tr ol{padding-left:22px;margin:0}#tr .tn-check{display:flex;gap:10px;align-items:flex-start;padding:10px 0;border-bottom:1px solid var(--border);cursor:pointer}
#tr .tn-check input{width:22px;height:22px;flex:0 0 22px;accent-color:var(--accent)}`;
const tabs=(box,list,cur,go)=>{const r=el('div',box);list.forEach(([k,t])=>btn(r,t,()=>go(k),'tr-chip'+(cur===k?' on':'')))};
const verdict=(card,ok,text)=>{el('b',card,null,(ok?'✅ ':'✗ ')+text)};

/* ---------- 1. зубная формула ---------- */
const UP=[[18,17,16,15,14,13,12,11],[21,22,23,24,25,26,27,28]],LOW=[[48,47,46,45,44,43,42,41],[31,32,33,34,35,36,37,38]];
const KIND=[,'центральный резец','латеральный резец','клык','первый премоляр','второй премоляр','первый моляр','второй моляр','третий моляр'];
const QUAD={1:['верхний','правый'],2:['верхний','левый'],3:['нижний','левый'],4:['нижний','правый']};
const toothName=n=>{const [v,s]=QUAD[n/10|0];return `${v} ${s} ${KIND[n%10]}`};
const COND={'С':'кариес','Р':'пульпит','Pt':'периодонтит','П':'пломба','К':'коронка','О':'отсутствует'};
const chewing=n=>n%10>3?'жевательной':'вестибулярной';
const TEXT={'С':n=>[`на ${chewing(n)} поверхности кариозная полость`,'кариес в пределах дентина, зондирование болезненно по стенкам'],
 'Р':n=>['глубокая полость, самопроизвольная ночная боль, долго держится от горячего и холодного'],
 'Pt':n=>['коронка потемнела, больно накусывать, на снимке очаг у верхушки корня'],
 'П':n=>[`на ${chewing(n)} поверхности состоятельная пломба, кариеса нет`],
 'К':n=>['покрыт искусственной коронкой'],
 'О':n=>['отсутствует (удалён)','в зубном ряду на его месте дефект']};
api.page('Тренажёры','teeth','🦷 Зубная формула и осмотр','Отметьте зубы по описанию, посчитайте КПУ',box=>{
 let mode='exam';
 const cells=(onTap)=>{const map={};for(const [title,rows] of [['Верхняя челюсть',UP],['Нижняя челюсть',LOW]]){el('h3',box,null,title);rows.forEach((row,i)=>{el('span',box,'tr-note',i?'Левая сторона пациента':'Правая сторона пациента');const g=el('div',box,'tn-jaw');row.forEach(n=>{const b=el('button',g,'tn-t');b.type='button';const mark=el('b',b);el('span',b,null,String(n));b.setAttribute('aria-label',toothName(n));b.onclick=()=>{onTap(n)};map[n]={b,mark}})})}return map};
 const exam=()=>{box.textContent='';tabs(box,[['exam','Осмотр'],['num','Номера зубов']],mode,go);
  const all=[...UP.flat(),...LOW.flat()].filter(n=>n%10<8),teeth=mix(all).slice(0,5+rnd(3)),kinds=mix(Object.keys(COND));
  const truth=Object.fromEntries(teeth.map((n,i)=>[n,kinds[i<kinds.length?i:rnd(kinds.length)]])),got={};let sel='С',done=false;
  el('p',box,null,'Заполните формулу по результатам осмотра. Выберите обозначение и нажмите на зуб. Повторное нажатие убирает отметку.');
  const ol=el('ol',el('div',box,'tr-card'));mix(teeth).forEach(n=>{const t=toothName(n);el('li',ol,null,`${t[0].toUpperCase()+t.slice(1)}: ${pick(TEXT[truth[n]](n))}.`)});
  const pal=el('div',box),chips={};const choose=k=>{sel=k;for(const x in chips)chips[x].classList.toggle('on',x===k)};
  for(const k in COND)chips[k]=btn(pal,`${k} ${COND[k]}`,()=>choose(k),'tr-chip');choose(sel);
  const map=cells(n=>{if(done)return;if(got[n]===sel)delete got[n];else got[n]=sel;map[n].mark.textContent=got[n]||''});
  el('p',box,null,'Посчитайте индекс КПУ этого пациента:');
  const ins=['К (кариес и осложнения)','П (пломбы и коронки)','У (удалённые)'].map(t=>{el('label',box,'tr-note',t);const i=el('input',box,'tn-in');i.inputMode='numeric';i.maxLength=2;i.setAttribute('aria-label',t);return i});
  const res=el('div',box);
  btn(box,'✔ Проверить',()=>{if(done)return;done=true;let wrong=0;
   for(const n in map){const a=truth[n],b=got[n];if(a===b){if(a)map[n].b.classList.add('ok')}else{wrong++;map[n].b.classList.add('bad');map[n].mark.textContent=a||'—'}}
   const cnt=ks=>Object.values(truth).filter(k=>ks.includes(k)).length,need=[cnt(['С','Р','Pt']),cnt(['П','К']),cnt(['О'])],kpu=need.every((v,i)=>ins[i].value.trim()!==''&&+ins[i].value===v);
   const c=el('div',res,'tr-card');verdict(c,!wrong&&kpu,!wrong&&kpu?'Всё верно':'Есть ошибки');
   el('p',c,null,wrong?`Неверных зубов: ${wrong}. Красная рамка показывает правильное обозначение («—» значит зуб здоров).`:'Формула заполнена правильно.');
   el('p',c,null,`КПУ: К = ${need[0]}, П = ${need[1]}, У = ${need[2]}, всего ${need[0]+need[1]+need[2]}.`+(kpu?'':' Проверьте свой подсчёт.'));
   el('p',c,'tr-note','В тренажёре пульпит и периодонтит считаются в «К», коронка в «П». Третьи моляры в задания не входят.');
   PROG.add('Зубная формула',!wrong&&kpu);btn(c,'Следующий пациент',()=>{exam();box.closest('#tr').scrollTop=0});res.scrollIntoView({block:'start'})})};
 const numbers=()=>{box.textContent='';tabs(box,[['exam','Осмотр'],['num','Номера зубов']],mode,go);
  const all=[...UP.flat(),...LOW.flat()];let target,score=0,total=0,lock=false;
  el('p',box,null,'Найдите зуб по названию. Стороны указаны по пациенту: его правая сторона у вас слева.');
  const q=el('div',box,'tr-card'),info=el('p',box,'tr-note');info.setAttribute('aria-live','polite');
  const next=()=>{for(const n in map){map[n].b.classList.remove('ok','bad')}lock=false;let t;do t=pick(all);while(t===target);target=t;q.textContent=toothName(target)};
  const map=cells(n=>{if(lock)return;lock=true;total++;const ok=n===target;if(ok)score++;map[target].b.classList.add('ok');if(!ok)map[n].b.classList.add('bad');
   info.textContent=(ok?'Верно. ':`Неверно: вы нажали ${n}, это ${toothName(n)}. Нужен ${target}. `)+`Счёт ${score} из ${total}.`;PROG.add('Номера зубов',ok);setTimeout(()=>{if(q.isConnected)next()},ok?800:2600)});
  next()};
 const go=m=>{mode=m;(m==='exam'?exam:numbers)()};go(mode)});

/* ---------- 2. рецепты ---------- */
const BAD_RP=['Recipe — это «возьми»: после него препарат ставят в винительный падеж, а вещество в родительный.'];
/* t: задание, ok: строки по порядку, no: [неверная строка, почему] */
const RP=[
{t:'Парацетамол в таблетках по 0,5 г, 10 штук. По 1 таблетке при температуре, не более 4 раз в сутки.',ok:['Rp.: Tabulettas Paracetamoli 0,5','D.t.d. N. 10','S. По 1 таблетке при температуре, не более 4 раз в сутки.'],no:[['Rp.: Tabulettae Paracetamolum 0,5','После Rp. нужен винительный падеж (Tabulettas), а название вещества в родительном (Paracetamoli).'],['D.t.d. N. 10 in ampullis','Таблетки не отпускают в ампулах.']]},
{t:'Амоксициллин в капсулах по 0,5 г, 21 штука. По 1 капсуле 3 раза в день 7 дней.',ok:['Rp.: Capsulas Amoxicillini 0,5','D.t.d. N. 21','S. По 1 капсуле 3 раза в день в течение 7 дней.'],no:[['Rp.: Capsulae Amoxicillinum 0,5','Нужно Capsulas (винительный) и Amoxicillini (родительный).'],['D.t.d. N. 7','На курс нужно 3 капсулы × 7 дней = 21.']]},
{t:'Метамизол натрия, раствор 50 % по 2 мл в ампулах, 10 штук. Внутримышечно при сильной боли.',ok:['Rp.: Solutionis Metamizoli natrii 50% – 2 ml','D.t.d. N. 10 in ampullis','S. По 2 мл внутримышечно при сильной боли.'],no:[['Rp.: Solutio Metamizolum natrium 50% – 2 ml','Количество жидкости указано после названия, поэтому всё в родительном: Solutionis Metamizoli natrii.'],['S. По 2 таблетки при сильной боли.','Это раствор для инъекций, а не таблетки.']]},
{t:'Глюкоза, раствор 5 % по 200 мл, 2 флакона. Вводить внутривенно капельно.',ok:['Rp.: Solutionis Glucosi 5% – 200 ml','D.t.d. N. 2','S. Внутривенно капельно.'],no:[['Rp.: Solutionem Glucosum 5% – 200 ml','Нужен родительный падеж: Solutionis Glucosi.'],['S. Внутримышечно.','200 мл вводят внутривенно капельно.']]},
{t:'Глазная тетрациклиновая мазь 1 %, 3 г. Закладывать за нижнее веко 3 раза в день.',ok:['Rp.: Unguenti Tetracyclini ophthalmici 1% – 3,0','D.','S. Закладывать за нижнее веко 3 раза в день.'],no:[['Rp.: Unguentum Tetracyclinum 1% – 3,0','При указании количества мази нужен родительный: Unguenti Tetracyclini.'],['S. Наносить на кожу 3 раза в день.','Мазь глазная: её закладывают за веко.']]},
{t:'Свечи с папаверина гидрохлоридом 0,02 г, 10 штук. По 1 свече в прямую кишку 2 раза в день.',ok:['Rp.: Suppositoria cum Papaverini hydrochlorido 0,02','D.t.d. N. 10','S. По 1 свече в прямую кишку 2 раза в день.'],no:[['Rp.: Suppositoria cum Papaverinum hydrochloridum 0,02','После предлога cum нужен аблатив: Papaverini hydrochlorido.'],['S. По 1 свече под язык.','Суппозитории ректальные.']]},
{t:'Сульфацил-натрий, глазные капли 20 % по 10 мл. По 2 капли в оба глаза 3 раза в день.',ok:['Rp.: Solutionis Sulfacyli natrii 20% – 10 ml','D.','S. По 2 капли в оба глаза 3 раза в день.'],no:[['Rp.: Solutio Sulfacylum natrium 20% – 10 ml','Нужен родительный падеж: Solutionis Sulfacyli natrii.'],['S. По 2 капли в нос.','Капли глазные.']]},
{t:'Настойка валерианы, 30 мл. По 25 капель 3 раза в день.',ok:['Rp.: Tincturae Valerianae 30 ml','D.','S. По 25 капель 3 раза в день.'],no:[['Rp.: Tinctura Valeriana 30 ml','Нужен родительный падеж: Tincturae Valerianae.'],['S. По 25 мл 3 раза в день.','25 капель, а не 25 мл: это весь флакон за приём.']]},
{t:'Настой травы пустырника 10 г на 200 мл. По 1 столовой ложке 3 раза в день.',ok:['Rp.: Infusi herbae Leonuri 10,0 – 200 ml','D.','S. По 1 столовой ложке 3 раза в день.'],no:[['Rp.: Infusum herba Leonurus 10,0 – 200 ml','Нужен родительный: Infusi herbae Leonuri.'],['S. По 1 ампуле 3 раза в день.','Настой дозируют ложками.']]}];
api.page('Тренажёры','recipe','📝 Латынь и рецепты','Соберите рецепт по строкам и получите разбор',box=>{let order=[],pos=0;
 const task=()=>{box.textContent='';if(pos>=order.length){order=mix(RP);pos=0}const r=order[pos++];const got=[];
  el('p',box,null,'Соберите рецепт: нажимайте нужные строки по порядку. Лишние строки не берите.');el('div',box,'tr-card',r.t);
  const out=el('div',box,'tr-card'),list=el('div',box),res=el('div',box);let done=false;
  const draw=()=>{out.textContent='';if(!got.length){el('span',out,'tr-note','Здесь появится ваш рецепт.');return}got.forEach((g,i)=>{btn(out,g.line+'  ✕',()=>{if(done)return;got.splice(i,1);g.b.disabled=false;g.b.style.opacity='';draw()},'tr-chip tn-line')})};
  mix([...r.ok.map(l=>[l]),...r.no]).forEach(([line,why])=>{const b=btn(list,line,()=>{if(done)return;got.push({line,b});b.disabled=true;b.style.opacity='.35';draw()},'tr-chip tn-line')});draw();
  btn(box,'✔ Проверить',()=>{if(done)return;done=true;const ok=got.length===r.ok.length&&got.every((g,i)=>g.line===r.ok[i]);
   const c=el('div',res,'tr-card');verdict(c,ok,ok?'Рецепт составлен верно':'Есть ошибки');
   if(!ok){const bad=r.no.filter(([l])=>got.some(g=>g.line===l));bad.forEach(([l,why])=>el('p',c,null,`«${l}» — ${why}`));
    if(!bad.length)el('p',c,null,got.length<r.ok.length?'Не хватает строк.':'Проверьте порядок: сначала Rp., потом количество, в конце сигнатура.')}
   el('p',c,'tr-note','Правильно:');el('div',c,'tn-rp',r.ok.join('\n'));
   el('p',c,'tr-note','Rp. (Recipe) — возьми. D. (Da) — выдай. D.t.d. (Da tales doses) — выдай такие дозы. N. — числом. S. (Signa) — обозначь. Это учебная форма записи, а не рецепт для аптеки.');
   PROG.add('Рецепты',ok);btn(c,'Следующий рецепт',()=>{task();box.closest('#tr').scrollTop=0});res.scrollIntoView({block:'start'})});
  btn(box,'Другое задание',task,'tr-chip')};
 task()});

/* ---------- 3. пульс и дыхание ---------- */
api.page('Тренажёры','vitals','⌚ Пульс и дыхание','Считайте по анимации с таймером, как у постели пациента',box=>{
 let kind='pulse',dur=30,raf=0;const stop=()=>{cancelAnimationFrame(raf);raf=0};api.onLeave?.(stop);
 const NS='http://www.w3.org/2000/svg',S=(p,t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);p.appendChild(e);return e};
 const scene=parent=>{const svg=S(parent,'svg',{viewBox:'0 0 340 190',class:'tn-anim',role:'img','aria-label':kind==='pulse'?'Пальцы на лучевой артерии':'Грудная клетка спящего пациента'});
  if(kind==='pulse'){S(svg,'path',{d:'M0 88 C80 80 170 92 226 100 C250 92 280 84 306 96 C332 108 340 120 340 132 C320 150 280 150 240 142 C170 140 80 152 0 160 Z',fill:'#d9a783',stroke:'#a9755a','stroke-width':2});
   S(svg,'path',{d:'M6 106 C90 100 170 108 236 112',fill:'none',stroke:'#b5524e','stroke-width':5,opacity:.35});
   const g=S(svg,'g',{});[[160,0],[188,2],[216,4]].forEach(([x,y])=>S(g,'rect',{x,y:28+y,width:22,height:78,rx:11,fill:'#e6bb99',stroke:'#a9755a','stroke-width':2}));
   const ring=S(svg,'ellipse',{cx:199,cy:111,rx:40,ry:8,fill:'none',stroke:'#e4584f','stroke-width':3,opacity:0});
   return v=>{g.setAttribute('transform',`translate(0 ${(-4*v).toFixed(2)})`);ring.setAttribute('opacity',v.toFixed(2));ring.setAttribute('rx',36+12*(1-v))}}
  S(svg,'rect',{x:0,y:150,width:340,height:40,fill:'#3c4f4a'});S(svg,'circle',{cx:52,cy:118,r:30,fill:'#d9a783'});S(svg,'path',{d:'M30 104 Q50 78 78 100',fill:'none',stroke:'#5b4233','stroke-width':10});S(svg,'path',{d:'M40 120 l12 0',stroke:'#5b4233','stroke-width':3});
  const chest=S(svg,'path',{fill:'#5f8fb0',stroke:'#3f6a88','stroke-width':2});
  return v=>chest.setAttribute('d',`M86 152 C96 ${110-26*v} 150 ${98-30*v} 196 ${116-18*v} C230 ${128-6*v} 290 128 334 136 L334 152 Z`)};
 const setup=()=>{stop();box.textContent='';tabs(box,[['pulse','Пульс'],['breath','Дыхание']],kind,k=>{kind=k;setup()});
  tabs(box,[[15,'15 секунд'],[30,'30 секунд'],[60,'60 секунд']],dur,d=>{dur=d;setup()});
  const irregular=Math.random()<.25,rate=kind==='pulse'?pick([44,52,62,68,72,76,84,88,96,104,118,132]):pick([8,10,14,16,17,18,20,24,28,32]);
  el('p',box,null,kind==='pulse'?'Нажмите «Старт» и считайте удары под пальцами. Потом переведите в удары за минуту и оцените ритм.':'Нажмите «Старт» и считайте вдохи (подъёмы груди). У пациента это делают незаметно, будто продолжая считать пульс.');
  const move=scene(box);move(0);const time=el('div',box,'tn-time',`0 из ${dur} с`),res=el('div',box);
  const go=btn(box,'▶ Старт',()=>{go.disabled=true;go.style.display='none';let t0=performance.now(),beat=t0+400,len=60000/rate,last=-1e9;
   const frame=now=>{const t=now-t0;if(t>=dur*1000){time.textContent='Стоп';move(0);raf=0;answer();return}
    while(now>=beat){last=beat;len=60000/rate*(irregular&&kind==='pulse'?.6+Math.random()*.8:1);beat+=len;if(kind==='pulse')navigator.vibrate?.(25)}
    const u=(now-last)/(kind==='pulse'?Math.min(320,len*.7):len*.8);move(u>=0&&u<1?Math.sin(Math.PI*u)**(kind==='pulse'?1:1.4):0);
    time.textContent=`${Math.floor(t/1000)} из ${dur} с`;raf=requestAnimationFrame(frame)};raf=requestAnimationFrame(frame)});
  btn(box,'Другой пациент',setup,'tr-chip');
  const answer=()=>{const c=el('div',res,'tr-card');el('label',c,'tr-note',kind==='pulse'?'Пульс, ударов в минуту':'Частота дыхания в минуту');const inp=el('input',c,'tn-in');inp.inputMode='numeric';inp.maxLength=3;
   let rh=null,nm=null;const group=(title,list,set)=>{el('p',c,'tr-note',title);const r=el('div',c),chips=list.map((t,i)=>btn(r,t,()=>{set(i);chips.forEach((x,j)=>x.classList.toggle('on',i===j))},'tr-chip'))};
   if(kind==='pulse')group('Ритм',['Ритмичный','Аритмичный'],i=>rh=i);
   group('Оценка',kind==='pulse'?['Брадикардия','Норма','Тахикардия']:['Брадипноэ','Норма','Тахипноэ'],i=>nm=i);
   let checked=false;btn(c,'✔ Проверить',()=>{const v=+inp.value;if(checked)return;if(!inp.value.trim()||!v||nm===null||kind==='pulse'&&rh===null){inp.focus();return}checked=true;
    const irr=kind==='pulse'&&irregular,tol=kind==='pulse'?(irr?8:Math.max(4,60/dur*1.5)):Math.max(2,60/dur),[lo,hi]=kind==='pulse'?[60,90]:[16,20],cls=rate<lo?0:rate>hi?2:1;
    const okN=Math.abs(v-rate)<=tol,okC=nm===cls,okR=kind!=='pulse'||rh===(irr?1:0),ok=okN&&okC&&okR,r=el('div',c);
    verdict(r,ok,ok?'Всё верно':'Есть ошибки');
    el('p',r,null,`Было: ${rate} в минуту${irr?' (в среднем), ритм неправильный':''}. Ваш результат: ${v}.`+(okN?'':` Допуск ±${Math.round(tol)}.`));
    el('p',r,null,`Норма взрослого в покое: ${lo}–${hi} в минуту.`+(okR?'':' Ритм оценён неверно.'));
    if(irr&&dur<60)el('p',r,null,'При аритмии пульс считают полную минуту.');
    else if(dur<60)el('p',r,'tr-note',`Вы считали ${dur} с и умножали на ${60/dur}: ошибка в один удар превращается в ${60/dur}.`);
    PROG.add(kind==='pulse'?'Пульс':'Дыхание',ok);btn(r,'Следующий пациент',()=>{setup();box.closest('#tr').scrollTop=0});r.scrollIntoView({block:'nearest'})});c.scrollIntoView({block:'nearest'})}};
 setup()});

/* ---------- 4. экзамен по билетам ---------- */
const TK=[
['Анатомия','Строение сердца',['Четыре камеры: два предсердия и два желудочка','Клапаны: трёхстворчатый справа, митральный слева, аортальный и лёгочный','Оболочки: эндокард, миокард, эпикард; снаружи перикард','Малый и большой круги кровообращения','Кровоснабжают венечные артерии']],
['Анатомия','Строение лёгких и дыхательных путей',['Верхние пути: полость носа, глотка','Нижние пути: гортань, трахея, бронхи','Правое лёгкое из трёх долей, левое из двух','Альвеолы: газообмен через тонкую стенку','Плевра: два листка и щель между ними']],
['Анатомия','Строение почки и нефрона',['Корковое и мозговое вещество, пирамиды, лоханка','Нефрон: клубочек в капсуле и канальцы','Фильтрация в клубочке','Обратное всасывание и секреция в канальцах','Путь мочи: мочеточник, мочевой пузырь, уретра']],
['Анатомия','Череп: отделы и кости',['Мозговой и лицевой отделы','Лобная, теменные, затылочная, височные, клиновидная, решётчатая','Верхняя и нижняя челюсти, скуловые, носовые кости','Подвижна только нижняя челюсть (височно-нижнечелюстной сустав)','Швы и роднички у новорождённых']],
['Анатомия','Строение зуба',['Коронка, шейка, корень','Эмаль, дентин, цемент','Пульпа с сосудами и нервами','Периодонт и альвеола, десна','Смена зубов: 20 молочных, 32 постоянных']],
['Анатомия','Пищеварительная система',['Рот, глотка, пищевод, желудок','Тонкая кишка: двенадцатиперстная, тощая, подвздошная','Толстая кишка и прямая кишка','Печень и жёлчный пузырь, поджелудочная железа','Где переваривается и всасывается основная пища']],
['Физиология','Свёртывание крови',['Спазм сосуда','Тромбоцитарная пробка','Каскад факторов свёртывания','Тромбин превращает фибриноген в фибрин','Роль кальция и витамина K']],
['Физиология','Группы крови и резус-фактор',['Система AB0: антигены на эритроцитах','Антитела в плазме','Резус-фактор: есть или нет антигена D','Переливают одногруппную совместимую кровь после проб','Резус-конфликт матери и плода']],
['Физиология','Регуляция артериального давления',['Сердечный выброс и сопротивление сосудов','Барорецепторы и вегетативная нервная система','Ренин-ангиотензин-альдостероновая система','Почки регулируют объём жидкости','Нормы и повышенное давление (от 140/90)']],
['Физиология','Инсулин и сахар крови',['Вырабатывают β-клетки поджелудочной железы','Открывает вход глюкозе в клетки','Глюкагон действует противоположно','Диабет 1 и 2 типа: в чём разница','Гипогликемия: признаки и помощь']],
['Первая помощь','Остановка сердца и СЛР у взрослого',['Безопасность, проверить сознание и дыхание','Позвать на помощь, 103 или 112, дефибриллятор','Нажатия: центр груди, 5–6 см, 100–120 в минуту','Соотношение 30:2, если обучены','Продолжать до помощи или признаков жизни']],
['Первая помощь','Остановка кровотечения',['Виды: артериальное, венозное, капиллярное','Прямое давление на рану','Давящая повязка','Жгут на 5–7 см выше раны, записать время','Вызвать помощь, следить за состоянием, согреть']],
['Первая помощь','Анафилактический шок',['Признаки: отёк, затруднённое дыхание, падение давления','Прекратить поступление аллергена','Адреналин внутримышечно в бедро сразу','103 или 112, положение лёжа с поднятыми ногами','Повторная доза через 5 минут при отсутствии эффекта']],
['Первая помощь','Инсульт',['Лицо: асимметрия улыбки','Рука: слабость','Речь: нарушена','Сразу 103 или 112, записать время начала','Не давать еду, воду и лекарства']],
['Первая помощь','Судорожный приступ',['Убрать опасные предметы, защитить голову','Засечь время','Не удерживать и не разжимать зубы','После судорог повернуть на бок','103: дольше 5 минут, впервые, повторно, травма, беременность']],
['Уход','Гигиеническая обработка рук',['Пять моментов по ВОЗ','До контакта с пациентом и перед чистой процедурой','После биологических жидкостей, контакта с пациентом и окружением','Мытьё водой с мылом или антисептик','Все поверхности кистей, ногти без лака и украшения сняты']],
['Уход','Внутримышечная инъекция',['Проверить пациента, препарат, дозу, путь, время','Согласие пациента и аллергоанамнез','Асептика: руки, перчатки, антисептик','Место: переднебоковая часть бедра, ягодица (верхненаружный квадрант) или дельтовидная мышца','Угол 90°, утилизация без надевания колпачка']],
['Уход','Измерение артериального давления',['Покой 5 минут, рука на уровне сердца','Манжета на 2–3 см выше локтевого сгиба','Сначала оценка по пульсу','Накачать на 20–30 выше и спускать 2–3 мм в секунду','Верхнее по первым тонам, нижнее по исчезновению']],
['Уход','Профилактика пролежней',['Оценка риска по шкале','Менять положение каждые 2 часа','Противопролежневый матрас, разгрузка пяток и крестца','Чистая сухая кожа, без складок на белье','Питание и питьё; не растирать покрасневшую кожу']],
['Уход','Медицинские отходы',['Класс А: неопасные','Класс Б: эпидемиологически опасные','Класс В: чрезвычайно эпидемиологически опасные','Класс Г: токсикологически опасные','Класс Д: радиоактивные; цвета упаковки: Б жёлтый, В красный']],
['Стоматология','Кариес',['Причины: налёт, бактерии, сахара, время','Стадии: пятно, поверхностный, средний, глубокий','Жалобы и осмотр с зондом','Лечение: реминерализация пятна или пломбирование','Профилактика: гигиена, фтор, питание, осмотры']],
['Стоматология','Пульпит и периодонтит',['Пульпит: воспаление пульпы, самопроизвольная ночная боль','Реакция на температуру долгая','Периодонтит: воспаление тканей у корня, больно накусывать','Снимок показывает изменения у верхушки','Лечение корневых каналов или удаление']],
['Фармакология','Пути введения лекарств',['Энтеральные: внутрь, под язык, ректально','Парентеральные: в кожу, под кожу, в мышцу, в вену','Ингаляции и местное применение','Что действует быстрее всего и почему','Эффект первого прохождения через печень']],
['Фармакология','Антибиотики: правила приёма',['Только по назначению врача','Действуют на бактерии, не на вирусы','Соблюдать дозу, интервалы и длительность','Возможны аллергия и диарея','Неправильный приём ведёт к устойчивости']]];
api.page('Тренажёры','tickets','🎓 Экзамен по билетам','Случайный билет, ответ вслух и сверка с планом',box=>{let cat='Все',queue=[],timer=0;
 const stop=()=>clearInterval(timer);api.onLeave?.(stop);
 const home=()=>{stop();box.textContent='';const cats=['Все',...new Set(TK.map(t=>t[0]))];tabs(box,cats.map(c=>[c,c]),cat,c=>{cat=c;queue=[];home()});
  const pool=TK.filter(t=>cat==='Все'||t[0]===cat),weak=store.get('atlasTickets',{}),bad=pool.filter(t=>weak[t[1]]<.8);
  el('p',box,null,`Билетов: ${pool.length}. Ответьте вслух, как на экзамене, затем отметьте пункты, которые назвали.`);
  btn(box,'🎲 Взять билет',()=>{if(!queue.length)queue=mix(pool);ticket(queue.pop())});
  if(bad.length)btn(box,`↻ Повторить слабый (${bad.length})`,()=>ticket(pick(bad)),'tr-chip');
  const done=pool.filter(t=>t[1] in weak);if(done.length)el('p',box,'tr-note',`Отвечено: ${done.length} из ${pool.length}, уверенно: ${done.length-bad.length}.`);
  el('p',box,'tr-note','План ответа краткий и учебный. Сверяйтесь с программой своего колледжа.')};
 const ticket=([c,q,plan])=>{stop();box.textContent='';el('p',box,'tr-note',c);el('div',box,'tr-card').appendChild(el('b',null,null,q));
  const t=el('div',box,'tn-time','0:00'),t0=Date.now();timer=setInterval(()=>{const s=(Date.now()-t0)/1000|0;t.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`},500);
  const show=btn(box,'Показать план ответа',()=>{stop();show.remove();const card=el('div',box,'tr-card');el('p',card,'tr-note','Отметьте, что вы назвали:');
   const ch=plan.map(p=>{const l=el('label',card,'tn-check'),i=el('input',l);i.type='checkbox';el('span',l,null,p);return i});
   let saved=false;btn(card,'✔ Оценить',()=>{if(saved)return;saved=true;const n=ch.filter(i=>i.checked).length,part=n/plan.length,mark=part===1?5:part>=.8?4:part>=.6?3:2;
    const w=store.get('atlasTickets',{});w[q]=part;store.set('atlasTickets',w);PROG.add('Билеты',part>=.8);
    el('p',card,null,`Названо ${n} из ${plan.length}. Самооценка: ${mark}.`);btn(card,'Следующий билет',()=>{if(!queue.length)queue=mix(TK.filter(t=>(cat==='Все'||t[0]===cat)&&t[1]!==q));if(queue.length)ticket(queue.pop());else home();box.closest('#tr').scrollTop=0});btn(card,'К списку',home,'tr-chip')})});
  btn(box,'К списку',home,'tr-chip')};
 home()});
})();
