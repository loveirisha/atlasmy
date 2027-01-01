/* Раздел «Практика»: стоматология */
;(()=>{
const api=window.PR,{el,btn,store,rnd,pick,mix,num}=api,G='Стоматология';
el('style',document.head).textContent=`
#tr .st-q{margin:10px 0 4px;font-size:12px;opacity:.7}
#tr .st-teeth{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}
#tr .st-teeth button{padding:6px 0;min-height:48px;border-radius:9px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:12px;line-height:1.3;cursor:pointer}
#tr .st-teeth button b{display:block;font-size:13px;min-height:17px}
#tr .st-row{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
#tr .st-row button{flex:1;margin:0;text-align:center;width:auto}
#tr .st-brush{animation:stBrush .5s ease-in-out infinite alternate}
@keyframes stBrush{from{transform:translate(-3px,0)}to{transform:translate(3px,0)}}
body.detail-mode #trBar{background:var(--bg)}
body.tr-bite .detail-bar,body.tr-bite #fdi{display:none!important}
body.tr-bite #trBar{max-height:46vh}
@media(max-height:700px){body.tr-bite #trBar svg{height:9vh!important}}
#trMarks{position:absolute;inset:0;pointer-events:none;z-index:4;overflow:hidden}
#trMarks i{position:absolute;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid #ffd34d;background:rgba(255,211,77,.35);box-shadow:0 0 10px 3px rgba(255,190,40,.9)}
#tools.tr-game .tl,#tools.tr-game .ti,#tools.tr-game .tn,#tools .trg{display:none}
#tools.tr-game .trg{display:block;padding:10px 12px 14px;border-top:1px solid var(--border);max-height:55%;overflow:auto}
#tools .trg p{margin:0 0 8px;font-size:14px}
#tools .trg .o{display:grid;gap:6px}
#tools .trg button{padding:10px;border-radius:10px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:13px;text-align:left;cursor:pointer}
#tools .trg button.ok{border-color:#4fd1a5;background:rgba(79,209,165,.25)}
#tools .trg button.bad{border-color:#e4584f;background:rgba(228,88,79,.25)}
#tools .trg .n{margin-top:8px;width:100%;text-align:center}
`;
const svg=(box,inner,vb,label='Схема')=>{const d=el('div',box);d.innerHTML=`<svg class="tr-draw" viewBox="${vb}" role="img" aria-label="${label}">${inner}</svg>`;return d.firstChild};
const note=(box,t)=>el('p',box,'tr-note',t);
const chips=(box,items,cur,fn)=>{const r=el('div',box);const bs=items.map((t,i)=>btn(r,t,()=>{bs.forEach((b,j)=>b.classList.toggle('on',i===j));fn(i)},'tr-chip'));bs[cur]?.classList.add('on');return r};
const quiz=(box,make)=>{const area=el('div',box),name=document.querySelector('#tr h2').textContent.replace(/^\S+\s/,''),score=el('p',box,'tr-note',window.PROG.line(name));
 const next=()=>{area.textContent='';const q=make();el('p',area,null,q.q).style.fontWeight='600';q.fig&&q.fig(area);const list=el('div',area);let done=false;
  for(const o of mix(q.opts)){const b=btn(list,o,()=>{if(done)return;done=true;const good=o===q.opts[0];window.PROG.add(name,good);window.atlasMiss?.(good,{src:name,q:q.q,a:q.opts[0],w:q.opts.slice(1),why:q.why,fig:q.f});
    for(const x of list.children)if(x.textContent===q.opts[0])x.classList.add('ok');if(!good)b.classList.add('bad');
    q.why&&el('p',area,null,q.why);score.textContent=window.PROG.line(name);btn(area,'Дальше ›',next)})}};next()};

/* ---------- 1. зубная карта и КПУ ---------- */
const QUAD=[['Верхняя правая (1)',[18,17,16,15,14,13,12,11]],['Верхняя левая (2)',[21,22,23,24,25,26,27,28]],['Нижняя правая (4)',[48,47,46,45,44,43,42,41]],['Нижняя левая (3)',[31,32,33,34,35,36,37,38]]];
const ALL=QUAD.flatMap(q=>q[1]);
const MARK=[['','здоров','',null],['С','кариес','#e4584f','k'],['Р','пульпит','#d9468c','k'],['Pt','периодонтит','#9b5de5','k'],['R','корень','#a0522d','k'],['П','пломба','#4f8fe4','p'],['К','коронка','#d8a21b','p'],['О','отсутствует','#6b7a75','u'],['И','искусственный зуб','#2a9d8f','u']];
const count=ch=>{const r={k:0,p:0,u:0};for(const f of ALL){const m=MARK.find(x=>x[0]===(ch[f]||''));if(m&&m[3])r[m[3]]++}return r};
api.page(G,'chart','🗂 Зубная карта и КПУ','Отметьте состояние зубов, индекс посчитается сам',box=>{
 let mode=0,ch=store.get('stChart',{}),task=null,pen=1;const top=el('div',box),area=el('div',box);
 chips(top,['Своя карта','Задание'],0,i=>{mode=i;task=null;draw()});
 const newTask=()=>{const t={};for(const f of mix(ALL).slice(0,5+rnd(3)))t[f]=pick([1,2,3,4,5,5,6,7]);const o={};for(const f in t)o[f]=MARK[t[f]][0];return{want:o,got:{}}};
 const draw=()=>{area.textContent='';if(mode&&!task)task=newTask();const data=mode?task.got:ch;
  if(mode){const c=el('div',area,'tr-card');el('p',c,null,'Внесите в карту:').style.fontWeight='600';
   for(const f of ALL)if(task.want[f])el('p',c,null,`зуб ${f} — ${MARK.find(m=>m[0]===task.want[f])[1]}`).style.margin='2px 0'}
  el('p',area,'st-q','Выберите обозначение, потом нажимайте на зубы:');
  const pens=el('div',area);MARK.forEach((m,i)=>{const b=btn(pens,(m[0]?m[0]+' — ':'')+m[1],()=>{pen=i;[...pens.children].forEach((x,j)=>x.classList.toggle('on',i===j))},'tr-chip');if(i===pen)b.classList.add('on')});
  let out;const cells={};
  for(const [name,list] of QUAD){el('p',area,'st-q',name);const g=el('div',area,'st-teeth');
   for(const f of list){const b=btn(g,'',()=>{if(pen)data[f]=MARK[pen][0];else delete data[f];mode||store.set('stChart',ch);paint(f);stat()},'');cells[f]=b}}
  const paint=f=>{const b=cells[f],m=MARK.find(x=>x[0]===(data[f]||''));b.textContent='';el('span',b,null,f);el('b',b,null,m[0]);b.style.background=m[0]?m[2]:'';b.style.color=m[0]?'#fff':''};
  ALL.forEach(paint);
  if(!mode){out=el('div',area,'tr-card');btn(area,'Очистить карту',()=>{ch={};store.set('stChart',ch);draw()})}
  const stat=()=>{if(mode)return;const r=count(data);out.textContent='';el('p',out,null,`К = ${r.k} · П = ${r.p} · У = ${r.u}`);el('p',out,null,`КПУ = ${r.k+r.p+r.u}`).style.fontSize='22px'};
  stat();
  if(mode){const res=el('div',area),want=count(task.want),sum=want.k+want.p+want.u;
   el('p',area,'st-q','Когда заполните, выберите КПУ:');const row=el('div',area,'st-row');
   for(const v of mix([sum,sum+1,sum-1,sum+2]))btn(row,String(v),()=>{const bad=ALL.filter(f=>(task.got[f]||'')!==(task.want[f]||''));res.textContent='';if(!task.counted){task.counted=true;window.PROG.add('Зубная карта и КПУ',!bad.length&&v===sum)}
     el('p',res,null,(bad.length?`Карта: ошибки в зубах ${bad.join(', ')}. `:'Карта заполнена верно. ')+(v===sum?'КПУ верный.':`КПУ = ${sum} (К ${want.k}, П ${want.p}, У ${want.u}).`))});
   area.append(res);btn(area,'Новое задание',()=>{task=null;draw()})}
  note(area,'Обозначения как в карте формы 043/у. К: С, Р, Pt, R; П: пломба и коронка (если поставлена из-за кариеса); У: О и И. Уточняйте правила у преподавателя.')};
 draw()});

/* ---------- 2. нумерация FDI и поверхности ---------- */
const NAMES=['','центральный резец','латеральный резец','клык','первый премоляр','второй премоляр','первый моляр','второй моляр','третий моляр'];
const SURF=[['vest','вестибулярная'],['oral','нёбная (язычная)'],['mes','мезиальная'],['dist','дистальная'],['occ','жевательная / режущий край']];
const archFig=f=>area=>{let h='';const W=18.4;
 QUAD.forEach(([n,list],qi)=>list.forEach(t=>{const right=qi===0||qi===2,up=qi<2,p=t%10,x=right?160-p*W:160+(p-1)*W,y=up?42+(p-1)**2*.34:112-(p-1)**2*.34,on=t===f;
  h+=`<rect x="${x+1}" y="${y-13}" width="${W-2}" height="26" rx="${p<3?4:7}" fill="${on?'#14ff80':'#f1ede0'}" stroke="${on?'#fff':'#8a9a94'}" stroke-width="${on?2.5:1}"/>`}));
 h+='<line x1="160" y1="14" x2="160" y2="150" stroke="#8a9a94" stroke-dasharray="4 4"/><text x="8" y="14" font-size="10" fill="currentColor">правая сторона пациента</text><text x="312" y="14" font-size="10" fill="currentColor" text-anchor="end">левая</text><text x="8" y="164" font-size="10" fill="currentColor">сверху — верхняя челюсть, снизу — нижняя</text>';
 svg(area,h,'0 0 320 170','Зубная дуга с подсвеченным зубом')};
const toothMap=(t,key)=>area=>{const q=t/10|0,right=q===1||q===4,up=q<3;
 const zone={top:up?'vest':'oral',bottom:up?'oral':'vest',left:right?'dist':'mes',right:right?'mes':'dist',mid:'occ'};
 const P={top:'M70 20H250L205 60H115Z',bottom:'M115 130H205L250 170H70Z',left:'M70 20L115 60V130L70 170Z',right:'M250 20V170L205 130V60Z',mid:'M115 60H205V130H115Z'};
 let h=Object.entries(P).map(([k,d])=>`<path d="${d}" fill="${zone[k]===key?'#14ff80':'#f1ede0'}" stroke="#5c6b66" stroke-width="2"/>`).join('');
 h+=`<text x="160" y="13" font-size="11" fill="currentColor" text-anchor="middle">${up?'к губе и щеке':'к нёбу / языку'}</text><text x="160" y="186" font-size="11" fill="currentColor" text-anchor="middle">${up?'к нёбу':'к губе и щеке'}</text><text x="${right?262:58}" y="98" font-size="11" fill="currentColor" text-anchor="${right?'start':'end'}">средняя</text><text x="${right?262:58}" y="111" font-size="11" fill="currentColor" text-anchor="${right?'start':'end'}">линия</text>`;
 svg(area,h,'0 0 320 192','Поверхности зуба')};
const toothName=t=>`${(t/10|0)<3?'верхний':'нижний'} ${[1,4].includes(t/10|0)?'правый':'левый'} ${NAMES[t%10]}`;
api.page(G,'fdi','🔢 Тренажёр: номер и поверхность','FDI и пять поверхностей зуба',box=>{
 let mode=0;const top=el('div',box),area=el('div',box);
 const run=()=>{area.textContent='';quiz(area,()=>{const t=pick(ALL);
  if(mode===0){const other=mix(ALL.filter(x=>x!==t&&(x%10===t%10||(x/10|0)===(t/10|0)))).slice(0,3);return{q:'Какой номер у подсвеченного зуба по FDI?',opts:[String(t),...other.map(String)],fig:archFig(t),why:`${t} — ${toothName(t)}.`,f:['arch',t]}}
  if(mode===1){const other=mix(ALL.filter(x=>x!==t&&(x%10===t%10||(x/10|0)===(t/10|0)))).slice(0,3);return{q:`Зуб ${t} — это…`,opts:[toothName(t),...other.map(toothName)]}}
  const s=pick(SURF);return{q:`Зуб ${t}. Какая поверхность подсвечена?`,opts:[s[1],...mix(SURF.filter(x=>x!==s)).slice(0,3).map(x=>x[1])],fig:toothMap(t,s[0]),f:['tooth',t,s[0]],why:'Мезиальная смотрит к средней линии, дистальная — от неё.'}})};
 chips(top,['Номер','Название','Поверхность'],0,i=>{mode=i;run()});run()});

/* ---------- 3. стадии кариеса ---------- */
const STAGE=[
['Здоровый зуб','Эмаль гладкая и блестящая.','Жалоб нет.','Профилактика: гигиена, фтор.'],
['Кариес в стадии пятна','Меловое матовое пятно, дефекта ещё нет. Окрашивается 2% метиленовым синим.','Жалоб обычно нет.','Реминерализация, гигиена.'],
['Поверхностный кариес','Дефект в пределах эмали.','Кратковременная боль от сладкого и кислого.','Пломба или сошлифовывание с реминерализацией.'],
['Средний кариес','Полость в эмали и наружных слоях дентина.','Боль от сладкого или холодного, быстро проходит; может не беспокоить.','Препарирование и пломба.'],
['Глубокий кариес','Полость доходит до околопульпарного дентина.','Боль от холодного и пищи, проходит после устранения раздражителя.','Препарирование, лечебная прокладка, пломба.'],
['Пульпит','Воспаление пульпы.','Самопроизвольная приступообразная боль, ночью сильнее, долго не проходит.','Лечение пульпы, чаще эндодонтическое.'],
['Периодонтит','Воспаление тканей у верхушки корня.','Боль при накусывании, ощущение «выросшего» зуба.','Лечение каналов; иногда удаление.']];
const caries=i=>{const dentin='#f0d9a8',enamel='#fbfaf4';
 let h=`<path d="M40 252H280" stroke="#d98a8a" stroke-width="0"/><rect x="30" y="170" width="260" height="120" rx="10" fill="#e8c9a0" opacity=".55"/><path d="M30 170Q96 152 112 170L120 182M290 170Q224 152 208 170L200 182" fill="none" stroke="#e08080" stroke-width="12" stroke-linecap="round"/>
<path d="M92 70Q90 40 116 34Q140 30 160 48Q180 30 204 34Q230 40 228 70Q228 120 208 162Q214 230 196 272Q184 286 180 260Q176 214 160 200Q144 214 140 260Q136 286 124 272Q106 230 112 162Q92 120 92 70Z" fill="${dentin}" stroke="#a99" stroke-width="1.5"/>
<path d="M92 70Q90 40 116 34Q140 30 160 48Q180 30 204 34Q230 40 228 70Q228 120 208 162L200 158Q208 112 204 84Q200 66 184 62Q170 62 160 74Q150 62 136 62Q120 66 116 84Q112 112 120 158L112 162Q92 120 92 70Z" fill="${enamel}" stroke="#b9b4a0"/>
<path d="M136 104Q150 122 160 108Q170 122 184 104Q190 140 174 158Q180 200 190 264L184 266Q170 200 160 184Q150 200 136 266L130 264Q140 200 146 158Q130 140 136 104Z" fill="${i>=5?'#d9303a':'#e8807a'}"/>`;
 const hole=(d,c)=>h+=`<path d="${d}" fill="${c}"/>`;
 if(i===1)h+='<ellipse cx="208" cy="60" rx="10" ry="15" transform="rotate(-30 208 60)" fill="#fff" stroke="#c9b27a" stroke-width="2" stroke-dasharray="3 2"/>';
 if(i===2)hole('M197 37Q215 36 224 56Q208 62 196 52Z','#7a5230');
 if(i===3)hole('M190 36Q220 36 227 66Q210 84 192 74Q182 56 190 36Z','#6b4423');
 if(i===4)hole('M184 38Q222 36 228 72Q210 108 184 106Q170 76 184 38Z','#5a371c');
 if(i>=5)hole('M180 40Q224 36 228 76Q212 112 182 118Q168 110 172 96Q166 66 180 40Z','#4a2c15');
 if(i===6)h+='<circle cx="190" cy="274" r="20" fill="#e0453a" opacity=".8"/><circle cx="130" cy="272" r="11" fill="#e0453a" opacity=".65"/>';
 h+='<g font-size="11" fill="currentColor"><text x="6" y="44">эмаль</text><text x="6" y="100">дентин</text><text x="6" y="140">пульпа</text><text x="6" y="224">кость</text></g><g stroke="#8a9a94"><path d="M40 42H94M42 98H118M40 136H144M32 222H126"/></g>';return h};
api.page(G,'stages','🦠 От кариеса до периодонтита','Стадии поражения зуба с анимацией',box=>{
 let i=0,t;const fig=el('div',box),card=el('div',box,'tr-card');
 const draw=()=>{fig.textContent='';svg(fig,caries(i),'0 0 320 300',STAGE[i][0]);card.textContent='';const [n,see,pain,cure]=STAGE[i];el('p',card,null,`${i+1} из ${STAGE.length}. ${n}`).style.fontWeight='600';el('p',card,null,see);el('p',card,null,'Жалобы: '+pain);el('p',card,null,'Лечение: '+cure)};
 const row=el('div',box,'st-row');const stop=()=>{clearInterval(t);t=null;play.textContent='▶ Показать по порядку'};api.onLeave(stop);
 btn(row,'‹ Назад',()=>{stop();i=(i+STAGE.length-1)%STAGE.length;draw()});btn(row,'Дальше ›',()=>{stop();i=(i+1)%STAGE.length;draw()});
 const play=btn(box,'▶ Показать по порядку',()=>{if(t)return stop();i=0;draw();play.textContent='❚❚ Стоп';t=setInterval(()=>{if(i>=STAGE.length-1)return stop();i++;draw()},2600)});
 note(box,'Схема упрощённая: настоящий очаг чаще начинается в фиссурах или на контактных поверхностях.');draw()});

/* ---------- 4. классы Блэка ---------- */
const BLACK=[['I класс','Фиссуры и естественные ямки: жевательная поверхность моляров и премоляров, слепые ямки.'],['II класс','Контактные поверхности моляров и премоляров.'],['III класс','Контактные поверхности резцов и клыков, режущий край цел.'],['IV класс','Контактные поверхности резцов и клыков с разрушением угла или режущего края.'],['V класс','Пришеечная область любых зубов.'],['VI класс','']];
BLACK[5][1]='Режущие края резцов и вершины бугров (класс добавлен позже).';
const C='fill="#8a3b1d" stroke="#e4584f" stroke-width="2"',T='fill="#f1ede0" stroke="#8a9a94" stroke-width="2"';
const molarTop=`<path d="M40 40Q60 22 100 30Q140 22 160 40Q176 90 160 140Q140 158 100 150Q60 158 40 140Q24 90 40 40Z" ${T}/><path d="M100 48V132M58 90H142M76 62L100 90L124 62M76 118L100 90L124 118" fill="none" stroke="#b9b09a" stroke-width="3"/>`;
const molarSide=`<path d="M62 40Q80 20 100 40Q120 20 138 40Q150 80 136 108Q140 150 126 168Q114 172 112 140Q100 118 88 140Q86 172 74 168Q60 150 64 108Q50 80 62 40Z" ${T}/>`;
const incisor=`<path d="M68 18Q100 12 132 18Q136 70 122 104Q112 160 100 172Q88 160 78 104Q64 70 68 18Z" ${T}/><path d="M76 102Q100 112 124 102" fill="none" stroke="#b9b09a" stroke-width="2"/>`;
const FIG=[
 [molarTop+`<path d="M92 56L108 56L106 82L134 84L134 96L108 98L108 126L92 126L92 98L66 96L66 84L94 82Z" ${C}/>`,'моляр, вид сверху'],
 [molarSide+`<path d="M138 40Q150 74 141 96Q120 92 118 66Q122 46 138 40Z" ${C}/>`,'моляр, вид сбоку'],
 [incisor+`<ellipse cx="124" cy="56" rx="10" ry="18" ${C}/>`,'резец спереди'],
 [incisor+`<path d="M100 15Q118 14 132 18Q134 40 133 58Q108 46 100 15Z" ${C}/>`,'резец спереди'],
 [incisor+`<path d="M76 90Q100 100 124 90Q123 98 121 104Q100 116 79 104Z" ${C}/>`,'зуб спереди, у десны'],
 [molarSide+`<path d="M68 35Q80 22 93 34Q82 46 68 35ZM108 34Q120 22 132 35Q120 46 108 34Z" ${C}/>`,'моляр, вид сбоку']];
const blackFig=i=>area=>{svg(area,FIG[i][0]+`<text x="6" y="182" font-size="11" fill="currentColor">${FIG[i][1]}</text>`,'0 0 200 188','Кариозная полость').style.maxWidth='300px'};
api.page(G,'black','🕳 Классы полостей по Блэку','Схемы и проверка себя',box=>{
 const top=el('div',box),area=el('div',box);
 const learn=()=>{area.textContent='';BLACK.forEach(([n,t],i)=>{const c=el('div',area,'tr-card');el('p',c,null,n).style.fontWeight='600';blackFig(i)(c);el('p',c,null,t)})};
 const test=()=>{area.textContent='';quiz(area,()=>{const i=rnd(6);return{q:'Какой это класс?',opts:[BLACK[i][0],...mix(BLACK.filter((x,j)=>j!==i)).slice(0,3).map(x=>x[0])],fig:blackFig(i),f:['black',i],why:BLACK[i][1]}})};
 chips(top,['Учить','Проверить себя'],0,i=>i?test():learn());learn()});

/* ---------- 5. гигиена ---------- */
const BASS=['Щётку приставить к десне под углом 45°, щетинки направить в десневую борозду.','Короткими вибрирующими движениями «на месте» обработать 2–3 зуба, около 10 раз.','Провести щёткой от десны к краю зуба — выметающее движение.','Перейти к следующим зубам. Порядок: снаружи, изнутри, затем жевательные поверхности.','Внутреннюю сторону передних зубов чистить, поставив щётку вертикально.','Почистить язык. Всего не меньше 2 минут, утром и вечером.'];
const bassFig=i=>{const tooth='<path d="M96 40Q130 26 164 40Q172 92 156 128Q152 190 138 196Q126 196 124 150Q116 196 104 190Q96 160 100 128Q88 90 96 40Z" fill="#f1ede0" stroke="#8a9a94" stroke-width="2"/><path d="M40 196V136Q76 122 100 130L106 196Z" fill="#e08a8a"/>';
 const ang=[-45,-45,-8,-45,-90,0][i];
 const brush=`<g transform="translate(96 ${i===2?92:128}) rotate(${-ang-90+90})"><g class="${i===1||i===3||i===4?'st-brush':''}" transform="rotate(0)"><rect x="-74" y="-12" width="44" height="24" rx="5" fill="#4fb98f"/><path d="M-30 -9H-2M-30 -3H-2M-30 3H-2M-30 9H-2" stroke="#cfd8d5" stroke-width="3"/><rect x="-140" y="-5" width="70" height="10" rx="5" fill="#4fb98f"/></g></g>`;
 if(i===5)return '<ellipse cx="160" cy="112" rx="92" ry="74" fill="#e08a8a"/><path d="M160 60V164" stroke="#c46a6a" stroke-width="3"/><g class="st-brush"><rect x="112" y="92" width="96" height="26" rx="10" fill="#4fb98f"/><rect x="208" y="98" width="90" height="13" rx="6" fill="#4fb98f"/></g>';
 return tooth+brush+(i<2?'<text x="6" y="24" font-size="14" fill="currentColor">45°</text>':'')+(i===2?'<path d="M62 150V60M52 74L62 58L72 74" stroke="#ffd34d" stroke-width="4" fill="none"/>':'')};
const HYG=[
 {t:'Фёдорова–Володкиной',teeth:['43','42','41','31','32','33'],vals:[1,2,3,4,5],parts:[''],
  how:'Окрашивают губную поверхность шести нижних передних зубов раствором Шиллера–Писарева. 1 — не окрашен, 2 — ¼ поверхности, 3 — ½, 4 — ¾, 5 — вся. Индекс = сумма / 6.',
  calc:s=>s[0]/6,grade:v=>v<=1.5?'хорошая':v<=2?'удовлетворительная':v<=2.5?'неудовлетворительная':v<=3.4?'плохая':'очень плохая'},
 {t:'OHI-S (Грина–Вермиллиона)',teeth:['16','11','26','36','31','46'],vals:[0,1,2,3],parts:['Налёт (DI-S)','Камень (CI-S)'],
  how:'Осматривают 16, 11, 26, 31 с губной (щёчной) стороны и 36, 46 с язычной. 0 — нет, 1 — до ⅓ коронки, 2 — до ⅔, 3 — больше ⅔. OHI-S = среднее по налёту + среднее по камню.',
  calc:s=>(s[0]+s[1])/6,grade:v=>v<=1.2?'хорошая':v<=3?'удовлетворительная':'плохая'}];
api.page(G,'hyg','🪥 Гигиена','Метод Басса и расчёт индексов',box=>{
 const top=el('div',box),area=el('div',box);
 const bass=()=>{area.textContent='';let i=0;const d=el('div',area);const draw=()=>{d.textContent='';svg(d,bassFig(i),'0 0 320 210','Метод Басса, шаг '+(i+1));el('p',d,null,`Шаг ${i+1} из ${BASS.length}. ${BASS[i]}`)};
  const row=el('div',area,'st-row');btn(row,'‹ Назад',()=>{i=(i+BASS.length-1)%BASS.length;draw()});btn(row,'Дальше ›',()=>{i=(i+1)%BASS.length;draw()});draw()};
 const index=k=>{area.textContent='';const x=HYG[k],v=x.parts.map(()=>x.teeth.map(()=>x.vals[0]));el('p',area,null,x.how);
  el('p',area,'st-q','Нажимайте на зуб, чтобы менять балл:');let out;
  const show=()=>{const s=v.map(a=>a.reduce((p,q)=>p+q,0)),r=x.calc(s);out.textContent='';el('p',out,null,`${x.t}: ${num(r)}`).style.fontSize='20px';el('p',out,null,'Гигиена: '+x.grade(Math.round(r*10)/10))};
  x.parts.forEach((p,pi)=>{p&&el('p',area,'st-q',p);const g=el('div',area,'st-teeth');g.style.gridTemplateColumns='repeat(6,minmax(0,1fr))';
   x.teeth.forEach((t,ti)=>{const b=btn(g,'',()=>{v[pi][ti]=x.vals[(x.vals.indexOf(v[pi][ti])+1)%x.vals.length];paint();show()},'');const paint=()=>{b.textContent='';el('span',b,null,t);el('b',b,null,v[pi][ti])};paint()})});
  out=el('div',area,'tr-card');show()};
 chips(top,['Метод Басса','Фёдорова–Володкиной','OHI-S'],0,i=>i?index(i-1):bass());bass()});

/* ---------- 6. инструменты ---------- */
/* инструменты открываются из «3D» и при закрытии возвращают туда же */
const leave=()=>{if(document.body.classList.contains('quiz'))document.getElementById('qClose').click();api.endModel()};
const openTools=async which=>{let mod;try{mod=await window.atlasTools()}catch(e){alert('Не удалось открыть инструменты. Проверьте интернет и обновите страницу.');throw e}
 api.close();leave();mod.open(which);const root=document.getElementById('tools');root.classList.remove('tr-game');
 if(!root.dataset.from3d){root.dataset.from3d=1;root.querySelector('#toolsClose').addEventListener('click',()=>{root.classList.remove('tr-game');api.show('home3d')})}
 return[mod,root]};
const toolQuiz=async()=>{if(!window.atlasTools)return;const [mod,root]=await openTools('dent');
 const all=mod._test.CAT.filter(t=>t.dep==='dent');let panel=root.querySelector('.trg');
 if(!panel)panel=el('div',root.querySelector('.tm'),'trg');
 root.classList.add('tr-game');root.querySelector('h2').textContent='Угадай инструмент';let last=-1;const score=()=>window.PROG.get('Угадай инструмент');
 const next=()=>{let i=rnd(all.length);if(i===last)i=(i+1)%all.length;last=i;mod._test.show(i);const t=all[i];panel.textContent='';
  el('p',panel,null,`Что это за инструмент? Верно: ${score().ok} из ${score().n}`);const list=el('div',panel,'o');let done=false;
  const same=mix(all.filter(x=>x!==t&&x.grp===t.grp)),rest=mix(all.filter(x=>x!==t&&x.grp!==t.grp)),opts=mix([t,...[...same,...rest].slice(0,3)]);
  for(const o of opts){const b=btn(list,o.name,()=>{if(done)return;done=true;window.PROG.add('Угадай инструмент',o===t);for(const c of list.children)if(c.textContent===t.name)c.classList.add('ok');if(o!==t)b.classList.add('bad');
    el('p',panel,null,`${t.use} Как узнать: ${t.look}`).style.margin='8px 0 0';btn(panel,'Дальше ›',next,'n');panel.scrollTop=panel.scrollHeight},'')}};
 setTimeout(next,60)};
const TRAY=[
['Осмотр',['Зеркало стоматологическое','Зонд стоматологический','Пинцет стоматологический']],
['Лечение кариеса',['Зеркало стоматологическое','Зонд стоматологический','Пинцет стоматологический','Экскаватор','Боры и наконечник','Гладилка-штопфер','Матрица и клинья','Копировальная бумага']],
['Эндодонтическое лечение',['Зеркало стоматологическое','Зонд стоматологический','Пинцет стоматологический','Эндодонтические файлы','Пульпоэкстрактор','Эндодонтический шприц','Бумажные штифты','Коффердам']],
['Удаление верхнего премоляра',['Карпульный шприц','Гладилка хирургическая','Щипцы S-образные','Ложка кюретажная','Зеркало стоматологическое','Пинцет стоматологический']],
['Удаление нижнего зуба мудрости',['Карпульный шприц','Гладилка хирургическая','Элеватор Леклюза','Щипцы клювовидные','Ложка кюретажная','Зеркало стоматологическое','Пинцет стоматологический']],
['Наложение швов',['Иглодержатель','Игла шовная','Пинцет хирургический','Ножницы']],
['Пародонтологический осмотр',['Зеркало стоматологическое','Зонд пародонтологический','Пинцет стоматологический']]];
const ITEMS=[...new Set(TRAY.flatMap(x=>x[1]))];
api.page(G,'tools','🧰 Лотки','Что положить на лоток',box=>{
 const top=el('div',box),area=el('div',box);
 const tray=k=>{area.textContent='';const [name,need]=TRAY[k],opts=mix([...need,...mix(ITEMS.filter(x=>!need.includes(x))).slice(0,5)]),sel=new Set;
  el('p',area,null,`Отметьте всё, что нужно: ${name.toLowerCase()}.`).style.fontWeight='600';
  const bs=opts.map(o=>{const b=btn(area,'☐ '+o,()=>{sel.has(o)?sel.delete(o):sel.add(o);b.textContent=(sel.has(o)?'☑ ':'☐ ')+o;b.classList.remove('ok','bad')});return b});
  const res=el('p',area);let counted=false;btn(area,'Проверить',()=>{bs.forEach((b,i)=>{const o=opts[i];b.classList.toggle('ok',need.includes(o));b.classList.toggle('bad',sel.has(o)&&!need.includes(o))});
    const miss=need.filter(x=>!sel.has(x)).length,extra=[...sel].filter(x=>!need.includes(x)).length;if(!counted){counted=true;window.PROG.add('Лотки',!miss&&!extra)}res.textContent=!miss&&!extra?'Всё верно.':`Забыто: ${miss}, лишнее: ${extra}. Зелёным — то, что нужно.`});
  note(area,'Состав лотков примерный: в разных клиниках он отличается.')};
 chips(top,TRAY.map(x=>x[0]),0,tray);tray(0)});

/* ---------- общее для 3D ---------- */
const ready=()=>window.atlas&&window.atlasLook;
const verts=id=>{const out=[];for(const m of window.atlas.meshesById.get(id)||[]){m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements,a=m.geometry.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);out.push([e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]])}}return out};
const ext=(V,k)=>V.reduce((r,v)=>[Math.min(r[0],v[k]),Math.max(r[1],v[k])],[1e9,-1e9]);
const near=(V,p)=>V.reduce((b,v)=>{const d=(v[0]-p[0])**2+(v[1]-p[1])**2+(v[2]-p[2])**2;return d<b[0]?[d,v]:b},[1e18,V[0]])[1];
const best=(V,f)=>V.reduce((b,v)=>f(v)>f(b)?v:b,V[0]);

