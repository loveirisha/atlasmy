/* Шпаргалки, «Где болит», норма и патология, цель дня, работа без интернета */
;(()=>{
const api=window.PR,{el,btn,store}=api,PROG=window.PROG;
el('style',document.head).textContent=`
#tr .f-goal progress{width:100%;accent-color:var(--accent)}
#tr .f-week{display:flex;justify-content:space-between;margin-top:8px;font-size:11px;text-align:center}
#tr .f-week i{display:block;width:26px;height:26px;line-height:26px;margin:2px auto 0;border-radius:50%;border:1px solid var(--border);font-style:normal}
#tr .f-week i.on{background:var(--accent);border-color:var(--accent);color:#06130f;font-weight:700}
#f-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 66px);pointer-events:none;transform:translateX(-50%);z-index:400;background:#14402f;color:#eafff6;border:1px solid #55d6a5;border-radius:14px;padding:12px 18px;font-size:14px;text-align:center;width:max-content;max-width:86vw}
#tr ul.f-ul{margin:6px 0;padding-left:20px;font-size:14px;line-height:1.55}
#tr .f-body{display:block;width:100%;height:min(56vh,480px);margin:6px auto}
#tr .f-body .z{fill:rgba(127,160,148,.2);stroke:var(--accent);stroke-width:.7;stroke-opacity:.6;cursor:pointer}
#tr .f-body .z.on{fill:var(--accent)}
#tr .f-body text{fill:var(--text);font-size:9px;pointer-events:none;text-anchor:middle}
#tr .f-body .z.on+text{fill:#06130f;font-weight:700}
#tr .f-pick{font-weight:700;font-size:16px;border-color:var(--accent)}#tr .f-panel[hidden]{display:none}
#tr .f-find{width:100%;box-sizing:border-box;padding:12px 14px;margin:6px 0;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:16px;user-select:text;-webkit-user-select:text}
#tr .f-cats{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px}#tr .f-cats button{flex:0 0 auto}
#tr .f-list{max-height:52vh;overflow-y:auto;border:1px solid var(--border);border-radius:12px;padding:0 8px;margin-bottom:10px}
#tr .f-cat{margin:12px 0 4px;color:var(--accent);font-weight:700;font-size:13px}
#tr .f-item{display:block;width:100%;text-align:left;padding:12px 10px;border:0;border-bottom:1px solid var(--border);background:none;color:var(--text);font:inherit;font-size:15px;cursor:pointer}#tr .f-item.on{background:var(--accent);color:#06130f;font-weight:700;border-radius:8px}
#tr .f-red{border-color:#e4584f}
#tr .f-tab{width:100%;border-collapse:collapse;table-layout:fixed;font-size:13px;line-height:1.45;margin-bottom:8px}#tr .f-tab th,#tr .f-tab td{border:1px solid var(--border);padding:8px;text-align:left;vertical-align:top}#tr .f-tab th{color:var(--accent2,#55d6a5);background:var(--panel)}
#tr .f-svg svg{display:block;width:100%;height:auto;background:#0c1512;border:1px solid var(--border);border-radius:10px}
#tr .f-svg svg text{font-family:inherit;fill:#edf5f0;font-size:12px;paint-order:stroke;stroke:#0b1411;stroke-width:2.5px;stroke-linejoin:round}
#tr .f-svg svg text.s{font-size:10.5px;fill:#a9bdb3}#tr .f-svg svg text.w{font-weight:700;font-size:15px}
#tr select{width:100%;box-sizing:border-box;padding:12px;font:inherit;font-size:16px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text)}
@media print{body>*:not(#tr){display:none!important}html,body{height:auto!important;overflow:visible!important;background:#fff!important}
#tr{position:static!important;background:#fff!important;color:#000!important;overflow:visible!important}#tr .tr-head,#tr button{display:none!important}#tr h3,#tr p,#tr li{color:#000!important}}`;

/* ================= цель на день ================= */
const day=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const goal=()=>+store.get('atlasGoal',20)||20;
const days=()=>store.get('atlasScore',{}).d||{};
const streak=()=>{const d=days(),g=goal(),x=new Date;if((d[day(x)]?.[0]||0)<g)x.setDate(x.getDate()-1);let n=0;while((d[day(x)]?.[0]||0)>=g){n++;x.setDate(x.getDate()-1)}return n};
const plural=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?b:c;
const goalCard=box=>{const c=el('div',box,'tr-card f-goal');const draw=()=>{c.textContent='';const d=days(),g=goal(),n=d[day()]?.[0]||0,s=streak();
 el('p',c,null,n>=g?`🎯 Цель на сегодня выполнена: ${n} из ${g}`:`🎯 Цель на сегодня: ${n} из ${g} ответов`).style.cssText='margin:0 0 6px;font-weight:600';
 const bar=el('progress',c);bar.max=g;bar.value=Math.min(n,g);
 el('p',c,null,s?`🔥 Серия: ${s} ${plural(s,'день','дня','дней')} подряд`:'Выполните цель, чтобы начать серию дней.').style.margin='6px 0 0';
 const w=el('div',c,'f-week');for(let i=6;i>=0;i--){const x=new Date;x.setDate(x.getDate()-i);const k=d[day(x)]?.[0]||0,col=el('div',w);el('span',col,null,['вс','пн','вт','ср','чт','пт','сб'][x.getDay()]);const m=el('i',col,k>=g?'on':'',k>=g?'✓':String(k))}
 const r=el('div',c);r.style.marginTop='10px';el('span',r,'tr-note','Цель в день: ');for(const v of [10,20,30,50])btn(r,String(v),()=>{store.set('atlasGoal',v);draw()},'tr-chip'+(v===g?' on':''))};draw()};
window.atlasHomeTop=goalCard;
window.atlasOnAnswer=n=>{if(n!==goal())return;document.getElementById('f-toast')?.remove();const t=el('div',document.body,null,`🎯 Цель на сегодня выполнена! Серия: ${streak()} ${plural(streak(),'день','дня','дней')}`);t.id='f-toast';setTimeout(()=>t.remove(),4000)};

/* ================= шпаргалки ================= */
/* [название, [[подзаголовок, [пункты]]]] */
const SHEETS=[
['Жизненные показатели взрослого',[
['В покое',['Пульс: 60–90 в минуту (границы в учебниках различаются)','Дыхание: 16–20 в минуту (в части учебников 12–20)','Температура в подмышечной впадине: 36,0–36,9 °C','Сатурация SpO₂: 95–100 %','Диурез: около 1–1,5 л в сутки']],
['Давление в кабинете, мм рт. ст.',['Оптимальное: ниже 120 и 80','Нормальное: 120–129 и/или 80–84','Высокое нормальное: 130–139 и/или 85–89','Гипертензия: 140 и/или 90 и выше']],
['Термины',['Тахикардия: пульс выше 90, брадикардия: ниже 60','Тахипноэ: частое дыхание, брадипноэ: редкое, апноэ: остановка','Субфебрильная температура 37,0–38,0 °C, фебрильная выше 38,0 °C']]]],
['Сердечно-лёгочная реанимация',[
['Взрослый',['Убедиться в своей безопасности','Нет реакции и нормального дыхания: 112 или 103, громкая связь, позвать за дефибриллятором','Нажатия на нижнюю половину грудины: глубина 5–6 см, 100–120 в минуту','30 нажатий и 2 вдоха; не умеете делать вдохи: непрерывные нажатия','Дефибриллятор (АНД): включить и выполнять команды','Продолжать до приезда помощи или появления нормального дыхания']],
['Ребёнок и младенец',['Начинать с 5 вдохов','Нажатия примерно на треть переднезаднего размера груди, 100–120 в минуту','Если обучены детской СЛР: 15 нажатий и 2 вдоха, иначе 30 и 2','Если вы один и помощь не вызвана: минуту СЛР, потом вызов (с телефоном на громкой связи звонить сразу)']]]],
['Неотложные состояния',[
['Обморок',['Уложить, приподнять ноги, расстегнуть тесную одежду, дать доступ воздуха','Не пришёл в себя за 1 минуту: вызвать помощь, проверить дыхание']],
['Анафилаксия',['Сразу 112 / 103','Адреналин в мышцу передненаружной поверхности бедра: взрослому 0,5 мг; повторить через 5 минут, если нет улучшения','Детям: 1–5 лет 0,15 мг, 6–12 лет 0,3 мг','Уложить; при затруднённом дыхании можно посадить','Убрать причину (например, остановить инфузию)']],
['Инсульт: проверка',['Лицо перекошено, рука слабеет, речь нарушена: время звонить 112 / 103','Запомнить время начала. Не давать еду, питьё и лекарства']],
['Боль в груди',['Боль дольше 5 минут: 112 / 103','Покой, полусидя, доступ воздуха','Ацетилсалициловую кислоту только по совету диспетчера или врача и если нет аллергии и кровотечения']],
['Гипогликемия',['Потливость, дрожь, голод, спутанность','В сознании: 15–20 г быстрых углеводов (сок, сахар), через 15 минут проверить','Без сознания: ничего в рот, положить на бок, 112 / 103']],
['Судорожный приступ',['Убрать опасные предметы, подложить мягкое под голову','Не держать и ничего не вставлять в рот; засечь время','После приступа повернуть на бок. 112 / 103: приступ дольше 5 минут, первый в жизни, повторный подряд, есть травма или нарушено дыхание']]]],
['Кровотечения, ожоги, травмы',[
['Кровотечение',['Прямое сильное давление на рану','Жизнеугрожающее из руки или ноги: жгут на 5–7 см выше раны, не на сустав; записать время','Носовое: сесть, наклонить голову вперёд, зажать мягкую часть носа на 10–15 минут. Кровь не остановилась, идёт сильно или после травмы головы: 112 / 103']],
['Ожог',['Как можно раньше охлаждать прохладной проточной водой 20 минут','Снять кольца и одежду, которая не прилипла','Накрыть чистой повязкой; не мазать маслом, не вскрывать пузыри']],
['Перелом и вывих',['Обездвижить вместе с соседними суставами, не вправлять','Холод через ткань на 15–20 минут']]]],
['Инъекции',[
['Углы и места',['Внутримышечная, 90°: верхний наружный квадрант ягодицы, передненаружная поверхность бедра, дельтовидная мышца','Ягодица: рядом седалищный нерв. Во многих рекомендациях безопаснее вентроглютеальная область (сбоку от таза)','Подкожная, 45° (гепарин 90°): плечо, бедро, подлопаточная область, живот','Внутрикожная, 5–15°: внутренняя поверхность предплечья','Внутривенная: чаще вены локтевого сгиба']],
['Порядок',['Назначение, пациент, препарат, доза, срок годности, аллергия, согласие','Обработать руки, перчатки, асептика','Осмотреть место, обработать антисептиком, дать высохнуть','Ввести. Потягивать ли поршень при внутримышечной инъекции: по протоколу учреждения, для вакцин не нужно','Иглу не надевать в колпачок, утилизировать, записать']]]],
['Асептика и гигиена рук',[
['Пять моментов ВОЗ',['Перед контактом с пациентом','Перед чистой или асептической процедурой','После риска контакта с биологическими жидкостями','После контакта с пациентом','После контакта с предметами вокруг пациента']],
['Понятия',['Асептика: не допустить микробы в рану','Антисептика: уничтожить микробы, уже попавшие на кожу или в рану','Дезинфекция, предстерилизационная очистка, стерилизация: этапы обработки инструментов']],
['Отходы',['А: неопасные','Б: эпидемиологически опасные','В: чрезвычайно эпидемиологически опасные','Г: токсикологически опасные','Д: радиоактивные']]]],
['Пролежни и уход',[
['Стадии',['1: стойкое покраснение, кожа цела','2: пузырь или поверхностный дефект','3: повреждена вся толща кожи, виден жир','4: видны мышцы, сухожилия или кость']],
['Профилактика',['Менять положение не реже чем каждые 2 часа (в кресле чаще)','Кожа чистая и сухая, постель без складок','Противопролежневый матрас, не массировать покрасневшие места','Следить за питанием и питьём']]]],
['Расчёт доз',[
['Формулы',['Объём, мл = назначенная доза ÷ доза в 1 мл','Капель в минуту = объём (мл) × 20 ÷ время (мин)','Инсулин U-100: 1 мл = 100 ЕД','1 % раствор = 1 г в 100 мл = 10 мг в 1 мл','Концентрат, мл = объём раствора × нужный % ÷ % концентрата']],
['Единицы',['1 г = 1000 мг, 1 мг = 1000 мкг','Всегда проверять расчёт дважды']]]],
['ЭКГ',[
['Основы',['P: возбуждение предсердий; QRS: желудочков; T: восстановление желудочков','PQ 0,12–0,20 с; QRS до 0,10–0,12 с','При 25 мм/с одна малая клетка 0,04 с, большая 0,2 с','ЧСС ≈ 300 ÷ число больших клеток между R']],
['Электроды на конечностях',['Красный: правая рука','Жёлтый: левая рука','Зелёный: левая нога','Чёрный: правая нога']]]],
['Круги кровообращения и дыхание',[
['Большой круг',['Левый желудочек → аорта → артерии → капилляры органов → вены → полые вены → правое предсердие']],
['Малый круг',['Правый желудочек → лёгочный ствол → капилляры лёгких → лёгочные вены → левое предсердие']],
['Путь воздуха',['Нос → глотка → гортань → трахея → бронхи → бронхиолы → альвеолы']],
['Путь пищи',['Рот → глотка → пищевод → желудок → тонкая кишка (двенадцатиперстная, тощая, подвздошная) → толстая кишка → прямая кишка']]]]];
el('style',document.head).textContent=`body.light :is(#tr .tr-chip.on,#tr .x-opt.on,#tr .f-item.on,#tr .f-week i.on,.bio-chip.on){color:#fff!important}
#atlasMenuBtn{white-space:normal!important;word-break:normal!important;overflow-wrap:normal!important;font-size:10.5px!important;letter-spacing:-.1px;line-height:1.15;padding:0 2px!important;min-width:0;width:100%}
@media(max-width:760px){header .atlas-switcher{flex:0 0 118px!important;width:118px!important;min-width:118px!important}}`;
let sheetWant=null;window.SHEETS=SHEETS;window.atlasSheet=name=>{sheetWant=name;api.show('sheets')};
const sheetBody=(box,s)=>{for(const [h,list] of s[1]){el('h3',box,null,h);const u=el('ul',box,'f-ul');for(const x of list)el('li',u,null,x)}};
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
const download=(name,list)=>{const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${name}</title><body style="font:15px/1.5 sans-serif;max-width:700px;margin:auto;padding:16px">`+list.map(s=>`<h2>${esc(s[0])}</h2>`+s[1].map(([h,l])=>`<h3>${esc(h)}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`).join('')).join('');
 const a=el('a',document.body);a.href=URL.createObjectURL(new Blob([html],{type:'text/html'}));a.download=name+'.html';a.click();a.remove()};
api.page('Справочник','sheets','📝 Шпаргалки к экзаменам','10 коротких конспектов, можно распечатать',box=>{
 const menu=()=>{box.textContent='';SHEETS.forEach(s=>btn(box,s[0],()=>open(s)));btn(box,'💾 Скачать все одним файлом',()=>download('Шпаргалки',SHEETS));
  el('p',box,'tr-note','Учебные конспекты. Нормы и алгоритмы меняются: на экзамене следуйте материалам колледжа.')};
 const open=s=>{box.textContent='';btn(box,'‹ Все шпаргалки',menu);el('h3',box,null,s[0]).style.fontSize='18px';sheetBody(box,s);
  if(window.print)btn(box,'🖨 Распечатать или сохранить в PDF',()=>print());btn(box,'💾 Скачать файлом',()=>download(s[0],[s]));box.closest('#tr').scrollTop=0};
 const want=SHEETS.find(s=>s[0]===sheetWant);sheetWant=null;want?open(want):menu()});

/* ================= где болит ================= */
/* id: [название, органы, частые причины, когда срочно] */
const PAIN={
head:['Голова','Мозговые оболочки, сосуды, пазухи, мышцы, глаза, зубы','Головная боль напряжения, мигрень, повышенное давление, синусит, травма','Внезапная очень сильная «как удар», после травмы, с температурой и ригидностью шеи, со слабостью или нарушением речи'],
neck:['Шея и горло','Глотка, гортань, щитовидная железа, лимфоузлы, позвоночник','Ангина, фарингит, мышечный спазм, увеличенные лимфоузлы','Трудно дышать или глотать, слюнотечение, отёк, боль после травмы шеи, напряжённая шея с температурой'],
chestC:['Середина груди','Сердце, аорта, пищевод, трахея','Стенокардия, инфаркт, изжога (рефлюкс), боль мышц и рёбер','Давящая или жгучая боль дольше 5 минут, с потом, одышкой, отдачей в руку или челюсть; резкая разрывающая боль в спину'],
chestL:['Левая половина груди','Сердце, левое лёгкое и плевра, рёбра, мышцы','Боль мышц и межрёберных нервов, плеврит, стенокардия, пневмония','Боль с одышкой, синюшностью, обмороком, кровохарканьем'],
chestR:['Правая половина груди','Правое лёгкое и плевра, рёбра, мышцы','Пневмония, плеврит, травма ребра, боль мышц','Внезапная боль с одышкой (возможны пневмоторакс или тромбоэмболия), кровохарканье'],
ruq:['Правое подреберье','Печень, жёлчный пузырь, изгиб толстой кишки','Жёлчная колика, холецистит, гепатит','Боль с температурой и желтухой, не проходит несколько часов'],
epi:['Подложечная область','Желудок, двенадцатиперстная кишка, поджелудочная железа, сердце','Гастрит, язва, панкреатит; так может проявляться инфаркт','«Кинжальная» боль, опоясывающая с рвотой, чёрный стул или рвота с кровью, боль с холодным потом'],
luq:['Левое подреберье','Селезёнка, желудок, хвост поджелудочной железы','Гастрит, панкреатит, вздутие','Боль после удара или падения (возможен разрыв селезёнки), слабость и бледность'],
rf:['Правый бок','Правая почка, восходящая кишка','Почечная колика, пиелонефрит, колит','Сильная приступообразная боль, температура с ознобом, нет мочи'],
umb:['Вокруг пупка','Тонкая кишка, аорта','Кишечная инфекция, вздутие; начало аппендицита','Живот твёрдый, нет стула и газов с рвотой; пульсирующая боль у пожилого'],
lf:['Левый бок','Левая почка, нисходящая кишка','Почечная колика, пиелонефрит, колит','Сильная боль, температура, кровь в моче'],
rif:['Правая подвздошная область','Аппендикс, слепая кишка, правый яичник и труба','Аппендицит, колит, гинекологические причины, камень мочеточника','Боль нарастает, усиливается при ходьбе и кашле, температура; у женщины задержка менструации и слабость'],
pub:['Низ живота','Мочевой пузырь, матка, прямая кишка','Цистит, болезненные менструации, задержка мочи','Нет мочи, боль при беременности, кровотечение'],
lif:['Левая подвздошная область','Сигмовидная кишка, левый яичник и труба','Запор, дивертикулит, гинекологические причины','Температура, кровь в стуле; у женщины задержка менструации и слабость'],
shoulder:['Плечо и рука','Сустав, мышцы, нервы; отдача от сердца и жёлчного пузыря','Растяжение, воспаление сухожилий, остеохондроз','Боль в левой руке вместе с болью в груди, рука онемела или ослабела внезапно, деформация после травмы'],
thigh:['Бедро','Бедренная кость, мышцы, сосуды, нервы','Растяжение или ушиб мышцы; боль может отдавать из тазобедренного сустава или поясницы','Нога укорочена или вывернута после падения, бедро отекло и горячее, нога бледная и холодная'],
knee:['Колено','Связки, мениски, надколенник, суставная сумка','Ушиб, травма мениска или связок, артроз, артрит','Не опереться на ногу, сустав горячий, красный и опухший, деформация'],
calf:['Голень','Мышцы, вены, артерии, нервы','Судорога, растяжение, варикозная болезнь','Одна голень отекла, горячая и болит (возможен тромбоз); холодная бледная нога без пульса'],
foot:['Стопа и голеностоп','Кости, связки, суставы, сосуды','Растяжение, плоскостопие, подагра, натоптыши','Нельзя наступить после травмы, почернение или рана при диабете'],
nape:['Затылок и шея сзади','Шейный отдел позвоночника, мышцы','Мышечный спазм, остеохондроз, боль напряжения, давление','После травмы, с температурой и напряжением шеи, с онемением рук'],
scap:['Между лопатками','Грудной отдел позвоночника, мышцы, аорта, лёгкие','Перегрузка мышц, остеохондроз; отдача от сердца и жёлчного пузыря','Резкая разрывающая боль, боль с одышкой или обмороком'],
loin:['Поясница','Позвоночник, мышцы, почки','Мышечная боль, дискогенная боль, почечная колика, пиелонефрит','Онемение в промежности, слабость ног, недержание; температура с ознобом; боль после падения'],
sacr:['Крестец и копчик','Крестец, копчик, прямая кишка','Ушиб копчика, долгое сидение, воспаление копчикового хода','Припухлость с температурой, боль после падения, кровь из прямой кишки']};
let painWant='';window.PAIN=PAIN;window.atlasPain=id=>{painWant=id;api.show('pain')};
/* зоны внутри силуэта: [id,x,y,ширина,высота]; на виде спереди правая сторона пациента слева */
const LIMBS=[['shoulder',22,62,39,166],['shoulder',139,62,39,166],['thigh',60,214,40,56],['thigh',100,214,40,56],['knee',60,270,40,30],['knee',100,270,40,30],['calf',60,300,40,76],['calf',100,300,40,76],['foot',55,376,45,36],['foot',100,376,45,36]];
const FRONT=[['head',70,2,60,45],['neck',70,47,60,15],['chestR',61,62,29,54],['chestC',90,62,20,54],['chestL',110,62,29,54],['ruq',61,116,27,28],['epi',88,116,24,28],['luq',112,116,27,28],['rf',61,144,27,28],['umb',88,144,24,28],['lf',112,144,27,28],['rif',61,172,27,42],['pub',88,172,24,42],['lif',112,172,27,42],...LIMBS];
const BACK=[['head',70,2,60,42],['nape',70,44,60,22],['scap',61,66,78,60],['loin',61,126,78,54],['sacr',61,180,78,34],...LIMBS];
const BODY='<circle cx="100" cy="26" r="21"/><path d="M90 44V58C84 64 68 63 57 70C46 77 45 92 42 112L32 188C30 198 27 213 33 216C41 220 46 206 48 195L62 122L66 158C65 178 60 196 62 214L68 300L70 378L61 398C58 408 76 408 91 403L92 380L96 300L99 222H101L104 300L108 380L109 403C124 408 142 408 139 398L130 378L132 300L138 214C140 196 135 178 134 158L138 122L152 195C154 206 159 220 167 216C173 213 170 198 168 188L158 112C155 92 154 77 143 70C132 63 116 64 110 58V44Z"/>';
api.page('Справочник','pain','📍 Где болит','Нажмите на место: органы, причины и тревожные признаки',box=>{
 let back=false,cur='';const top=el('div',box),area=el('div',box),info=el('div',box);
 const chips=['Спереди','Сзади'].map((t,i)=>btn(top,t,()=>{back=!!i;draw()},'tr-chip'));
 const show=id=>{cur=id;draw();const [name,organs,why,urgent]=PAIN[id];info.textContent='';const c=el('div',info,'tr-card');el('h3',c,null,name).style.marginTop='0';
  for(const [h,t] of [['Что здесь находится',organs],['Возможные причины',why]]){el('p',c,null,h).style.fontWeight='600';el('p',c,null,t)}
  const r=el('div',info,'tr-card f-red');el('p',r,null,'🚨 Срочно звоните 112 или 103').style.fontWeight='600';el('p',r,null,urgent);c.scrollIntoView({block:'nearest',behavior:'smooth'})};
 const draw=()=>{chips.forEach((c,i)=>c.classList.toggle('on',!!i===back));const Z=back?BACK:FRONT;
  area.innerHTML=`<svg class="f-body" viewBox="22 0 156 412" role="group" aria-label="Силуэт тела"><clipPath id="f-clip">${BODY}</clipPath><g fill="rgba(127,160,148,.16)">${BODY}</g><g clip-path="url(#f-clip)">${Z.map(([id,x,y,w,h])=>`<rect class="z${id===cur?' on':''}" data-id="${id}" role="button" tabindex="0" aria-label="${PAIN[id][0]}" x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</g></svg>`;
  area.querySelectorAll('.z').forEach(r=>{r.onclick=()=>show(r.dataset.id);r.onkeydown=e=>{if(e.key==='Enter')show(r.dataset.id)}})};
 el('p',box,'tr-note',back?'':'На виде спереди правая сторона пациента находится слева от вас. Это учебная справка, не диагноз: при сильной или непонятной боли обратитесь к врачу.');
 draw();if(painWant){back=!FRONT.some(z=>z[0]===painWant);show(painWant);painWant=''}});

/* ================= норма и патология ================= */
let cmpId='';window.atlasCmp=id=>{cmpId=id;api.show('cmp')};
api.page('Справочник','cmp','⚖ Норма и патология','Две анимации рядом: здоровый орган и болезнь',box=>{
 const P=window.physPath;if(!P){el('p',box,null,'Раздел ещё загружается, откройте его ещё раз через пару секунд.');return}
 const list=P.list(),norm=t=>t.toLowerCase().replace(/ё/g,'е'),groupOf=x=>x.sub||'Другое';
 const pickBtn=btn(box,'',()=>{panel.hidden=!panel.hidden;if(!panel.hidden){render();current()?.scrollIntoView({block:'center'})}},'tr-btn f-pick');pickBtn.setAttribute('aria-haspopup','listbox');
 const panel=el('div',box,'f-panel');panel.hidden=true;
 const find=el('input',panel,'f-find');find.type='search';find.placeholder='🔍 Поиск болезни';find.setAttribute('aria-label','Поиск болезни');
 const chips=el('div',panel,'f-cats'),found=el('div',panel,'f-list');found.setAttribute('role','listbox');let cat='Все',id=list.some(x=>x.id===cmpId)?cmpId:list[0].id,timer=0;
 for(const c of ['Все',...new Set(list.map(groupOf))])btn(chips,c,()=>{cat=c;render()},'tr-chip');
 const current=()=>found.querySelector('.on');
 const render=()=>{[...chips.children].forEach(c=>c.classList.toggle('on',c.textContent===cat));found.textContent='';const q=norm(find.value.trim());
  const hit=list.filter(x=>(q||cat==='Все'||groupOf(x)===cat)&&(!q||norm(x.title).includes(q)||norm(groupOf(x)).includes(q)));
  let last='';for(const x of hit){if(groupOf(x)!==last){last=groupOf(x);el('p',found,'f-cat',last)}
   const b=btn(found,x.title,()=>{id=x.id;panel.hidden=true;find.value='';draw();box.closest('#tr').scrollTop=0},'f-item'+(x.id===id?' on':''));b.setAttribute('role','option');b.setAttribute('aria-selected',x.id===id)}
  if(!hit.length)el('p',found,'tr-note','Ничего не найдено.')};
 find.oninput=render;
 const area=el('div',box);
 const draw=()=>{clearInterval(timer);area.textContent='';const x=list.find(v=>v.id===id);cmpId=x.id;pickBtn.textContent=x.title+'  ▾';const p=x.phases,n=p.length;
  const span=i=>[p[i][0],i+1<n?p[i+1][0]:1],sides=[[0,'✅ Норма'],[Math.min(2,n-1),'⚠ Патология']].map(([i,label])=>{el('h3',area,null,p[i][1]===label.slice(2)?label:`${label}: ${p[i][1]}`);const holder=el('div',area,'f-svg');el('p',area,null,p[i][2]);return{holder,i,prefix:'cmp'+i+'-'}});
  const table=el('table',null,'f-tab'),row=(h,a,b)=>{if(!a&&!b)return;const head=el('tr',table);el('th',head,null,h).colSpan=2;const r=el('tr',table);el('td',r,null,a||'—');el('td',r,null,b||'—')};
  {const h=el('tr',table);el('th',h,null,'✅ Норма');el('th',h,null,'⚠ Патология')}
  row('Что происходит',p[0][2],p[sides[1].i][2]);
  /* показатель графика: подпись слева (18;366) и значение справа (340;366) */
  const read=i=>{const [a,b]=span(i),t=document.createElement('div');t.innerHTML=`<svg>${x.draw?x.draw(a+(b-a)*.8):P.svg(x,a+(b-a)*.8)}</svg>`;const at=(X,Y)=>t.querySelector(`text[x="${X}"][y="${Y}"]`)?.textContent||'';return[at(18,366),at(340,366)]};
  const n0=read(0),n1=read(sides[1].i);if(n0[0]&&(n0[1]||n1[1]))row(n0[0][0].toUpperCase()+n0[0].slice(1),n0[1],n1[1]);
  const title=el('h3',null,null,'Главные отличия');area.prepend(title,table);
  let u=0;const paint=()=>{for(const s of sides){const [a,b]=span(s.i);s.holder.innerHTML=`<svg viewBox="0 0 360 450" role="img" aria-label="${x.title}">${P.svg(x,a+(b-a)*(.05+.9*u)).replace(/id="/g,'id="'+s.prefix).replace(/url\(#/g,'url(#'+s.prefix).replace(/href="#/g,'href="#'+s.prefix)}</svg>`}};
  u=.6;paint();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>{u=(u+.025)%1;paint()},150);
  for(const [h,t] of x.info||[]){const c=el('div',area,'tr-card'+(h.startsWith('🚨')?' f-red':''));el('p',c,null,h).style.fontWeight='600';el('p',c,null,t)}
  btn(area,'▶ Открыть всю анимацию в «Физиологии»',()=>{api.close();window.openPhys(x.id)});window.atlasRelated?.(area,x,list)};
 api.onLeave(()=>clearInterval(timer));draw()});

/* ================= без интернета ================= */
const OFF='offline-atlas',STATE='offline-state';
const hosted=()=>location.protocol.startsWith('http')&&window.ATLAS_SITE&&'caches'in window&&'serviceWorker'in navigator;
let busy=null;
const sync=(say=()=>{})=>busy||(busy=(async()=>{
 const list=await(await fetch('offline.json?fresh=1',{cache:'no-store'})).json(),c=await caches.open(OFF),had=await c.match(STATE),state=had?await had.json():{};
 let n=0;for(const [path,hash] of list.files){if(state[path]!==hash||!await c.match(path)){const r=await fetch(path+'?fresh=1',{cache:'reload'});if(!r.ok)throw new Error(path+' '+r.status);await c.put(path,r);state[path]=hash;await c.put(STATE,new Response(JSON.stringify(state)))}
  say(`Скачано ${++n} из ${list.files.length}…`)}
 await c.put(STATE,new Response(JSON.stringify(state)));
})().finally(()=>busy=null));
window.atlasOffline=async say=>{
 if(window.ASSETS){say('Это файл «всё внутри»: он уже работает без интернета.');return}
 if(!hosted()){say('Работает только на опубликованном сайте (адрес начинается с https://).');return}
 say('Скачиваю, около 25 МБ. Не закрывайте страницу…');
 try{await navigator.serviceWorker.ready;navigator.storage?.persist?.().catch(()=>{});await sync(say);store.set('atlasOffline',day());say('✓ Всё сохранено: сайт откроется и без интернета.')}
 catch(e){console.warn(e);say('Не удалось скачать всё. Проверьте интернет и свободное место и нажмите ещё раз.')}};
/* сохранённая копия обновляется сама, скачиваются только изменённые файлы */
if(hosted())addEventListener('load',()=>setTimeout(async()=>{if(navigator.onLine&&await caches.has(OFF))sync().catch(()=>{})},4000));
api.page('Офлайн','offline','⬇ Скачать для работы без интернета','Сохраняет весь сайт на телефоне',box=>{
 const msg=el('p',null,null,store.get('atlasOffline','')?'✓ Копия уже сохранена. Изменения сайта она подтягивает сама.':'');
 btn(box,'⬇ Скачать для работы без интернета',()=>window.atlasOffline(t=>msg.textContent=t));box.append(msg);
 el('p',box,'tr-note','Нужно один раз скачать примерно 25 МБ, лучше по Wi-Fi. Копия пропадёт, если очистить данные браузера.')});
})();
