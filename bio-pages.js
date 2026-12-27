/* Биомеханика: основы, позвоночник, ходьба, ВНЧС, травмы, тест */
;(()=>{
const B=()=>window.BIO,G=window.BIOG,D=window.BIOD;
const{R,T,X,Y,Z,L,chips,html,knee,elbow,bend,share,LUMB,THOR,mv,hang}=D;
const{add,sub,mul,norm,clamp,smooth,ap,mean,verts,ext}=G;
const sm=(v,a,b)=>smooth(a,b,v);
const W=(c,seg,p)=>ap(c.W[seg],p);
const RED=[.93,.25,.2],GREEN=[.25,.8,.5],YEL=[1,.82,.2],WHITE=[.9,.93,.97],STEEL=[.35,.38,.45];
const cache={};const memo=(k,f)=>cache[k]||(cache[k]=f());
const center=k=>memo('c'+k,()=>mean(verts(k)));
const handC=(c,s)=>W(c,'hand_'+s,memo('hand'+s,()=>mean([...verts('third_metacarpal_bone_'+s),...verts('second_metacarpal_bone_'+s)])));
/* гантель в кисти */
const dumbbell=(c,s)=>{const M=c.W['hand_'+s],p=handC(c,s),ax=norm([M[0],M[3],M[6]]),a=add(p,mul(ax,-.085)),b=add(p,mul(ax,.085));c.tube(a,b,.011,STEEL);for(const[q,d]of[[a,1],[b,-1]])c.tube(add(q,mul(ax,-.022*d)),add(q,mul(ax,.014*d)),.045,[.2,.22,.27])};
/* треугольная опора рычага */
const fulcrum=(c,p)=>{c.tube([p[0],p[1]-.05,p[2]],p,.028,YEL,{r2:0,top:true,alpha:.95})};
const ground=(c,y,s=.45)=>c.quad([-s,y,-s],[s,y,-s],[s,y,s],[-s,y,s],[.35,.42,.55],.25);
const fmt=(x,n=0)=>x.toFixed(n).replace('.',',');
const field=(box,label,min,max,step,val,fn)=>{const{el}=B(),l=el('label',box,'bio-field'),t=el('span',l),i=el('input',l);i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;const up=()=>{t.textContent=label(+i.value);fn(+i.value);B().kick()};i.oninput=up;up();return i};
/* страница с двумя рядами кнопок: разделы и подразделы */
const tabbed=(box,list,start=0)=>{const{el}=B();const r1=el('div',box),r2=el('div',box),body=el('div',box);
 const openTab=i=>{const t=list[i];r2.textContent='';body.textContent='';if(t.sub){chips(r2,t.sub.map(s=>s[0]),0,j=>{body.textContent='';t.sub[j][1](body)});t.sub[0][1](body)}else t.render(body)};
 chips(r1,list.map(t=>t.n),start,openTab);openTab(start)};
const legendAfter=async(p,box,muscles,o)=>{const ok=await p;if(!ok||!box.isConnected)return;if(o)B().toggles(box,o);B().legend(box,muscles)};
const ML=(a,s,x,t)=>D.muscleList({},{a:L(a),s:L(s),x:L(x),t:L(t)});

/* ================= ОСНОВЫ ================= */
const planeQuad=(c,kind)=>{const col={s:[.3,.7,1],f:[.4,.9,.5],t:[1,.6,.25]}[kind],y0=.02,y1=1.75;
 if(kind==='s')c.quad([0,y0,-.3],[0,y0,.3],[0,y1,.3],[0,y1,-.3],col,.25);
 if(kind==='f')c.quad([-.45,y0,-.02],[.45,y0,-.02],[.45,y1,-.02],[-.45,y1,-.02],col,.22);
 if(kind==='t')c.quad([-.45,1.02,-.3],[.45,1.02,-.3],[.45,1.02,.3],[-.45,1.02,.3],col,.28)};
const axisLine=(c,p,dir,len,text)=>{const a=add(p,mul(dir,-len)),b=add(p,mul(dir,len));c.tube(a,b,.0045,YEL,{flat:true,top:true});c.label(b,text)};
const planes=[
 ['Сагиттальная',box=>{const p=B().show({ghost:false,yaw:55,pitch:8,min:0,max:90,mode:'swing',dur:5,focus:['frontal_bone','calcaneus','humerus','third_metacarpal_bone'],pose:v=>[R('humerus_l',X,-v),R('femur_l',X,-v*.6),...knee('l',v*.3)],
   extra:(c)=>{planeQuad(c,'s');axisLine(c,c.W.humerus_l?W(c,'humerus_l',G.SEG.humerus_l.c):[0,1.4,0],X,.22,'поперечная ось')},read:v=>`Сгибание: ${Math.round(v)}°`});
  html(box,`<h3>Сагиттальная плоскость</h3><p>Делит тело на правую и левую части. Срединная (медианная) плоскость проходит точно посередине.</p><p><b>Движения:</b> сгибание и разгибание. <b>Ось вращения:</b> фронтальная (поперечная), она идёт справа налево.</p><p><b>Примеры:</b> кивок головой, сгибание локтя и колена, шаг вперёд.</p>`)}],
 ['Фронтальная',box=>{B().show({ghost:false,yaw:10,pitch:6,min:0,max:100,mode:'swing',dur:5,focus:['frontal_bone','calcaneus','humerus','third_metacarpal_bone'],pose:v=>[R('humerus_l',Z,v),...D.girdle(D.rhythm(v)),R('femur_l',Z,v*.4)],
   extra:c=>{planeQuad(c,'f');axisLine(c,W(c,'humerus_l',G.SEG.humerus_l.c),Z,.25,'сагиттальная ось')},read:v=>`Отведение: ${Math.round(v)}°`});
  html(box,`<h3>Фронтальная плоскость</h3><p>Делит тело на переднюю и заднюю части.</p><p><b>Движения:</b> отведение и приведение, наклоны туловища и головы в стороны. <b>Ось:</b> сагиттальная (передне-задняя).</p><p><b>Примеры:</b> поднять руку через сторону, «прыжки звёздочкой».</p>`)}],
 ['Горизонтальная',box=>{B().show({ghost:false,yaw:20,pitch:22,min:-60,max:60,start:0,mode:'swing',dur:6,focus:['frontal_bone','calcaneus','humerus'],pose:v=>[...bend(D.NECK_R,Y,v),R('humerus_l',Y,v*.8),R('humerus_r',Y,v*.8),...elbow(90),R('ulna_r',G.SEG.ulna_r.axis,-90)],
   extra:c=>{planeQuad(c,'t');axisLine(c,[0,1.35,-.02],Y,.55,'вертикальная ось')},read:v=>`Ротация: ${Math.round(Math.abs(v))}° ${v>0?'влево':'вправо'}`});
  html(box,`<h3>Горизонтальная (поперечная) плоскость</h3><p>Делит тело на верхнюю и нижнюю части.</p><p><b>Движения:</b> ротация (повороты) внутрь и наружу, пронация и супинация, повороты головы и туловища. <b>Ось:</b> вертикальная (продольная).</p>`)}],
 ['Термины',box=>{B().show({ghost:false,yaw:0,pitch:4,min:0,max:1,mode:'none',focus:['frontal_bone','calcaneus','third_metacarpal_bone'],pose:()=>[],extra:c=>{axisLine(c,[0,.95,0],Y,.85,'вертикальная');axisLine(c,[0,1.05,0],X,.42,'фронтальная');axisLine(c,[0,1.05,0],Z,.35,'сагиттальная')}});
  html(box,`<p>Все движения описывают от <b>анатомического положения</b>: стоя, ладони вперёд, стопы вместе.</p><table><tr><th>Термин</th><th>Значение</th></tr><tr><td>Flexio — сгибание</td><td>Угол между звеньями уменьшается</td></tr><tr><td>Extensio — разгибание</td><td>Возврат и дальше назад</td></tr><tr><td>Abductio — отведение</td><td>От срединной линии</td></tr><tr><td>Adductio — приведение</td><td>К срединной линии</td></tr><tr><td>Rotatio — вращение</td><td>Вокруг продольной оси, внутрь или наружу</td></tr><tr><td>Circumductio — круговое движение</td><td>Конец кости описывает круг</td></tr><tr><td>Pronatio / supinatio</td><td>Ладонь вниз / вверх</td></tr><tr><td>Elevatio / depressio</td><td>Подъём / опускание (лопатка, челюсть)</td></tr><tr><td>Protractio / retractio</td><td>Выдвижение вперёд / назад</td></tr></table>`)}]];

const leverHead=box=>{let ang=0;const HEAD=[[0,5,.018],[15,12,.045],[30,18,.075],[45,22,.1],[60,27,.12]];
 const scene={ghost:false,yaw:90,pitch:0,min:0,max:45,mode:'swing',dur:6,box:()=>[[0,1.56,.0],.17],muscles:ML('semispinalis_capitis splenius_capitis'),bothSides:true,
  pose:v=>bend({head:.15,C1:.05,C2:.08,C3:.1,C4:.13,C5:.16,C6:.17,C7:.16},X,v),act:(e,v)=>.35+.65*v/45,
  extra:(c,v)=>{const o=W(c,'C1',G.SEG.head.c),com=W(c,'head',add(G.SEG.head.c,[0,.05,.02])),back=W(c,'head',add(G.SEG.head.c,[0,0,-.05]));
   fulcrum(c,o);c.arrow(com,add(com,[0,-.09,0]),RED,.0035,{top:true});c.label(add(com,[0,-.105,0]),'вес головы');
   c.arrow(back,add(back,[0,-.09,0]),GREEN,.0035,{top:true});c.label(add(back,[0,-.105,-.01]),'мышцы');c.label(add(o,[0,-.07,0]),'опора')},
  read:v=>{let i=0;while(i<HEAD.length-2&&v>HEAD[i+1][0])i++;const[a,m,_]=HEAD[i],[b,n]=HEAD[i+1];return`Наклон ${Math.round(v)}°\nнагрузка на шею ≈ ${Math.round(m+(n-m)*(v-a)/(b-a))} кг`}};
 const p=B().show(scene);
 html(box,`<h3>Рычаг I рода: голова на атланте</h3><p><b>Опора посередине</b>, по одну сторону вес, по другую сила. Как детские качели.</p><p>Опора — атлантозатылочный сустав. Центр тяжести головы лежит чуть впереди него, поэтому задние мышцы шеи всё время слегка напряжены. Когда человек засыпает сидя, голова «клюёт» вперёд.</p><table><tr><th>Наклон головы</th><th>Нагрузка на шейный отдел</th></tr>${HEAD.map(h=>`<tr><td>${h[0]}°</td><td>≈ ${h[1]} кг</td></tr>`).join('')}</table><p class="bio-note">Значения — расчётная модель К. Хансраджа (2014), ею объясняют «техношею» при долгом взгляде в телефон.</p>`);
 const lg=B().el('div',box);legendAfter(p,lg,scene.muscles)};
const leverFoot=box=>{let m=70;const scene={ghost:false,yaw:90,pitch:2,min:0,max:32,mode:'swing',dur:4,ground:true,box:()=>[[.085,.13,.02],.19],muscles:ML('medial_head_of_gastrocnemius lateral_head_of_gastrocnemius soleus calcaneal_tendon'),bothSides:true,
  pose:v=>[R('foot_l',X,v),R('toes_l',X,-v),R('foot_r',X,v),R('toes_r',X,-v)],act:(e,v)=>.35+.65*v/32,
  extra:(c)=>{const mt=W(c,'foot_l',G.SEG.toes_l.c),an=W(c,'foot_l',G.SEG.foot_l.c),heel=W(c,'foot_l',memo('heel',()=>{const V=verts('calcaneus_l');const z=ext(V,2)[0];return mean(V.filter(v=>v[2]<z+.01))}));
   fulcrum(c,[mt[0],mt[1]-.012,mt[2]]);c.arrow(add(an,[.04,.16,0]),add(an,[.04,.02,0]),RED,.005,{top:true});c.label(add(an,[.04,.18,0]),'вес тела');c.arrow(heel,add(heel,[0,.17,-.02]),GREEN,.005,{top:true});c.label(add(heel,[0,.19,-.03]),'ахилл');ground(c,G.SEG.pelvis.info.floor,.3)},
  read:v=>`Подъём на носки: ${Math.round(v)}°\nсила икр ≈ ${Math.round(m*.7)} кг на обе ноги`};
 const p=B().show(scene);
 html(box,`<h3>Рычаг II рода: подъём на носки</h3><p><b>Вес между опорой и силой</b>, как тачка. Опора — головки плюсневых костей, вес тела идёт через голеностоп, сила приложена к пяточной кости через ахиллово сухожилие.</p><p>Плечо силы длиннее плеча веса, поэтому это «выигрыш в силе»: мышцам нужно усилие меньше веса тела.</p>`);
 field(box,v=>`Масса тела: ${v} кг → тяга ахилловых сухожилий ≈ ${Math.round(v*.7)} кг (по ${Math.round(v*.35)} кг на ногу)`,40,120,5,m,v=>m=v);
 const lg=B().el('div',box);legendAfter(p,lg,scene.muscles)};
const armMuscles=ML('long_head_of_biceps_brachii short_head_of_biceps_brachii brachialis','brachioradialis','long_head_of_triceps_brachii lateral_head_of_triceps_brachii medial_head_of_triceps_brachii');
const armBase={ghost:false,yaw:90,pitch:0,focus:['humerus','radius','ulna','third_metacarpal_bone','scapula'],muscles:armMuscles,bright:/^(scapula|humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/};
const leverArm=box=>{let m=5;const force=()=>9.81*(m*.33+1.5*.15)/.045;
 const scene={...armBase,min:10,max:125,start:90,mode:'swing',dur:5,pose:v=>elbow(v),act:(e,v)=>e.role==='n'?.15:clamp(.25+m/25,0,1),
  extra:c=>{const el=W(c,'humerus_l',G.SEG.ulna_l.c),h=handC(c,'l'),ins=add(el,mul(norm(sub(h,el)),.045));fulcrum(c,el);dumbbell(c,'l');
   c.arrow(add(h,[0,-.03,0]),add(h,[0,-.17,0]),RED,.005,{top:true});c.label(add(h,[0,-.19,0]),'груз');
   const sh=W(c,'scapula_l',G.SEG.humerus_l.c);c.arrow(ins,add(ins,mul(norm(sub(sh,ins)),.16)),GREEN,.005,{top:true});c.label(add(ins,mul(norm(sub(sh,ins)),.18)),'бицепс');c.label(add(el,[0,-.075,0]),'опора')},
  read:v=>{const a=Math.round(v),M=(m*9.81*.33+1.5*9.81*.15)*Math.sin(v*G.D2R);return`Локоть ${a}°\nмомент веса ≈ ${fmt(M)} Н·м`}};
 const p=B().show(scene);
 html(box,`<h3>Рычаг III рода: локоть с гантелью</h3><p><b>Сила между опорой и весом</b>, как пинцет. Большинство рычагов в теле такие: мышца крепится близко к суставу и проигрывает в силе, зато выигрывает в скорости и размахе движения.</p>`);
 const out=B().el('p',box);
 field(box,v=>`Гантель: ${v} кг`,1,20,1,m,v=>{m=v;out.innerHTML=`Груз в кисти в ~33 см от локтя, сухожилие бицепса крепится в ~4–5 см. При согнутом на 90° локте сгибатели должны развить ≈ <b>${Math.round(force()/9.81)} кг</b> силы, в ${fmt(force()/9.81/m,1)} раза больше самого груза.`});
 html(box,'<p class="bio-note">Упрощённый расчёт для одной плоскости, предплечье с кистью принято за 1,5 кг.</p>');
 const lg=B().el('div',box);legendAfter(p,lg,scene.muscles)};

const contraction=kind=>box=>{const K={con:['Концентрическое','Мышца напряжена и <b>укорачивается</b>: сила мышцы больше веса груза. Пример: подъём гантели, вставание со стула.'],
  ecc:['Эксцентрическое','Мышца напряжена и <b>удлиняется</b>: она тормозит опускающийся груз. Пример: медленно опустить гантель, спуститься по лестнице. Развивает самую большую силу и чаще всего вызывает отсроченную боль в мышцах.'],
  iso:['Изометрическое','Мышца напряжена, но <b>длина не меняется</b>, движения в суставе нет. Пример: держать сумку согнутой рукой, планка. Долгая изометрия повышает артериальное давление.']}[kind];
 const scene={...armBase,min:kind==='iso'?89:5,max:kind==='iso'?91:130,start:kind==='iso'?90:null,mode:kind==='iso'?'swing':'ramp',dur:kind==='iso'?3:5,pose:v=>elbow(kind==='ecc'?135-v:v),fit:[0,90,130],act:e=>e.role==='n'?.15:.95,
  extra:c=>dumbbell(c,'l'),read:(v,d,c)=>{const l=c.len('long_head_of_biceps_brachii_l');return`${K[0]}\nдлина бицепса: ${l?Math.round(l*100):100}%`}};
 if(scene.start==null)delete scene.start;
 const p=B().show(scene);html(box,`<h3>${K[0]} сокращение</h3><p>${K[1]}</p><p class="bio-note">Длина показана в процентах от длины в анатомическом положении.</p>`);
 const lg=B().el('div',box);legendAfter(p,lg,scene.muscles)};
const curve=(pts,xl,yl)=>`<svg viewBox="0 0 300 160" style="width:100%;max-width:420px;display:block" role="img" aria-label="${yl}"><path d="M30 10V135H290" stroke="currentColor" opacity=".4" fill="none"/><path d="${pts}" stroke="#4fd1a5" stroke-width="3" fill="none"/><text x="160" y="154" fill="currentColor" font-size="11" text-anchor="middle">${xl}</text><text x="12" y="75" fill="currentColor" font-size="11" transform="rotate(-90 12 75)" text-anchor="middle">${yl}</text></svg>`;
const laws=box=>{B().plain(true);
 html(box,`<h3>Виды мышечного сокращения</h3><table><tr><th>Вид</th><th>Длина</th><th>Напряжение</th></tr><tr><td>Изотоническое</td><td>меняется</td><td>почти постоянное</td></tr><tr><td>Изометрическое</td><td>постоянная</td><td>растёт</td></tr><tr><td>Ауксотоническое (обычное в жизни)</td><td>меняется</td><td>меняется</td></tr></table>
 <h3>Длина и сила</h3>${curve('M40 130C90 120 110 30 150 28C190 30 200 80 280 118','длина мышцы','сила')}<p>Наибольшую силу мышца развивает при длине, близкой к длине покоя: тогда перекрытие актиновых и миозиновых нитей оптимально.</p>
 <h3>Скорость и сила</h3>${curve('M40 25C70 90 140 118 280 132','скорость укорочения','сила')}<p>Чем быстрее мышца укорачивается, тем меньшую силу она успевает развить. Поэтому тяжёлый груз поднимают медленно.</p>
 <h3>Сила и поперечник</h3><p>Сила зависит от физиологического поперечника — суммарного сечения всех волокон. Перистые мышцы (например камбаловидная) сильнее веретенообразных той же величины, веретенообразные (портняжная) быстрее и дают больший размах.</p>`)};
const roles=box=>{const scene={...armBase,ghost:false,min:0,max:135,mode:'swing',dur:5,pose:v=>elbow(v),act:(e,v)=>e.role==='a'?.45+.55*v/135:e.role==='n'?.3:.6,
  muscles:[...ML('brachialis long_head_of_biceps_brachii short_head_of_biceps_brachii','brachioradialis','long_head_of_triceps_brachii lateral_head_of_triceps_brachii'),...ML('','','','supraspinatus infraspinatus_muscle subscapularis descending_part_of_trapezius rhomboid_major')],read:v=>`Сгибание локтя: ${Math.round(v)}°`};
 const p=B().show(scene);
 html(box,`<h3>Роли мышц в одном движении</h3><ul><li><b style="color:#f5332a">Агонист</b> — главный исполнитель (плечевая, двуглавая).</li><li><b style="color:#ff8f1a">Синергист</b> — помогает в ту же сторону (плечелучевая).</li><li><b style="color:#338cfa">Антагонист</b> — действует противоположно и плавно растягивается (трёхглавая).</li><li><b style="color:#9e6bf5">Фиксатор</b> — удерживает соседние кости, чтобы у агониста была опора (мышцы лопатки).</li></ul><p><b>Закрытая кинематическая цепь</b> — конец конечности зафиксирован (приседание, отжимание). <b>Открытая</b> — конец свободен (мах ногой, сгибание руки с гантелью).</p>`);
 const lg=B().el('div',box);legendAfter(p,lg,scene.muscles)};
D.pages.basics={title:'Основы биомеханики',render:box=>tabbed(box,[
 {n:'Плоскости и оси',sub:planes},
 {n:'Рычаги',sub:[['I род: голова',b=>{B().plain(false);leverHead(b)}],['II род: стопа',b=>{B().plain(false);leverFoot(b)}],['III род: локоть',b=>{B().plain(false);leverArm(b)}]]},
 {n:'Сокращения',sub:[['Концентрическое',b=>{B().plain(false);contraction('con')(b)}],['Эксцентрическое',b=>{B().plain(false);contraction('ecc')(b)}],['Изометрическое',b=>{B().plain(false);contraction('iso')(b)}],['Законы мышцы',laws]]},
 {n:'Роли мышц',render:b=>{B().plain(false);roles(b)}}])};

/* ================= ПОЗВОНОЧНИК ================= */
const each=(list,ax,deg)=>list.map(s=>R(s,ax,deg));
const POSTURE=[
 {n:'Норма',yaw:90,m:()=>[],t:'<p>Позвоночник взрослого имеет четыре изгиба: <b>шейный и поясничный лордозы</b> (выпуклостью вперёд), <b>грудной и крестцовый кифозы</b> (выпуклостью назад). Они работают как пружина и гасят толчки.</p><p>Линия отвеса (жёлтая) в норме проходит через наружный слуховой проход, плечевой сустав, область большого вертела, чуть впереди середины колена и впереди наружной лодыжки.</p><p>Лордозы появляются после рождения: шейный — когда ребёнок держит голову, поясничный — когда садится и встаёт.</p>'},
 {n:'Гиперкифоз',yaw:90,m:k=>[...each(THOR,X,2.6*k),...each(['C3','C4','C5','C6','C7'],X,-3.6*k),R('head',X,-6*k)],t:'<p><b>Усиленный грудной кифоз</b> («круглая спина»). Причины: привычная поза, слабость разгибателей спины, остеопороз с клиновидными переломами позвонков, болезнь Шейермана — Мау у подростков.</p><p>Грудная клетка уплощается спереди, ограничивается вдох, шея переразгибается, чтобы смотреть вперёд.</p>'},
 {n:'Гиперлордоз',yaw:90,m:k=>[R('pelvis',X,12*k),R('femur_l',X,-12*k),R('femur_r',X,-12*k),...each(LUMB,X,-4.5*k),...each(THOR,X,.7*k)],t:'<p><b>Усиленный поясничный лордоз</b> с наклоном таза вперёд. Бывает при слабых мышцах живота и ягодиц, укороченных сгибателях бедра, ожирении, на поздних сроках беременности.</p><p>Растёт нагрузка на дугоотростчатые суставы поясницы.</p>'},
 {n:'Плоская спина',yaw:90,m:k=>[R('pelvis',X,-9*k),R('femur_l',X,9*k),R('femur_r',X,9*k),...each(LUMB,X,4.6*k),...each(THOR,X,-1.3*k),...each(['C3','C4','C5','C6'],X,1.5*k)],t:'<p><b>Изгибы сглажены</b>, таз наклонён назад. Позвоночник хуже амортизирует, быстрее устают мышцы спины, толчки передаются на диски и голову.</p>'},
 {n:'Сколиоз',yaw:180,m:k=>[...each(['L5','L4','L3'],Z,3*k),...each(['L2','L1','T12','T11'],Z,4.75*k),...each(['T8','T7','T6','T5'],Z,-5*k),...each(['T4','T3','T2','T1'],Z,2.5*k),...each(['T10','T9','T8','T7','T6'],Y,-2.2*k)],t:'<p><b>Боковое искривление с поворотом позвонков</b>. Чаще идиопатический, проявляется в период быстрого роста, у девочек прогрессирует чаще. Диагноз по рентгену: угол Кобба от 10°.</p><p>Признаки: разная высота плеч и лопаток, асимметрия треугольников талии, рёберный горб при наклоне вперёд (тест Адамса).</p><p>Показан вид сзади.</p>'},
 {n:'Голова вперёд',yaw:90,m:k=>[...each(['C7','C6','C5','C4'],X,8*k),...each(['C3','C2','C1'],X,-6*k),R('head',X,-10*k)],t:'<p><b>Голова выдвинута вперёд</b> относительно плеч — поза «за компьютером и телефоном». Нижние шейные сегменты согнуты, верхние переразогнуты. Задние мышцы шеи работают с перегрузкой, появляются головные боли и боль в шее.</p><p>Помогают: экран на уровне глаз, перерывы, тренировка глубоких сгибателей шеи («двойной подбородок»).</p>'}];
const regionColor=k=>/^intervertebral/.test(k)?null:k==='atlas'||k==='axis'||/_cervical_vertebra$/.test(k)?[.35,.75,1]:/_thoracic_vertebra$/.test(k)?[.4,.9,.5]:/_lumbar_vertebra$/.test(k)?[1,.65,.2]:k==='sacrum'||k==='coccyx'?[.85,.45,.95]:null;
const posture=p=>box=>{B().plain(false);const scene={ghost:false,yaw:p.yaw,pitch:2,min:0,max:1,mode:p.n==='Норма'?'none':'swing',dur:6,ground:true,box:()=>[[0,1.2,0],.56],dimKey:spineDim,paint:k=>regionColor(k),pose:v=>p.m(v),
  extra:c=>{if(p.n!=='Сколиоз'){const a=W(c,'T2',memo('acr',()=>G.SEG.humerus_l.c)),floor=G.SEG.pelvis.info.floor,an=G.SEG.foot_l.c;const top=[.18,1.66,an[2]+.035];c.tube(top,[.18,floor,an[2]+.035],.0035,YEL,{flat:true,top:true});c.label(top,'отвес')}else{c.tube([0,1.6,-.14],[0,.86,-.14],.003,YEL,{flat:true,top:true})}},
  read:v=>p.n==='Норма'?'Физиологические изгибы':`${p.n}\n${v<.15?'норма':v>.85?'выраженное нарушение':'развивается…'}`};
 if(p.n==='Норма'){scene.start=0}
 B().show(scene);html(box,`<h3>${p.n==='Норма'?'Изгибы позвоночника':p.n}</h3>${p.t}<p class="bio-note">Искривления показаны схематично и немного усиленно для наглядности.</p>`)};

/* положение всего тела: наклон таза, бедро от вертикали, колено, поясница, грудь, плечо, локоть */
const body=(o={})=>{const{p=0,th=0,k=0,lum=0,tho=0,sh=0,el=0,neck=0}=o;const m=[R('pelvis',X,p)];
 for(const s of['l','r'])m.push(R('femur_'+s,X,-(th+p)),...knee(s,k),R('foot_'+s,X,-(k-th)),R('humerus_'+s,X,-sh),R('ulna_'+s,G.SEG['ulna_'+s].axis,-el));
 m.push(...bend(share(lum,tho),X,1),...bend(D.NECK_F,X,neck));return m};
const LOAD=[
 ['Лёжа на спине',.1,{lie:1},25],['Лёжа на боку',.12,{side:1}],['Стоя расслабленно',.5,{}],['Стоя с наклоном вперёд',1.1,{p:20,lum:30,tho:15,sh:65,neck:-20}],
 ['Сидя без спинки',.46,{p:-6,th:88,k:90,lum:8,el:20,sit:1}],['Сидя развалившись в кресле',.27,{p:-24,th:80,k:75,lum:18,tho:10,sh:10,el:40,sit:1,neck:15}],['Сидя, максимально согнувшись',.83,{p:12,th:92,k:90,lum:42,tho:24,sh:70,neck:-10,sit:1}],
 ['Подъём 20 кг с круглой спиной',2.3,{p:45,th:10,k:12,lum:42,tho:22,sh:105,neck:-25,box:20}],['Подъём 20 кг с согнутыми ногами',1.7,{p:32,th:75,k:100,lum:4,tho:2,sh:36,neck:-15,box:20}],['Держать 20 кг у тела',1.1,{sh:0,el:85,box:20}],['Держать 20 кг в 60 см от груди',1.8,{sh:65,el:18,box:20}]];
const heat=m=>{const t=clamp((m-.1)/1.9,0,1);return t<.5?[.2+1.5*t,.85,.35]:[.95,.85-(t-.5)*1.3,.25]};
const DISC='intervertebral_disk_of_fourth_lumbar_vertebra';
const spineDim=k=>/_rib(_|$)|costal|sternum|manubrium|xiphoid|humerus|radius|ulna|metacarpal|phalanx_of_\w*finger|thumb|scapula|clavicle|lunate|scaphoid|capitate|hamate|pisiform|trapez|triquetral/.test(k)?.22:null;
const loadScene=(o,mpa)=>{const lying=o.lie||o.side;return{ghost:false,yaw:o.lie?90:o.side?0:90,pitch:o.lie?12:4,min:0,max:1,mode:'none',start:1,ground:!lying,dimKey:k=>k===DISC?null:spineDim(k),paint:k=>k===DISC?heat(mpa):null,
  focus:o.lie?['frontal_bone','calcaneus','hip_bone']:['frontal_bone','calcaneus','third_metacarpal_bone','hip_bone'],
  pose:()=>o.lie?[R('pelvis',X,-90)]:o.side?[R('pelvis',Z,90),R('femur_l',X,-35),...knee('l',50),R('femur_r',X,-20),...knee('r',30),R('humerus_l',X,-50),R('humerus_r',X,-50)]:body(o),
  extra:c=>{const d=W(c,'L5',memo('disc4',()=>center(DISC)));c.label(add(d,[0,0,lying?.16:-.19]),`L4–L5: ${fmt(mpa,mpa<1?2:1)} МПа`);
   if(o.box){const h=mul(add(handC(c,'l'),handC(c,'r')),.5);c.box(add(h,[0,-.03,.04]),[.34,.2,.22],[.72,.5,.25])}
   if(o.sit){const s=W(c,'pelvis',memo('isch',()=>{const V=verts('hip_bone_l'),y=ext(V,1)[0];const q=mean(V.filter(v=>v[1]<y+.012));return[0,q[1],q[2]]}));c.box([0,s[1]-.045,s[2]+.06],[.42,.05,.4],[.25,.3,.4]);ground(c,G.SEG.pelvis.info.floor)}
   else if(!lying)ground(c,G.SEG.pelvis.info.floor)}}};
const loadPage=box=>{B().plain(false);const{el,btn}=B();let cur=2;const list=el('div');
 const pick=i=>{cur=i;B().show(loadScene(LOAD[i][2],LOAD[i][1]));[...list.children].forEach((b,k)=>b.classList.toggle('ok',k===i))};
 html(box,'<p>Давление внутри диска между IV и V поясничными позвонками. Нажмите на положение, чтобы увидеть его на скелете.</p>');box.append(list);
 LOAD.forEach(([n,m],i)=>{const b=btn(list,'',()=>{pick(i);B().panel.scrollTop=0});const row=el('span',b,null,`${n} — ${fmt(m,m<1?2:1)} МПа`);const bar=el('i',b);bar.style.cssText=`display:block;height:7px;border-radius:4px;margin-top:6px;width:${Math.round(m/2.3*100)}%;background:rgb(${heat(m).map(c=>Math.round(c*255))})`});
 html(box,'<p class="bio-note">Прямые измерения датчиком в диске у одного добровольца 70 кг (Wilke et al., Spine, 1999). Более ранние измерения Нахемсона показывали, что сидя нагрузка выше, чем стоя; у Вильке такой разницы не получилось.</p>');pick(cur)};
const liftPage=box=>{B().plain(false);const{el}=B();let m=20,good=true;
 const pose=v=>{const f=sm(v,0,1);return good?body({p:32*f,th:75*f,k:100*f,lum:4*f,tho:2*f,sh:36*f,neck:-15*f}):body({p:45*f,th:10*f,k:12*f,lum:42*f,tho:22*f,sh:105*f,neck:-25*f})};
 const F=c=>{const l5=W(c,'L5',G.SEG.L5.c),up=W(c,'T8',add(G.SEG.T8.c,[0,0,.05])),h=add(mul(add(handC(c,'l'),handC(c,'r')),.5),[0,-.03,.04]);
  const dUp=Math.abs(up[2]-l5[2]),dLd=Math.abs(h[2]-l5[2]),ang=(good?32+5:45+53)*sm(B().value,0,1)*G.D2R;return{N:(38*9.81*dUp+m*9.81*dLd)/.05+(38+m)*9.81*Math.abs(Math.cos(ang)),l5,h}};
 const run=()=>B().show({ghost:false,yaw:90,pitch:4,min:0,max:1,mode:'swing',dur:5,ground:true,fit:[0,.5,1],dimKey:k=>k===DISC?null:spineDim(k),paint:k=>k===DISC?(good?[.95,.75,.25]:RED):null,
  focus:['frontal_bone','calcaneus','third_metacarpal_bone'],pose,muscles:ML('iliocostalis_lumborum longissimus_thoracis gluteus_maximus vastus_lateralis vastus_medialis rectus_femoris'),bothSides:true,act:(e,v)=>{const big=/vastus|rectus|gluteus/.test(e.m);return good?(big?.4+.6*v:.45):(big?.25:.4+.6*v)},
  extra:c=>{const r=F(c);c.box(r.h,[.34,.2,.22],[.72,.5,.25]);ground(c,G.SEG.pelvis.info.floor);c.tube(r.l5,[r.l5[0]+.2,r.l5[1],r.l5[2]],.003,YEL,{flat:true,top:true});c.label([r.l5[0]+.2,r.l5[1]+.04,r.l5[2]],'L5')},
  read:(v,d,c)=>{const n=F(c).N;return`${good?'Правильно: ноги согнуты':'Неправильно: круглая спина'}\nсжатие поясницы ≈ ${fmt(n/1000,1)} кН${n>3400?' ⚠':''}`}});
 chips(box,['✅ Правильно','❌ Неправильно'],0,i=>{good=!i;run()});
 field(box,v=>`Масса груза: ${v} кг`,0,60,5,m,v=>{m=v});
 html(box,`<p>Расчётный ориентир безопасности NIOSH для сжатия поясничного отдела — <b>3,4 кН</b>. Значок ⚠ означает, что он превышен. Расчёт упрощённый и нужен для сравнения двух способов.</p>
 <h3>Как поднимать и перемещать пациента</h3><ol><li>Оцените, чем пациент может помочь сам, и объясните ему план.</li><li>Поднимите кровать до уровня своего пояса, опустите поручень со своей стороны, закрепите колёса.</li><li>Встаньте как можно ближе, ноги на ширине плеч, одна чуть впереди.</li><li>Спина прямая, согните колени и бёдра, напрягите мышцы живота.</li><li>Работайте ногами и переносом массы тела, а не поясницей.</li><li>Не скручивайте туловище: поворачивайтесь, переставляя стопы.</li><li>Договоритесь о счёте «раз-два-три».</li><li>Используйте скользящие простыни, пояса, подъёмники. Тяжёлого пациента не поднимают в одиночку.</li><li>Не позволяйте пациенту обхватывать вас за шею.</li></ol><p>Толкать и скользить легче и безопаснее, чем поднимать.</p>`);run()};
const structure=box=>{B().plain(false);const groups=[['Шейный (7)','cervical',[.35,.75,1],'Самый подвижный. Атлант (C1) без тела, осевой (C2) с зубом, вокруг которого вращается голова. В поперечных отростках проходит позвоночная артерия.'],['Грудной (12)','thoracic',[.4,.9,.5],'Соединён с рёбрами. Остистые отростки направлены вниз черепицей. Свободен в ротации, ограничен в разгибании.'],['Поясничный (5)','lumbar',[1,.65,.2],'Массивные тела несут основную нагрузку. Хорошо сгибается и разгибается, почти не поворачивается. Здесь чаще всего грыжи дисков.'],['Крестец и копчик','sacr',[.85,.45,.95],'Сросшиеся позвонки. Крестец замыкает тазовое кольцо и передаёт вес туловища на таз.']];
 let sel=-1;const match=k=>k==='atlas'||k==='axis'?0:/_cervical_vertebra$/.test(k)&&!/^intervertebral/.test(k)?0:/_thoracic_vertebra$/.test(k)&&!/^intervertebral/.test(k)?1:/_lumbar_vertebra$/.test(k)&&!/^intervertebral/.test(k)?2:k==='sacrum'||k==='coccyx'?3:-1;
 B().show({ghost:false,yaw:90,pitch:2,min:0,max:1,mode:'none',start:0,box:()=>[[0,1.22,-.03],.38],pose:()=>[],dimKey:k=>match(k)>=0||/^intervertebral/.test(k)?null:.08,paint:k=>{const i=match(k);return i<0?null:sel<0||sel===i?groups[i][2]:[.55,.55,.55]}});
 const{el,btn}=B();html(box,'<p>Позвоночный столб: <b>33–34 позвонка</b>, 23 межпозвоночных диска. Диск состоит из прочного <b>фиброзного кольца</b> и упругого <b>студенистого ядра</b>. Два соседних позвонка с диском и связками — это двигательный сегмент.</p>');
 groups.forEach((g,i)=>{const b=btn(box,g[0],()=>{sel=sel===i?-1:i;B().kick()});b.style.borderLeft=`6px solid rgb(${g[2].map(c=>Math.round(c*255))})`;el('small',b,null,g[3])});
 html(box,'<p>За ночь диски впитывают воду, и утром человек на 1–2 см выше, чем вечером.</p>')};
D.pages.spine={title:'Позвоночник',render:box=>tabbed(box,[
 {n:'Строение',render:structure},
 {n:'Изгибы и осанка',sub:POSTURE.map(p=>[p.n,posture(p)])},
 {n:'Нагрузка на диски',render:loadPage},
 {n:'Подъём пациента',render:liftPage}])};

/* ================= ХОДЬБА ================= */
const cyc=keys=>p=>{p=((p%100)+100)%100;const n=keys.length-1;let i=0;while(i<n-1&&p>=keys[i+1][0])i++;
 const P=j=>{const k=((j%n)+n)%n;return[keys[k][0]+100*Math.floor(j/n),keys[k][1]]};const a=P(i-1),b=P(i),c=P(i+1),d=P(i+2),h=c[0]-b[0],t=(p-b[0])/h,m1=(c[1]-a[1])/(c[0]-a[0])*h,m2=(d[1]-b[1])/(d[0]-b[0])*h,t2=t*t,t3=t2*t;
 return(2*t3-3*t2+1)*b[1]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*c[1]+(t3-t2)*m2};
const HIP=cyc([[0,30],[10,27],[20,17],[30,6],[40,-4],[50,-10],[60,-1],[73,22],[87,31],[100,30]]);
const KNEE=cyc([[0,4],[12,18],[25,9],[38,4],[50,11],[62,40],[73,62],[87,25],[95,3],[100,4]]);
const ANK=cyc([[0,0],[7,-5],[20,4],[35,8],[48,11],[55,0],[62,-18],[75,-3],[87,1],[100,0]]);
const TOES=cyc([[0,0],[35,5],[50,30],[62,45],[75,5],[87,0],[100,0]]);
const PHASES=[[0,'Начальный контакт','Пятка касается опоры. Бедро согнуто около 30°, колено почти прямое.'],[2,'Реакция на нагрузку','Колено мягко сгибается до 15–20° и гасит удар, стопа опускается на всю подошву.'],[12,'Середина опоры','Тело проходит над стопой на одной ноге. Средняя ягодичная удерживает таз.'],[31,'Конец опоры','Пятка отрывается, икроножные мышцы начинают толчок.'],[50,'Предперенос','Вторая нога уже на полу. Толчок носком, колено быстро сгибается.'],[62,'Начало переноса','Стопа в воздухе, колено согнуто около 60°, чтобы не задеть пол.'],[75,'Середина переноса','Голень идёт вперёд, стопа удерживается тыльным сгибанием.'],[87,'Конец переноса','Колено выпрямляется, задняя группа бедра тормозит голень перед контактом.']];
const phaseOf=p=>{let i=0;PHASES.forEach((x,j)=>{if(p>=x[0])i=j});return i};
/* окна активности мышц по фазам цикла (по данным ЭМГ) */
const EMG={gluteus_maximus:[[92,100],[0,22]],gluteus_medius:[[0,48]],gluteus_minimus:[[5,45]],tensor_fasciae_latae:[[30,52]],vastus_lateralis:[[90,100],[0,20]],vastus_medialis:[[90,100],[0,20]],rectus_femoris:[[52,68],[0,10]],long_head_of_biceps_femoris:[[80,100],[0,12]],semitendinosus:[[80,100],[0,12]],semimembranosus:[[80,100],[0,12]],short_head_of_biceps_femoris:[[62,80]],iliacus:[[50,76]],psoas_major:[[50,76]],adductor_longus:[[50,70]],sartorius:[[62,76]],tibialis_anterior:[[60,100],[0,12]],extensor_digitorum_longus:[[62,100],[0,8]],extensor_hallucis_longus:[[62,100],[0,8]],soleus:[[12,52]],medial_head_of_gastrocnemius:[[20,52]],lateral_head_of_gastrocnemius:[[20,52]]};
const emgAct=(name,p)=>{let a=0;for(const[s,e]of EMG[name]||[])a=Math.max(a,sm(p,s-4,s+3)*(1-sm(p,e-3,e+4)),s===0?1-sm(p,e-3,e+4):0,e===100?sm(p,s-4,s+3):0);return a};
const legPose=(s,p,o={})=>{const h=HIP(p)*(o.hip??1)+(o.dh?.(p)??0),k=KNEE(p)*(o.knee??1)+(o.dk?.(p)??0),a=o.ankle?o.ankle(p):ANK(p);
 return[R('femur_'+s,X,-h),...knee(s,k),R('foot_'+s,X,-a),R('toes_'+s,X,-TOES(p))]};
const swing=p=>sm(p,58,70)*(1-sm(p,88,99));
const GAIT={
 norm:{n:'Норма',t:'<p>Обычная ходьба: опора занимает около <b>60%</b> цикла, перенос — 40%, дважды за цикл обе стопы на полу. Темп взрослого 100–120 шагов в минуту, скорость 1,2–1,4 м/с. При беге двойной опоры нет, появляется фаза полёта.</p>'},
 tren:{n:'Тренделенбург',weak:['gluteus_medius_l','gluteus_minimus_l'],t:'<p><b>Слабость левой средней и малой ягодичных мышц</b> (повреждение верхнего ягодичного нерва, вывих бедра, после операций). Когда человек стоит на левой ноге, таз справа проваливается вниз. Чтобы не упасть, туловище отклоняется в сторону больной ноги. При слабости с обеих сторон походка «утиная».</p>'},
 step:{n:'Степпаж',weak:['tibialis_anterior_l','extensor_digitorum_longus_l','extensor_hallucis_longus_l'],t:'<p><b>Свисающая левая стопа</b> (поражение малоберцового нерва, корешка L5, полинейропатии). Чтобы носок не цеплялся за пол, человек высоко поднимает колено; стопа шлёпает носком вперёд.</p>'},
 anta:{n:'Щадящая',t:'<p><b>Антальгическая походка</b> при боли в левой ноге: опора на больную ногу укорочена, здоровая быстро «проскакивает» вперёд, движения в суставах больной ноги уменьшены. Трость держат в руке <b>на здоровой стороне</b>.</p>'},
 hemi:{n:'Гемипаретическая',weak:['tibialis_anterior_l'],t:'<p><b>После инсульта</b> (поза Вернике — Манна, показана слева): рука согнута и прижата, нога выпрямлена. Колено почти не сгибается, и нога переносится по дуге через сторону — циркумдукция.</p>'}};
const gaitPose=(mode,v)=>{let pl=v;if(mode==='anta')pl=v<48?v*62/48:62+(v-48)*38/52;const pr=(pl+50)%100,c=Math.cos(2*Math.PI*pl/100),m=[];
 let ol={},or={},armL=true;
 if(mode==='step')ol={dh:p=>18*swing(p),dk:p=>22*swing(p),ankle:p=>ANK(p)*(1-swing(p))-24*swing(p)-10*(1-sm(p,3,14))};
 if(mode==='anta')ol={hip:.7,knee:.7};
 if(mode==='hemi'){ol={hip:.55,knee:.22,ankle:p=>-12+4*Math.sin(p/16)};m.push(R('femur_l',Z,13*swing(pl)),R('femur_l',Y,12),R('pelvis',Z,6*swing(pl)));armL=false}
 m.push(...legPose('l',pl,ol),...legPose('r',pr,or),R('pelvis',Y,-4*c),...each(THOR,Y,.55*c),R('pelvis',X,3));
 if(armL)m.push(R('humerus_l',X,3+18*c),R('ulna_l',G.SEG.ulna_l.axis,-18-8*(1-c)));
 else m.push(R('humerus_l',X,-12),R('humerus_l',Z,6),R('humerus_l',Y,-25),R('ulna_l',G.SEG.ulna_l.axis,-95),R('hand_l',X,-50),...D.fingers(60));
 m.push(R('humerus_r',X,3-18*c),R('ulna_r',G.SEG.ulna_r.axis,-18-8*(1+c)),R('humerus_r',Z,-4));
 if(mode==='tren'){const st=sm(v,4,14)*(1-sm(v,46,56));m.push({s:'pelvis',ax:Z,a:9*st},...each(LUMB,Z,-3.6*st),R('femur_l',Z,-9*st),R('femur_r',Z,-3*st))}
 return{m,pl,pr}};
const chart=()=>{const line=(f,c)=>{let d='';for(let p=0;p<=100;p+=2)d+=`${p?'L':'M'}${30+p*2.6} ${100-f(p)*1.25}`;return`<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2"/>`};
 return`<svg viewBox="0 0 300 160" style="width:100%;max-width:480px;display:block" role="img" aria-label="График углов в суставах"><rect x="30" y="8" width="156" height="128" fill="currentColor" opacity=".06"/><path d="M30 100H290M30 8V136" stroke="currentColor" opacity=".35"/>${[30,60].map(a=>`<path d="M30 ${100-a*1.25}H290" stroke="currentColor" opacity=".15"/><text x="26" y="${103-a*1.25}" font-size="9" fill="currentColor" text-anchor="end">${a}°</text>`).join('')}<text x="26" y="103" font-size="9" fill="currentColor" text-anchor="end">0°</text>${line(HIP,'#ff6b5e')}${line(KNEE,'#4fd1a5')}${line(ANK,'#5aa9ff')}<path class="cur" d="M30 8V136" stroke="currentColor" stroke-width="1.5"/><text x="108" y="150" font-size="9.5" fill="currentColor" text-anchor="middle">опора 0–60%</text><text x="238" y="150" font-size="9.5" fill="currentColor" text-anchor="middle">перенос 60–100%</text></svg><p class="bio-note"><span style="color:#ff6b5e">■ бедро</span> &nbsp; <span style="color:#4fd1a5">■ колено</span> &nbsp; <span style="color:#5aa9ff">■ голеностоп (выше нуля — носок на себя)</span></p>`};
D.pages.gait={title:'Ходьба',render(box){const{el,btn}=B();let mode='norm',phaseBtns,cur,info,now,ph=-1;
 const muscles=Object.keys(EMG).map(m=>({m,role:'a'}));
 const run=async()=>{const g=GAIT[mode];ph=-1;const scene={ghost:false,emg:true,yaw:mode==='tren'?0:90,pitch:4,min:0,max:100,mode:'loop',dur:mode==='norm'?5:6,ground:true,bothSides:true,muscles,fit:[0,25,50,75],focus:['frontal_bone','calcaneus','humerus','distal_phalanx_of_big_toe'],
   pose:v=>gaitPose(mode,v).m,paint:k=>g.weak?.includes(k)?[.62,.42,.96]:null,act:(e,v)=>{if(g.weak?.includes(e.k))return .08;const q=gaitPose(mode,v);return emgAct(e.m,e.sd==='r'?q.pr:q.pl)},
   extra:c=>{ground(c,G.SEG.pelvis.info.floor,.6)},
   read:v=>{const p=gaitPose(mode,v).pl,i=phaseOf(p);if(cur?.isConnected){const x=30+p*2.6;cur.setAttribute('d',`M${x} 8V136`)}
    if(i!==ph&&info?.isConnected){ph=i;info.innerHTML=`<b>${i+1}. ${PHASES[i][1]}</b> (${PHASES[i][0]}–${PHASES[i+1]?.[0]??100}%)<br>${PHASES[i][2]}`;
     const on=Object.keys(EMG).filter(m=>emgAct(m,(PHASES[i][0]+(PHASES[i+1]?.[0]??100))/2)>.5);now.textContent='Активны: '+D.names(on).join(', ')+'.';phaseBtns.forEach((b,k)=>b.classList.toggle('on',k===i))}
    return`Левая нога: ${PHASES[i][1].toLowerCase()}\n${Math.round(p)}% цикла · колено ${Math.round(KNEE(p))}°`}};
  body.textContent='';
  info=el('p',body);now=el('p',body,'bio-note');
  const row=el('div',body,'bio-mus');phaseBtns=PHASES.map((x,i)=>btn(row,`${i+1}. ${x[1]}`,()=>{const mid=(x[0]+(PHASES[i+1]?.[0]??100))/2;B().set(mode==='anta'?(mid<62?mid*48/62:48+(mid-62)*52/38):mid);B().panel.scrollTop=0},''));
  if(mode==='norm'){const d=html(body,'<h3>Углы в суставах за один цикл</h3>'+chart());cur=d.querySelector('.cur')}else cur=null;
  html(body,`<h3>${g.n==='Норма'?'О ходьбе':g.n}</h3>${g.t}${mode!=='norm'?'<p class="bio-note">Фиолетовым отмечены ослабленные мышцы. Нарушения показаны упрощённо.</p>':''}`);
  const tg=el('div',body);const ok=await B().show(scene);if(ok&&tg.isConnected){B().toggles(tg,{all:false})}};
 chips(box,Object.values(GAIT).map(g=>g.n),0,i=>{mode=Object.keys(GAIT)[i];run()});const body=el('div',box);run()}};

/* ================= ВНЧС ================= */
const jawPose=(o)=>{const{open=0,pro=0,lat=0}=o,m=[];
 const rotA=open<=25?open*.62:15.5+(open-25)*.46,tr=(open<=20?open*.06:1.2+(open-20)*.36)/1000;
 const z=tr+pro/1000,y=-tr*.55-Math.max(0,pro)*.00045;
 if(lat){const side=lat>0?'l':'r',c=G.SEG.jaw.cond[side],bal=side==='l'?'r':'l';m.push({s:'jaw',ax:Y,a:Math.asin(clamp(lat/1000/.09,-.2,.2))/G.D2R,c});m.push(T('disc_'+bal,[0,-Math.abs(lat)*.00022,Math.abs(lat)*.0005]));m.push(T('jaw',[0,-Math.abs(lat)*.00018,0]))}
 m.push(R('jaw',X,rotA+Math.max(0,pro)*.25),T('jaw',[0,y,z]));for(const s of['l','r'])m.push(T('disc_'+s,[0,y*.8,z*.7]));return m};
const incisor=()=>memo('inc',()=>{const V=verts('lower_central_secondary_incisor_tooth_l');if(V.length){const y=ext(V,1)[1];const q=mean(V.filter(v=>v[1]>y-.002));return[0,q[1],q[2]]}const M=verts('mandible'),z=ext(M,2)[1];return mean(M.filter(v=>v[2]>z-.004))});
const JM='superficial_part_of_masseter deep_part_of_masseter temporalis_muscle medial_pterygoid_muscle inferior_head_of_lateral_pterygoid_muscle superior_head_of_lateral_pterygoid_muscle digastric mylohyoid geniohyoid';
const chew=t=>{const u=t/100;return{open:17*(.5-.5*Math.cos(2*Math.PI*u)),lat:u<.45?-1.3*Math.sin(Math.PI*u/.45):4.5*Math.sin(Math.PI*(u-.45)/.55)}};
const JAW=[
 {n:'Открывание',min:0,max:45,o:v=>({open:v}),r:v=>`Открывание: ${Math.round(v)} мм\n${v<=22?'фаза 1: вращение головки':'фаза 2: вращение + скольжение вперёд'}`,on:m=>/lateral_pterygoid_muscle|digastric|mylo|genio/.test(m)&&!/superior/.test(m),
  t:'<p><b>Опускание нижней челюсти.</b> Первые 20–25 мм между резцами — почти чистое вращение головки в нижнем этаже сустава. Дальше головка вместе с диском скользит вперёд и вниз по скату суставного бугорка (верхний этаж).</p><p><b>Норма:</b> 40–50 мм (примерно три своих пальца). Меньше 35 мм — ограничение.</p><p><b>Мышцы:</b> латеральные крыловидные (нижние головки), двубрюшные, челюстно-подъязычные, подбородочно-подъязычные; помогает сила тяжести.</p>'},
 {n:'Закрывание',min:0,max:45,back:true,o:v=>({open:45-v}),r:v=>`Закрывание\nосталось ${Math.round(45-v)} мм`,on:m=>/masseter|temporalis|medial_pterygoid|superior_head/.test(m),
  t:'<p><b>Подъём нижней челюсти</b> — самое сильное движение. Сначала головка скользит назад, затем доворачивается.</p><p><b>Мышцы:</b> височная, жевательная, медиальная крыловидная. Верхняя головка латеральной крыловидной удерживает диск и отпускает его плавно.</p><p><b>Сила прикуса</b> на молярах у взрослых обычно 400–800 Н, на резцах в несколько раз меньше.</p>'},
 {n:'Вперёд',min:0,max:9,o:v=>({pro:v}),r:v=>`Выдвижение: ${fmt(v,1)} мм`,on:m=>/lateral_pterygoid|medial_pterygoid|superficial_part_of_masseter/.test(m),
  t:'<p><b>Протрузия</b>: обе головки вместе с дисками скользят вперёд и вниз по суставным бугоркам. Норма 7–10 мм. Боковые зубы при этом размыкаются (феномен Христенсена).</p><p><b>Мышцы:</b> латеральные крыловидные с обеих сторон, им помогают медиальные крыловидные и поверхностная часть жевательной.</p>'},
 {n:'Назад',min:0,max:1.5,o:v=>({pro:-v}),r:v=>`Смещение назад: ${fmt(v,1)} мм`,on:m=>/temporalis|digastric|deep_part/.test(m),
  t:'<p><b>Ретрузия</b> — всего 1–2 мм: назад головке мешают латеральная связка и тонкая кость за суставом. Это положение называют центральным соотношением челюстей, его используют при протезировании.</p><p><b>Мышцы:</b> задние пучки височной, двубрюшная, глубокая часть жевательной.</p>'},
 {n:'Влево',min:0,max:10,o:v=>({lat:v}),yaw:0,pitch:-8,r:v=>`Влево: ${fmt(v,1)} мм`,on:(m,s)=>s==='r'?/lateral_pterygoid|medial_pterygoid/.test(m):/temporalis/.test(m),
  t:'<p><b>Боковое движение влево.</b> Левая сторона — <b>рабочая</b>: головка почти вращается на месте вокруг вертикальной оси. Правая — <b>балансирующая</b>: головка идёт вперёд, вниз и внутрь (угол Беннетта около 7–15°).</p><p><b>Мышцы:</b> правые латеральная и медиальная крыловидные, левая височная. Норма 8–12 мм.</p>'},
 {n:'Вправо',min:0,max:10,o:v=>({lat:-v}),yaw:0,pitch:-8,r:v=>`Вправо: ${fmt(v,1)} мм`,on:(m,s)=>s==='l'?/lateral_pterygoid|medial_pterygoid/.test(m):/temporalis/.test(m),
  t:'<p>Зеркально движению влево: рабочая сторона правая, балансирующая левая. Выдвигают челюсть вправо <b>левые</b> крыловидные мышцы.</p><p>Если при открывании подбородок уходит в сторону, страдающий сустав обычно с той же стороны: его головка не скользит вперёд.</p>'},
 {n:'Жевание',min:0,max:100,loop:true,o:chew,yaw:0,pitch:-6,r:v=>`Жевательный цикл (слева)\n${v<45?'открывание':v<85?'закрывание':'смыкание зубов'}`,on:(m,s,v)=>v<45?/digastric|mylo|genio|inferior_head/.test(m):/temporalis|masseter|medial_pterygoid/.test(m)&&(s==='l'||v>75),
  t:'<p><b>Жевательный цикл</b> длится около 0,7–1 с. Если смотреть спереди, резцовая точка описывает «каплю» (жёлтая линия): открывание чуть в нерабочую сторону, затем дуга в рабочую и смыкание.</p><p>Фазы по Гизи: открывание, смещение в рабочую сторону, смыкание на одноимённых буграх, скольжение в центральную окклюзию.</p>'},
 {n:'Диаграмма Поссельта',min:0,max:45,o:v=>({open:v}),r:v=>`Открывание: ${Math.round(v)} мм`,on:m=>/digastric|inferior_head/.test(m),
  t:'<p>Все крайние положения резцовой точки в сагиттальной плоскости образуют <b>диаграмму Поссельта</b>:</p><svg viewBox="0 0 260 220" style="width:100%;max-width:340px;display:block" role="img" aria-label="Диаграмма Поссельта"><path d="M150 40L175 40L190 25L210 30C225 80 185 165 120 205C145 140 140 100 118 85C122 60 135 45 150 40Z" fill="rgba(79,209,165,.18)" stroke="#4fd1a5" stroke-width="2.5"/><g fill="currentColor" font-size="11"><circle cx="150" cy="40" r="3.5"/><text x="96" y="32">ЦС / ЦО</text><circle cx="210" cy="30" r="3.5"/><text x="180" y="18">передняя</text><circle cx="118" cy="85" r="3.5"/><text x="40" y="90">конец вращения</text><circle cx="120" cy="205" r="3.5"/><text x="132" y="210">макс. открывание</text><text x="6" y="140">← назад</text><text x="208" y="140">вперёд →</text></g></svg><p>Задняя граница состоит из двух дуг: чистое вращение (вверху) и вращение со скольжением (внизу).</p>'}];
const jawDim=k=>/temporal_bone|zygomatic|parietal|sphenoid|frontal_bone|occipital/.test(k)?.3:null;
const trace=(c,j)=>{const p=incisor(),pts=[];for(let i=0;i<=40;i++){const v=j.min+(j.max-j.min)*i/40,q=c.solve(v).w.jaw;pts.push(ap(q,p))}for(let i=1;i<pts.length;i++)c.tube(pts[i-1],pts[i],.0007,YEL,{flat:true,top:true});const n=W(c,'jaw',p);c.tube(add(n,[0,-.0016,0]),add(n,[0,.0016,0]),.0016,RED,{top:true})};
const jawScene=j=>({teeth:true,ghost:false,emg:true,alpha:.55,yaw:j.yaw??90,pitch:j.pitch??0,min:j.min,max:j.max,mode:j.loop?'loop':j.back?'ramp':'swing',dur:j.loop?3:5,box:()=>[[0,1.545,.012],.085],muscles:L(JM).map(m=>({m,role:'a'})),bothSides:true,
 lig:'',pose:v=>jawPose(j.o(v)),dimKey:jawDim,act:(e,v)=>j.on(e.m,e.sd,v)?.9:.06,read:v=>j.r(v),extra:(c,v)=>trace(c,j),paint:k=>/^articular_disc/.test(k)?[.3,.7,1]:null});
D.pages.tmj={title:'Жевание и ВНЧС',render(box){const{el}=B();const r=el('div',box),body=el('div',box);
 const open=async i=>{const j=JAW[i];body.textContent='';const s=jawScene(j);const p=B().show(s);html(body,`<h3>${j.n}</h3>${j.t}`);const tg=el('div',body);
  html(body,'<h3>О суставе</h3><p><b>Височно-нижнечелюстной сустав</b> — парный: правый и левый всегда работают вместе. Между головкой нижней челюсти и ямкой височной кости лежит двояковогнутый <b>суставной диск</b> (на модели голубой), он делит полость на два этажа. Внутрисуставной диск и совмещение вращения со скольжением отличают его от большинства суставов.</p><p><b>Связки:</b> латеральная, клиновидно-нижнечелюстная, шило-нижнечелюстная.</p><p><b>Дисфункция ВНЧС:</b> щелчки (смещение диска с вправлением), ограничение открывания (диск не вправляется), боль в жевательных мышцах, бруксизм.</p><p class="bio-note">Череп вокруг сустава показан полупрозрачным. Траектории усреднённые.</p>');
  const lg=el('div',body);if(await p&&tg.isConnected){B().toggles(tg,{all:false});B().legend(lg,s.muscles)}};
 chips(r,JAW.map(j=>j.n),0,open);open(0)}};

/* ================= ТРАВМЫ ================= */
const forceArrow=(c,to,dir,k,text,l=.14)=>{if(k<.02)return;const from=add(to,mul(dir,-l*k-.02));c.arrow(from,add(to,mul(dir,-.012)),RED,.006,{top:true});text&&c.label(from,text)};
const INJ=[
 {n:'Вывих плеча',full:'Передний вывих плеча',yaw:15,pitch:4,focus:['scapula','humerus','clavicle','radius'],lig:'glenoid_labrum inferior_glenohumeral_ligament middle_glenohumeral_ligament',muscles:ML('supraspinatus subscapularis infraspinatus_muscle'),bright:/^(clav\w*|scapula|humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/,
  pose:v=>[R('humerus_l',Z,90*sm(v,0,.5)-30*sm(v,.75,1)),R('humerus_l',Y,75*sm(v,0,.5)-45*sm(v,.75,1)),...elbow(90),T('humerus_l',mul([.004,-.032,.03],sm(v,.55,.75)))],
  ex:(c,v)=>{forceArrow(c,handC(c,'l'),norm([0,0,-1]),sm(v,.3,.55)*(1-sm(v,.75,.9)),'сила назад');if(v>.74)c.label(add(W(c,'humerus_l',G.SEG.humerus_l.c),[.055,-.035,.02]),'головка вне впадины')},
  mech:'Падение на отведённую и повёрнутую наружу руку или рывок за неё. Головка плечевой кости выходит вперёд и вниз, рвётся передняя часть капсулы и суставной губы. Это самый частый вывих крупного сустава.',signs:'Боль, рука «пружинит» в отведении, пострадавший поддерживает её здоровой; сустав уплощён, под акромионом западение. Проверяют чувствительность кожи над дельтовидной мышцей (подмышечный нерв).',aid:'Не вправлять. Зафиксировать руку в том положении, в каком она есть (косынка, валик под мышкой), холод, в травмпункт или вызвать скорую.'},
 {n:'Подвывих у ребёнка',full:'Подвывих головки лучевой кости («локоть няньки»)',yaw:45,focus:['humerus','radius','ulna','third_metacarpal_bone'],lig:'annular_ligament_of_radius',bright:/^(humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/,
  pose:v=>[R('humerus_l',X,-60*sm(v,0,.4)+45*sm(v,.75,1)),R('humerus_l',Z,25*sm(v,0,.4)-18*sm(v,.75,1)),...elbow(15),...D.forearm(60*sm(v,0,.4)),T('radius_l',mul(G.SEG.radius_l.dir,.014*sm(v,.5,.72)))],
  ex:(c,v)=>{const h=handC(c,'l'),sh=W(c,'scapula_l',G.SEG.humerus_l.c),d=norm(sub(h,sh));forceArrow(c,add(h,mul(d,.17)),mul(d,1),sm(v,.3,.55)*(1-sm(v,.75,.9)),'рывок за руку',.1);if(v>.72)c.label(add(W(c,'radius_l',G.SEG.radius_l.c),[.03,0,.02]),'головка луча соскользнула')},
  mech:'Резкий рывок за вытянутую руку (поймали за кисть при падении, подняли за руки). У детей 1–5 лет головка лучевой кости мала, и кольцевая связка соскальзывает и ущемляется.',signs:'Ребёнок плачет, перестаёт пользоваться рукой, держит её слегка согнутой и повёрнутой ладонью вниз. Отёка и деформации обычно нет.',aid:'Не тянуть и не «разрабатывать». Обратиться к травматологу: врач вправляет за несколько секунд. Не поднимать маленьких детей за кисти.'},
 {n:'Перелом луча',full:'Перелом лучевой кости в типичном месте (Коллеса)',yaw:90,pitch:4,box:()=>[add(ap(G.pose([R('humerus_l',X,-65),...elbow(12)]).hand_l,G.SEG.hand_l.c),[0,.012,-.035]),.125],bright:/^(humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/,
  split:[{key:'radius_l',a:'radius_l',b:'radiusD_l',point:()=>{const V=verts('radius_l'),y=ext(V,1)[0];return mean(V.filter(v=>Math.abs(v[1]-y-.027)<.01))},normal:()=>G.SEG.radius_l.dir}],
  pose:v=>{const a=sm(v,0,.45),f=sm(v,.55,.68);return[R('humerus_l',X,-65),...elbow(12),R('hand_l',X,68*a-55*f),T('radiusD_l',[0,.009*f,-.015*f]),R('radiusD_l',X,30*f)]},
  ex:(c,v)=>{const k=sm(v,.3,.52)*(1-sm(v,.8,.95));const h=handC(c,'l');if(k>.02){const d=norm(sub(W(c,'scapula_l',G.SEG.humerus_l.c),h));forceArrow(c,h,d,k,'удар о землю')};if(v>.7)c.label(add(W(c,'radiusD_l',G.SEG.hand_l.c),[0,.075,0]),'перелом: кисть смещена к тылу')},
  mech:'Падение на вытянутую руку с разогнутой кистью. Перелом на 2–3 см выше лучезапястного сустава, нижний отломок смещается к тылу. Типичен для пожилых женщин с остеопорозом.',signs:'Боль, отёк, «вилкообразная» (штыкообразная) деформация над запястьем, резкое ограничение движений кисти.',aid:'Снять кольца и часы. Наложить шину от основания пальцев до локтя (рука согнута, кисть на валике), холод, поднять руку, в травмпункт. Отломки не вправлять.'},
 {n:'Перелом ключицы',full:'Перелом ключицы',yaw:5,pitch:5,box:()=>[[.08,1.39,0],.17],muscles:ML('sternocleidomastoid clavicular_part_of_deltoid clavicular_part_of_pectoralis_major'),
  split:[{key:'clavicle_l',a:'clavicle_l',b:'clavD_l',point:()=>G.SEG.clavD_l.c,normal:()=>G.SEG.clavicle_l.dir}],
  pose:v=>{const f=sm(v,.5,.65);return[R('clavicle_l',Z,11*f),R('clavD_l',Z,-19*f),T('clavD_l',[-.01*f,-.022*f,0])]},
  ex:(c,v)=>{const sh=W(c,'scapula_l',G.SEG.humerus_l.c);forceArrow(c,add(sh,[.02,0,0]),[-1,0,0],sm(v,.15,.45)*(1-sm(v,.75,.9)),'удар в плечо',.07);const f=sm(v,.55,.8);if(f>.05){const a=W(c,'clavicle_l',G.SEG.clavD_l.c);c.arrow(a,add(a,[-.01,.06*f,0]),YEL,.003,{top:true});const b=W(c,'clavD_l',G.SEG.clavD_l.c);c.arrow(b,add(b,[0,-.06*f,0]),YEL,.003,{top:true})};if(v>.68)c.label(add(W(c,'clavicle_l',G.SEG.clavD_l.c),[0,.045,.02]),'перелом')},
  mech:'Падение на плечо или на вытянутую руку, прямой удар. Чаще ломается средняя треть. Внутренний отломок тянет вверх грудино-ключично-сосцевидная мышца, наружный опускается под тяжестью руки.',signs:'Боль, припухлость и ступенька по ходу ключицы, надплечье укорочено и опущено. Человек прижимает руку к телу и наклоняет голову в сторону травмы.',aid:'Подвесить руку на косынку или наложить повязку Дезо с валиком в подмышке, холод, в травмпункт. Следить за кровообращением и чувствительностью кисти: рядом подключичные сосуды и плечевое сплетение.'},
 {n:'Шейка бедра',full:'Перелом шейки бедренной кости',yaw:0,pitch:4,focus:['hip_bone','femur','tibia','calcaneus'],muscles:ML('psoas_major iliacus gluteus_medius'),
  split:[{key:'femur_l',a:'pelvis',b:'femur_l',point:()=>{const h=G.SEG.femur_l.c;return add(h,mul(norm([.04,-.034,0]),.029))},normal:()=>norm([.04,-.034,0])}],
  pose:v=>{const f=sm(v,.5,.68);return[T('femur_l',[.004*f,.027*f,0]),R('femur_l',Y,48*f),R('femur_l',Z,-3*f)]},
  ex:(c,v)=>{const h=G.SEG.femur_l.c;forceArrow(c,[h[0]+.075,h[1]-.02,h[2]],[-1,0,0],sm(v,.15,.45)*(1-sm(v,.75,.9)),'падение на бок');if(v>.8){const f=G.SEG.pelvis.info.floor;c.tube([-.15,f+.02,.05],[.18,f+.02,.05],.002,YEL,{flat:true,top:true});c.label([.19,f+.03,.05],'укорочение')};if(v>.72)c.label(add(W(c,'pelvis',G.SEG.femur_l.c),[.09,.02,.03]),'перелом шейки')},
  mech:'Падение на бок у пожилых людей с остеопорозом, иногда даже с высоты своего роста. Мышцы подтягивают бедро вверх и поворачивают его наружу.',signs:'Боль в паху, нога повёрнута наружу (стопа лежит на боку) и укорочена на 2–4 см, человек не может поднять прямую ногу («симптом прилипшей пятки»).',aid:'Не поднимать и не ставить на ноги. Обезболить по назначению, иммобилизировать всю конечность (шина Дитерихса или к здоровой ноге), скорая помощь. Опасность: некроз головки из-за разрыва сосудов и осложнения от долгого лежания.'},
 {n:'Вывих бедра',full:'Задний вывих бедра',yaw:104,pitch:8,box:()=>[add(G.SEG.femur_l.c,[0,-.06,.04]),.23],dimKey:k=>/_r$/.test(k)?.08:/metacarpal|phalanx_of_\w*finger|thumb|radius|ulna|humerus/.test(k)?.12:null,lig:'ischiofemoral_ligament articular_capsule_of_hip_joint',muscles:ML('gluteus_maximus piriformis'),
  pose:v=>{const a=sm(v,0,.4),f=sm(v,.55,.72);return[R('femur_l',X,-85*a),...knee('l',85*a),R('femur_r',X,-85*a),...knee('r',85*a),R('femur_l',Z,-18*f),R('femur_l',Y,-28*f),T('femur_l',[.012*f,.012*f,-.045*f])]},
  ex:(c,v)=>{const k=W(c,'femur_l',G.SEG.tibia_l.c);forceArrow(c,add(k,[0,0,.04]),[0,0,-1],sm(v,.3,.52)*(1-sm(v,.8,.95)),'удар о панель',.18);if(v>.74)c.label(add(W(c,'femur_l',G.SEG.femur_l.c),[0,.06,-.04]),'головка позади впадины')},
  mech:'Удар согнутым коленом о приборную панель при аварии. Сила идёт по бедру назад, и головка выходит из впадины кзади, часто с переломом её края.',signs:'Нога согнута, приведена, повёрнута внутрь и укорочена; движения невозможны. Возможно повреждение седалищного нерва (проверяют движения стопы).',aid:'Зафиксировать в найденном положении с валиками, скорая помощь. Вправить нужно как можно раньше (в первые часы), иначе растёт риск некроза головки.'},
 {n:'Крестообразная связка',full:'Разрыв передней крестообразной связки',yaw:12,pitch:8,box:()=>[[.078,.46,-.01],.13],lig:'anterior_cruciate_ligament posterior_cruciate_ligament medial_meniscus lateral_meniscus superficial_part_of_tibial_collateral_ligament fibular_collateral_ligament',dimKey:k=>k==='patella_l'?.15:null,
  pose:v=>{const a=sm(v,0,.35),b=sm(v,.3,.55),f=sm(v,.55,.7);return[R('femur_l',X,-12*a),...knee('l',28*a),R('tibia_l',Z,13*b),R('tibia_l',Y,16*b),T('tibia_l',[0,0,.011*f])]},
  hideIf:(k,v)=>k==='anterior_cruciate_ligament_l'&&v>.57,
  paint:k=>k==='anterior_cruciate_ligament_l'?RED:null,
  ex:(c,v)=>{if(v>.57){const[hi,lo]=memo('acl',()=>{const V=verts('anterior_cruciate_ligament_l'),[a,b]=ext(V,1);return[mean(V.filter(p=>p[1]>b-(b-a)*.2)),mean(V.filter(p=>p[1]<a+(b-a)*.2))]});const A=W(c,'femur_l',hi),Bp=W(c,'tibia_l',lo),m=(t)=>add(A,mul(sub(Bp,A),t));
     c.tube(A,m(.33),.0055,RED,{r2:.003,top:true});c.tube(Bp,m(.62),.0055,RED,{r2:.003,top:true});c.label(add(m(.5),[.03,.035,.02]),'разрыв ПКС')}
   const k=W(c,'femur_l',G.SEG.tibia_l.c);forceArrow(c,add(k,[.055,0,0]),[-1,0,0],sm(v,.3,.55)*(1-sm(v,.75,.9)),'колено внутрь',.07)},
  mech:'Чаще без контакта с соперником: приземление или резкая смена направления, стопа стоит, колено уходит внутрь (вальгус) и поворачивается. Голень смещается вперёд, и связка рвётся.',signs:'Щелчок в момент травмы, быстрое опухание (кровь в суставе), ощущение, что колено «уходит». Врач проверяет тесты Лахмана и переднего выдвижного ящика.',aid:'Покой, холод 15–20 минут, давящая повязка, приподнять ногу, не опираться, к травматологу. Для диагноза обычно нужна МРТ.'},
 {n:'Растяжение связок стопы',full:'Инверсионная травма голеностопа',yaw:48,pitch:10,box:()=>[[.095,.09,.015],.12],dimKey:k=>/_r$/.test(k)?.04:null,lig:'anterior_talofibular_ligament calcaneofibular_ligament posterior_talofibular_ligament',
  pose:v=>{const k=sm(v,.2,.65);return[R('foot_l',X,26*k),R('foot_l',Z,-38*k)]},paint:k=>/^(anterior_talofibular|calcaneofibular)/.test(k)?RED:null,
  ex:(c,v)=>{for(const[n,ax]of[['anterior_talofibular_ligament_l',2],['calcaneofibular_ligament_l',1]]){const[up,low]=memo('end'+n,()=>{const V=verts(n),[lo,hi]=ext(V,ax),d=(hi-lo)*.2,A=mean(V.filter(q=>q[ax]<lo+d)),Bq=mean(V.filter(q=>q[ax]>hi-d));return ax===1?[Bq,A]:[A,Bq]});c.tube(W(c,'tibia_l',up),W(c,'foot_l',low),.0024,RED,{top:true})}
   const a=W(c,'foot_l',G.SEG.foot_l.c);forceArrow(c,add(a,[-.015,.055,0]),norm([1,-.3,0]),sm(v,.25,.55)*(1-sm(v,.8,.95)),'подвернули',.07);if(v>.66)c.label(add(W(c,'foot_l',G.SEG.foot_l.c),[.05,-.015,.03]),'растянуты связки')},
  mech:'Стопа подворачивается внутрь при подошвенном сгибании (неровность, каблук, прыжок). Первой повреждается передняя таранно-малоберцовая связка, затем пяточно-малоберцовая (выделены красным).',signs:'Боль и отёк ниже и впереди наружной лодыжки, позже синяк. Рентген нужен, если невозможно сделать 4 шага или болит задний край и верхушка лодыжки (Оттавские правила).',aid:'Покой, холод через ткань по 15–20 минут, эластичная повязка «восьмёркой», приподнятое положение. Не греть в первые двое суток.'},
 {n:'Перелом позвонка',full:'Компрессионный перелом тела позвонка',yaw:90,pitch:2,box:()=>[[0,1.11,-.03],.13],dimKey:k=>/_rib(_|$)|costal/.test(k)?.1:/metacarpal|phalanx|radius|ulna|humerus|carp/.test(k)?.15:null,paint:k=>k==='first_lumbar_vertebra'?[1,.6,.45]:null,
  pose:v=>[...bend(share(24*sm(v,0,.5),18*sm(v,0,.5)),X,1),...hang(-30*sm(v,0,.5)),R('T12',X,9*sm(v,.5,.68))],
  warp:{first_lumbar_vertebra:(src,out,v)=>{const f=sm(v,.5,.68),m=center('first_lumbar_vertebra'),z=ext(verts('first_lumbar_vertebra'),2)[1];for(let i=0;i<src.length;i+=3){const w=clamp((src[i+2]-m[2]+.008)/(z-m[2]),0,1);out[i]=src[i];out[i+1]=m[1]+(src[i+1]-m[1])*(1-.55*f*w);out[i+2]=src[i+2]+.003*f*w}}},
  ex:(c,v)=>{const t=W(c,'T11',G.SEG.T11.c);forceArrow(c,add(t,[0,.04,.01]),[0,-1,0],sm(v,.15,.5)*(1-sm(v,.8,.95)),'нагрузка по оси',.035);if(v>.7)c.label(add(W(c,'L1',center('first_lumbar_vertebra')),[0,0,.07]),'клин L1')},
  mech:'Сила идёт вдоль согнутого позвоночника: падение на ягодицы или ноги с высоты, ныряние, при остеопорозе — даже кашель или подъём сумки. Передняя часть тела позвонка сминается клином. Чаще страдают T12 и L1.',signs:'Боль в спине, усиливается при нагрузке и постукивании по остистому отростку; возможны боль опоясывающего характера и слабость в ногах.',aid:'Не сажать и не ставить. Уложить на ровную твёрдую поверхность, переносить только «бревном», несколько человек, скорая помощь. Проверять движения и чувствительность ног.'},
 {n:'Грыжа диска',full:'Заднебоковая грыжа диска L4–L5',yaw:160,pitch:28,box:()=>[[.005,1.0,-.035],.085],dimKey:k=>/vertebra$/.test(k)&&!/^intervertebral/.test(k)?.42:k==='sacrum'||/hip_bone/.test(k)?.25:/_rib(_|$)|costal|metacarpal|phalanx|radius|ulna/.test(k)?.05:null,paint:k=>k===DISC?[.35,.7,1]:null,
  pose:v=>[...bend(share(30*sm(v,0,.5),8*sm(v,0,.5)),X,1),...hang(-30*sm(v,0,.5))],
  warp:{[DISC]:(src,out,v)=>{const f=sm(v,.45,.75),m=center(DISC);for(let i=0;i<src.length;i+=3){const w=clamp((m[2]-src[i+2])/.012,0,1)*clamp((src[i]-m[0])/.012,0,1);out[i]=src[i]+.006*f*w;out[i+1]=src[i+1];out[i+2]=src[i+2]-.011*f*w}}},
  ex:(c,v)=>{const m=center(DISC),f=sm(v,.45,.75),P=(d)=>W(c,'L4',add(m,d));c.tube(P([.012,.03,-.028]),P([.022,0,-.022]),.0028,YEL,{top:false});c.tube(P([.022,0,-.022]),P([.028,-.045,-.012]),.0028,YEL);c.label(P([.05,-.035,-.02]),'нервный корешок');
   if(f>.05){const b=P([.012,0,-.014-.008*f]);c.tube(add(b,[0,-.004,0]),add(b,[0,.004,0]),.005*f,RED,{top:false});c.label(P([-.035,.012,-.03]),'выпяченное ядро')}},
  mech:'Подъём тяжести с круглой спиной и поворотом, длительные нагрузки. Студенистое ядро прорывает фиброзное кольцо сзади-сбоку, где оно тоньше и не прикрыто задней продольной связкой, и давит на нервный корешок. Чаще всего L4–L5 и L5–S1.',signs:'Боль в пояснице, отдающая по ноге (ишиас), онемение, слабость стопы. Тревожные признаки: онемение в промежности, задержка мочи, нарастающая слабость в ногах — нужна экстренная помощь.',aid:'Щадящий режим, удобное положение (лёжа на боку с согнутыми ногами), обезболивание по назначению врача, обратиться к неврологу. При тревожных признаках — скорая.'},
 {n:'Вывих челюсти',full:'Передний вывих нижней челюсти',teeth:true,alpha:.4,yaw:90,box:()=>[[0,1.545,.012],.085],dimKey:jawDim,paint:k=>/^articular_disc/.test(k)?[.3,.7,1]:null,muscles:ML('superficial_part_of_masseter temporalis_muscle inferior_head_of_lateral_pterygoid_muscle'),
  pose:v=>{const f=sm(v,.55,.72);return[...jawPose({open:50*sm(v,0,.55)-12*f}),T('jaw',[0,.006*f,.011*f]),T('disc_l',[0,0,.004*f]),T('disc_r',[0,0,.004*f])]},
  ex:(c,v)=>{if(v>.72)c.label(add(W(c,'jaw',G.SEG.jaw.cond.l),[.02,.022,.012]),'головка впереди бугорка')},
  mech:'Чрезмерное открывание рта: широкий зевок, крупный укус, долгий приём у стоматолога, удар. Головка перескакивает вершину суставного бугорка вперёд, и напряжённые жевательные мышцы удерживают её там.',signs:'Рот открыт и не закрывается, подбородок выдвинут, перед козелком уха западение, речь и глотание затруднены, слюнотечение. При одностороннем вывихе подбородок смещён в здоровую сторону.',aid:'Не пытаться закрыть силой. Подвязать челюсть мягкой повязкой без давления и к стоматологу-хирургу. Вправляет врач (метод Гиппократа).'},
 {n:'Хлыстовая травма',full:'Хлыстовая травма шеи',yaw:90,pitch:2,box:()=>[[0,1.52,-.01],.21],muscles:ML('sternocleidomastoid splenius_capitis semispinalis_capitis longus_colli','','',''),bothSides:true,lig:'nuchal_ligament anterior_longitudinal_ligament',loop:true,
  pose:v=>bend(D.NECK_F,X,v<.22?0:v<.45?-58*sm(v,.22,.45):v<.7?-58+105*sm(v,.45,.7):47*(1-sm(v,.75,1))),
  ex:(c,v)=>{forceArrow(c,[0,1.34,-.12],[0,0,1],sm(v,.08,.2)*(1-sm(v,.45,.55)),'удар сзади',.13)},
  mech:'Удар в автомобиль сзади: туловище толкает вперёд, а голова по инерции запрокидывается (переразгибание), затем резко летит вперёд (сгибание). Повреждаются связки, мышцы, суставы и диски шеи.',signs:'Боль и скованность в шее, головная боль, головокружение; могут появиться через несколько часов. Онемение или слабость в руках и ногах — признак тяжёлого повреждения.',aid:'При боли в шее после аварии не двигать головой, зафиксировать шейным воротником или руками, вызвать скорую. Правильно отрегулированный подголовник снижает риск.'}];
INJ.find(i=>i.n==='Хлыстовая травма').muscles=ML('sternocleidomastoid splenius_capitis semispinalis_capitis superior_oblique_part_of_longus_colli');
const injScene=j=>({ghost:false,side:'l',yaw:j.yaw,pitch:j.pitch,teeth:j.teeth,min:0,max:1,mode:'ramp',dur:j.loop?3.6:6,fit:[0,.5,1],focus:j.focus,box:j.box,lig:j.lig?L(j.lig):[],muscles:j.muscles||[],bothSides:j.bothSides,split:j.split,warp:j.warp,hideIf:j.hideIf,paint:j.paint,dimKey:j.dimKey,bright:j.bright,
 pose:j.pose,extra:j.ex,emg:false,alpha:j.alpha,act:e=>.35,read:v=>v<.5?`${j.full}\nмеханизм`:v<.72?`${j.full}\nмомент травмы`:`${j.full}\nрезультат`});
D.pages.injury={title:'Механизмы травм',render(box){const{el}=B();const r=el('div',box),body=el('div',box);
 const open=async i=>{const j=INJ[i];body.textContent='';const s=injScene(j);const p=B().show(s);
  html(body,`<h3>${j.full}</h3><p><b>Механизм.</b> ${j.mech}</p><p><b>Признаки.</b> ${j.signs}</p><p><b>Первая помощь.</b> ${j.aid}</p>`);const tg=el('div',body),lg=el('div',body);
  html(body,'<p class="bio-note">Модель упрощена: смещения показаны схематично. Ползунком можно остановить любой момент.</p>');
  if(await p&&tg.isConnected&&s.muscles.length){B().toggles(tg,{all:false,lig:!!j.lig});B().legend(lg,s.muscles.map(m=>({...m,role:'x'})))}};
 chips(r,INJ.map(j=>j.n),0,open);open(0)}};

D.INJ=INJ;D.JAW=JAW;D.injScene=injScene;D.jawScene=jawScene;
})();