/* ---------- 7. анестезия ---------- */
const AN=[
{n:'Инфильтрационная',where:'Под слизистую у переходной складки, в проекции верхушки корня.',zone:'Отдельные зубы: верхние у взрослых, любые у детей. Кость нижней челюсти плотная, там действует хуже.',nerve:[]},
{n:'Туберальная',where:'У бугра верхней челюсти, к задним верхним альвеолярным ветвям.',zone:'Верхние моляры, надкостница и слизистая со стороны щеки.',nerve:['posterior_superior_alveolar_artery']},
{n:'Инфраорбитальная',where:'У подглазничного отверстия.',zone:'Верхние резцы, клык и премоляры, кость и слизистая спереди; нижнее веко, крыло носа, верхняя губа.',nerve:[]},
{n:'Нёбная (палатинальная)',where:'У большого нёбного отверстия.',zone:'Слизистая твёрдого нёба от третьих моляров до клыка.',nerve:['greater_palatine_artery']},
{n:'Резцовая',where:'У резцового отверстия, позади верхних центральных резцов.',zone:'Слизистая переднего отдела нёба от клыка до клыка.',nerve:[]},
{n:'Мандибулярная',where:'У отверстия нижней челюсти на внутренней стороне ветви.',zone:'Нижние зубы этой стороны и кость, половина нижней губы и подбородка; обычно вместе с язычным нервом — передние ⅔ языка.',nerve:['inferior_alveolar_nerve','lingual_nerve']},
{n:'Торусальная (по Вейсбрему)',where:'В области нижнечелюстного валика, чуть выше и впереди отверстия.',zone:'Выключает сразу нижний альвеолярный, язычный и щёчный нервы.',nerve:['inferior_alveolar_nerve','lingual_nerve','buccal_nerve']},
{n:'Ментальная (подбородочная)',where:'У подбородочного отверстия, между корнями нижних премоляров.',zone:'Нижние премоляры, клык и резцы, губа и подбородок.',nerve:['mental_nerve']}];
const MAXB=['maxilla_r','maxilla_l','palatine_bone_r','palatine_bone_l'];
/* примерное положение точки по форме костей и ходу сосудов и нервов */
const anPoint=(i,side)=>{const mx=verts('maxilla_'+side),md=verts('mandible');if(!mx.length||!md.length)return null;
 const xr=ext(verts('maxilla_r'),0),xl=ext(verts('maxilla_l'),0),mid=(Math.max(Math.min(...xr),Math.min(...xl))+Math.min(Math.max(...xr),Math.max(...xl)))/2;
 const sg=Math.sign((xr[0]+xr[1])/2-mid)*(side==='r'?1:-1),X=ext(mx,0),Y=ext(mx,1),Z=ext(mx,2),h=Y[1]-Y[0],d=Z[1]-Z[0],w=X[1]-X[0],lat=v=>(v[0]-mid)*sg;
 const low=mx.filter(v=>v[1]<Y[0]+h*.3);
 if(i===0){const t=[mid+sg*w*.45,Y[0]+h*.22,Z[1]];return{p:near(mx.filter(v=>v[2]>Z[0]+d*.55),t),dir:[sg*.7,.05,.7]}}
 if(i===1){const back=low.filter(v=>lat(v)>w*.35);return{p:best(back.length?back:low,v=>-v[2]+(v[1]-Y[0])*.3),dir:[sg,0,-.25]}}
 if(i===2){const t=[mid+sg*w*.5,Y[0]+h*.43,Z[1]];const c=mx.filter(v=>Math.abs(v[0]-t[0])<w*.16&&Math.abs(v[1]-t[1])<h*.07);return{p:c.length?best(c,v=>v[2]):near(mx,t),dir:[sg*.2,0,1]}}
 if(i===3){const a=verts('greater_palatine_artery_'+side);if(!a.length)return null;const y=ext(a,1),c=a.filter(v=>v[1]<y[0]+(y[1]-y[0])*.25);return{p:best(c,v=>-v[2]),dir:[0,-1,.12]}}
 if(i===4){const c=mx.filter(v=>Math.abs(v[0]-mid)<w*.12&&v[1]<Y[0]+h*.35);const z=ext(c,2);return{p:near(c,[mid,Y[0]+h*.12,z[1]-d*.16]),dir:[0,-1,.12]}}
 const ia=verts('inferior_alveolar_nerve_'+side),mn=verts('mental_nerve_'+side),mX=ext(md,0),mY=ext(md,1),mh=mY[1]-mY[0];
 if(!ia.length)return null;
 if(i===7){const s=mn.filter((v,k)=>k%7===0),a=ia.filter((v,k)=>k%3===0);if(!s.length)return null;const q=best(s,v=>{const u=near(a,v);return -((u[0]-v[0])**2+(u[1]-v[1])**2+(u[2]-v[2])**2)});return{p:q,dir:[sg*.6,0,.8]}}
 const band=ia.filter(v=>Math.abs(v[1]-(mY[0]+mh*.55))<mh*.04);const c=band.length?band.reduce((a,v)=>[a[0]+v[0]/band.length,a[1]+v[1]/band.length,a[2]+v[2]/band.length],[0,0,0]):near(ia,[mid+sg*(mX[1]-mX[0])*.4,mY[0]+mh*.55,0]);
 return{p:i===6?[c[0],c[1]+mh*.11,c[2]+mh*.05]:c,dir:[-sg*.8,.18,-.55]}};
