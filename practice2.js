/* Раздел «Практика»: справочник и функции на модели */
;(()=>{
const api=window.PR,{el,btn,store}=api;

/* ---------- положения пациента ---------- */
const svg=(box,inner,h=170,label='Схема')=>{const d=el('div',box);d.innerHTML=`<svg class="tr-draw" viewBox="0 0 320 ${h}" role="img" aria-label="${label}">${inner}</svg>`;return d.firstChild};
const line=(pts,w=15,c='#4fb98f')=>`<polyline points="${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot=(x,y,r=14,c='#e8b08a')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const bed=(pts)=>line(pts,6,'#8a9a94');
const top=(inner)=>`<rect x="20" y="12" width="280" height="146" rx="14" fill="none" stroke="#8a9a94" stroke-width="3"/>${inner}<text x="30" y="150" font-size="11" fill="currentColor">вид сверху</text>`;
const POS=[
['На спине',bed('20,132 300,132')+line('85,118 180,118')+line('180,118 285,118',13,'#3f8f6f')+line('95,120 170,122',8,'#e8b08a')+dot(62,115),'Осмотр; СЛР (только на твёрдой поверхности); подозрение на травму позвоночника или таза.'],
['Фаулера (полусидя, 45–60°)',bed('45,45 128,128 225,128 300,128')+line('72,57 135,115')+line('135,115 195,100 265,118',13,'#3f8f6f')+line('92,82 135,100 170,100',8,'#e8b08a')+dot(62,36),'Одышка, сердечная недостаточность, кормление в постели, после операций на груди и животе.'],
['Ортопноэ (сидя с опорой)',bed('40,140 150,140')+bed('175,92 290,92')+bed('230,92 230,160')+line('105,125 165,75')+line('105,128 165,128 170,160',13,'#3f8f6f')+line('158,84 185,86 220,84',8,'#e8b08a')+dot(190,58),'Приступ бронхиальной астмы, обострение ХОБЛ. При отёке лёгких — сидя с опущенными ногами.'],
['Ноги приподняты',bed('20,140 180,140')+bed('200,140 285,92')+line('85,126 170,126')+line('170,126 278,82',13,'#3f8f6f')+line('95,128 155,130',8,'#e8b08a')+dot(62,123),'Обморок, падение давления. Не делать при травме ног, таза, позвоночника, одышке.'],
['Тренделенбурга (голова ниже таза)',bed('30,150 295,72')+line('98,116 180,92')+line('180,92 275,63',13,'#3f8f6f')+dot(74,123),'Некоторые операции на малом тазу, катетеризация вен шеи. При шоке как обычное положение не рекомендуется.'],
['Симса (между боком и животом)',top(dot(62,70)+line('85,80 175,85')+line('110,75 100,40 65,38',9,'#e8b08a')+line('100,92 150,118 190,120',9,'#e8b08a')+line('175,85 280,90',13,'#3f8f6f')+line('175,85 205,45 255,55',13,'#3f8f6f')),'Клизма (на левом боку), ректальные процедуры, профилактика пролежней и аспирации.'],
['Устойчивое боковое',top(dot(62,80)+line('85,85 175,85')+line('105,85 100,45 70,55',9,'#e8b08a')+line('105,88 120,125 80,100',9,'#e8b08a')+line('175,85 285,88',13,'#3f8f6f')+line('175,85 225,125 255,95',13,'#3f8f6f')),'Нет сознания, но есть нормальное дыхание. Постоянно следить за дыханием.'],
['На животе (прон)',top(dot(62,85)+line('85,85 180,85',22)+line('105,75 80,45 45,52',9,'#e8b08a')+line('105,95 80,125 45,118',9,'#e8b08a')+line('180,78 285,72',13,'#3f8f6f')+line('180,92 285,98',13,'#3f8f6f')),'Профилактика пролежней, тяжёлое поражение лёгких (по назначению врача). Голова повёрнута набок.'],
['Беременная: на левом боку',top(dot(62,80)+line('85,85 175,85')+dot(148,103,22,'#4fb98f')+line('105,82 130,45 95,42',9,'#e8b08a')+line('175,85 230,105 285,95',13,'#3f8f6f')),'Со второй половины беременности: на спине матка пережимает крупную вену и падает давление.']];
api.page('Справочник','pos','🛏 Положения пациента','Схемы и показания',box=>{for(const [n,d,t] of POS){const c=el('div',box,'tr-card');el('p',c,null,n).style.fontWeight='600';svg(c,d,170,n);el('p',c,null,t)}el('p',box,'tr-note','Схемы упрощённые.')});

/* ---------- десмургия ---------- */
const limb=(d,w)=>line(d,w,'#e8b08a');
const BAND=[
['Спиральная (предплечье)',limb('20,95 150,95',56)+limb('150,95 265,95',42)+dot(290,95,22),[
 ['M258 72V118M248 71V119','Два–три закрепляющих тура у запястья.'],['M248 71L220 120M228 70L198 122','Ведите бинт косо вверх, каждый тур перекрывает предыдущий на половину или две трети.'],['M206 70L174 122M182 68L148 124M156 67L122 124','Продолжайте к локтю с равномерным натяжением.'],['M122 67L100 123M100 67V123M90 67V123','Закончите двумя круговыми турами и закрепите. Конечность ниже не должна бледнеть или неметь.']]],
['Крестообразная (кисть)',limb('20,110 150,110',44)+limb('150,110 235,105',64)+limb('205,80 215,45',20)+limb('225,105 295,100',50),[
 ['M95 88V132M108 88V132','Закрепляющие туры вокруг запястья.'],['M108 88L230 138','С запястья ведите бинт косо через тыл кисти.'],['M230 138V70','Тур вокруг ладони у основания пальцев.'],['M230 70L108 132','Вернитесь косо к запястью: на тыле кисти получается крест.'],['M108 132L225 136V74L112 90M100 88V132','Повторите крест 2–3 раза и закрепите на запястье.']]],
['Черепашья расходящаяся (локоть)',limb('35,55 150,110',46)+limb('150,110 260,55',40)+dot(285,42,18),[
 ['M165 82C185 110 165 135 140 138M140 138C115 130 120 100 140 85','Первый круговой тур прямо через середину локтя.'],['M128 76L102 124','Следующий тур чуть выше локтя, перекрывая первый.'],['M172 76L198 122','Затем чуть ниже локтя.'],['M108 66L84 115M192 66L218 112','Туры расходятся в обе стороны, пересекаясь на сгибательной стороне.'],['M222 52L240 96M232 48L250 90','Закрепите круговыми турами на предплечье.']]],
['Восьмиобразная (голеностоп)',limb('140,15 148,110',50)+limb('148,125 250,140',40)+dot(130,130,24),[
 ['M118 45H170M118 58H171','Круговые туры выше лодыжки.'],['M120 62L205 152','Косо через тыл стопы к своду.'],['M205 152C225 160 228 125 210 115','Круговой тур вокруг стопы.'],['M210 115L120 100','Обратно косо через тыл стопы и вокруг голени: получается восьмёрка.'],['M122 70L200 155L212 118L118 110M118 75H172','Повторите 3–4 раза, закрепите над лодыжкой. Стопа под прямым углом.']]],
['Колосовидная (плечевой сустав)',limb('100,60 100,165',85)+limb('100,62 220,62',60)+limb('205,70 260,165',38)+dot(100,22,22),[
 ['M222 112L258 92M228 122L264 102','Закрепляющие туры на плече ниже сустава.'],['M222 112C215 60 190 40 165 48L55 125','Через наружную поверхность плеча и грудь к здоровой подмышке.'],['M55 125C70 85 150 30 215 70L240 95','По спине обратно на больное плечо, пересекая предыдущий тур.'],['M234 90C215 45 180 28 150 38L55 112M55 112C90 70 150 20 205 55L228 82','Каждый следующий крест ложится выше, образуя «колос». Закрепите на груди.']]],
['Чепец (голова)',dot(160,95,62)+line('130,60 112,150',10,'#c9d6d0')+line('190,60 208,150',10,'#c9d6d0'),[
 ['M100 92Q160 70 220 92M101 102Q160 80 219 102','Завязку кладут на темя, концы держит пациент. Круговой тур через лоб и затылок.'],['M112 150Q95 100 105 88Q160 55 215 88','У завязки бинт оборачивают и ведут по затылку, затем по лбу.'],['M104 80Q160 40 216 80M110 68Q160 25 210 68','Каждый тур всё ближе к темени, поочерёдно сзади и спереди.'],['M122 55Q160 20 198 55M140 40Q160 30 180 40M112 150Q160 185 208 150','Когда темя закрыто, бинт крепят к завязке, а её связывают под подбородком.']]],
['Дезо (фиксация руки)',limb('160,55 160,165',110)+dot(160,28,22)+limb('105,62 92,130',30)+limb('92,130 190,112',26),[
 ['M75 105H215M75 120H215','Согните руку под прямым углом, в подмышку валик. Круговыми турами прибинтуйте плечо к груди.'],['M212 75L105 60','Из здоровой подмышки по груди косо на больное надплечье.'],['M105 60L90 138','Вниз по плечу под локоть.'],['M90 138L212 80','Из-под локтя под предплечьем к здоровой подмышке.'],['M212 80L105 55L98 140L212 95','Через спину на надплечье и снова под локоть. Повторите 3–4 раза.']]]];
api.page('Справочник','band','🩹 Повязки (десмургия)','Пошаговые схемы 7 повязок',box=>{
 const list=()=>{box.textContent='';BAND.forEach((b,i)=>btn(box,b[0],()=>run(i,0)));el('p',box,'tr-note','Схемы упрощённые: показывают порядок туров. Технику отрабатывайте на занятиях.')};
 const run=(i,k)=>{const [n,base,steps]=BAND[i];box.textContent='';el('p',box,null,n).style.fontWeight='600';
  const turns=steps.slice(0,k+1).map(([d],j)=>`<path d="${d}" fill="none" stroke="#9aa8a2" stroke-width="15" stroke-linecap="butt" opacity=".75"/><path d="${d}" fill="none" stroke="${j===k?'#e4584f':'#f4f6f2'}" stroke-width="12" opacity="${j===k?.95:.85}"/>`).join('');
  svg(box,base+turns,180,n);el('div',box,'tr-card',`Шаг ${k+1} из ${steps.length}. ${steps[k][0]&&steps[k][1]}`);
  if(k+1<steps.length)btn(box,'Следующий шаг ›',()=>run(i,k+1));if(k)btn(box,'‹ Предыдущий шаг',()=>run(i,k-1));btn(box,'Все повязки',list)};
 list()});

/* ---------- панель над моделью ---------- */
el('style',document.head).textContent=`
#trBar{position:fixed;left:8px;right:8px;bottom:70px;z-index:120;max-width:520px;margin:0 auto;background:var(--panel);color:var(--text);border:1px solid var(--accent);border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.45;max-height:34vh;overflow:auto}
#trBar b{display:block;font-size:14px;margin-bottom:2px}
#trBar div{display:flex;gap:6px;margin-top:8px}
#trBar div button{flex:1;padding:8px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--text);font:inherit;cursor:pointer}
#trGrid{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}
#trGrid path{stroke:#fff;stroke-width:1.6;stroke-dasharray:6 4;fill:none;filter:drop-shadow(0 0 2px #000)}
#trGrid g{pointer-events:auto;cursor:pointer}
#trGrid circle{fill:#0d1a15;stroke:#6fe0b4;stroke-width:1.5}
#trGrid g.on circle{fill:#6fe0b4}
#trGrid text{fill:#fff;font-size:12px;font-weight:700;text-anchor:middle;dominant-baseline:central}
#trGrid g.on text{fill:#06130f}
#ptMark{cursor:pointer}
#ptMark span{white-space:normal;max-width:36vw;line-height:1.3}
body.tr-grid #callout3D{display:none!important}`;
let bar,gridStop;
const closeBar=()=>{bar&&bar.remove();bar=null};
const showBar=(name,text,actions)=>{closeBar();bar=el('div',document.body);bar.id='trBar';el('b',bar,null,name);el('span',bar,null,text);const row=el('div',bar);for(const [t,f,c] of actions)btn(row,t,f,c||'')};
const hidePoint=()=>{const m=document.getElementById('ptMark');if(m&&!m.hidden)m.click()};
const endModel=()=>{closeBar();gridStop&&gridStop();gridStop=null;hidePoint()};
const ready=()=>window.atlas&&window.atlasPoint;
Object.assign(api,{showBar,endModel,modelStop:f=>{gridStop=f}});

/* ---------- кровотечения ---------- */
const A=[
['Височная артерия','Superficial temporal artery',.4,'right','Прижать к височной кости впереди козелка уха. Кровотечение из виска, волосистой части головы.'],
['Лицевая артерия','Facial artery',.3,'front','Прижать к краю нижней челюсти впереди жевательной мышцы. Раны лица.'],
['Общая сонная артерия','Common carotid artery',.75,'front','Прижать к отростку VI шейного позвонка сбоку от гортани. Только с одной стороны.'],
['Подключичная артерия','Subclavian artery',.5,'front','Прижать к I ребру в ямке над ключицей. Раны плечевого пояса.'],
['Подмышечная артерия','Axillary artery',.5,'front','Прижать к головке плечевой кости в подмышечной ямке.'],
['Плечевая артерия','Brachial artery',.5,'front','Прижать к плечевой кости с внутренней стороны бицепса. Раны предплечья и кисти.'],
['Лучевая артерия','Radial artery',.07,'front','Прижать к лучевой кости у запястья. Раны кисти.'],
['Локтевая артерия','Ulnar artery',.07,'front','Прижать к локтевой кости у запястья со стороны мизинца.'],
['Брюшная аорта','Abdominal aorta',.4,'front','Прижать кулаком к позвоночнику чуть левее пупка. Крайняя мера при сильном кровотечении из таза или паха.'],
['Бедренная артерия','Femoral artery',.95,'front','Прижать кулаком к лобковой кости посередине паховой складки. Раны бедра.'],
['Подколенная артерия','Popliteal artery',.5,'back','Прижать в подколенной ямке при чуть согнутом колене. Раны голени.'],
['Задняя большеберцовая','Posterior tibial artery',.06,'back','Прижать позади внутренней лодыжки. Раны стопы.'],
['Артерия тыла стопы','Dorsalis pedis artery',.5,'front','Прижать на тыле стопы между I и II плюсневыми костями.'],
['Жгут на плечо','Brachial artery',.8,'front','Верхняя треть плеча (среднюю треть избегают: можно повредить нерв). Через одежду, записать время.'],
['Жгут на бедро','Femoral artery',.75,'front','Выше раны, как можно ближе к ней; при высокой ране — в верхней трети бедра. Записать время.']];
const bleedPoint=async i=>{if(!ready())return;const [n,en,f,view,text]=A[i];api.close();endModel();
 showBar(n,text,[['‹ К списку',()=>{endModel();api.show('bleed')}],['✕ Убрать',endModel,'x']]);
 await window.atlasPoint([n,en,f,view,'arteries'])};
api.page('3D:Тело и первая помощь','bleed','🩸 Остановка кровотечения','Точки прижатия артерий и места для жгута',box=>{
 el('p',box,null,'Выберите точку: она появится на модели. Положение приблизительное.');
 A.forEach((a,i)=>{const b=btn(box,a[0],()=>bleedPoint(i));el('small',b,null,a[4])})});

/* ---------- 9 областей живота ---------- */
/* порядок: слева направо на экране = правая сторона пациента -> левая */
const REG=[
['Правое подреберье','Печень, жёлчный пузырь, правый изгиб ободочной кишки, верх правой почки.',['Gallbladder','Hepatovenous segment*','Ascending colon','Kidney']],
['Эпигастрий','Желудок, левая доля печени, поджелудочная железа, двенадцатиперстная кишка, аорта.',['Stomach','Pancreas','Duodenum','Abdominal aorta','Caudate lobe of liver','Hepatovenous segment II','Hepatovenous segment III','Hepatovenous segment IV']],
['Левое подреберье','Дно желудка, селезёнка, хвост поджелудочной железы, левый изгиб кишки, левая почка.',['Spleen','Stomach','Pancreas','Kidney']],
['Правая боковая','Восходящая ободочная кишка, правая почка, петли тонкой кишки.',['Ascending colon','Kidney']],
['Пупочная','Петли тонкой кишки, поперечная ободочная кишка, аорта и нижняя полая вена.',['Jejunum','Transverse colon','Abdominal aorta']],
['Левая боковая','Нисходящая ободочная кишка, левая почка, петли тощей кишки.',['Descending colon','Kidney']],
['Правая подвздошная','Слепая кишка, червеобразный отросток, конец подвздошной кишки; у женщин — правый яичник.',['Appendix','Ileocecal junction','Distal part of ileum','Ascending colon']],
['Надлобковая','Мочевой пузырь, петли подвздошной кишки; у женщин — матка.',['Urinary bladder','Distal part of ileum']],
['Левая подвздошная','Сигмовидная кишка; у женщин — левый яичник.',['Sigmoid colon']]];
const boxOf=(en,side)=>{const ids=window.atlasIds(en).filter(i=>!side||window.atlas.S[i].s===side);return window.atlasBox(ids)};
const regions=async()=>{if(!ready())return;api.close();endModel();showBar('Загружаю модель…','',[['✕ Убрать',endModel,'x']]);
 const sign=await window.atlasView(['skeleton','organs','arteries','lymph','skin']);if(!bar)return;
 const cr=boxOf('Clavicle','R'),cl=boxOf('Clavicle','L'),rib=boxOf('Tenth rib'),hip=boxOf('Hip bone'),rec=boxOf('Rectus abdominis muscle');
 if(!cr||!cl||!rib||!hip){showBar('Не получилось','Не найдены ориентиры на модели.',[['✕ Убрать',endModel,'x']]);return}
 const hh=hip.max.y-hip.min.y,yc=rib.min.y,yi=hip.max.y-hh*.14,yb=hip.min.y+hh*.3,yt=yc+(yc-yi)*.9;
 const xr=(cr.min.x+cr.max.x)/2,xl=(cl.min.x+cl.max.x)/2,out=(hip.max.x-hip.min.x)*.5,mid=(hip.min.x+hip.max.x)/2,dir=Math.sign(xr-xl),X=[mid+dir*out,xr,xl,mid-dir*out],Y=[yt,yc,yi,yb];
 const z=rec?(sign>0?rec.max.z:rec.min.z):(sign>0?hip.max.z:hip.min.z);
 const vp=document.getElementById('viewport'),s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.id='trGrid';vp.append(s);
 const seg=[...Y.map(y=>[[X[0],y],[X[3],y]]),...X.map(x=>[[x,yt],[x,yb]])];
 let h=seg.map(()=>'<path/>').join('')+REG.map((r,i)=>`<g data-i="${i}" role="button" aria-label="${r[0]}"><circle r="12"/><text>${i+1}</text></g>`).join('');s.innerHTML=h;
 const paths=s.querySelectorAll('path'),gs=s.querySelectorAll('g');
 let raf;const tick=()=>{raf=requestAnimationFrame(tick);const det=document.body.classList.contains('detail-mode');s.style.display=det?'none':'';
  seg.forEach(([a,b],i)=>{const p=window.atlasProject(a[0],a[1],z),q=window.atlasProject(b[0],b[1],z);paths[i].setAttribute('d',`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`)});
  gs.forEach((g,i)=>{const p=window.atlasProject((X[i%3]+X[i%3+1])/2,(Y[i/3|0]+Y[(i/3|0)+1])/2,z);g.setAttribute('transform',`translate(${p[0]} ${p[1]})`)})};tick();
 gridStop=()=>{document.body.classList.remove('tr-grid');cancelAnimationFrame(raf);s.remove();window.atlasOnly(null);window.atlas.select([])};
 const info=i=>{gs.forEach((g,j)=>g.classList.toggle('on',i===j));const [n,t,org]=REG[i];
  const side=[0,3,6].includes(i)?'R':[2,5,8].includes(i)?'L':null;
  const every=Object.values(window.atlas.BASES).flat(),ids=org.flatMap(en=>{const all=en.endsWith('*')?every.filter(k=>window.atlas.S[k].en.startsWith(en.slice(0,-1))):window.atlasIds(en),m=side&&all.filter(k=>window.atlas.S[k].s===side);return m&&m.length?m:all});window.atlas.select(ids);window.atlasOnly([...ids,...every.filter(k=>window.atlas.S[k].l==='skeleton')]);
  showBar(`${i+1}. ${n}`,t+' Показаны только органы этой области и скелет.',[['‹ Назад',()=>info((i+8)%9)],['Дальше ›',()=>info((i+1)%9)],['✕ Убрать',endModel,'x']])};
 gs.forEach((g,i)=>g.onclick=()=>info(i));
 document.body.classList.add('tr-grid');
 showBar('9 областей живота','Нажмите на номер, чтобы увидеть органы этой области. Границы приблизительные.',[['Начать с первой',()=>info(0)],['✕ Убрать',endModel,'x']]);
 window.atlasFrame(mid,(yt+yb)/2,z,(yt-yb)*1.08,out*2.3,sign,bar.getBoundingClientRect().top-vp.getBoundingClientRect().top-30)};
window.trModelClose=endModel;
api.page('3D:Тело и первая помощь','regions','🧭 9 областей живота','Что находится под каждой областью',box=>{
 el('p',box,null,'На модели появятся границы девяти областей. Нажмите на номер, чтобы подсветить органы.');btn(box,'Показать на модели',regions);
 REG.forEach(([n,t],i)=>{const c=el('div',box,'tr-card');el('p',c,null,`${i+1}. ${n}`).style.fontWeight='600';el('p',c,null,t)})});

/* ---------- точки на 3D (перенесены из «Медицины») ---------- */
const showPts=async p=>{if(!ready())return;api.close();endModel();
 showBar(p[0],'Положение приблизительное, для ориентира.',[['‹ К списку',()=>{endModel();api.show('points')}],['✕ Убрать',endModel,'x']]);
 await window.atlasPoint(p)};
api.page('3D:Тело и первая помощь','points','📍 Точки на 3D','Места уколов, пульс и другие ориентиры',box=>{
 el('p',box,null,'Нажмите точку, чтобы увидеть её на модели. Положение приблизительное.');
 (window.atlasPTS||[]).forEach(p=>btn(box,p[0],()=>showPts(p)))});
})();
