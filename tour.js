/* Обучение по сайту: подсветка кнопки, стрелка и объяснение. */
(()=>{
'use strict';
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const KEY='atlasTour';
const mem={get:()=>{try{return localStorage.getItem(KEY)}catch{return null}},set:v=>{try{localStorage.setItem(KEY,v)}catch{}}};
const mobile=()=>innerWidth<=960;
const vis=e=>{if(!e||!e.isConnected)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'};
const click=e=>{if(typeof e==='string')e=$(e);if(e&&vis(e)){e.click();return true}return false};
const byText=(sel,text)=>()=>$$(sel).filter(e=>vis(e)&&e.textContent.trim().includes(text));
const until=async(f,ms=12000)=>{const t=Date.now();while(Date.now()-t<ms){if(f())return true;await sleep(150)}return false};

/* ================= шаги ================= */
/* [экран, что подсветить, заголовок, объяснение, доп.] */
const S=(scr,sel,title,text,o)=>({scr,sel,title,text,...o});
const tr=name=>byText('#tr .tr-btn',name);
const tool=s=>'#tools '+s;
const side=(sel,title,text,o)=>S('left',sel,title,text,o);
const card=(sel,title,text,o)=>S('info',sel,title,text,o);
const CH=[
['start','Начало: 3D-модель',[
 S('main',null,'Добро пожаловать в атлас','Это пошаговое обучение. Стрелка показывает кнопку, а в окне написано, что она делает.\n\n• «Дальше» и «Назад» — по шагам.\n• «Разделы» — перейти сразу к нужной теме.\n• «Пропустить» — закрыть обучение в любой момент.'),
 S('main','#viewport','3D-модель тела','Модель можно крутить и приближать.\n\n• Вращать: один палец или левая кнопка мыши.\n• Приблизить или отдалить: развести или свести два пальца, либо колесо мыши.\n• Сдвинуть: два пальца или правая кнопка мыши.'),
 S('main','#viewport','Выбор структуры','Нажмите на мышцу, кость или орган прямо на модели. Структура подсветится, появится подпись с русским и латинским названием, а подробности откроются в карточке «Инфо».'),
]],
['top','Верхняя панель',[
 S('main','header .search-box','Поиск','Найдите структуру по названию, по-русски или по-латыни: например «мениск» или «femur». Выберите строку в списке, и камера сама покажет это место.'),
 S('main','#atlasMenuBtn','Отдел тела и крупный вид','Здесь выбирают, что показывать: всё тело, один отдел (голова, грудь, живот, руки, ноги) или крупный орган (сердце, почка, мозг, зубы и другие). На кнопке написано то, что открыто сейчас.'),
 S('main','#btnTheme','Светлая и тёмная тема','Переключает оформление сайта. Солнце включает светлый фон, повторное нажатие возвращает тёмный.'),
 S('main','#btnMed','Медицина','Раздел «Медицинское дело»: инъекции, пульс и давление, ЭКГ, реанимация, неотложные состояния, уход, нормы показателей и тесты.'),
 S('main','header .phys-open:not(.tr-open)','Физиология','Анимации того, как работают органы: сердечный цикл, нервный импульс, дыхание, нефрон, пищеварение и другие темы по этапам.'),
 S('main','header .tr-open','Практика','Тренажёры и справочники: ЭКГ по ленте, задачи на дозы, латинские карточки, положения пациента, повязки, стоматология.'),
 S('main','header .d3-open','3D','Всё, что связано с объёмными моделями: биомеханика, остановка кровотечения, области живота, точки на теле, анестезия и прикусы, инструменты и крупные органы.'),
]],
['around','Кнопки вокруг модели',[
 S('main','#openLeftBtn','Кнопка «Слои»','Открывает левую панель: пресеты вида, слои (мышцы, кости, органы, сосуды, нервы), сечения и указатель структур.',{opt:1,m:1}),
 S('main','#openRightBtn','Кнопка «Инфо»','Открывает карточку выбранной структуры: название, описание, функция, клиническое значение и ссылки.',{opt:1,m:1}),
 S('main','#viewToggle','Кнопка «Вид»','Открывает список готовых ракурсов камеры.',{opt:1}),
 S('view','.view-controls','Ракурсы камеры','• Спереди — обычный вид.\n• Сзади — спина.\n• Слева и Справа — вид сбоку.\n• Сверху — взгляд на макушку.\nНажмите нужный, и камера повернётся сама.'),
 S('main','.skin-status-pill','Прозрачность кожи','Показывает, насколько сейчас видна кожа. Изменить это можно ползунком «Кожа и волосы» в панели «Слои».',{opt:1,d:1}),
 S('main','#btnResetSelection','Сброс','Снимает выделение, отменяет изоляцию и возвращает камеру в исходное положение. Нажмите, если запутались.'),
 S('main','#btnShowAllLayers','Показать всё','Включает сразу все слои тела. Кнопка меняется на «Вернуть обратно»: второе нажатие вернёт прежний набор.'),
 S('main','#btnIsolateSelected','Изолировать','Оставляет на экране только выбранную структуру, всё остальное скрывается. Сначала выберите что-нибудь на модели. Повторное нажатие вернёт остальное.'),
 S('main','#btnQuiz','Тренажёр','Проверка знаний прямо на модели: найти структуру, назвать подсвеченную или повторить по карточкам. Дальше есть отдельный раздел обучения про него.'),
]],
['left','Панель «Слои»',[
 side('#toggleSilentMode','Немой атлас','Прячет все названия, чтобы проверить себя: нажимаете на структуру, вспоминаете название и только потом открываете ответ. Повторное нажатие возвращает обычный режим.'),
 side('#collapseLeftBtn','Закрыть панель','Скрывает эту панель, чтобы модели было больше места. Открыть снова можно кнопкой «Слои».'),
 side('.resizer-left','Ширина панели','Потяните за эту полосу мышью, чтобы сделать панель шире или уже. Справа есть такая же.',{opt:1,d:1}),
 side('#presetGrid','Пресеты вида','Готовые наборы слоёв в одно нажатие:\n• Атлас (мышцы) — мышцы и кости.\n• Скелет и связки.\n• Органы. • Сосуды. • Нервная система.\n• Кожа. • Лимфа.\n• Всё сразу — все слои вместе.'),
 side('#layersList .layer-item:nth-child(2) input[type=checkbox]','Галочка слоя','Включает и выключает слой целиком. Здесь это поверхностные мышцы: уберите галочку, и откроются глубокие.'),
 side('#rng-muscles_superficial','Ползунок прозрачности','Делает слой полупрозрачным, чтобы видеть, что лежит под ним. Число справа — насколько слой виден, в процентах.'),
 side('#layersList','Все слои','Кожа, мышцы поверхностные и глубокие, кости, связки, органы, железы, лимфа, половая система, артерии, вены, мозг и нервы. Рядом с русским названием указано латинское.'),
 side('#leftPanel .clip-grid','Плоскость сечения','Разрезает тело:\n• Нет — без разреза.\n• Сагиттальная — на правую и левую части.\n• Фронтальная — на переднюю и заднюю.\n• Горизонтальная — на верхнюю и нижнюю.\nПосле выбора появится ползунок, которым двигают срез.'),
 side('#leftPanel details.marks','Повторить перед зачётом','Ваш список трудных структур. Они попадают сюда из карточки кнопкой «Повторить перед зачётом». Нажмите на строку, чтобы открыть структуру.'),
 side('#structuresList','Указатель структур','Все структуры атласа по группам. Нажмите на заголовок группы, чтобы раскрыть список, а потом на название — структура покажется на модели.'),
]],
['find','Поиск и карточка структуры',[
 S('search','header .search-box','Как искать','Начните вводить название. Здесь для примера набрано «большая грудная».'),
 S('search','#searchResults','Результаты поиска','Крупно — русское название, ниже — латинское. Нажмите на нужную строку.'),
 S('selected','#callout3D','Подпись на модели','Найденная структура подсвечена, камера приблизилась к ней, а подпись показывает оба названия.',{opt:1,alt:'#viewport'}),
 S('selected','#openRightBtn','Открыть карточку','Теперь нажмите «Инфо», чтобы прочитать о структуре.',{opt:1,m:1}),
 card('#collapseRightBtn','Закрыть карточку','Крестик скрывает панель с информацией.'),
 card('#rightPanel .badges-row','Слой и система','Метки показывают, к какому слою и какой системе относится структура.'),
 card(['#infoRu','#infoLa'],'Название','Русское и латинское название. В латинском отмечено ударение.'),
 card(byText('#rightPanel button','Произнести по-латыни'),'Произнести по-латыни','Голос вашего устройства прочитает латинское название, чтобы запомнить произношение.',{opt:1}),
 card(byText('#rightPanel button','По-русски'),'Произнести по-русски','То же для русского названия.',{opt:1}),
 card(byText('#rightPanel button','Как работает'),'Как работает','Открывает анимацию из раздела «Физиология», связанную с этой структурой. Кнопка есть не у всех.',{opt:1}),
 card('#infoDesc','Описание и функция','Что это и какую работу выполняет. У мышц ниже указаны начало и прикрепление.',{up:1}),
 card('#infoClinical','Клинический акцент','Что важно медику: травмы, симптомы, где проверяют или куда вводят инъекции.',{up:1}),
 card('#infoRefs','Читать подробнее','Ссылки на статьи в интернете. Открываются в новой вкладке.',{up:1}),
 card('#btnMark','Повторить перед зачётом','Добавляет структуру в ваш список для повторения. Список виден в панели «Слои» и есть отдельной темой в тренажёре.'),
 card(byText('#rightPanel button','Поделиться'),'Поделиться','Отправляет ссылку, которая откроет атлас сразу на этой структуре.',{opt:1}),
 card(byText('#rightPanel button','Нашли ошибку'),'Нашли ошибку?','Готовит сообщение с названием структуры, чтобы вы дописали, что не так, и отправили.',{opt:1}),
 card('#btnFocusSelected','Фокус','Приближает камеру к выбранной структуре.'),
 card('#btnIsolateCard','Изолировать','Оставляет на модели только эту структуру. Второе нажатие возвращает остальные.'),
 card('#btnOffline','Работа без интернета','Один раз скачайте модели при хорошем интернете, и атлас будет открываться без сети.',{opt:1}),
 card('#rightPanel details.credits','Источники моделей','Откуда взяты 3D-модели и по каким лицензиям.'),
 card('#rightPanel .hotkeys','Управление','Краткая памятка: мышь, пальцы и клавиша Esc для сброса.',{opt:1,d:1}),
]],
['menu','Отделы тела и крупные органы',[
 S('menu','#atlasMenu [data-region]','Отделы тела','• Всё тело.\n• Голова и шея.\n• Грудь и спина.\n• Живот и таз.\n• Руки. • Ноги.\nНа экране останется только выбранная часть тела.',{frame:1}),
 S('menu','#atlasMenu [data-detail]','Крупный вид органа','Отдельные подробные модели: сердце, почка, головной мозг, женская половая система, молочная железа, органы дыхания, зубы, пищеварительная система. Список можно прокрутить.',{frame:1}),
]],
['teeth','Крупный вид: зубы',[
 S('teeth','#viewport','Крупный вид органа','Это пример: модель зубов. Её тоже можно крутить, приближать и нажимать на отдельные зубы. Так же устроены и другие органы.'),
 S('teeth','#detailBack','К телу','Возвращает ко всему телу.'),
 S('teeth','#detailSee','Прозрачные стенки','Делает наружные части прозрачными, чтобы увидеть, что внутри.'),
 S('teeth','#detailSpread','Разобрать','Потяните ползунок вправо, и части модели разъедутся в стороны. Влево — соберутся обратно.'),
 S('teeth',byText('.detail-bar button','Изолировать'),'Изолировать часть','Оставляет только выбранный зуб или деталь. Сначала нажмите на неё на модели.'),
 S('teeth',byText('.detail-bar button','Десна'),'Десна','Переключает состояние десны по кругу: норма, гипертрофия, лёгкая и выраженная рецессия.'),
 S('teeth',byText('.detail-bar button','Формула'),'Зубная формула','Открывает таблицу номеров зубов по системе FDI. Нажмите на номер, и этот зуб выделится на модели.'),
 S('teeth',byText('.detail-bar button','Слои и связки'),'Слои и связки: тренажёр','Показывает один зуб по слоям (эмаль, дентин, пульпа, цемент, связки) и проверяет, знаете ли вы их.'),
 S('teeth','#jawToggle','Челюсти','Открывает переключатели челюстей. Кнопка есть только в виде «Зубы».',{opt:1}),
 S('jaws',byText('#viewport button','Обе челюсти'),'Обе челюсти','Показывает верхний и нижний ряды вместе.',{opt:1}),
 S('jaws',()=>$$('#viewport button').filter(e=>vis(e)&&/^(Верхняя|Нижняя)$/.test(e.textContent.trim())),'Верхняя и нижняя','Оставляет только один ряд зубов, чтобы рассмотреть жевательные поверхности.',{opt:1}),
 S('jaws',byText('#viewport button','Дёсны'),'Дёсны','Скрывает и показывает дёсны.',{opt:1}),
 S('jaws',byText('#viewport button','Поверхности'),'Поверхности','Раскрашивает стороны зубов разными цветами и показывает, какой цвет что означает.',{opt:1}),
 S('teeth','#btnLabels','Подписи','Включает названия частей прямо на модели. Эта кнопка есть в крупных видах органов.'),
]],
['quiz','Тренажёр на модели',[
 S('quiz','#qTopic','Тема','Что повторять: база для колледжа, всё основное, кости, мышцы, органы, сосуды и нервы, связки, отдел тела, ваши ошибки или закладки.'),
 S('quiz','#qMode','Режим','• Найти на модели — дано название, нажмите на структуру.\n• Назвать подсвеченное — выберите название.\n• Карточки — вспомните и проверьте себя.'),
 S('quiz','#qLang','Язык названий','Задания по-русски или по-латыни.'),
 S('quiz',['#quizText','#qOptions'],'Задание','Здесь написано, что нужно сделать. Если есть варианты ответа, они появляются под заданием.',{up:1}),
 S('quiz','#qStats','Ваш счёт','Сколько верных ответов сейчас и сколько структур в теме уже освоено.'),
 S('quiz','#btnProgress','Прогресс','Открывает сводку: как идут дела по темам.',{opt:1}),
 S('quiz','#qReset','Сбросить прогресс','Стирает результаты и список ошибок. Сайт сначала переспросит.'),
 S('quiz','#quizNext','Пропустить или Дальше','Переходит к следующему вопросу.'),
 S('quiz','#qClose','Закрыть тренажёр','Возвращает к обычному атласу. Кнопка «Тренажёр» делает то же.'),
]],
['med','Раздел «Медицина»',[
 S('med','#medClose','К атласу','Закрывает раздел и возвращает к 3D-модели.'),
 S('med','#medChips .med-group:nth-child(1)','Манипуляции','• Инъекции — места, угол иглы и порядок действий.\n• Пульс и давление.\n• Электроды ЭКГ — куда накладывать.\n• Термометрия.\n• Расчёт доз и разведение.\nНажмите на тему, и она откроется ниже. Повторное нажатие закроет.'),
 S('med','#medChips .med-group:nth-child(2)','Неотложная помощь','• Реанимация (СЛР).\n• Неотложные состояния.\n• Помощь детям.'),
 S('med','#medChips .med-group:nth-child(3)','Уход','• Асептика и безопасность.\n• Пролежни и уход.\n• Зубы и полость рта.'),
 S('med','#medChips .med-group:nth-child(4)','Теория','• Круги кровообращения.\n• Дыхание.\n• Пищеварение.\n• Нормы показателей.'),
 S('med','#medChips .med-group:nth-child(5)','Проверка себя','• Тест — вопросы с вариантами ответа.\n• Прогресс — ваши результаты.'),
 S('med','#medChips .med-group:nth-child(6)','Все темы','• Показать всё — открыть все темы одной страницей.\n• Убрать всё — закрыть открытые темы.'),
 S('med','#medBody','Материал темы','Здесь выбранные темы: таблицы, схемы и порядок действий. Прокручивайте вниз.',{up:1}),
]],
['d3','Раздел «3D»',[
 S('home3d','#tr .tr-head button','Закрыть раздел','Крестик возвращает к атласу. Внутри подразделов стрелка «Назад» возвращает к этому списку.'),
 S('home3d',tr('Биомеханика'),'Биомеханика','Как движется тело: суставы, мышцы, позвоночник, ходьба, челюсть, травмы и проверка знаний. Подробно — в следующем разделе обучения.'),
 S('home3d',tr('Остановка кровотечения'),'Остановка кровотечения','На 3D-модели показаны точки прижатия артерий и места, где накладывают жгут.'),
 S('home3d',tr('9 областей живота'),'9 областей живота','Живот разделён на области: нажмите и узнайте, какие органы лежат под каждой.'),
 S('home3d',tr('Точки на 3D'),'Точки на 3D','Ориентиры на теле: места уколов, где считают пульс и другие.'),
 S('home3d',tr('Анестезия на 3D'),'Анестезия на 3D','Восемь методов обезболивания в стоматологии: куда вводят и какая зона немеет.'),
 S('home3d',tr('Прикусы на 3D'),'Прикусы на 3D','Девять видов прикуса на челюстях и на схеме.'),
 S('home3d',tr('Угадай инструмент'),'Угадай инструмент','Игра-проверка: вам показывают 3D-модель, а вы выбираете название.'),
 S('home3d',tr('Стоматологические приборы'),'Стоматологические приборы','Более 200 инструментов и приборов по задачам. Как там всё устроено, показано в следующем разделе обучения.'),
 S('home3d',tr('Хирургия'),'Хирургия','Более 280 хирургических инструментов и приборов операционной с 3D-моделями, по группам задач: от скальпелей и зажимов до травматологии, эндоскопии и наркозной аппаратуры.'),
 S('home3d',tr('Сердце: камеры'),'Сердце','Крупная модель: предсердия, желудочки, клапаны.'),
 S('home3d',tr('Почка в разрезе'),'Почка','Капсула, корковое вещество, пирамиды и сосочки.'),
 S('home3d',tr('Головной мозг'),'Головной мозг','Доли, извилины, ядра и желудочки.'),
 S('home3d',tr('Женская половая система'),'Женская половая система','Матка, маточные трубы и яичники.'),
 S('home3d',tr('Молочная железа'),'Молочная железа','Доли, протоки и связки.'),
 S('home3d',tr('Органы дыхания'),'Органы дыхания','Нос, гортань, трахея, бронхи и лёгкие.'),
 S('home3d',tr('Зубы'),'Зубы','28 зубов и дёсны с номерами и поверхностями.'),
 S('home3d',tr('Пищеварительная система'),'Пищеварительная система','Рот, глотка, желудок, кишечник и печень.'),
]],
['bio','Раздел «Биомеханика»',[
 S('bio','#bio .bio-head button[aria-label="Закрыть"]','Закрыть биомеханику','Крестик возвращает в раздел «3D».'),
 S('bio',byText('#bio .bio-home button','Основы'),'Основы','Плоскости и оси, три рода рычагов в теле с расчётом силы, виды сокращения и роли мышц.'),
 S('bio',byText('#bio .bio-home button','Суставы'),'Суставы и движения','10 суставов: каждое движение с градусами, плоскостью, осью и работающими мышцами.'),
 S('bio',byText('#bio .bio-home button','Позвоночник'),'Позвоночник','Строение, осанка и её нарушения, нагрузка на диски, как поднимать пациента.'),
 S('bio',byText('#bio .bio-home button','Ходьба'),'Ходьба','Восемь фаз шага, мышцы по фазам и нарушения походки.'),
 S('bio',byText('#bio .bio-home button','Жевание'),'Жевание и ВНЧС','Движения нижней челюсти, суставной диск, жевательные мышцы.'),
 S('bio',byText('#bio .bio-home button','травм'),'Механизмы травм','Как получаются вывихи, переломы и растяжения, признаки и первая помощь.'),
 S('bio',byText('#bio .bio-home button','Проверка'),'Проверка знаний','Тест из 10 вопросов, часть — по движущейся 3D-модели.'),
 S('bioJoints','#bio .bio-stage','Движущаяся модель','Кости и мышцы из атласа. Крутите пальцем или мышью, приближайте двумя пальцами. Надпись вверху показывает, что происходит и на сколько градусов.'),
 S('bioJoints','#bio .bio-views','Виды','• Сп — спереди, Бок — сбоку, Сз — сзади.\n• «+» и «−» — приблизить и отдалить.\n• ⟲ — вернуть исходный вид.'),
 S('bioJoints','#bio .bio-ctl','Управление движением','Пауза или пуск. Ползунок останавливает движение в любом положении. «1×» меняет скорость.'),
 S('bioJoints','#bio .bio-panel > div:nth-child(1)','Выбор сустава','Плечевой, локтевой, предплечье, запястье, пальцы, тазобедренный, колено, голеностоп, шея и туловище. Ленту можно листать вбок.'),
 S('bioJoints','#bio .bio-panel > div:nth-child(2)','Выбор движения','Сгибание, разгибание, отведение, ротация и другие движения выбранного сустава.'),
 S('bioJoints','#bio .bio-panel table','Норма, плоскость и ось','Сколько градусов в норме, в какой плоскости и вокруг какой оси идёт движение.',{up:1}),
 S('bioJoints','#bio .bio-checks','Что показывать','Галочки включают мышцы, связки и остальные мышцы полупрозрачно.',{opt:1}),
 S('bioJoints','#bio .bio-mus','Мышцы движения','Нажмите на название, и мышца подсветится на модели. Нажмите ещё раз, чтобы снять выделение.',{opt:1,up:1}),
 S('bioJoints','#bio .bio-head button[aria-label="Назад"]','Назад','Возвращает к списку разделов биомеханики. Кнопка «Назад» на телефоне делает то же самое.'),
 S('bioBasics','#bio .bio-panel > div:nth-child(1)','Темы основ','Плоскости и оси, рычаги, виды сокращения, роли мышц. Под ними бывают свои кнопки с вариантами.'),
 S('bioSpine','#bio .bio-panel > div:nth-child(1)','Темы о позвоночнике','• Строение — отделы цветом.\n• Изгибы и осанка — норма и пять нарушений.\n• Нагрузка на диски — 11 положений тела.\n• Подъём пациента — правильно и неправильно, с расчётом нагрузки.'),
 S('bioGait','#bio .bio-panel .bio-chips','Виды походки','Норма и четыре нарушения. Ослабленные мышцы отмечены фиолетовым.'),
 S('bioGait','#bio .bio-panel .bio-mus','Фазы шага','Нажмите на фазу, и модель остановится на ней.',{up:1}),
 S('bioTmj','#bio .bio-panel .bio-chips','Движения челюсти','Открывание, закрывание, вперёд, назад, в стороны, жевание и диаграмма Поссельта. Жёлтая линия — путь нижних резцов.'),
 S('bioInj','#bio .bio-panel .bio-chips','Выбор травмы','12 травм. Ниже — механизм, признаки и первая помощь.'),
 S('bioQuiz','#bio .bio-panel .bio-btn','Темы теста','Выберите все темы вперемешку, только движения по 3D или одну тему. Лучший результат запоминается.'),
]],
['tools','Инструменты и приборы',[
 S('tools',tool('.tv'),'3D-модель инструмента','Крутите пальцем или мышью, приближайте двумя пальцами или колесом.'),
 S('tools',tool('.ti'),'Описание','Название, назначение и по каким признакам узнать инструмент.'),
 S('tools',tool('.tl select'),'Задачи','Показывает только одну группу: осмотр, анестезия, эндодонтия, удаление зубов, ортодонтия, оборудование и так далее.'),
 S('tools',tool('.tl input'),'Поиск инструмента','Введите часть названия, например «щипцы» или «зонд».'),
 S('tools',tool('.tl'),'Список','Нажмите на строку с картинкой, чтобы открыть модель. Список прокручивается.',{up:1}),
 S('tools',tool('[data-a=prev]'),'Предыдущий','Открывает инструмент выше по списку.'),
 S('tools',tool('[data-a=next]'),'Следующий','Открывает инструмент ниже по списку.'),
 S('tools',tool('[data-a=part]'),'Рабочая часть','Приближает конец инструмента, которым работают. У крупных приборов этой кнопки нет.',{opt:1}),
 S('tools',tool('[data-a=all]'),'Целиком','Возвращает вид всего инструмента.',{opt:1}),
 S('tools','#toolsClose','Назад','Закрывает инструменты и возвращает в раздел «3D».'),
]],
['phys','Раздел «Физиология»',[
 S('phys','#phys .ph-head button','К атласу','Закрывает раздел физиологии.'),
 S('phys','#phys .ph-row input:not([type=range])','Поиск темы','Введите слово, чтобы быстро найти нужную анимацию.'),
 S('phys',byText('#phys .ph-row button','☀️'),'Тема оформления','Переключает светлый и тёмный фон.',{opt:1}),
 S('phys','#phys .ph-cats','Группы тем','Сердце и кровь, органы, регуляция, чувства, патология. Цифра — сколько тем в группе.'),
 S('phys','#phys .ph-subs','Подразделы и список','Внутри группы темы разложены по подразделам. «☰ Все темы» показывает весь список группы.'),
 S('phys','#phys .ph-chips','Темы','Нажмите на тему выбранной группы. Ленту можно листать вбок.'),
 S('phys','#phys .p3box canvas','3D-анимация','Объёмная модель процесса. Крутите пальцем или мышью. Есть не у всех тем.',{opt:1}),
 S('phys',byText('#phys .p3box button','Показать подписи'),'Масштаб и подписи','Кнопки «+» и «−» рядом приближают и отдаляют модель, а эта включает названия частей.',{opt:1}),
 S('phys','#phys .p3seg','Этапы','Каждая чёрточка — этап процесса. Нажмите на неё, чтобы перейти к этапу.',{opt:1}),
 S('phys','#phys .p3row','Управление анимацией','Назад на этап, пауза или пуск, следующий этап. Слева — название текущего этапа.',{opt:1}),
 S('phys','#phys .p3go','Открыть орган в атласе','Переходит к крупной 3D-модели этого органа.',{opt:1}),
 S('phys','#phys .ph-wrap','Схема','Тот же процесс в виде плоской схемы с подписями.',{opt:1,up:1}),
 S('phys','#phys .ph-full','Крупнее','Разворачивает схему на весь экран.',{opt:1}),
 S('phys',byText('#phys .ph-row button','⏮'),'Предыдущий этап','Кнопки под схемой управляют той же анимацией: здесь — шаг назад.',{opt:1}),
 S('phys',byText('#phys .ph-row button','Скорость'),'Скорость','Меняет скорость анимации: можно замедлить, чтобы рассмотреть.',{opt:1}),
 S('phys',byText('#phys .ph-row button','Подписи:'),'Подписи на схеме','Включает и выключает названия на схеме.',{opt:1}),
 S('phys',byText('#phys h4','Проверь себя'),'Проверь себя','Ниже вопросы по теме. Нажмите на вопрос, чтобы увидеть ответ.',{opt:1}),
]],
['pr','Раздел «Практика»',[
 S('homePr','#tr .tr-head button','Закрыть раздел','Крестик возвращает к атласу.'),
 S('homePr',tr('Тренажёр ЭКГ'),'Тренажёр ЭКГ','Показывают ленту ЭКГ, вы определяете ритм. Всего 13 ритмов.'),
 S('homePr',tr('Задачи на дозы'),'Задачи на дозы','Каждый раз новые числа. После ответа — разбор решения.'),
 S('homePr',tr('Латинские карточки'),'Латинские карточки','Термин с одной стороны, перевод с другой. Трудные повторяются чаще.'),
 S('homePr',tr('Положения пациента'),'Положения пациента','Схемы положений (Фаулера, Симса и другие) и когда их применяют.'),
 S('homePr',tr('Повязки'),'Повязки','Пошаговые схемы наложения семи повязок.'),
 S('homePr',tr('Зубная карта'),'Зубная карта и КПУ','Отмечаете состояние каждого зуба, индекс КПУ считается сам.'),
 S('homePr',tr('номер и поверхность'),'Номер и поверхность зуба','Тренажёр: номера зубов по FDI и пять поверхностей.'),
 S('homePr',tr('От кариеса'),'От кариеса до периодонтита','Стадии поражения зуба с анимацией.'),
 S('homePr',tr('по Блэку'),'Классы полостей по Блэку','Схемы классов и проверка себя.'),
 S('homePr',tr('Гигиена'),'Гигиена','Метод чистки по Бассу и расчёт гигиенических индексов.'),
 S('homePr',tr('Лотки'),'Лотки','Выберите, какие инструменты положить на лоток для манипуляции.'),
]],
['end','Завершение',[
 S('main','#tourBtn','Обучение всегда рядом','Эта кнопка снова открывает обучение: всё с начала или любой раздел по выбору. Успехов в учёбе!'),
]],
];
const ALL=CH.flatMap(([id,name,list])=>list.map(s=>({...s,ch:id,chName:name})));
const forScreen=()=>ALL.filter(s=>mobile()?!s.d:!s.m);
let STEPS=ALL;

/* ================= экраны ================= */
let cur='main',saved=null;
const panelOpen=id=>{const p=$(id);return p&&!p.classList.contains('collapsed')};
async function reset(){
 const bm=$('#bio');if(bm&&!bm.hidden){window.BIO.close();await sleep(80)}
 const t=$('#tools');if(t&&!t.hidden){click('#toolsClose');await sleep(80)}
 if(window.PR){window.PR.endModel&&window.PR.endModel();window.PR.close()}
 const ph=$('#phys');if(ph&&vis(ph)){click('#phys .ph-head button')}
 const med=$('#med');if(med&&!med.hidden)click('#medClose');
 if(document.body.classList.contains('quiz')){const c=$('#qClose');c&&c.click()}
 if(window.atlasDetail&&window.atlasDetail()){window.atlasCloseDetail();await sleep(200)}
 $('#atlasMenu')?.classList.remove('active');
 const inp=$('#searchInput');if(inp&&saved&&saved.typed){inp.value='';inp.dispatchEvent(new Event('input',{bubbles:true}));saved.typed=false}
 $('#searchResults')?.classList.remove('active');inp&&inp.blur();
 if($('.view-controls.open'))click('#viewToggle');
 if(mobile()){if(panelOpen('#leftPanel'))click('#collapseLeftBtn');if(panelOpen('#rightPanel'))click('#collapseRightBtn')}
 if(saved&&saved.selected){$('#btnResetSelection')?.click();saved.selected=false}
}
async function search(){const i=$('#searchInput');saved.typed=true;i.value='большая грудная';i.dispatchEvent(new Event('input',{bubbles:true}));await until(()=>$('#searchResults .search-item'),3000)}
/* биомеханика: открыть раздел и дождаться 3D-модели */
async function openBio(id){window.BIO.open();if(id)window.BIO.go(id);await until(()=>$('#bio .bio-panel').children.length&&(!id||id==='quiz'||window.BIO.state().ready),40000);await sleep(400)}
const OPEN={
 main:async()=>{},
 left:async()=>{if(!panelOpen('#leftPanel'))click('#openLeftBtn');await sleep(350)},
 view:async()=>{click('#viewToggle');await sleep(200)},
 search,
 selected:async()=>{await search();$('#searchResults .search-item')?.click();saved.selected=true;await sleep(1200)},
 info:async()=>{await OPEN.selected();if(!panelOpen('#rightPanel'))click('#openRightBtn');await sleep(400)},
 menu:async()=>{click('#atlasMenuBtn');await sleep(300)},
 teeth:async()=>{if(!window.atlas?.openDetail)return;window.atlas.openDetail('teeth');await until(()=>vis($('#detailSee'))&&vis($('#jawToggle')),40000);await sleep(500)},
 jaws:async()=>{await OPEN.teeth();click('#jawToggle');await sleep(300)},
 quiz:async()=>{click('#btnQuiz');await until(()=>{const q=$('#quizText');return q&&q.textContent&&!q.textContent.startsWith('Загружаю')},30000);await sleep(300)},
 med:async()=>{click('#btnMed');await sleep(400)},
 bio:()=>openBio(),
 bioBasics:()=>openBio('basics'),
 bioJoints:()=>openBio('joints'),
 bioSpine:()=>openBio('spine'),
 bioGait:()=>openBio('gait'),
 bioTmj:()=>openBio('tmj'),
 bioInj:()=>openBio('injury'),
 bioQuiz:()=>openBio('quiz'),
 home3d:async()=>{window.PR.show('home3d');await sleep(150)},
 homePr:async()=>{window.PR.show('home');await sleep(150)},
 tools:async()=>{window.PR.show('home3d');await sleep(100);byText('#tr .tr-btn','Стоматологические приборы')()[0]?.click();await until(()=>vis($('#tools .tn'))&&$('#tools .it'),30000);await sleep(400)},
 phys:async()=>{click('header .phys-open:not(.tr-open)');await sleep(1200)},
};
async function go(screen){
 if(screen===cur)return;
 /* соседние экраны не переоткрываем заново */
 if(screen==='info'&&cur==='selected'){if(!panelOpen('#rightPanel'))click('#openRightBtn');await sleep(400)}
 else if(screen==='selected'&&cur==='search'){$('#searchResults .search-item')?.click();saved.selected=true;await sleep(1200)}
 else if(screen==='jaws'&&cur==='teeth'){click('#jawToggle');await sleep(300)}
 else if(screen==='teeth'&&cur==='jaws'){click('#jawToggle');await sleep(300)}
 else{await reset();await OPEN[screen]()}
 cur=screen;
}
let chain=Promise.resolve();
const queue=f=>chain=chain.then(f).catch(e=>console.warn('tour',e));
/* слои до обучения: тренажёр и поиск их меняют */
const layers=()=>$$('#layersList input[type=range]').map(e=>[e.id,e.value,e.closest('.layer-item').querySelector('input[type=checkbox]').checked]);
function restoreLayers(snap){for(const[id,v,on]of snap){const r=document.getElementById(id);if(!r)continue;const c=r.closest('.layer-item').querySelector('input[type=checkbox]');
 if(r.value!==v){r.value=v;r.dispatchEvent(new Event('input',{bubbles:true}))}
 if(c.checked!==on){c.checked=on;c.dispatchEvent(new Event('change',{bubbles:true}))}}}

/* ================= окно ================= */
const css=`
#tourBtn{position:absolute;top:12px;left:50%;transform:translateX(-50%);z-index:21;min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--accent);background:var(--panel2);color:var(--accent2);font:inherit;font-size:12.5px;font-weight:700;white-space:nowrap;cursor:pointer}
#tourBtn.pulse{animation:tourPulse 1s ease-in-out 4}
@keyframes tourPulse{50%{box-shadow:0 0 0 8px rgba(85,214,165,.35)}}
body.quiz #tourBtn{display:none}
#tour{position:fixed;inset:0;z-index:5000;touch-action:none;font-size:14px;color:var(--text)}
#tour .hl{position:fixed;border:2px solid #5ff0bd;border-radius:12px;box-shadow:0 0 0 9999px rgba(0,0,0,.66),0 0 16px 2px #5ff0bd;pointer-events:none;transition:left .2s,top .2s,width .2s,height .2s}
#tour.center .hl{left:50%!important;top:50%!important;width:0!important;height:0!important;border:0}
#tour svg{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
#tour svg path.l{fill:none;stroke:#ffd166;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:9 7;animation:tourDash .8s linear infinite;filter:drop-shadow(0 0 3px #000)}
#tour svg path.h{fill:#ffd166;filter:drop-shadow(0 0 3px #000)}
@keyframes tourDash{to{stroke-dashoffset:-16}}
#tour .box{position:fixed;display:flex;flex-direction:column;background:var(--panel2,#0e1714);border:1px solid var(--accent,#55d6a5);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.6);overflow:hidden}
#tour .top{display:flex;align-items:center;gap:8px;padding:8px 8px 0 14px}
#tour .meta{flex:1;font-size:11.5px;opacity:.7;line-height:1.3}
#tour .bar{height:3px;margin:6px 14px 0;background:var(--border);border-radius:3px;flex:none}#tour .bar i{display:block;height:100%;background:var(--accent);border-radius:3px}
#tour h3{margin:0;padding:8px 14px 4px;font-size:16px;color:var(--accent2)}
#tour .txt{padding:0 14px 4px;line-height:1.5;white-space:pre-line;overflow:auto;min-height:0;touch-action:pan-y;overscroll-behavior:contain}
#tour .nav{display:flex;gap:6px;padding:8px 10px 10px;flex:none}
#tour button{font:inherit;font-size:13px;min-height:38px;padding:0 12px;border-radius:10px;border:1px solid var(--border);background:var(--panel);color:var(--text);cursor:pointer;white-space:nowrap}
#tour button.go{background:var(--accent);border-color:var(--accent);color:#06130f;font-weight:700}
#tour button.skip{min-height:32px;font-size:12px;padding:0 10px}
#tour button:disabled{opacity:.4}
#tour .nav button{flex:1;padding:0 6px}
#tour .list{display:grid;gap:6px;padding:6px 14px 14px;overflow:auto;min-height:0;touch-action:pan-y;overscroll-behavior:contain}
#tour .list button{text-align:left;white-space:normal;padding:8px 12px}
#tour p{margin:0;padding:0 14px 8px;line-height:1.5}
`;
let root,hl,svg,box,idx=0,dir=1,busy=false,raf=0,targets=[],last='',run=0,snap=null,mode='';
const h=(tag,cls,parent,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;parent&&parent.append(e);return e};
const button=(parent,text,cls,fn)=>{const b=h('button',cls,parent,text);b.type='button';b.onclick=fn;return b};

function resolve(sel){if(!sel)return[];
 const list=typeof sel==='function'?sel():(Array.isArray(sel)?sel:[sel]).flatMap(x=>typeof x==='string'?$$(x):resolve(x));
 return list.filter(vis)}
/* область цели, обрезанная по экрану и по прокручиваемым родителям */
function rectOf(els){let L=1e9,T=1e9,R=-1e9,B=-1e9;
 for(const e of els){const r=e.getBoundingClientRect();let l=r.left,t=r.top,rr=r.right,b=r.bottom;
  for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/(auto|scroll|hidden)/.test(s.overflow+s.overflowX+s.overflowY)){const q=p.getBoundingClientRect();l=Math.max(l,q.left);t=Math.max(t,q.top);rr=Math.min(rr,q.right);b=Math.min(b,q.bottom)}if(s.position==='fixed')break}
  if(rr<=l||b<=t)continue;L=Math.min(L,l);T=Math.min(T,t);R=Math.max(R,rr);B=Math.max(B,b)}
 const W=innerWidth,H=innerHeight;L=Math.max(L,3);T=Math.max(T,3);R=Math.min(R,W-3);B=Math.min(B,H-3);
 return R>L&&B>T?{left:L,top:T,right:R,bottom:B,width:R-L,height:B-T}:null}

function place(){
 if(!root||mode!=='step')return;
 const W=innerWidth,H=innerHeight,r=targets.length?rectOf(targets):null;
 const key=[W,H,r&&[r.left,r.top,r.width,r.height].map(Math.round),box.querySelector('h3')?.textContent].join();
 if(key===last)return;last=key;
 const w=Math.min(360,W-20);box.style.transform='';box.style.width=w+'px';box.style.maxHeight=Math.round(H*(W>H?.9:.6))+'px';
 let ch=box.offsetHeight;
 root.classList.toggle('center',!r);
 if(!r){box.style.left=(W-w)/2+'px';box.style.top=Math.max(10,(H-ch)/2)+'px';svg.innerHTML='';return}
 const pad=4,t={left:Math.max(1,r.left-pad),top:Math.max(1,r.top-pad),right:Math.min(W-1,r.right+pad),bottom:Math.min(H-1,r.bottom+pad)};
 Object.assign(hl.style,{left:t.left+'px',top:t.top+'px',width:t.right-t.left+'px',height:t.bottom-t.top+'px'});
 const gap=44,m=8,cx=(t.left+t.right)/2,cy=(t.top+t.bottom)/2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const below=H-t.bottom-gap-m,above=t.top-gap-m,right=W-t.right-gap-m,left=t.left-gap-m;
 let x=clamp(cx-w/2,10,W-w-10),y,side;
 if(below>=ch){y=t.bottom+gap;side='b'}
 else if(above>=ch){y=t.top-gap-ch;side='a'}
 else if(right>=w){side='r';x=t.right+gap;y=clamp(cy-ch/2,m,H-ch-m)}
 else if(left>=w){side='l';x=t.left-gap-w;y=clamp(cy-ch/2,m,H-ch-m)}
 else if(Math.max(below,above)>=200){side=below>=above?'b':'a';box.style.maxHeight=Math.max(below,above)+'px';ch=box.offsetHeight;y=side==='b'?t.bottom+gap:t.top-gap-ch}
 else{/* цель занимает почти весь экран: окно поверх неё, снизу или сверху */
  box.style.maxHeight=Math.round(H*.52)+'px';ch=box.offsetHeight;side=cy>H*.6?'in-top':'in-bottom';y=side==='in-top'?m+4:H-ch-m-4}
 box.style.left=x+'px';box.style.top=y+'px';
 /* стрелка */
 let s,e,c;const inx=v=>clamp(v,t.left+Math.min(22,(t.right-t.left)/2),t.right-Math.min(22,(t.right-t.left)/2)),iny=v=>clamp(v,t.top+Math.min(18,(t.bottom-t.top)/2),t.bottom-Math.min(18,(t.bottom-t.top)/2));
 if(side==='b'||side==='a'){const sx=clamp(cx+(cx<W/2?50:-50),x+26,x+w-26),ex=inx(cx);
  s=[sx,side==='b'?y:y+ch];e=[ex,side==='b'?t.bottom+3:t.top-3];c=[ex,(s[1]+e[1])/2]}
 else if(side==='r'||side==='l'){const ey=iny(cy);s=[side==='r'?x:x+w,clamp(ey+40,y+20,y+ch-20)];e=[side==='r'?t.right+3:t.left-3,ey];c=[(s[0]+e[0])/2,ey]}
 else{const up=side==='in-bottom';e=[cx,up?Math.max(t.top+24,(t.top+y)/2-10):Math.min(t.bottom-24,(t.bottom+y+ch)/2+10)];s=[clamp(cx+60,x+26,x+w-26),up?y:y+ch];c=[e[0],(s[1]+e[1])/2]}
 if(Math.hypot(e[0]-s[0],e[1]-s[1])<14){svg.innerHTML='';return}
 const a=Math.atan2(e[1]-c[1],e[0]-c[0]),head=13,p=d=>[e[0]-head*Math.cos(a+d),e[1]-head*Math.sin(a+d)];
 const [p1,p2]=[p(.48),p(-.48)],base=[e[0]-head*.7*Math.cos(a),e[1]-head*.7*Math.sin(a)];
 svg.innerHTML=`<path class="l" d="M${s} Q${c} ${base}"/><path class="h" d="M${e} L${p1} L${p2}Z"/>`;
}
const loop=()=>{place();raf=requestAnimationFrame(loop)};

function ensureRoot(){
 if(root)return;
 root=h('div',null,document.body);root.id='tour';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Обучение по сайту');
 hl=h('div','hl',root);svg=document.createElementNS('http://www.w3.org/2000/svg','svg');root.append(svg);box=h('div','box',root);
 for(const ev of['click','pointerdown','pointerup','touchstart','touchend','wheel','dblclick','contextmenu'])root.addEventListener(ev,e=>e.stopPropagation(),{passive:true});
 cancelAnimationFrame(raf);loop();
}
/* окно по центру: приветствие и список разделов */
function panel(kind){
 ensureRoot();STEPS=forScreen();mode=kind;run++;busy=false;root.classList.add('center');svg.innerHTML='';box.textContent='';
 box.style.cssText=`left:50%;top:50%;transform:translate(-50%,-50%);width:${Math.min(380,innerWidth-20)}px;max-height:92%`;
 if(kind==='hello'){
  h('h3',null,box,'Добро пожаловать в 3D-атлас');
  h('p',null,box,'Хотите пройти обучение? Стрелками покажу, что делает каждый пункт и каждая кнопка. Его можно закрыть в любой момент.');
  const l=h('div','list',box);
  button(l,'▶ Пройти обучение','go',()=>begin(0));
  button(l,'☰ Выбрать раздел',null,()=>panel('list'));
  button(l,'Пропустить обучение',null,()=>end());
  h('p',null,box,'Позже откроете кнопкой «❓ Обучение».').style.cssText='font-size:12px;opacity:.65';
 }else{
  const top=h('div','top',box);h('div','meta',top,'Обучение по сайту');button(top,'✕ Закрыть','skip',()=>end());
  h('h3',null,box,'Выберите раздел');
  const l=h('div','list',box);
  button(l,`▶ Всё обучение с начала (${STEPS.length} шагов)`,'go',()=>begin(0));
  for(const[id,name]of CH.slice(0,-1))button(l,`${name} · ${STEPS.filter(s=>s.ch===id).length}`,null,()=>begin(STEPS.findIndex(s=>s.ch===id)));
 }
}
function frame(step,n,loading){
 box.textContent='';
 const top=h('div','top',box);h('div','meta',top,`${step.chName} · шаг ${n+1} из ${STEPS.length}`);button(top,'✕ Пропустить','skip',()=>end());
 h('div','bar',box).innerHTML=`<i style="width:${(n+1)/STEPS.length*100}%"></i>`;
 h('h3',null,box,loading?'Открываю…':step.title);
 h('div','txt',box,loading?'Секунду, загружается нужный экран.':step.text);
 const nav=h('div','nav',box);
 const back=button(nav,'← Назад',null,()=>show(idx-1,-1));back.disabled=loading||n===0;
 button(nav,'☰ Разделы',null,()=>panel('list'));
 const next=button(nav,n===STEPS.length-1?'Готово ✓':'Дальше →','go',()=>n===STEPS.length-1?end():show(idx+1,1));next.disabled=loading;
}
async function show(n,d){
 if(busy)return;
 if(n>=STEPS.length)return end();
 n=Math.max(0,n);dir=d;idx=n;const step=STEPS[n],my=++run;busy=true;mode='step';
 if(step.scr!==cur){targets=[];last='';frame(step,n,true);await sleep(30)}
 await queue(()=>go(step.scr));
 if(my!==run)return;
 let els=[];
 if(step.sel){const opt=step.opt;const ok=await until(()=>(els=resolve(step.sel)).length,opt?500:2500);
  if(!ok&&step.alt)els=resolve(step.alt);
  if(my!==run)return;
  if(!els.length){(window.__tourSkipped=window.__tourSkipped||[]).push(n+' '+step.title);busy=false;
   /* такой кнопки на этом экране нет: идём дальше */
   return show(n+d<0?n+1:n+d,n+d<0?1:d)}
  if(!step.frame&&els[0].scrollIntoView){const r=els[0].getBoundingClientRect();
   if(!['viewport','searchResults','callout3D'].includes(els[0].id)&&!els[0].closest('header'))els[0].scrollIntoView({block:step.up?'start':r.height>innerHeight*.5?'start':'center',inline:'nearest'});
   /* не даём прокрутиться самой странице */
   document.scrollingElement.scrollTop=0;document.scrollingElement.scrollLeft=0;
   const tr=$('#tr');if(tr&&!tr.hidden&&step.up)tr.scrollTop-=60}
  if(step.frame){els[0].scrollIntoView({block:'nearest'});document.scrollingElement.scrollTop=0}
 }
 targets=els;frame(step,n,false);last='';busy=false;place();
}
function begin(n){
 if(closing)return;
 ensureRoot();STEPS=forScreen();
 if(!snap){snap=layers();saved={typed:false,selected:false};cur='?'}
 mode='step';window.__tourSkipped=[];show(n,1);
}
let closing=false;
async function end(){
 if(closing||!root&&!snap)return;closing=true;
 run++;busy=false;mode='';mem.set('1');
 /* если экран ещё открывается, сначала дожидаемся его, потом возвращаем всё как было */
 if(box){box.textContent='';h('h3',null,box,'Закрываю обучение…');h('p',null,box,'Возвращаю атлас как был.');if(root){root.classList.add('center');svg.innerHTML=''}}
 if(snap){const s=snap;await queue(async()=>{await reset();cur='main';restoreLayers(s)});snap=null;saved=null}
 cancelAnimationFrame(raf);root?.remove();root=box=null;targets=[];last='';closing=false;
 const b=$('#tourBtn');if(b){b.classList.remove('pulse');void b.offsetWidth;b.classList.add('pulse')}
}
window.tourClose=end;
window.atlasTour={open:()=>panel('list'),start:(n=0)=>begin(n),get steps(){return STEPS},state:()=>({idx,busy,mode,screen:cur})};

addEventListener('keydown',e=>{if(!root)return;e.stopImmediatePropagation();
 if(e.key==='Escape')end();
 else if(mode==='step'&&!busy&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();show(idx+(e.key==='ArrowRight'?1:-1),e.key==='ArrowRight'?1:-1)}},true);

function install(){
 h('style',null,document.head,css);
 const b=h('button',null,$('#viewport'),'❓ Обучение');b.id='tourBtn';b.type='button';b.onclick=e=>{e.stopPropagation();panel('list')};
 if(!mem.get()&&!location.hash){ /* не окно поверх всего, а плашка: открытые разделы её закрывают */
  const n=h('div',null,$('#viewport'));n.id='tourNote';n.setAttribute('role','status');
  const go=h('button',null,n,'▶ Пройти обучение по атласу');go.type='button';const no=h('button',null,n,'✕');no.type='button';no.setAttribute('aria-label','Скрыть предложение обучения');
  const done=()=>{mem.set('1');n.remove()};go.onclick=e=>{e.stopPropagation();done();begin(0)};no.onclick=e=>{e.stopPropagation();done()};
  h('style',null,document.head,'#tourNote{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);z-index:30;display:flex;gap:4px;background:var(--panel);border:1px solid var(--accent);border-radius:12px;padding:4px;white-space:nowrap}#tourNote button{min-height:36px;border:0;border-radius:8px;background:none;color:var(--text);font:600 13px system-ui;padding:0 12px;cursor:pointer}#tourNote button:first-child{background:var(--accent);color:var(--bg)}body.quiz #tourNote,body.detail-mode #tourNote{display:none}');
 }
}
const ready=()=>window.atlas&&window.PR&&window.atlasLook&&$('header .d3-open')&&$('#layersList .layer-item');
addEventListener('load',async()=>{await until(ready,600000);if(ready())install()});
})();