const anShow=async(i,quizText)=>{if(!ready())return;api.close();api.endModel();api.showBar('Загружаю модель…','',[['✕ Убрать',api.endModel,'x']]);
 await window.atlasView(['skeleton','organs','arteries','nerves']);if(!document.getElementById('trBar'))return;
 const a=AN[i],side='r',pt=anPoint(i,side);if(!pt){api.showBar('Не получилось','Не найдены ориентиры на модели.',[['✕ Убрать',api.endModel,'x']]);return}
 const upper=i<5,palate=i===3||i===4,S=window.atlas.S,every=Object.values(window.atlas.BASES).flat();
 const jaw=upper?[...MAXB,...every.filter(k=>/^Upper .*tooth/.test(S[k].en))]:['mandible',...every.filter(k=>/^Lower .*tooth/.test(S[k].en))];
 if(i===0)jaw.push('mandible');
 const nerve=a.nerve.map(n=>n+'_'+side).filter(k=>S[k]);
 window.atlas.select(nerve);window.atlasOnly([...jaw,...nerve]);
 const bar=document.getElementById('trBar');
 const vp=document.getElementById('viewport'),layer=document.createElement('div');layer.id='trMarks';vp.append(layer);const mark=el('i',layer);
 let raf;const tick=()=>{raf=requestAnimationFrame(tick);const q=window.atlasProject(...pt.p);mark.style.left=q[0]+'px';mark.style.top=q[1]+'px'};tick();
 api.modelStop(()=>{cancelAnimationFrame(raf);layer.remove();document.body.classList.remove('tr-grid');window.atlasOnly(null);window.atlas.select([]);window.atlasExposure(1)});window.atlasExposure(palate?2.6:1);document.body.classList.add('tr-grid');
 api.showBar(a.n+' анестезия',a.where+' Зона: '+a.zone,[['‹ Назад',()=>anShow((i+AN.length-1)%AN.length)],['Дальше ›',()=>anShow((i+1)%AN.length)],['☰ Список',()=>{api.endModel();api.show('anest')}],['✕',api.endModel,'x']]);
 const low=verts(upper?'maxilla_'+side:'mandible'),Y=ext(low,1),size=upper?Y[1]-Y[0]:(Y[1]-Y[0]);
 const all=verts(upper?'maxilla_r':'mandible'),c=[0,1,2].map(k=>{const e=ext(all,k);return(e[0]+e[1])/2});
 const tgt=[(pt.p[0]+c[0])/2,(pt.p[1]+c[1])/2,(pt.p[2]+c[2])/2];
 const vis=vp.clientHeight,free=Math.max(120,document.getElementById('trBar').getBoundingClientRect().top-vp.getBoundingClientRect().top);
 window.atlasLook(tgt,pt.dir,size*(palate?4.4:3.6)*Math.max(1,.62*vis/free),(vis-free)/2)};
