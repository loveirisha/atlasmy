/* Работа над ошибками и режим зачёта */
;(()=>{
const api=window.PR,{el,btn,store,mix,rnd}=api,PROG=window.PROG,KEY='atlasWrong';
el('style',document.head).textContent=`#tr .x-timer{position:sticky;top:0;z-index:2;background:var(--bg);padding:8px 0;margin:0;font-weight:700}
#tr .x-opt.on{background:var(--accent);color:#06130f;font-weight:700}#tr .x-fig>svg{display:block;width:100%;max-width:320px;height:auto;margin:6px auto}
#tr .x-inp{width:100%;box-sizing:border-box;padding:13px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font-size:16px;user-select:text;-webkit-user-select:text;margin-bottom:8px}`;
const load=()=>store.get(KEY,{}),keyOf=it=>it.src+'|'+it.q+'|'+it.a+'|'+(it.fig?it.fig.join(','):'');
/* неверный ответ запоминается; верные ответы отодвигают повтор на 1, 3 и 7 дней, затем вопрос уходит из списка */
const GAPS=[1,3,7],isDue=x=>!x.due||x.due<=Date.now();
const dayStart=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
const promote=(m,k)=>{const x=m[k];if(!x||!isDue(x))return null;const step=x.box||0;if(step>=GAPS.length){delete m[k];return 0}x.box=step+1;x.due=dayStart(GAPS[step]);return GAPS[step]};
window.atlasMiss=(ok,it)=>{const m=load(),k=keyOf(it);if(ok){if(promote(m,k)===null)return}else{m[k]={...it,n:(m[k]?.n||0)+1,ts:Date.now(),box:0,due:0};
 const keys=Object.keys(m);if(keys.length>300)delete m[keys.sort((a,b)=>m[a].ts-m[b].ts)[0]]}store.set(KEY,m)};
const figure=(box,f)=>{if(!f)return;const draw=window.FIGS?.[f[0]];if(draw){const h=el('div',box,'x-fig');draw(...f.slice(1))(h)}};
const toNum=v=>parseFloat(String(v).replace(',','.').replace(/\s/g,''));
const right=(it,v)=>it.num?Math.abs(toNum(v)-it.a)<=Math.max(.001,Math.abs(it.a)*.005):v===it.a;
const shown=it=>it.num?`${String(it.a).replace('.',',')} ${it.u||''}`:it.a;
const input=(box,it,value)=>{const i=el('input',box,'x-inp');i.type='text';i.inputMode='decimal';i.placeholder='Ответ'+(it.u?', '+it.u:'');i.value=value||'';i.setAttribute('aria-label','Ответ');return i};

/* ================= работа над ошибками ================= */
api.page('Прогресс','wrong','🔁 Работа над ошибками','Трудные вопросы возвращаются через 1, 3 и 7 дней',box=>{
 let queue=[],last='',early=false;const done_=new Set;
 const next=()=>{box.textContent='';box.closest('#tr').scrollTop=0;const all=load(),n=Object.keys(all).length;
  if(!n){el('div',box,'tr-card','Ошибок нет. Сюда попадают вопросы из тестов, тренажёров и зачёта, на которые вы ответили неверно.');return}
  const ready=Object.keys(all).filter(k=>early?!done_.has(k):isDue(all[k]));
  if(!ready.length){const later=Object.values(all).map(x=>x.due).filter(d=>d>Date.now()),c=el('div',box,'tr-card');el('p',c,null,'На сегодня всё повторено. 👍').style.fontWeight='600';
   el('p',c,null,`Ждут повторения: ${n}.`+(later.length?` Ближайшее: ${new Date(Math.min(...later)).toLocaleDateString('ru')}.`:''));
   btn(box,'Повторить раньше срока',()=>{early=true;done_.clear();queue=[];next()});return}
  queue=queue.filter(k=>ready.includes(k));if(!queue.length){queue=mix(ready);if(queue.length>1&&queue[0]===last)queue.push(queue.shift())}
  const k=queue.shift(),it=all[k];last=k;
  el('p',box,'tr-note',`${early?'Раньше срока':'Повторить сегодня'}: ${ready.length} из ${n}. ${it.src}.`);el('p',box,null,it.q).style.fontWeight='600';figure(box,it.fig);
  const area=el('div',box),res=el('div',box);let done=false;
  const answer=v=>{done=true;const ok=right(it,v);PROG.add('Работа над ошибками',ok);let gap=null;done_.add(k);{const m=load();if(ok)gap=promote(m,k);else if(m[k]){m[k].n++;m[k].box=0;m[k].due=0;done_.delete(k)}store.set(KEY,m)}
   const c=el('div',res,'tr-card');el('p',c,null,ok?'✅ Верно. '+(gap===0?'Вопрос выучен и убран из списка.':gap?`Повторим через ${gap} ${gap===1?'день':gap<5?'дня':'дней'}.`:'Срок повтора не изменился.'):'❌ Неверно. Правильный ответ: '+shown(it));if(it.why)el('p',c,null,it.why);btn(res,'Дальше ›',next);res.scrollIntoView({block:'nearest'})};
  if(it.num){const i=input(area,it);const go=()=>{if(done||isNaN(toNum(i.value)))return;go_.hidden=true;i.readOnly=true;i.blur();answer(i.value)};const go_=btn(area,'Проверить',go);i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
  else for(const o of mix([it.a,...it.w]))btn(area,o,function(){if(done)return;[...area.children].forEach(x=>{if(x.textContent===it.a)x.classList.add('ok')});const b=[...area.children].find(x=>x.textContent===o);if(o!==it.a)b.classList.add('bad');answer(o)});
  btn(box,'Убрать этот вопрос из списка',()=>{const m=load();delete m[k];store.set(KEY,m);next()},'tr-chip')};
 next()});

/* ================= зачёт ================= */
const shuffled=(a,n)=>mix(a).slice(0,n);
const banks={
 'ЭКГ':()=>Array.from({length:12},()=>window.QB.ecg()),
 'Расчёт доз':()=>Array.from({length:12},()=>window.QB.dose()),
 'Латынь':async()=>window.QB.latin(30),
 'Медицина':()=>Object.values(window.MEDQ||{}).flat().map(([q,a,...w])=>({q,a,w})),
 'Стоматология':()=>window.QB.dental?Array.from({length:20},()=>window.QB.dental()):[],
 'Биомеханика':()=>(window.BIOD?.QUIZ||[]).map(q=>({q:q[1],a:q[2],w:q.slice(3,6),why:q[6]})),
 'Термины':()=>window.QB.terms?Array.from({length:20},()=>window.QB.terms()):[]};
let clock=0;
window.BANKS=banks;
api.page('Прогресс','exam','🎓 Зачёт','Вопросы из разных тем, таймер и оценка',box=>{
 const top=()=>box.closest('#tr').scrollTop=0;
 api.onLeave(()=>clearInterval(clock));
 const setup=()=>{clearInterval(clock);box.textContent='';top();
  const chosen=new Set(store.get('atlasExamTopics',Object.keys(banks)));let count=store.get('atlasExamCount',30);
  el('h3',box,null,'Темы');const t=el('div',box);
  for(const n of Object.keys(banks)){const b=btn(t,n,()=>{chosen.has(n)?chosen.delete(n):chosen.add(n);b.classList.toggle('on',chosen.has(n))},'tr-chip'+(chosen.has(n)?' on':''))}
  el('h3',box,null,'Сколько вопросов');const c=el('div',box);
  for(const v of [15,30,50])btn(c,String(v),()=>{count=v;[...c.children].forEach(x=>x.classList.toggle('on',+x.textContent===v))},'tr-chip'+(v===count?' on':''));
  el('p',box,'tr-note','На каждый вопрос даётся 1 минута. Правильные ответы показываются после завершения. Оценка: 5 — от 90 %, 4 — от 75 %, 3 — от 60 %.');
  const msg=el('p',null);
  btn(box,'▶ Начать зачёт',async()=>{if(!chosen.size){msg.textContent='Выберите хотя бы одну тему.';return}msg.textContent='Готовлю вопросы…';
   store.set('atlasExamTopics',[...chosen]);store.set('atlasExamCount',count);
   const pools=[];for(const n of chosen){try{const seen=new Set,list=(await banks[n]()).filter(q=>{const k=q.q+q.a+(q.fig||'');return!seen.has(k)&&seen.add(k)});if(list.length)pools.push(mix(list).map(q=>({...q,src:'Зачёт: '+n})))}catch(e){console.warn(n,e)}}
   /* темы берутся по очереди, чтобы попали все */
   const list=[];while(list.length<count&&pools.some(p=>p.length))for(const p of pools){if(list.length<count&&p.length)list.push(p.pop())}
   if(!list.length){msg.textContent='Не удалось собрать вопросы.';return}run(mix(list))});
  box.append(msg);
  const hist=store.get('atlasExam',[]);if(hist.length){el('h3',box,null,'Последние зачёты');for(const h of hist.slice(-5).reverse())el('p',box,null,`${h.d}: оценка ${h.mark}, ${h.ok} из ${h.n}`)}};
 const run=list=>{const ans=[],end=Date.now()+list.length*60000;let i=0;box.textContent='';
  const timer=el('p',box,'x-timer'),area=el('div',box);
  const tick=()=>{const s=Math.max(0,Math.round((end-Date.now())/1000));timer.textContent=`⏱ ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')} · отвечено ${ans.filter(v=>v!=null&&v!=='').length} из ${list.length}`;if(!s)finish()};
  const show=()=>{area.textContent='';top();const it=list[i];
   el('p',area,'tr-note',`Вопрос ${i+1} из ${list.length}`);el('p',area,null,it.q).style.fontWeight='600';figure(area,it.fig);
   if(it.num){const f=input(area,it,ans[i]);f.oninput=()=>{ans[i]=f.value;tick()}}
   else{it.order||(it.order=mix([it.a,...it.w]));const w=el('div',area);for(const o of it.order){const b=btn(w,o,()=>{ans[i]=o;[...w.children].forEach(x=>x.classList.toggle('on',x===b));tick()},'tr-btn x-opt'+(ans[i]===o?' on':''))}}
   if(i<list.length-1)btn(area,'Дальше ›',()=>{i++;show()});if(i>0)btn(area,'‹ Назад',()=>{i--;show()});
   let sure=false;const fin=btn(area,'✔ Завершить зачёт',()=>{const left=list.length-ans.filter(v=>v!=null&&v!=='').length;if(left&&!sure){sure=true;fin.textContent=`Без ответа: ${left}. Нажмите ещё раз, чтобы завершить`;return}finish()})};
  const finish=()=>{clearInterval(clock);box.textContent='';top();const bad=[];let ok=0;
   list.forEach((it,k)=>{const v=ans[k],r=v!=null&&v!==''&&right(it,v);if(r)ok++;else bad.push([it,v]);PROG.add('Зачёт',r);const {order,...keep}=it;window.atlasMiss(r,keep)});
   const pc=Math.round(ok/list.length*100),mark=pc>=90?5:pc>=75?4:pc>=60?3:2;
   store.set('atlasExam',[...store.get('atlasExam',[]),{d:new Date().toLocaleDateString('ru'),ok,n:list.length,mark}].slice(-20));
   const c=el('div',box,'tr-card');el('div',c,'tr-big',`Оценка: ${mark}`);el('p',c,null,`Верно ${ok} из ${list.length} (${pc}%).`);
   if(bad.length){el('h3',box,null,`Разбор ошибок: ${bad.length}`);for(const [it,v] of bad){const d=el('div',box,'tr-card');el('p',d,null,it.q).style.fontWeight='600';figure(d,it.fig);el('p',d,null,`Ваш ответ: ${v||'нет ответа'}`);el('p',d,null,`Правильно: ${shown(it)}`);if(it.why)el('p',d,'tr-note',it.why)}
    btn(box,'🔁 Повторить ошибки',()=>api.show('wrong'))}
   btn(box,'Новый зачёт',setup)};
  show();tick();clock=setInterval(tick,1000)};
 setup()});
})();
