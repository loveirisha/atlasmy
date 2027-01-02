/* Тонометр: измерение давления по Короткову */
;(()=>{
const api=window.PR,{el,btn,store,mix,rnd,pick}=api,PROG=window.PROG;
el('style',document.head).textContent=`
#tr .bp-dial{display:block;height:clamp(170px,29vh,300px);height:clamp(170px,29dvh,300px);margin:0 auto;max-width:100%}
#tr .bp-row{display:flex;gap:8px;align-items:stretch;margin:6px 0}#tr .bp-row>*{flex:1}
#tr .bp-site{display:flex;align-items:center;gap:10px;border:1px solid var(--border);border-radius:12px;background:var(--panel);padding:8px 12px;font-size:13px;min-height:48px}
#tr .bp-dot{flex:0 0 22px;height:22px;border-radius:50%;background:#52665f;transition:transform .09s,background .09s}#tr .bp-dot.beat{transform:scale(1.5);background:#e4584f}
#tr .bp-bulb{height:84px;border-radius:44px;border:2px solid var(--accent);background:radial-gradient(circle at 38% 30%,#5a6b66,#222b29 70%);color:#fff;font:700 15px inherit;font-family:inherit;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;cursor:pointer}
#tr .bp-bulb.down{transform:scale(.93,.86)}
#tr .bp-valve{display:flex;flex-direction:column;justify-content:center;gap:6px;border:1px solid var(--border);border-radius:16px;background:var(--panel);padding:8px 12px;font-size:12px;text-align:center}
#tr .bp-valve input{width:100%;accent-color:var(--accent);height:30px}
#tr .bp-num{display:block;width:100%;box-sizing:border-box;padding:12px;font-size:18px;text-align:center;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);user-select:text;-webkit-user-select:text}
#tr .bp-label{font-size:12px;opacity:.75;display:block;margin-bottom:3px}`;

const even=(a,b)=>2*Math.round((a+rnd(b-a+1))/2);
/* случаи: s — верхнее, d — нижнее */
const CASES={
 norm:()=>({s:even(108,128),d:even(68,82)}),
 high:()=>({s:even(148,186),d:even(92,108)}),
 low:()=>({s:even(86,98),d:even(54,62)}),
 gap:()=>({s:even(178,198),d:even(94,108),gap:true}),
 af:()=>({s:even(128,156),d:even(78,94),af:true}),
 zero:()=>({s:even(108,124),d:even(64,76),zero:true})};
const WHY={norm:'',high:'Давление повышено. Обычно измерение повторяют и смотрят в динамике.',low:'Давление понижено: тоны тихие, вентиль открывайте особенно плавно.',
 gap:'Здесь был «аускультативный провал»: тоны пропадали и появлялись снова. Если накачать манжету только до провала, верхнее давление получится заниженным. Поэтому сначала определяют давление по пульсу.',
 af:'Ритм неправильный (похоже на фибрилляцию предсердий): сила тонов меняется от удара к удару. Измеряют несколько раз, вентиль открывают медленнее и берут среднее.',
 zero:'Тоны слышны почти до нуля. Тогда нижним считают момент, когда тоны резко приглушились (IV фаза), и отмечают это в записи.'};
const PEOPLE=['Мужчина, 54 года','Женщина, 31 год','Мужчина, 22 года','Женщина, 67 лет','Мужчина, 45 лет','Женщина, 50 лет'];
const PREP=[
['Перед измерением пациент должен…',['посидеть спокойно около 5 минут','подняться по лестнице','выпить крепкий кофе'],'Нагрузка, кофе и курение повышают давление.'],
['Рука пациента…',['лежит на опоре, манжета на уровне сердца','висит вдоль тела','поднята выше головы'],'Рука ниже сердца завышает результат, выше — занижает.'],
['Нижний край манжеты…',['на 2–3 см выше локтевого сгиба','прямо на локтевом сгибе','поверх свитера у плеча'],'Манжету накладывают на обнажённое плечо, трубки — вдоль плечевой артерии.'],
['Насколько плотно наложена манжета?',['под неё проходят 1–2 пальца','свободно вращается на руке','затянута так, что палец не пройдёт'],'Свободная манжета завышает давление, слишком тугая искажает результат.'],
['Куда ставят фонендоскоп?',['на плечевую артерию в локтевой ямке, не под манжету','под манжету, чтобы не держать','на лучевую артерию у запястья'],'Сильно давить головкой фонендоскопа не нужно.']];

/* ---------- звук ---------- */
let ctx=null,noise=null,out=null,K=1; /* K: сдвиг вверх для динамика телефона */
const speaker=on=>{K=on?2.6:1};
const unlock=()=>{try{if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();const comp=ctx.createDynamicsCompressor();comp.connect(ctx.destination);out=ctx.createGain();out.gain.value=2.2;out.connect(comp);
  noise=ctx.createBuffer(1,ctx.sampleRate*.4,ctx.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(ctx.state==='suspended')ctx.resume()}catch{ctx=null}};
const env=(gain,attack,len,at)=>{const g=ctx.createGain();g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(Math.max(.0002,gain),at+attack);g.gain.exponentialRampToValueAtTime(.0001,at+len);g.connect(out);return g};
const hiss=(freq,q,gain,attack,len,type='bandpass',delay=0)=>{if(!ctx)return;const at=ctx.currentTime+delay,s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=noise;f.type=type;f.frequency.value=freq*K;f.Q.value=q;s.connect(f);f.connect(env(gain,attack,len,at));s.start(at);s.stop(at+len+.02)};
const tone=(f0,f1,gain,attack,len)=>{if(!ctx)return;const at=ctx.currentTime,o=ctx.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f0*K,at);o.frequency.exponentialRampToValueAtTime(f1*K,at+len);o.connect(env(gain,attack,len,at));o.start(at);o.stop(at+len+.02)};
const SOUND={
 1:v=>{tone(170,80,.55*v,.004,.07);hiss(520,2.2,.9*v,.002,.035)},
 2:v=>{tone(150,75,.4*v,.005,.08);hiss(480,2,.5*v,.002,.035);hiss(340,1.4,.4*v,.05,.22,'bandpass',.03)},
 3:v=>{tone(200,90,.8*v,.003,.07);hiss(700,2.6,1.3*v,.001,.035)},
 4:v=>{tone(120,70,.4*v,.015,.12);hiss(220,.7,.5*v,.02,.12,'lowpass')}};
const NAMES={1:'I: появились ясные постукивания',2:'II: тоны с шумом',3:'III: громкие чёткие тоны',4:'IV: тоны приглушились'};
/* фаза тона при давлении p, 0 — тишина */
const phase=(c,p,s)=>{if(p>s)return 0;if(p<c.d)return c.zero&&p>4?4:0;if(c.gap&&p<s-16&&p>s-40)return 0;if(p<=c.d+8)return 4;const f=(s-p)/(s-c.d);return f<.2?1:f<.45?2:3};

/* ---------- шкала ---------- */
const ang=p=>-150+p;
const dial=()=>{let h='<circle cx="120" cy="120" r="117" fill="#aeb9b6"/><circle cx="120" cy="120" r="110" fill="#fbfcfb"/>';
 for(let p=0;p<=300;p+=2){const a=ang(p)*Math.PI/180,big=p%20===0,mid=p%10===0,r=big?90:mid?95:99,x=Math.sin(a),y=-Math.cos(a);
  h+=`<line x1="${120+x*r}" y1="${120+y*r}" x2="${120+x*106}" y2="${120+y*106}" stroke="#14221e" stroke-width="${big?2:mid?1.3:.6}"/>`;
  if(big)h+=`<text x="${120+x*77}" y="${124+y*77}" font-size="11.5" font-weight="700" fill="#14221e" text-anchor="middle">${p}</text>`}
 return `<svg class="bp-dial" viewBox="0 0 240 240" role="img" aria-label="Манометр, шкала от 0 до 300 мм рт. ст.">${h}<text x="120" y="162" font-size="10" fill="#4a5a55" text-anchor="middle">мм рт. ст.</text><g class="bp-needle" transform="rotate(-150 120 120)"><path d="M118.6 138L119.6 22H120.4L121.4 138Z" fill="#c6362e"/></g><circle cx="120" cy="120" r="7" fill="#2b3734"/></svg>`};

api.page('Тренажёры','bp','🩺 Тонометр: измерение давления','Манометр, груша, вентиль и тоны Короткова',box=>{
 const top=()=>box.closest('#tr').scrollTop=0;let raf=0,timer=0,onHide=null;
 const stop=()=>{cancelAnimationFrame(raf);clearInterval(timer);raf=0;demo.forEach(clearTimeout)};
 api.onLeave(()=>{stop();ctx?.suspend?.()});
 let exam=store.get('atlasBpMode',0)===1,rare=store.get('atlasBpRare',true),spk=store.get('atlasBpSpk',false),demo=[];
 const hush=()=>{demo.forEach(clearTimeout);demo=[]};
 /* серия ударов: фазы по порядку, 0 — пауза */
 const play=(list,show)=>{hush();unlock();speaker(spk);list.forEach((ph,i)=>demo.push(setTimeout(()=>{if(ph)SOUND[ph](1);show?.(ph)},i*750)))};
 const newCase=()=>{const kind=pick(rare?['norm','norm','high','high','low','gap','af','zero']:['norm','norm','high','low']);return{kind,...CASES[kind](),hr:58+rnd(34),who:pick(PEOPLE)}};

 const history=()=>{const log=store.get('atlasBpLog',[]);if(!log.length)return;
  const avg=i=>log.reduce((a,x)=>a+x[i],0)/log.length,abs=i=>log.reduce((a,x)=>a+Math.abs(x[i]),0)/log.length,f=v=>v.toFixed(1).replace('.',',');
  const card=el('div',box,'tr-card');el('b',card,null,`Ваша точность (последние ${log.length})`);
  for(const [i,name] of [[0,'Верхнее'],[1,'Нижнее']]){const m=avg(i);el('p',card,null,`${name}: средняя ошибка ${f(abs(i))} мм. `+(log.length<3?'':m>2?'Чаще завышаете.':m<-2?'Чаще занижаете.':'Смещения в одну сторону нет.')).style.margin='6px 0 0'}};

 const start=()=>{stop();box.textContent='';top();speaker(spk);
  el('p',box,null,'Измерьте давление так же, как на практике: сначала по пульсу, потом по тонам Короткова.');
  const modes=el('div',box);['Обучение','Экзамен'].forEach((t,i)=>btn(modes,t,()=>{exam=!!i;store.set('atlasBpMode',i);start()},'tr-chip'+(exam===!!i?' on':'')));
  el('p',box,'tr-note',exam?'Без подсказок: только манометр и звук.':'Подсказывает фазу тонов и скорость спуска, показывает их на экране.');
  const r=btn(box,(rare?'☑':'☐')+' Редкие случаи: аритмия, провал, тоны до нуля',()=>{rare=!rare;store.set('atlasBpRare',rare);start()},'tr-chip');r.setAttribute('aria-pressed',rare);
  btn(box,'▶ Пригласить пациента',()=>{hush();unlock();prep(newCase())});
  el('h3',box,null,'Звук');
  const where=el('div',box);[['🎧 Наушники',false],['📱 Динамик телефона',true]].forEach(([t,v])=>btn(where,t,()=>{spk=v;store.set('atlasBpSpk',v);start();play([3,3,3])},'tr-chip'+(spk===v?' on':'')));
  el('p',box,'tr-note',spk?'Тоны сделаны выше, чтобы их было слышно без наушников. В фонендоскопе они ниже.':'Тоны низкие, как в фонендоскопе. На iPhone выключите беззвучный режим.');
  el('p',box,null,'Послушайте каждую фазу до измерения:');
  const ears=el('div',box),now=el('p',box,'tr-note');now.setAttribute('aria-live','polite');
  const show=ph=>now.textContent=ph?'Фаза '+NAMES[ph]:'Тишина (провал)';
  [1,2,3,4].forEach(k=>btn(ears,'▶ Фаза '+['I','II','III','IV'][k-1],()=>play([k,k,k,k],show),'tr-chip'));
  btn(ears,'▶ Весь спуск',()=>play([1,1,1,2,2,2,3,3,3,4,4],show),'tr-chip');
  btn(ears,'▶ С провалом',()=>play([1,1,1,0,0,0,3,3,3,4,4],show),'tr-chip');
  history();
  el('p',box,'tr-note',PROG.line('Тонометр'))};

 const prep=c=>{box.textContent='';top();let i=0,err=0;
  const step=()=>{box.textContent='';top();if(i===PREP.length)return measure(c,err);
   const [q,opts,why]=PREP[i];el('p',box,'tr-note',`${c.who}. Подготовка ${i+1} из ${PREP.length}`);el('p',box,null,q).style.fontWeight='600';
   const area=el('div',box),res=el('div',box);let done=false;
   for(const o of mix(opts)){const b=btn(area,o,()=>{if(done)return;done=true;const ok=o===opts[0];if(!ok)err++;[...area.children].forEach(x=>x.textContent===opts[0]&&x.classList.add('ok'));ok||b.classList.add('bad');el('p',res,null,why);btn(res,'Дальше ›',()=>{i++;step()});res.scrollIntoView({block:'nearest'})})}
   if(!exam)btn(box,'Пропустить подготовку',()=>measure(c,err),'tr-chip')};
  step()};

 const measure=(c,prepErr)=>{stop();box.textContent='';top();speaker(spk);
  let p=0,target=0,stage=1,est=null,beatIn=.6,kick=0,peak=0,last=performance.now(),sbp=c.s,heard=[],repump=false,pumped=-9,clock=0;
  el('p',box,'tr-note',c.who).style.margin='0';
  const task=el('p',box);task.style.cssText='margin:4px 0;font-weight:600;min-height:3em';
  const stageBox=el('div',box);stageBox.innerHTML=dial();const needle=stageBox.querySelector('.bp-needle');
  const site=el('div',box,'bp-site'),dot=el('span',site,'bp-dot'),say=el('span',site);
  const row=el('div',box,'bp-row'),bulb=el('button',row,'bp-bulb','Груша\nнажимайте');bulb.type='button';bulb.style.whiteSpace='pre-line';
  const valve=el('div',row,'bp-valve'),vt=el('span',valve),knob=el('input',valve);knob.type='range';knob.min=0;knob.max=10;knob.step=.5;knob.value=0;knob.setAttribute('aria-label','Вентиль: скорость спуска воздуха');
  const dump=btn(valve,'Спустить всё',()=>{knob.value=0;target=0;p=Math.min(p,target);label()},'tr-chip');dump.style.margin='0';
  const act=el('div',box);
  const label=()=>vt.textContent=+knob.value===0?'Вентиль закрыт':+knob.value<=4?'Вентиль приоткрыт':'Вентиль открыт сильно';
  knob.oninput=()=>{unlock();label()};label();
  const squeeze=()=>{unlock();pumped=clock;navigator.vibrate?.(12);
   /* подкачка после того, как тоны уже пошли на спуске */
   if(heard.length&&target<c.s-4&&target>c.d)repump=true;target=Math.min(300,target+15*(1-target/520));if(target>c.s+4)heard=[];peak=Math.max(peak,target);hiss(1400,.6,.12,.03,.18,'highpass');
   bulb.classList.add('down');setTimeout(()=>bulb.classList.remove('down'),120)};
  const release=()=>clearInterval(timer);
  bulb.onpointerdown=e=>{e.preventDefault();try{bulb.setPointerCapture(e.pointerId)}catch{}release();squeeze();timer=setInterval(squeeze,420)};
  bulb.onpointerup=bulb.onpointercancel=bulb.onlostpointercapture=release;bulb.oncontextmenu=e=>e.preventDefault();
  bulb.onkeydown=e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();squeeze()}};

  const first=()=>{stage=1;act.textContent='';
   btn(act,'✋ Пульс пропал: запомнить давление',()=>{if(p<40){say.textContent='Сначала накачайте манжету: пульс пока есть.';return}est=Math.round(p/2)*2;knob.value=0;target=p=0;label();second()});
   if(!exam)btn(act,'Пропустить этот шаг',()=>{knob.value=0;target=p=0;label();second()},'tr-chip')};
  const second=()=>{stage=2;peak=0;heard=[];act.textContent='';
   const form=el('div',act,'bp-row'),input=t=>{const w=el('div',form);el('span',w,'bp-label',t);const i=el('input',w,'bp-num');i.type='text';i.inputMode='numeric';i.maxLength=3;i.setAttribute('aria-label',t);return i};
   const top_=input('Верхнее'),low=input('Нижнее'),msg=el('p',null);
   btn(act,'✔ Проверить',()=>{const s=+top_.value,d=+low.value;if(!top_.value||!low.value||!(s>0&&d>=0&&s>d&&s<=300)){msg.textContent='Впишите оба числа: верхнее больше нижнего.';return}result(s,d)});act.append(msg)};

  const task_=()=>{task.textContent=stage===1?(exam?'Шаг 1. Определите давление по пульсу.':'Шаг 1. Накачивайте и следите за пульсом на запястье. Нажмите кнопку, когда он пропадёт.')
   :(exam?'Шаг 2. Измерьте давление по тонам.':`Шаг 2. Накачайте ${est?`до ${est+30} (на 30 выше исчезновения пульса)`:'на 30 мм выше исчезновения пульса'}, приоткройте вентиль и слушайте. Спускайте по 2–3 мм в секунду.`)};

  const beat=()=>{const inflated=p>15,map=c.d+(c.s-c.d)/3;
   sbp=c.af?c.s+pick([-8,-4,0,0,3,5]):c.s;
   if(inflated)kick=4*Math.exp(-(((p-map)/((c.s-c.d)*.55+14))**2));
   if(stage===1){const felt=p<c.s+(c.af?rnd(5)-2:0);if(felt){dot.classList.add('beat');navigator.vibrate?.(25)}say.textContent=p<5?'Пальцы на лучевой артерии: пульс есть.':felt?'Лучевая артерия: пульс прощупывается.':'Пульс не прощупывается.'}
   else{const ph=inflated||c.zero?phase(c,p,sbp):0;if(ph){SOUND[ph](c.af?.55+Math.random()*.6:c.kind==='low'?.65:1);if(+knob.value>0&&clock-pumped>.7)heard.push({t:clock,p});if(!exam)dot.classList.add('beat')}
    say.textContent=exam?'Фонендоскоп на плечевой артерии.':ph?'Фаза '+NAMES[ph]:p>c.s?'Тишина: артерия пережата.':c.gap&&p>c.d+8?'Тишина, но измерение не окончено.':p>c.d?'Тишина.':p>4?'Тоны исчезли.':'Фонендоскоп на плечевой артерии.'}
   setTimeout(()=>dot.classList.remove('beat'),140)};

  const loop=now=>{if(!box.isConnected)return;const dt=Math.min(.1,(now-last)/1000);last=now;clock+=dt;
   const rate=+knob.value*(.75+.25*Math.min(p,200)/150);target=Math.max(0,target-rate*dt);
   p=p<target?Math.min(target,p+90*dt):target;
   beatIn-=dt;if(beatIn<=0){beat();beatIn=c.af?.45+Math.random()*.75:60/c.hr*(.97+Math.random()*.06)}
   kick*=Math.exp(-dt*9);needle.setAttribute('transform',`rotate(${ang(Math.max(0,p+kick))} 120 120)`);
   if(p>240&&!exam)say.textContent='Пациенту больно: так высоко накачивать не нужно.';
   task_();
   if(!exam&&stage===2&&p>20&&+knob.value>0){const r=rate;vt.textContent=r>4?'Спуск: слишком быстро!':r<1.5?'Спуск: слишком медленно':'Спуск: хорошая скорость'}else label();
   raf=requestAnimationFrame(loop)};

  const result=(s,d)=>{stop();const tol=c.af?10:4,ds=s-c.s,dd=d-c.d,ok=Math.abs(ds)<=tol&&Math.abs(dd)<=tol;PROG.add('Тонометр',ok);store.set('atlasBpLog',[...store.get('atlasBpLog',[]),[ds,dd]].slice(-30));
   box.textContent='';top();
   const card=el('div',box,'tr-card');el('div',card,'tr-big',ok?'✅ Измерено верно':'❌ Есть ошибка');
   const diff=x=>x===0?'точно':`ошибка ${x>0?'+':'−'}${Math.abs(x)}`;
   el('p',card,null,`У пациента: ${c.s}/${c.d}, пульс ${c.hr}${c.af?' (неритмичный)':''}.`).style.fontWeight='600';
   el('p',card,null,`Ваш результат: ${s}/${d}. Верхнее: ${diff(ds)}, нижнее: ${diff(dd)}. Допуск ±${tol}.`);
   const cat=c.s>=140||c.d>=90?'гипертензия':c.s<100&&c.d<=64?'пониженное':c.s>=130||c.d>=85?'высокое нормальное':c.s>=120||c.d>=80?'нормальное':'оптимальное';
   el('p',card,null,`Оценка давления: ${cat}.`);
   /* разбор техники */
   const notes=[];
   if(prepErr)notes.push(`Ошибок при подготовке: ${prepErr}.`);
   if(est==null)notes.push('Вы не определили давление по пульсу: можно пропустить провал тонов или накачать лишнее.');
   else notes.push(`По пульсу: около ${est}.`+(Math.abs(est-c.s)>14?' Это далеко от верхнего давления: следите за пульсом внимательнее и накачивайте равномерно.':''));
   const over=Math.round(peak-c.s);
   notes.push(over<14?`Накачали до ${Math.round(peak)}: мало, начало тонов легко пропустить. Нужно на 20–30 выше.`:over>55?`Накачали до ${Math.round(peak)}: лишнее, пациенту неприятно.`:`Накачали до ${Math.round(peak)}: достаточно.`);
   if(heard.length>2){const a=heard[0],b=heard[heard.length-1],r=(a.p-b.p)/Math.max(.5,b.t-a.t);notes.push(`Скорость спуска: около ${r.toFixed(1).replace('.',',')} мм в секунду. `+(r>3.8?'Слишком быстро: цифры получаются неточными.':r<1.5?'Медленно: рука затекает и тоны искажаются.':'Хорошо.'))}
   else notes.push('Тонов вы почти не услышали: проверьте громкость и спускайте воздух после накачивания.');
   if(repump)notes.push('Вы подкачивали манжету во время измерения. Так нельзя: спустите воздух полностью и начните снова.');
   if(s%10===0&&d%10===0)notes.push('Оба числа круглые. Цена деления — 2 мм, округлять до десятков не нужно.');
   el('h3',box,null,'Разбор техники');const u=el('ul',box,'f-ul');for(const n of notes)el('li',u,null,n);
   if(WHY[c.kind])el('p',box,null,WHY[c.kind]);
   /* где звучали тоны */
   const hi=Math.ceil((c.s+30)/20)*20,lo=c.zero?0:Math.max(0,Math.floor((c.d-30)/20)*20),Y=v=>12+(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo)*216;
   const col={1:'#7fd6b0',2:'#55a5d6',3:'#55d6a5',4:'#b58ad6'};let svg='';
   for(let v=hi;v>lo;v-=2){const ph=phase(c,v-1,c.s);if(ph)svg+=`<rect x="70" y="${Y(v)}" width="60" height="${Y(v-2)-Y(v)+.4}" fill="${col[ph]}"/>`}
   for(let v=lo;v<=hi;v+=20)svg+=`<text x="60" y="${Y(v)+4}" font-size="11" fill="currentColor" text-anchor="end">${v}</text><line x1="64" x2="136" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".18"/>`;
   for(const [v,t] of [[s,'ваше верхнее'],[d,'ваше нижнее']])svg+=`<line x1="66" x2="150" y1="${Y(v)}" y2="${Y(v)}" stroke="#e4584f" stroke-width="2"/><text x="154" y="${Y(v)+4}" font-size="11" fill="currentColor">${t} ${v}</text>`;
   el('h3',box,null,'Где были слышны тоны');const chart=el('div',box);chart.innerHTML=`<svg viewBox="0 0 270 240" role="img" aria-label="Тоны слышны от ${c.s} до ${c.d}" style="display:block;width:100%;max-width:320px;margin:auto">${svg}</svg>`;
   el('p',box,'tr-note','Цвета сверху вниз — фазы тонов I–IV, пустое место внутри — провал.');
   btn(box,'👤 Следующий пациент',()=>{unlock();exam?prep(newCase()):measure(newCase(),0)});
   btn(box,'↻ Этот же пациент ещё раз',()=>{unlock();measure(c,0)});
   btn(box,'Настройки',start);
   el('p',box,'tr-note','Это учебная модель. Настоящее измерение отрабатывайте на занятиях с преподавателем.')};
  first();task_();raf=requestAnimationFrame(loop)};
 start()});
})();