api.page('3D:Стоматология','anest','💉 Анестезия на 3D','8 методов: точки и зоны обезболивания',box=>{
 const top=el('div',box),area=el('div',box);
 const list=()=>{area.textContent='';el('p',area,null,'Нажмите метод: точка появится на модели (правая сторона).');AN.forEach((a,i)=>{const b=btn(area,a.n,()=>anShow(i));el('small',b,null,a.where)})};
 const test=()=>{area.textContent='';const Q=[['Удаление верхнего первого моляра: что обезболит щёчную сторону?',1],['Лечение верхних премоляров и клыка с одной стороны:',2],['Нужно обезболить слизистую нёба у верхних моляров:',3],['Нёбо позади верхних резцов:',4],['Удаление нижнего моляра:',5],['Нужно одним уколом выключить нижний альвеолярный, язычный и щёчный нервы:',6],['Операция на мягких тканях подбородка и губы у премоляров:',7],['Лечение одного верхнего резца у ребёнка:',0]];
  quiz(area,()=>{const [q,i]=pick(Q);return{q,opts:[AN[i].n,...mix(AN.filter((x,j)=>j!==i&&!(i===5&&j===6))).slice(0,3).map(x=>x.n)],why:AN[i].where+' '+AN[i].zone}})};
 chips(top,['На модели','Проверить себя'],0,i=>i?test():list());list();
 note(box,'Точки показаны приблизительно и не заменяют практику с преподавателем. Дозы и техника укола здесь не приводятся.')});

