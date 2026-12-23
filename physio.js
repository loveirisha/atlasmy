/* Физиология с анимациями и поведение кнопки «Назад» */
(()=>{
const $=(s,r=document)=>r.querySelector(s);
const el=(t,p,c,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt)e.textContent=txt;p&&p.appendChild(e);return e};
const clamp=v=>Math.max(0,Math.min(1,v)),seg=(t,a,b)=>clamp((t-a)/(b-a)),lerp=(a,b,k)=>a+(b-a)*k;
const tx=(x,y,s,o='')=>`<text x="${x}" y="${y}" ${o}>${s}</text>`;
const dot=(x,y,r,c,o=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
const line=(x1,y1,x2,y2,c,w=2,o='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${o}/>`;
const box=(x,y,w,h,c,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${c}" ${o}/>`;
/* точка на ломаной, k от 0 до 1 */
const along=(p,k)=>{const L=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1]));let d=clamp(k)*L.reduce((a,b)=>a+b,0),i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const f=L[i]?d/L[i]:0;return[lerp(p[i][0],p[i+1][0],f),lerp(p[i][1],p[i+1][1],f)]};
const flow=(path,t,n,r,c,speed=1)=>Array.from({length:n},(_,i)=>dot(...along(path,(t*speed+i/n)%1),r,c)).join('');
const poly=(p,c,w=3)=>`<polyline points="${p.map(q=>q.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const RED='#e0554f',BLUE='#4f86e0',YEL='#ffd166',GRN='#55d6a5',GREY='#7f948b';

const ecg=t=>{const g=(m,s,a)=>a*Math.exp(-(((t-m)/s)**2));return g(.06,.025,7)-g(.135,.008,5)+g(.15,.008,34)-g(.167,.008,9)+g(.4,.045,11)};
const action=t=>{const k=[[0,-70],[.18,-70],[.28,-55],[.38,30],[.56,-70],[.66,-80],[.86,-70],[1,-70]];let i=0;while(i<k.length-2&&t>k[i+1][0])i++;return lerp(k[i][1],k[i+1][1],seg(t,k[i][0],k[i+1][0]))};

const S=[
{id:'heart',title:'Сердечный цикл',dur:6,note:'Один цикл при 75 ударах в минуту длится около 0,8 с; здесь он замедлен.',
phases:[[0,'Систола предсердий','Предсердия сокращаются и докачивают кровь в желудочки. Створчатые клапаны открыты. На ЭКГ зубец P начинается чуть раньше.'],[.15,'Напряжение желудочков','Желудочки начинают сокращаться: все клапаны закрыты, давление растёт. Слышен I тон.'],[.22,'Изгнание крови','Открываются клапаны аорты и лёгочного ствола, кровь выходит в круги кровообращения.'],[.55,'Расслабление желудочков','Полулунные клапаны закрываются (II тон). Все клапаны закрыты, давление в желудочках падает.'],[.65,'Общая пауза','Створчатые клапаны открыты, желудочки пассивно наполняются кровью.']],
draw(t){const atr=Math.sin(Math.PI*seg(t,0,.15)),ven=seg(t,.15,.45)*(1-seg(t,.55,.8)),av=t<.15||t>=.65,sl=t>=.22&&t<.55;
const chamber=(x,y,w,h,c,k,n)=>{const W=w*(1-.2*k),H=h*(1-.2*k);return box(x+(w-W)/2,y+(h-H)/2,W,H,c)+tx(x+w/2,y+h/2+4,n,'text-anchor="middle" class="w"')};
const valve=(x,y,open,n)=>(open?line(x-20,y,x-14,y+14,GRN,4)+line(x+20,y,x+14,y+14,GRN,4):line(x-20,y,x,y,YEL,5)+line(x,y,x+20,y,YEL,5));
let s=chamber(50,30,110,70,BLUE,atr,'ПП')+chamber(200,30,110,70,RED,atr,'ЛП')+chamber(50,125,110,105,BLUE,ven,'ПЖ')+chamber(200,125,110,105,RED,ven,'ЛЖ')+valve(105,112,av)+valve(255,112,av);
s+=tx(12,122,'клапаны:','class="s"')+tx(180,116,av?'открыты':'закрыты','text-anchor="middle" class="s"');
if(av)s+=flow([[105,85],[105,160]],t,3,4,'#bcd3ff',4)+flow([[255,85],[255,160]],t,3,4,'#ffc2bf',4);
if(sl)s+=flow([[75,150],[25,120],[25,14]],t,6,4,'#bcd3ff',3)+flow([[285,150],[335,120],[335,14]],t,6,4,'#ffc2bf',3);
s+=tx(8,12,'в лёгкие','class="s"')+tx(352,12,'в аорту','class="s" text-anchor="end"');
const pts=Array.from({length:101},(_,i)=>[20+i*3.2,285-ecg(i/100)]);
return s+poly(pts,GREY,1.5)+poly(pts.slice(0,Math.round(t*100)+1),GRN,2.5)+dot(20+t*320,285-ecg(t),4,YEL)+tx(20,305,'ЭКГ: P, QRS, T','class="s"')},
quiz:[['Какие клапаны открыты во время изгнания крови?','Аортальный и клапан лёгочного ствола.'],['Чем обусловлен I тон?','В основном закрытием створчатых клапанов.']]},

{id:'cond',title:'Проводящая система сердца',dur:6,note:'Импульс рождается в самом сердце: это автоматия.',
phases:[[0,'Синусовый узел','Главный водитель ритма, 60–90 импульсов в минуту. Находится в стенке правого предсердия.'],[.15,'Предсердия','Возбуждение расходится по предсердиям: зубец P на ЭКГ.'],[.35,'АВ-узел','Задержка около 0,1 с: предсердия успевают сократиться раньше желудочков. Сам узел способен давать 40–60 в минуту.'],[.55,'Пучок Гиса и ножки','Импульс идёт по межжелудочковой перегородке.'],[.72,'Волокна Пуркинье','Быстро возбуждают миокард желудочков: комплекс QRS.']],
draw(t){const SA=[95,55],AV=[170,125],H=[180,165],A=[180,245],L=[[180,165],[195,245],[255,250],[295,170]],R=[[180,165],[165,245],[105,250],[65,170]];
let s=`<path d="M180 45C120 0 30 40 45 130C55 220 130 270 180 295C240 270 310 220 320 130C335 40 240 0 180 45Z" fill="#8e3b3b" opacity=".45" stroke="#d87a74" stroke-width="2"/>`+line(45,135,320,135,'#d87a74',1);
s+=poly([SA,AV],GREY)+poly([SA,[250,70]],GREY)+poly([AV,H],GREY)+poly(L,GREY)+poly(R,GREY);
const go=(p,a,b)=>{const k=seg(t,a,b);if(!k)return'';const n=30,q=Array.from({length:n+1},(_,i)=>along(p,i/n*k));return poly(q,YEL,5)+(k<1?dot(...along(p,k),8,YEL):'')};
s+=go([SA,AV],.12,.35)+go([SA,[250,70]],.12,.35)+go([AV,H],.52,.57)+go(R,.57,.9)+go(L,.57,.9);
s+=dot(...SA,11,t<.15?YEL:GRN,t<.15?.6+.4*Math.abs(Math.sin(t*60)):1)+dot(...AV,9,t>=.35&&t<.55?YEL:GRN,t>=.35&&t<.55?.5+.5*Math.abs(Math.sin(t*50)):1);
return s+tx(20,30,'синусовый узел')+tx(185,122,'АВ-узел')+tx(188,160,'пучок Гиса')+tx(180,285,'волокна Пуркинье','text-anchor="middle" class="s"')},
quiz:[['Зачем нужна задержка в АВ-узле?','Чтобы предсердия успели передать кровь в желудочки.']]},

{id:'nerve',title:'Нервный импульс',dur:8,note:'Потенциал действия длится 1–2 мс; здесь он сильно замедлен.',
phases:[[0,'Покой','Внутри клетки около −70 мВ. Натрия больше снаружи, калия внутри.'],[.18,'Порог','Раздражитель поднимает потенциал примерно до −55 мВ.'],[.28,'Деполяризация','Открываются натриевые каналы, Na⁺ входит в клетку, заряд становится положительным.'],[.38,'Реполяризация','Натриевые каналы закрываются, K⁺ выходит из клетки.'],[.56,'Гиперполяризация и восстановление','Потенциал ненадолго ниже покоя. Na⁺/K⁺-насос поддерживает разницу: 3 Na⁺ наружу, 2 K⁺ внутрь.']],
draw(t){const y=v=>140-v,v=action(t),na=t>=.28&&t<.38,k=t>=.38&&t<.66;
let s=box(20,50,320,0,'none')+tx(180,10,'снаружи','class="s" text-anchor="middle"')+box(20,30,320,34,'#2f5d50',`opacity=".6"`)+tx(180,52,v>0?'внутри (+)':'внутри (−)','text-anchor="middle"');
s+=flow([[30,21],[340,21]],.02,9,5,YEL,0);
if(na)s+=flow([[100,0],[100,60]],t,3,6,YEL,30)+tx(112,80,'Na⁺ внутрь');
if(k)s+=flow([[250,55],[250,0]],t,3,6,'#b98cf0',12)+tx(262,80,'K⁺ наружу');
[[30,'+30'],[-55,'порог −55'],[-70,'покой −70']].forEach(([m,n])=>{s+=line(60,y(m),340,y(m),GREY,1,'stroke-dasharray="4 4"')+tx(62,y(m)-3,n,'class="s"')});
const pts=Array.from({length:121},(_,i)=>[60+i/120*280,y(action(i/120))]);
s+=poly(pts,GREY,1.5)+poly(pts.slice(0,Math.round(t*120)+1),GRN,3)+dot(60+t*280,y(v),6,YEL)+tx(10,120,Math.round(v)+' мВ');
const x=40+t*280;s+=box(30,260,300,24,'#3c5148')+box(Math.max(30,x-25),260,50,24,YEL,'opacity=".85"')+tx(180,305,'волна возбуждения по аксону','text-anchor="middle" class="s"');return s},
quiz:[['Какой ион входит в клетку при деполяризации?','Натрий.'],['Что такое рефрактерность?','Временная невозбудимость после импульса; из-за неё импульс не идёт назад.']]},

{id:'syn',title:'Синапс',dur:8,note:'На примере нервно-мышечного соединения.',
phases:[[0,'Импульс пришёл','Возбуждение доходит до окончания аксона.'],[.2,'Вход кальция','Ca²⁺ входит в окончание.'],[.35,'Выброс медиатора','Пузырьки сливаются с мембраной и выпускают ацетилхолин в щель.'],[.6,'Рецепторы','Ацетилхолин связывается с рецепторами, Na⁺ входит в мышечное волокно, возникает возбуждение.'],[.8,'Отключение сигнала','Фермент ацетилхолинэстераза разрушает медиатор.']],
draw(t){let s=`<path d="M140 0V50C60 60 50 140 90 160H270C310 140 300 60 220 50V0Z" fill="#3f6b5c" opacity=".7"/>`+box(40,225,280,60,'#8e3b3b',t>=.62&&t<.85?'stroke="#ffd166" stroke-width="4"':'');
s+=dot(180,8+seg(t,0,.2)*60,10,YEL,t<.22?1:0);
if(t>=.2&&t<.4)s+=[70,290].map((x,i)=>flow([[x,95],[i?250:110,120]],t,3,6,'#ff9f5a',10)).join('')+tx(12,88,'Ca²⁺')+tx(318,88,'Ca²⁺');
[110,180,250].forEach((x,i)=>{const k=seg(t,.33,.48),yy=lerp(100+(i%2)*14,150,k);if(t<.5)s+=dot(x,yy,17,'none')+`<circle cx="${x}" cy="${yy}" r="17" fill="none" stroke="#fff" stroke-width="2"/>`+[[-6,-4],[6,-2],[0,7]].map(([a,b])=>dot(x+a,yy+b,4,GRN)).join('');
if(t>=.48)for(let j=0;j<4;j++){const m=seg(t,.48,.65),gone=seg(t,.8,.97);s+=dot(x+(j-1.5)*13*(1+m),lerp(162,218,m)-((j%2)*8*(1-m)),4.5,GRN,1-gone)}});
[80,130,180,230,280].forEach(x=>s+=`<path d="M${x-10} 218q10 18 20 0" fill="none" stroke="#fff" stroke-width="3"/>`);
if(t>=.62&&t<.85)s+=flow([[180,205],[180,270]],t,3,6,YEL,12)+tx(192,255,'Na⁺');
return s+tx(180,85,'окончание аксона','text-anchor="middle"')+tx(180,195,'синаптическая щель','text-anchor="middle" class="s"')+tx(180,305,'мышечное волокно','text-anchor="middle"')},
quiz:[['Почему сигнал в химическом синапсе идёт в одну сторону?','Медиатор есть только с одной стороны, а рецепторы для него на другой.']]},

{id:'muscle',title:'Сокращение мышцы',dur:8,note:'Саркомер: нити скользят друг вдоль друга, их длина не меняется.',
phases:[[0,'Покой','Участки связывания на актине закрыты тропомиозином.'],[.2,'Выход кальция','Ca²⁺ выходит из саркоплазматической сети, связывается с тропонином, и участки открываются.'],[.35,'Скольжение нитей','Головки миозина цепляются за актин и тянут его. АТФ нужна, чтобы головка отцепилась и взвелась снова. Саркомер укорачивается.'],[.75,'Расслабление','Ca²⁺ закачивается обратно (тоже с затратой АТФ), мышца расслабляется.']],
draw(t){const c=seg(t,.35,.7)*(1-seg(t,.77,.98)),Z=50+c*40,Z2=360-Z,ca=t>=.2&&t<.8;
let s=line(Z,60,Z,230,'#fff',5)+line(Z2,60,Z2,230,'#fff',5)+tx(Z,48,'Z','text-anchor="middle"')+tx(Z2,48,'Z','text-anchor="middle"');
[80,145,210].forEach(y=>{s+=line(Z,y,Z+95,y,BLUE,5)+line(Z2,y,Z2-95,y,BLUE,5)});
[112,178].forEach(y=>{s+=line(105,y,255,y,RED,11);for(let i=0;i<5;i++){const a=t>=.35&&t<.72?Math.sin(t*80+i)*7:0;s+=line(112+i*13,y-4,106+i*13+a,y-22,'#ff8f88',3)+line(248-i*13,y+4,254-i*13-a,y+22,'#ff8f88',3)}});
if(ca)for(let i=0;i<14;i++)s+=dot(75+(i*67)%215,66+(i*41)%160,4,'#ff9f5a');
s+=tx(20,262,'— актин','fill="'+BLUE+'"')+tx(120,262,'— миозин','fill="'+RED+'"')+(ca?tx(235,262,'● Ca²⁺','fill="#ff9f5a"'):'');
return s+line(Z,285,Z2,285,GRN,3)+tx(180,305,'длина саркомера: '+Math.round(100-c*30)+'% (схема)','text-anchor="middle" class="s"')},
quiz:[['Что запускает сокращение?','Повышение Ca²⁺ в цитоплазме волокна.'],['Почему наступает трупное окоченение?','Без АТФ миозин не отцепляется от актина.']]},

{id:'gas',title:'Газообмен в альвеоле',dur:7,note:'Газы переходят диффузией: из большего давления в меньшее.',
phases:[[0,'Вдох','Диафрагма и наружные межрёберные мышцы сокращаются, воздух входит в альвеолу. pO₂ около 100 мм рт. ст.'],[.3,'Диффузия кислорода','O₂ переходит в кровь и связывается с гемоглобином. В притекающей крови pO₂ около 40.'],[.6,'Выход CO₂','CO₂ переходит из крови (pCO₂ около 46) в альвеолу (около 40).'],[.82,'Выдох','Мышцы расслабляются, лёгкие спадаются за счёт эластичности, CO₂ выходит наружу.']],
draw(t){const r=78+18*seg(t,0,.3)-18*seg(t,.82,1);
let s=box(168,0,24,80,'#3f6b5c')+`<circle cx="180" cy="135" r="${r}" fill="#284a5e" stroke="#9fd3ff" stroke-width="4"/>`+tx(180,130,'альвеола','text-anchor="middle"')+tx(180,150,'O₂ ≈ 100, CO₂ ≈ 40','text-anchor="middle" class="s"');
s+=`<path d="M0 245H60C100 245 110 232 180 232S260 245 300 245H360V285H0Z" fill="#6d2f3a"/>`;
for(let i=0;i<8;i++){const k=(t*1.5+i/8)%1,x=k*360;s+=`<ellipse cx="${x}" cy="262" rx="13" ry="9" fill="${x<180?'#8a4a9e':RED}"/>`}
if(t<.3)s+=flow([[180,0],[180,100]],t,4,6,'#8fe3ff',6);
if(t>=.3&&t<.82)s+=[140,180,220].map(x=>flow([[x,175],[x+25,255]],t,2,6,'#8fe3ff',5)).join('')+tx(250,205,'O₂ → кровь','fill="#8fe3ff"');
if(t>=.6)s+=[125,165,205].map(x=>flow([[x-30,250],[x,170]],t,2,6,YEL,5)).join('')+tx(10,205,'CO₂ ← из крови','fill="'+YEL+'"');
if(t>=.82)s+=flow([[180,100],[180,0]],t,4,6,YEL,9);
return s+tx(5,305,'венозная кровь','class="s"')+tx(355,305,'артериальная','class="s" text-anchor="end"')},
quiz:[['В каком круге артерии несут венозную кровь?','В малом: лёгочные артерии.']]},

{id:'kidney',title:'Работа нефрона',dur:9,note:'За сутки около 170–180 л первичной мочи превращается в 1–2 л конечной.',
phases:[[0,'Фильтрация','В клубочке под давлением вода и мелкие молекулы переходят в капсулу. Клетки крови и крупные белки остаются.'],[.25,'Проксимальный каналец','Возвращаются в кровь вся глюкоза (в норме), аминокислоты, около двух третей воды и натрия.'],[.5,'Петля Генле','Нисходящая часть пропускает воду, восходящая выводит соли. Так моча может концентрироваться.'],[.72,'Дистальный каналец и трубочка','Тонкая регулировка: АДГ увеличивает всасывание воды, альдостерон задерживает Na⁺ и выводит K⁺. Сюда же секретируются H⁺ и K⁺.']],
draw(t){const P=[[75,70],[110,45],[140,85],[170,55],[180,100],[180,250],[210,270],[235,250],[235,70],[265,55],[300,80],[300,295]];
let s=poly(P,'#8a7b4f',20)+`<path d="M82 40A38 38 0 1 0 82 100" fill="none" stroke="#c9b776" stroke-width="7"/>`+poly([[0,35],[45,55],[70,80],[45,90],[40,65],[75,55],[55,100],[0,110]],RED,6);
s+=flow(P,t,11,4.5,'#ffe89a',1)+flow([[0,35],[45,55],[70,80]],t,3,5,RED,3);
const up=(x,y,c,n)=>flow([[x,y],[x-45,y+10]],t,3,4,c,8)+tx(x-50,y+30,n,`text-anchor="middle" fill="${c}"`);
if(t<.25)s+=flow([[50,70],[100,55]],t,4,4,'#8fe3ff',6);
if(t>=.25&&t<.5)s+=up(135,100,GRN,'вода, Na⁺, глюкоза');
if(t>=.5&&t<.72)s+=up(178,185,'#8fe3ff','вода')+flow([[235,160],[275,165]],t,3,4,'#fff',8)+tx(278,170,'соли');
if(t>=.72)s+=flow([[300,170],[340,170]],t,3,4,'#8fe3ff',8)+tx(318,198,'вода','text-anchor="middle"')+flow([[350,100],[290,60]],t,3,4,'#b98cf0',8)+tx(318,35,'H⁺, K⁺','text-anchor="middle"');
return s+tx(5,135,'клубочек','class="s"')+tx(205,300,'петля Генле','text-anchor="middle" class="s"')+tx(312,295,'моча','class="s"')},
quiz:[['О чём говорит глюкоза в моче?','Чаще всего о высоком сахаре крови: канальцы не успевают вернуть всю глюкозу.']]},

{id:'reflex',title:'Коленный рефлекс',dur:6,note:'Самая простая рефлекторная дуга: два нейрона, один синапс.',
phases:[[0,'Удар молоточком','Удар по связке надколенника растягивает четырёхглавую мышцу, рецепторы в ней возбуждаются.'],[.2,'Чувствительный путь','Импульс идёт по чувствительному нейрону в спинной мозг.'],[.48,'Спинной мозг','Переключение прямо на двигательный нейрон.'],[.6,'Двигательный путь','Импульс возвращается к той же мышце.'],[.8,'Ответ','Мышца сокращается, голень разгибается.']],
draw(t){const K=[205,215],a=Math.sin(Math.PI*seg(t,.8,1))*.8,f=[K[0]+Math.sin(a)*85,K[1]+Math.cos(a)*85];
const inP=[[140,200],[90,120],[80,60],[255,55]],outP=[[255,70],[150,110],[130,190]];
let s=box(235,20,110,80,'#3c5148')+tx(290,118,'спинной мозг','text-anchor="middle"');
s+=line(60,215,...K,'#d9d2c0',20)+line(...K,...f,'#d9d2c0',17)+line(75,197,190,197,RED,t>=.8?28:20)+dot(...K,13,'#efe9da');
s+=poly(inP,BLUE)+poly(outP,RED)+dot(255,55,7,BLUE)+dot(255,70,9,RED)+tx(20,45,'чувствительный','fill="'+BLUE+'"')+tx(150,135,'двигательный','fill="'+RED+'"');
const h=Math.sin(Math.PI*seg(t,0,.18));s+=line(300-h*65,200,335-h*65,170,'#aaa',5)+box(288-h*65,192,22,18,'#666');
if(t>=.2&&t<.48)s+=dot(...along(inP,seg(t,.2,.48)),9,YEL);
if(t>=.48&&t<.6)s+=dot(255,63,14,YEL,.8);
if(t>=.6&&t<.8)s+=dot(...along(outP,seg(t,.6,.8)),9,YEL);
return s+tx(8,240,'четырёхглавая мышца','class="s"')},
quiz:[['Назовите звенья рефлекторной дуги.','Рецептор, чувствительный путь, центр, двигательный путь, исполнительный орган.']]}
];

/* окно */
const st=el('style',document.head);st.textContent=`#phys{position:fixed;inset:0;z-index:125;background:var(--bg);overflow:auto;padding:0 max(10px,calc(50% - 280px)) 30px}#phys[hidden]{display:none}
.ph-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0}.ph-head h2{font-size:17px}
.ph-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px;position:sticky;top:0;background:var(--bg);z-index:2}.ph-chips button,.ph-row button{flex-shrink:0;min-height:38px}
#phys .on{background:var(--accent);color:#06130f;font-weight:700}
#phys svg{display:block;width:100%;max-height:56vh;background:#0c1512;border:1px solid var(--border);border-radius:10px}#phys svg text{fill:#edf5f0;font-size:12px}#phys svg text.s{font-size:10.5px;fill:#a9bdb3}#phys svg text.w{font-weight:700;font-size:15px}#phys svg text[fill]{font-weight:700}
.ph-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0}.ph-row input{flex:1;min-width:120px}
.ph-text{background:var(--panel2);border:1px solid var(--border);border-radius:10px;padding:12px;line-height:1.5;font-size:14px;min-height:112px}.ph-text b{color:var(--accent2);display:block}
#phys details{margin:8px 0;font-size:14px}#phys summary{cursor:pointer;color:var(--accent2)}#phys .note{color:var(--muted);font-size:12px;margin:8px 0}
.view-controls .phys-open{flex-shrink:0;background:transparent;border:1px solid var(--accent);border-radius:7px;color:var(--accent2);font-weight:700;font-size:12px;padding:6px 10px;cursor:pointer}`;
const root=el('div',document.body);root.id='phys';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Физиология');
const head=el('div',root,'ph-head');el('h2',head,null,'Физиология в движении');const close=el('button',head,'ctrl-btn','✕ К атласу');
const chips=el('div',root,'ph-chips'),stage=el('div',root);
const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 360 312');svg.setAttribute('role','img');stage.appendChild(svg);
const ctr=el('div',stage,'ph-row'),prev=el('button',ctr,'ctrl-btn','⏮'),play=el('button',ctr,'ctrl-btn'),next=el('button',ctr,'ctrl-btn','⏭'),speed=el('button',ctr,'ctrl-btn'),range=el('input',ctr);
range.type='range';range.min=0;range.max=1000;range.setAttribute('aria-label','Ход процесса');prev.setAttribute('aria-label','Предыдущий этап');next.setAttribute('aria-label','Следующий этап');
const text=el('div',stage,'ph-text');text.setAttribute('aria-live','polite');const tb=el('b',text),tp=el('span',text),note=el('p',stage,'note'),quiz=el('div',stage);
let cur=S[0],t=0,playing=true,rate=1,last=0,ph=-1,raf=0;
const paint=()=>{svg.innerHTML=cur.draw(t);range.value=t*1000;let i=0;cur.phases.forEach((p,j)=>{if(t>=p[0])i=j});if(i!==ph){ph=i;tb.textContent=`${i+1} из ${cur.phases.length}. ${cur.phases[i][1]}`;tp.textContent=cur.phases[i][2]}};
const labels=()=>{play.textContent=playing?'❚❚ Пауза':'▶ Пуск';speed.textContent=`Скорость ×${rate}`};
const loop=now=>{if(root.hidden)return;if(playing&&last){t=(t+Math.min(.1,(now-last)/1000)*rate/(cur.dur*1.8))%1;paint()}last=now;raf=requestAnimationFrame(loop)};
const select=s=>{cur=s;t=0;ph=-1;svg.setAttribute('aria-label',s.title);note.textContent=s.note+' Схема упрощена.';quiz.textContent='';el('h4',quiz,null,'Проверь себя');for(const[q,a]of s.quiz){const d=el('details',quiz);el('summary',d,null,q);el('p',d,null,a)}[...chips.children].forEach((b,i)=>b.classList.toggle('on',S[i]===s));paint()};
S.forEach(s=>{el('button',chips,'ctrl-btn',s.title).onclick=()=>select(s)});
const jump=d=>{playing=false;const p=cur.phases,i=(ph+d+p.length)%p.length,end=p[i+1]?p[i+1][0]:1;t=p[i][0]+(end-p[i][0])*.6;paint();labels()};
play.onclick=()=>{playing=!playing;labels()};prev.onclick=()=>jump(-1);next.onclick=()=>jump(1);
speed.onclick=()=>{rate=rate===1?2:rate===2?.5:1;labels()};range.oninput=()=>{playing=false;t=Math.min(.999,range.value/1000);paint();labels()};
const open=()=>{root.hidden=false;playing=!matchMedia('(prefers-reduced-motion: reduce)').matches;labels();select(cur);last=0;cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)};
close.onclick=()=>{root.hidden=true};
const bar=$('.view-controls'),btn=el('button',null,'phys-open','❤ Физиология');bar.prepend(btn);btn.onclick=e=>{e.stopPropagation();open()};

/* кнопка «Назад»: закрывает то, что открыто, по одному */
const shown=e=>e&&!e.hidden&&e.offsetParent!==null;
const mobile=()=>innerWidth<=960;
const layers=()=>{const L=[],add=(on,f)=>on&&L.push(f),click=id=>()=>document.getElementById(id).click();
add($('#hello'),()=>$('#hello button').click());
add(!root.hidden,()=>close.click());
add($('#med')&&!$('#med').hidden,click('medClose'));
add(mobile()&&$('#leftPanel')&&!$('#leftPanel').classList.contains('collapsed'),click('collapseLeftBtn'));
add(mobile()&&$('#rightPanel')&&!$('#rightPanel').classList.contains('collapsed'),click('collapseRightBtn'));
add($('#searchResults.active'),()=>$('#searchResults').classList.remove('active'));
add($('#atlasMenu.active'),()=>$('#atlasMenu').classList.remove('active'));
add($('#fdi')&&!$('#fdi').hidden,()=>{$('#fdi').hidden=true});
add(shown($('#dq')),click('btnQuiz'));
add($('#quizBar')&&!$('#quizBar').hidden,click('qClose'));
add(shown($('#detailBack')),click('detailBack'));
add($('.info-card')&&!$('.info-card').classList.contains('empty'),click('btnResetSelection'));
return L};
let depth=(history.state&&history.state.atlas)||0,draining=false,warned=0;
const sync=()=>{if(draining)return;const want=layers().length+1;while(depth<want)history.pushState({atlas:++depth},'')};
/* записи в историю добавляем только после касания: иначе браузер их пропускает */
for(const ev of['click','pointerup','keyup','change'])addEventListener(ev,()=>setTimeout(sync,60),true);
addEventListener('popstate',e=>{const d=(e.state&&e.state.atlas)||0;if(d>=depth){depth=d;return}depth=d;const top=layers()[0];
if(top){draining=false;top();return}
if(depth>0){draining=true;history.back();return}
draining=false;const n=document.getElementById('toast');if(n){n.textContent='Нажмите «Назад» ещё раз, чтобы выйти';n.hidden=false;clearTimeout(warned);warned=setTimeout(()=>{n.hidden=true;n.textContent=''},2500)}});
})();