/* ---------- 8. прикусы на 3D-челюстях ---------- */
const BITE=[
['Ортогнатический','норма','Верхние резцы перекрывают нижние примерно на треть коронки.'],
['Прямой','норма','Резцы смыкаются режущими краями встык.'],
['Бипрогнатия','норма','Передние зубы обеих челюстей наклонены вперёд, смыкание сохранено.'],
['Опистогнатия','норма','Передние зубы обеих челюстей наклонены назад, к нёбу и языку.'],
['Дистальный','аномалия','Верхний ряд впереди: между резцами сагиттальная щель.'],
['Мезиальный','аномалия','Нижняя челюсть впереди: нижние резцы перекрывают верхние.'],
['Глубокий','аномалия','Верхние резцы перекрывают нижние больше чем наполовину.'],
['Открытый','аномалия','При смыкании между передними зубами остаётся щель.'],
['Перекрёстный','аномалия','Зубные ряды смещены относительно друг друга в стороны и пересекаются.']];
/* схема резцов в профиль: лицо слева */
const profile=i=>{const P=[[0,0,0,0],[-14,20,0,0],[0,0,13,13],[0,0,-13,-13],[22,0,0,0],[-30,0,0,0],[0,-24,0,0],[0,36,0,0],[0,0,0,0]][i];
 const [dx,dy,au,al]=P;const up=`<g transform="rotate(${au} 176 30)"><path d="M160 20Q180 14 190 24L170 108Q162 112 160 104Z" fill="#f1ede0" stroke="#8a9a94" stroke-width="2"/></g>`;
 const lo=`<g transform="translate(${dx} ${dy})"><g transform="rotate(${-al} 196 174)"><path d="M182 182Q200 188 210 178L186 90Q178 84 176 94Z" fill="#cfe8dc" stroke="#4fb98f" stroke-width="2"/></g></g>`;
 return up+lo+'<text x="40" y="70" font-size="20" fill="currentColor">губы ◂</text><text x="240" y="60" font-size="20" fill="currentColor">верхний</text><text x="240" y="160" font-size="20" fill="currentColor">нижний</text>'};
let saved=null;
const restore=()=>{if(saved)for(const [m,p,q] of saved){m.position.copy(p);m.quaternion.copy(q)}saved=null;window.atlasDraw&&window.atlasDraw()};
const applyBite=i=>{const U=window.atlasDetail();if(!U||U.key!=='teeth')return false;restore();const P=U.def.parts,ms=U.meshes;
 saved=ms.map(m=>[m,m.position.clone(),m.quaternion.clone()]);U.group.updateMatrixWorld(true);
 const info=m=>{const p=P[m.userData.node];return{m,f:p.fdi,up:p.gum?p.gum==='up':p.fdi<30,front:!p.gum&&p.fdi%10<=3}};
 const all=ms.map(info),world=m=>{const e=m.matrixWorld.elements,a=m.geometry.attributes.position,out=[];for(let k=0;k<a.count;k+=2){const x=a.getX(k),y=a.getY(k),z=a.getZ(k);out.push([e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]])}return out};
 const by=f=>all.find(t=>t.f===f&&!P[t.m.userData.node].gum),u1=by(11),l1=by(41);if(!u1||!l1)return false;
 const U1=world(u1.m),L1=world(l1.m),uY=ext(U1,1),uZ=ext(U1,2),lY=ext(L1,1),lZ=ext(L1,2),H=uY[1]-uY[0];
 const move=(t,d)=>{const v=t.m.getWorldPosition(t.m.position.clone());v.x+=d[0];v.y+=d[1];v.z+=d[2];t.m.parent.worldToLocal(v);t.m.position.copy(v)};
 const tilt=(t,deg)=>{const V=world(t.m),y=ext(V,1),z=ext(V,2),x=ext(V,0),piv=[(x[0]+x[1])/2,t.up?y[1]:y[0],(z[0]+z[1])/2],a=deg*Math.PI/180*(t.up?-1:1);
  const w=t.m.getWorldPosition(t.m.position.clone()),dy=w.y-piv[1],dz=w.z-piv[2];w.y=piv[1]+dy*Math.cos(a)-dz*Math.sin(a);w.z=piv[2]+dy*Math.sin(a)+dz*Math.cos(a);
  const q=t.m.quaternion.clone().setFromAxisAngle(t.m.position.clone().set(1,0,0),a);t.m.quaternion.premultiply(q);t.m.parent.worldToLocal(w);t.m.position.copy(w)};
 const lower=all.filter(t=>!t.up);
 if(i===1){const dz=uZ[1]-lZ[1],dy=uY[0]-lY[1];for(const t of lower)move(t,[0,t.front?dy:dy*.5,dz])}
 if(i===2||i===3)for(const t of all)if(t.front){tilt(t,i===2?14:-14)}
 if(i===4)for(const t of lower)move(t,[0,0,-H*.6]);
 if(i===5){const dz=Math.max(0,uZ[1]-lZ[1])+H*.3;for(const t of lower)move(t,[0,0,dz])}
 if(i===6)for(const t of lower)if(t.front)move(t,[0,H*.38,0]);
 if(i===7)for(const t of all)if(t.front)move(t,[0,(t.up?1:-1)*H*.28,0]);
 if(i===8)for(const t of lower)move(t,[H*.55,0,0]);
 U.group.updateMatrixWorld(true);window.atlasDraw();return true};
const biteShow=async(i,view=i>0&&i<6?1:0)=>{if(!window.atlasDetail)return;api.close();restore();api.endModel();
 api.showBar('Загружаю зубы…','',[['✕ Убрать',api.endModel,'x']]);
 let watch;const stop=()=>{clearInterval(watch);document.body.classList.remove('tr-bite')};document.body.classList.add('tr-bite');api.modelStop(stop);
 if(window.atlasDetail()?.key!=='teeth'){await window.atlas.openDetail('teeth');await new Promise(r=>setTimeout(r,500))}
 if(!document.getElementById('trBar'))return;if(!applyBite(i)){api.showBar('Не получилось','Не удалось загрузить зубы.',[['✕ Убрать',api.endModel,'x']]);return}
 api.modelStop(()=>{stop();restore();window.atlasDetail()?.key==='teeth'&&window.atlasCloseDetail()});
 /* если пользователь сам переключил атлас, убрать карточку */
 watch=setInterval(()=>{window.atlasDetail()?.key!=='teeth'&&api.endModel()},500);
 const [n,kind,text]=BITE[i];
 api.showBar(`${n} прикус (${kind})`,text,[['‹',()=>biteShow((i+BITE.length-1)%BITE.length)],['›',()=>biteShow((i+1)%BITE.length)],[view?'Спереди':'Сбоку',()=>biteShow(i,view?0:1)],['✕ Закрыть',api.endModel,'x']]);
 const bar=document.getElementById('trBar'),row=bar.querySelector('div'),pic=document.createElement('p');bar.insertBefore(pic,row);pic.style.margin='6px 0 0';
 pic.innerHTML=`<svg viewBox="40 8 290 214" style="display:block;width:100%;height:13vh" role="img" aria-label="${n} прикус, схема">${profile(i)}</svg>`;
 const U=window.atlasDetail(),vp=document.getElementById('viewport'),pts=[];U.group.updateMatrixWorld(true);
 for(const m of U.meshes){if(!m.visible)continue;const e=m.matrixWorld.elements,a=m.geometry.attributes.position;for(let k=0;k<a.count;k+=9){const x=a.getX(k),y=a.getY(k),z=a.getZ(k);pts.push([e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]])}}
 const X=ext(pts,0),Y=ext(pts,1),Z=ext(pts,2),c=[(X[0]+X[1])/2,(Y[0]+Y[1])/2,(Z[0]+Z[1])/2];
 const vis=vp.clientHeight,free=Math.max(120,bar.getBoundingClientRect().top-vp.getBoundingClientRect().top),asp=vp.clientWidth/vis,k=Math.tan(17*Math.PI/180);
 const wide=view?Z[1]-Z[0]:X[1]-X[0],dist=Math.max((Y[1]-Y[0])*vis/free/(2*k),wide/(2*k*asp))*1.15+(view?X[1]-X[0]:Z[1]-Z[0])/2;
 window.atlasLook(c,view?[1,0,0]:[0,0,1],dist,(vis-free)/2)};
api.page('3D:Стоматология','bite','😬 Прикусы на 3D','9 видов на челюстях и схеме',box=>{
 el('p',box,null,'Выберите прикус: зубы на модели встанут в это положение.');
 BITE.forEach((b,i)=>{const x=btn(box,`${b[0]} — ${b[1]}`,()=>biteShow(i));el('small',x,null,b[2])});
 note(box,'Смещения на модели условные и усилены для наглядности; исходная модель не является эталоном прикуса.')});

/* ---------- остальное в разделе «3D» ---------- */
api.action('3D:Стоматология','🔍 Угадай инструмент','Назовите инструмент по 3D-модели',toolQuiz);
/* отдельная большая группа в самом верху вкладки «3D» */
api.action('3D:Биомеханика','🏃 Биомеханика','Суставы, мышцы, позвоночник, ходьба, челюсть, травмы и тест — в 3D',()=>{api.close();leave();window.BIO.open()},true);
/* крестик в биомеханике возвращает в раздел «3D» */
addEventListener('bio-close',()=>api.show('home3d'));
api.action('3D:Инструменты','🦷 Стоматологические приборы','Более 200 инструментов и приборов, по задачам',()=>openTools('dent'));
api.action('3D:Инструменты','✂ Хирургия','Более 280 инструментов и оборудования, по задачам',()=>openTools('surg'));
const ICON={heart:'❤',kidney:'🫘',brain:'🧠',female:'♀',breast:'🎀',lungs:'🫁',teeth:'🦷',digest:'🍽'};
api.lazy(()=>(window.atlasDetails?window.atlasDetails():[]).map(([id,name,sub])=>['3D:Крупный вид органов',`${ICON[id]||'🔍'} ${name}`,sub,async()=>{api.close();leave();await window.atlas.openDetail(id)}]));
Object.assign(window.FIGS||(window.FIGS={}),{arch:archFig,tooth:toothMap,black:blackFig});
(window.QB||(window.QB={})).dental=()=>{if(Math.random()<.4){const i=rnd(6);return{q:'Какой это класс полости по Блэку?',a:BLACK[i][0],w:mix(BLACK.filter((x,j)=>j!==i)).slice(0,3).map(x=>x[0]),why:BLACK[i][1],fig:['black',i]}}
 const t=pick(ALL),other=mix(ALL.filter(x=>x!==t&&(x%10===t%10||(x/10|0)===(t/10|0)))).slice(0,3);return{q:`Зуб ${t} по FDI — это…`,a:toothName(t),w:other.map(toothName)}};
})();
