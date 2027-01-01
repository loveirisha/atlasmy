/* «Собери орган», дуэль с одногруппником и словарь терминов */
;(()=>{
const api=window.PR,{el,btn,store,mix,rnd,pick}=api,PROG=window.PROG;
el('style',document.head).textContent=`
#tr .o-svg{display:block;width:100%;height:clamp(230px,calc(100vh - 340px),460px);height:clamp(230px,calc(100dvh - 340px),460px);margin:4px auto;background:#0c1512;border:1px solid var(--border);border-radius:14px;user-select:none;-webkit-user-select:none}
#tr .o-fig{height:clamp(200px,38vh,340px)}
#tr .o-slot{fill:rgba(127,160,148,.07);stroke:#7fa094;stroke-width:1;stroke-dasharray:4 3;cursor:pointer}
#tr .o-slot.done{stroke:#06130f;stroke-width:1.2;stroke-dasharray:none}
#tr .o-slot.flash{fill:rgba(228,88,79,.55)}#tr .o-slot.hint{fill:rgba(85,214,165,.45)}
#tr .o-num{fill:#06130f;font-size:11px;font-weight:700;text-anchor:middle;pointer-events:none;paint-order:stroke;stroke:#fff;stroke-width:3px}
#tr .o-tray{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px;margin:4px 0;overscroll-behavior-x:contain}#tr .o-tip{display:flex;gap:8px;align-items:center;font-size:13px;line-height:1.35;margin:0 0 6px}#tr .o-tip span{flex:1}#tr .o-tip button{flex:0 0 auto}#tr .o-head{display:flex;gap:10px;align-items:center;margin:0}
#tr .o-piece{flex:0 0 96px;justify-content:flex-start;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:12px;line-height:1.25;text-align:center;touch-action:pan-x;cursor:grab;user-select:none;-webkit-user-select:none}
#tr .o-piece svg{width:100%;height:46px;pointer-events:none}#tr .o-piece.on{border-color:var(--accent);box-shadow:0 0 0 2px var(--accent)}
.o-ghost{position:fixed;z-index:500;width:96px;height:80px;margin:-40px 0 0 -48px;pointer-events:none;opacity:.9}
#tr .d-search{width:100%;box-sizing:border-box;padding:12px 14px;margin:8px 0;border-radius:12px;border:1px solid var(--border);background:var(--panel);color:var(--text);font:inherit;font-size:16px;user-select:text;-webkit-user-select:text}
#tr .d-row{padding:10px 2px;border-bottom:1px solid var(--border);font-size:14px;line-height:1.45}#tr .d-row b{color:var(--accent);font-size:15px}#tr .d-row small{display:block;color:var(--muted,#9fb5aa)}`;

/* ================= собери орган ================= */
const E=(cx,cy,rx,ry)=>`M${cx-rx} ${cy}a${rx} ${ry} 0 1 0 ${2*rx} 0a${rx} ${ry} 0 1 0 ${-2*rx} 0Z`;
/* часть: [название, подсказка, цвет, контур]; порядок = порядок слоёв */
const ORGANS=[
{id:'heart',name:'❤️ Сердце',note:'Вид спереди: правые отделы сердца слева от вас.',parts:[
['Верхняя полая вена','Приносит кровь от головы и рук в правое предсердие','#4f7fd6','M80 30H110V118H80Z'],
['Нижняя полая вена','Приносит кровь от туловища и ног в правое предсердие','#3f66b8','M66 228L96 238V300H66Z'],
['Аорта','Выносит кровь из левого желудочка в большой круг','#d9534f','M128 150V72C128 18 226 18 226 72V112H196V74C196 48 158 48 158 74V150Z',[177,40]],
['Лёгочный ствол','Несёт кровь из правого желудочка в лёгкие','#6a93e0','M144 178C140 130 150 96 178 90C196 86 220 86 262 82V106C222 108 200 108 188 116C178 126 178 146 180 170Z'],
['Лёгочные вены','Приносят кровь из лёгких в левое предсердие','#e8837f','M228 130C250 126 270 126 296 124V142C270 144 250 144 230 148ZM230 156C252 154 272 156 296 158V176C272 174 250 172 230 174Z',[272,134]],
['Правое предсердие','Принимает венозную кровь из большого круга','#7d8fd0','M110 110C66 108 40 150 48 196C54 224 72 238 96 240C88 224 90 210 100 196L132 168L140 118Z'],
['Левое предсердие','Принимает артериальную кровь из лёгочных вен','#e07470','M178 122C206 108 236 118 238 146C242 170 232 184 218 188L180 170Z'],
['Правый желудочек','Выталкивает кровь в лёгочный ствол','#8a6fc0','M96 240C88 224 90 210 100 196L132 168L144 178L180 170C190 200 206 244 226 288C176 292 124 274 96 240Z'],
['Левый желудочек','Самая толстая стенка: качает кровь по большому кругу','#c4453f','M180 170L218 188C256 196 268 232 254 264C246 280 236 288 226 288C206 244 190 200 180 170Z']]},
{id:'brain',name:'🧠 Головной мозг',note:'Вид с левой стороны: лоб слева.',parts:[
['Лобная доля','Движения, речь (центр Брока), планирование','#e59a7a','M148 52C82 50 30 92 30 148C30 170 48 184 70 184L120 164L170 66Z'],
['Теменная доля','Кожная чувствительность, ориентация в пространстве','#e8c46a','M148 52C192 48 232 66 252 96L206 150L120 164L170 66Z'],
['Затылочная доля','Зрительный центр','#8ab8e0','M252 96C276 120 282 160 264 188L206 200V150Z'],
['Височная доля','Слух, понимание речи, память','#9fd08a','M70 184L120 164L206 150V200C176 224 108 226 84 208C74 202 70 194 70 184Z'],
['Мозжечок','Равновесие и координация движений','#c79ad6','M206 200L264 188C272 222 244 250 208 246C188 244 178 232 178 218Z'],
['Ствол мозга','Центры дыхания и кровообращения','#d6b49a','M146 218L178 218C178 232 180 240 190 246L182 300H156L152 244C148 236 146 228 146 218Z']]},
{id:'digest',name:'🍽 Пищеварение',note:'Вид спереди: печень слева от вас (справа у человека).',parts:[
['Пищевод','Проводит пищу из глотки в желудок','#d98f8f','M150 14H168C168 60 170 90 182 116L166 126C152 96 150 70 150 14Z'],
['Печень','Вырабатывает жёлчь, обезвреживает вещества','#a85a46','M34 124C40 92 90 88 128 96C156 102 176 112 178 120C160 138 140 146 118 150C94 158 70 172 50 182C36 170 30 146 34 124Z'],
['Желудок','Переваривает белки в кислой среде','#e8a25f','M166 116C178 112 184 108 190 102C216 84 256 100 256 138C254 174 222 196 184 192C168 190 156 190 146 196L140 176C154 166 166 170 180 170C200 168 204 148 194 138C186 130 174 128 166 116Z'],
['Жёлчный пузырь','Накапливает жёлчь','#6fae57','M104 148C116 156 114 180 102 182C88 182 88 164 104 148Z'],
['Поджелудочная железа','Пищеварительный сок и инсулин','#e6cf6b','M128 200C142 192 158 202 180 200C206 198 226 190 248 188C246 204 224 212 196 214C172 216 156 220 138 218C128 216 124 208 128 200Z'],
['Толстая кишка','Всасывает воду, формирует каловые массы','#b98762','M62 298V232C56 226 56 220 64 218C68 210 80 210 88 218C98 210 112 210 120 218C130 212 142 214 150 222C162 214 176 214 184 222C194 214 210 212 218 220C230 214 242 224 236 236C242 246 240 256 234 262C242 272 238 284 232 292H206C210 282 206 274 208 264C204 256 210 250 206 244C190 238 176 246 160 242C144 248 128 238 112 244C104 240 96 242 90 246C86 256 92 264 88 272C92 280 88 288 90 298Z'],
['Тонкая кишка','Основное всасывание питательных веществ','#e9b4a2','M96 258C96 246 116 244 126 252C138 242 160 244 166 254C180 244 204 250 198 266C208 276 202 292 188 290C188 304 166 310 156 298C146 310 122 308 120 296C104 304 90 290 100 280C90 274 90 262 96 258Z'],
['Аппендикс','Червеобразный отросток слепой кишки','#d06a5a','M70 296H82C86 310 80 324 70 324C62 322 70 310 70 296Z'],
['Прямая кишка','Накапливает и выводит кал','#9c6a50','M206 290H232C234 312 206 316 188 320C180 322 177 328 176 334H158C156 312 178 306 196 304C204 302 206 298 206 290Z']]},
{id:'tooth',name:'🦷 Зуб',note:'Продольный разрез нижнего коренного зуба.',parts:[
['Костная ткань челюсти','Альвеола, в которой стоит корень','#c9b58c','M30 196H78C80 240 92 296 106 304C120 310 128 270 132 238H168C172 270 180 310 194 304C208 296 220 240 222 196H270V320H30Z'],
['Периодонт','Связки, удерживающие корень в лунке','#c77ba8','M78 196H90C92 240 100 290 108 292C116 292 120 250 124 226H176C180 250 184 292 192 292C200 290 208 240 210 196H222C220 240 208 296 194 304C180 310 172 270 168 238H132C128 270 120 310 106 304C92 296 80 240 78 196Z'],
['Десна','Слизистая оболочка вокруг шейки зуба','#e58b8b','M30 160C55 160 72 158 84 168L90 196H30ZM270 160C245 160 228 158 216 168L210 196H270Z'],
['Эмаль','Самая твёрдая ткань, покрывает коронку','#eef4f7','M84 168C68 118 70 62 100 40C120 28 138 58 150 58C162 58 180 28 200 40C230 62 232 118 216 168H196C208 128 208 84 190 68C176 60 164 82 150 82C136 82 124 60 110 68C92 84 92 128 104 168Z'],
['Цемент','Покрывает корень зуба','#b8a05a','M84 168H100C100 220 104 270 109 282C114 270 114 230 120 214H180C186 230 186 270 191 282C196 270 200 220 200 168H216C214 190 212 240 192 292C184 292 180 250 176 226H124C120 250 116 292 108 292C88 240 86 190 84 168Z'],
['Дентин','Основная ткань зуба под эмалью и цементом','#e3c98a','M104 168C92 128 92 84 110 68C124 60 136 82 150 82C164 82 176 60 190 68C208 84 208 128 196 168H200C200 220 196 270 191 282C186 270 186 230 180 214H120C114 230 114 270 109 282C104 270 100 220 100 168Z'],
['Пульпа','Сосуды и нервы в полости и каналах зуба','#d9534f','M124 124C134 104 142 128 150 128C158 128 166 104 176 124C180 144 176 160 180 186C188 214 190 250 190 262C182 250 180 220 166 190H134C120 220 118 250 110 262C110 250 112 214 120 186C124 160 120 144 124 124Z']]},
{id:'eye',name:'👁 Глаз',note:'Разрез: передняя часть глаза слева.',parts:[
['Склера','Плотная белая наружная оболочка','#e8ecef','M80 100C108 60 168 44 216 66C272 92 286 178 246 226C206 276 118 278 80 220L92 212C126 262 196 262 232 220C268 176 256 104 210 80C170 60 118 70 92 108Z'],
['Сосудистая оболочка','Питает сетчатку','#b0574c','M92 108C118 70 170 60 210 80C256 104 268 176 232 220C196 262 126 262 92 212L103 204C132 246 188 248 221 211C252 172 243 114 203 93C168 76 126 84 103 116Z'],
['Сетчатка','Палочки и колбочки воспринимают свет','#e9a35c','M103 116C126 84 168 76 203 93C243 114 252 172 221 211C188 248 132 246 103 204L114 197C140 232 182 234 211 203C238 170 231 124 197 106C166 91 134 96 114 123Z'],
['Стекловидное тело','Прозрачный гель, заполняет глаз','#5f8fa8','M114 123C134 96 166 91 197 106C231 124 238 170 211 203C182 234 140 232 114 197C132 178 132 142 114 123Z'],
['Хрусталик','Фокусирует изображение','#ffe58a',E(104,160,17,36)],
['Радужка','Регулирует ширину зрачка','#6b4a2f','M76 104H90V142H76ZM76 178H90V216H76Z',[83,197]],
['Роговица','Прозрачная передняя оболочка, главная преломляющая','#9fe0ee','M80 100C40 120 40 200 80 220L88 210C56 190 56 130 88 110Z',[64,160]],
['Зрительный нерв','Передаёт сигналы в мозг','#e8d06a','M250 170L296 186V214L240 206Z']]},
{id:'kidney',name:'🫘 Почка',note:'Разрез левой почки: ворота обращены к позвоночнику.',parts:[
['Корковое вещество','Здесь лежат клубочки нефронов','#b56a54','M160 30C250 30 272 100 266 160C272 220 250 292 160 292C116 292 96 262 100 232L124 226C122 250 136 268 162 268C230 266 246 212 240 160C246 108 230 54 162 54C136 54 122 72 124 96L100 90C96 60 116 30 160 30Z'],
['Почечные пирамиды','Мозговое вещество: канальцы, концентрируют мочу','#d98a5f','M162 60L186 112L208 72ZM230 96L196 140L238 140ZM238 182L196 184L228 228ZM208 250L184 210L160 262Z'],
['Почечная лоханка','Собирает мочу и передаёт в мочеточник','#f0cf6a','M186 112L196 140L196 184L184 210L160 200C146 190 130 186 116 184L116 160L150 148Z'],
['Мочеточник','Проводит мочу в мочевой пузырь','#d8b24a','M116 166H134C122 214 112 260 112 312H92C92 254 102 208 116 166Z'],
['Почечная артерия','Приносит кровь на фильтрацию','#d9534f','M14 112H110L150 132V148L104 132H14Z'],
['Почечная вена','Уносит очищенную кровь','#4f7fd6','M14 140H104L150 148L116 160H14Z']]}];

/* детали рисуются поверх поставленной части и обрезаются по её контуру */
const DECO={
'Правый желудочек':['#d9d2f5','M104 206C130 214 140 240 172 250M132 190C142 212 166 220 186 226M152 246C156 260 170 268 184 278'],
'Левый желудочек':['#ffd0cc','M190 178C204 206 206 244 226 284M200 200C216 206 228 204 240 212M208 232C222 240 230 250 244 250'],
'Правое предсердие':['#dbe3ff','M74 140C64 164 68 196 84 214M96 128C90 150 94 170 108 182'],
'Левое предсердие':['#ffd9d6','M196 134C214 138 226 152 228 172'],
'Аорта':['#ffc4bf','M140 140V72C142 34 210 34 212 72V106'],
'Лобная доля':['#8f4a33','M56 140C70 120 92 134 88 112C104 104 118 120 124 92M50 164C70 154 86 168 104 148M92 78C102 92 124 76 142 88M140 60C134 74 150 80 146 96'],
'Теменная доля':['#8a6a1f','M186 60C176 82 196 92 182 112C174 128 190 136 182 150M212 76C204 96 230 98 224 118M140 130C158 122 170 134 188 124'],
'Затылочная доля':['#2f5a80','M236 112C226 130 254 136 238 152M262 140C250 152 268 166 246 180M214 168C226 160 236 178 254 170'],
'Височная доля':['#3f6e33','M86 190C112 178 130 196 156 182C174 174 188 184 204 170M94 206C118 198 140 214 164 200C180 192 192 200 206 190'],
'Мозжечок':['#6d3d7c','M186 212C214 214 240 204 264 200M184 224C214 230 244 220 266 212M192 236C214 244 240 238 256 228'],
'Ствол мозга':['#8a6a52','M150 240C162 246 172 242 182 248M154 266C164 270 174 268 184 270'],
'Печень':['#5e2b20','M126 94C118 112 122 134 110 152M44 134C60 112 88 104 112 104'],
'Желудок':['#9a5a24','M190 112C228 108 244 140 226 164C214 182 190 180 172 180M196 124C220 124 228 146 214 160C204 170 190 170 178 170'],
'Поджелудочная железа':['#8f7a22','M136 210C160 200 182 212 204 204C220 198 232 196 242 194M160 206L156 198M184 208L188 216M212 201L210 193'],
'Толстая кишка':['#5f3d26','M70 232H86M70 250H86M70 268H86M216 232H234M216 250H234M218 270H236M110 222L108 238M142 226V240M174 226V238M204 222L206 238'],
'Тонкая кишка':['#a96452','M102 262C122 250 124 278 146 266S170 252 180 268S196 276 196 270M104 286C118 274 134 298 150 284S174 274 184 286M112 300C124 292 134 306 146 296'],
'Пищевод':['#8f4d4d','M156 20C156 60 158 92 172 118M162 20C163 58 166 90 178 114'],
'Корковое вещество':['#ffd2c2','M150 42C236 40 258 102 252 160C258 220 236 280 160 280M150 52C226 54 244 106 240 160C244 214 226 268 160 270'],
'Почечные пирамиды':['#8a4a28','M168 62L186 108M196 70L188 104M232 106L200 138M236 124L202 140M234 192L200 186M224 220L200 188M202 246L186 214M170 256L182 214'],
'Почечная лоханка':['#a07f1c','M120 172C144 170 160 178 176 164M144 172C160 188 170 196 182 204M162 176L188 148'],
'Эмаль':['#9fb6c2','M86 160C76 110 80 66 102 48M214 160C224 110 220 66 198 48M110 50C126 44 136 66 150 66'],
'Дентин':['#a8873f','M106 112L124 132M104 140L122 150M106 166L118 170M194 112L176 132M196 140L178 150M194 166L182 170M132 88L140 120M168 88L160 120'],
'Костная ткань челюсти':['#8d7a52','M40 220a6 5 0 1 0 12 0a6 5 0 1 0-12 0M52 262a8 6 0 1 0 16 0a8 6 0 1 0-16 0M44 296a5 4 0 1 0 10 0a5 4 0 1 0-10 0M144 276a6 8 0 1 0 12 0a6 8 0 1 0-12 0M232 226a7 5 0 1 0 14 0a7 5 0 1 0-14 0M238 270a8 6 0 1 0 16 0a8 6 0 1 0-16 0M228 304a5 4 0 1 0 10 0a5 4 0 1 0-10 0'],
'Пульпа':['#ffd0cc','M150 134C146 158 132 170 130 194C124 216 118 236 112 256M150 134C156 160 168 170 170 194C178 216 184 236 188 256'],
'Сетчатка':['#a8332c','M220 174C200 168 196 146 176 138M220 174C204 186 190 190 184 210M206 158C196 160 188 170 172 168'],
'Радужка':['#c9a27a','M76 112H90M76 122H90M76 132H90M76 188H90M76 198H90M76 208H90'],
'Хрусталик':['#c9a72e','M98 134C110 148 110 172 98 186M92 142C100 154 100 166 92 178'],
'Склера':['#c0504a','M120 62C138 66 142 76 158 70M244 110C238 122 250 130 246 142M150 264C166 254 176 264 190 256']};
const NS='http://www.w3.org/2000/svg';
const dress=(svg,slot,p,i)=>{const mk=(t,a,host)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);host.appendChild(e);return e};
 const g=document.createElementNS(NS,'g');g.setAttribute('pointer-events','none');slot.after(g);
 const id=`o-clip-${i}`;mk('path',{d:p[3]},mk('clipPath',{id},g));mk('path',{d:p[3],fill:'url(#o-shade)'},g);
 const d=DECO[p[0]];if(d)mk('path',{d:d[1],stroke:d[0],'stroke-width':1.8,'stroke-linecap':'round',fill:'none',opacity:.75,'clip-path':`url(#${id})`},g)};

/* картинка органа с одной подсвеченной частью: для режима «назвать» и разбора ошибок */
(window.FIGS||(window.FIGS={})).organ=(id,k)=>host=>{const o=ORGANS.find(x=>x.id===id);if(!o)return;
 host.innerHTML=`<svg class="o-svg o-fig" viewBox="0 0 310 340" role="img" aria-label="Схема органа">${o.parts.map((p,i)=>`<path d="${p[3]}" fill="${i===k?'#39ff9a':p[2]}" opacity="${i===k?1:.32}" stroke="#06130f"/>`).join('')}<path d="${o.parts[k][3]}" fill="none" stroke="#fff" stroke-width="2.5"/></svg>`};

api.page('Игры и словарь','organ','🧩 Собери орган','Поставьте части на свои места',box=>{
 const top=()=>box.closest('#tr').scrollTop=0;let ghost=null,clock=0;
 const drop=()=>{ghost?.remove();ghost=null};api.onLeave(()=>{drop();clearInterval(clock)});
 let naming=false;const menu=()=>{clearInterval(clock);box.textContent='';top();const best=store.get('atlasOrgan',{}),modes=el('div',box);
  ['Собрать','Назвать часть'].forEach((t,i)=>btn(modes,t,()=>{naming=!!i;menu()},'tr-chip'+(naming===!!i?' on':'')));
  for(const o of ORGANS){const b=btn(box,o.name,()=>(naming?name:play)(o));el('small',b,null,`${o.parts.length} частей`+(!naming&&best[o.id]?`. Лучший результат: ${best[o.id].err} ошибок, ${best[o.id].sec} с`:''))}
  el('p',box,'tr-note','Схемы учебные и упрощённые. Перетащите часть на рисунок или нажмите на часть, а потом на место.')};
 const name=o=>{const order=mix(o.parts.map((_,i)=>i));let k=0,ok=0;const next=()=>{box.textContent='';top();btn(box,'‹ Все органы',menu,'tr-chip');
   if(k===order.length){const c=el('div',box,'tr-card');el('div',c,'tr-big',`Верно ${ok} из ${k}`);btn(box,'↻ Ещё раз',()=>name(o));return}
   const i=order[k],right=o.parts[i][0];el('p',box,'tr-note',`${o.note} Вопрос ${k+1} из ${order.length}`);el('p',box,null,'Как называется подсвеченная часть?').style.fontWeight='600';
   window.FIGS.organ(o.id,i)(el('div',box));const area=el('div',box),res=el('div',box);let done=false;
   const w=mix(o.parts.map(p=>p[0]).filter(n=>n!==right)).slice(0,3);
   for(const n of mix([right,...w])){const b=btn(area,n,()=>{if(done)return;done=true;const r=n===right;ok+=r;k++;PROG.add('Орган: назвать часть',r);
     window.atlasMiss?.(r,{src:'Орган',q:`${o.name.slice(o.name.indexOf(' ')+1)}: как называется подсвеченная часть?`,a:right,w,why:o.parts[i][1],fig:['organ',o.id,i]});
     [...area.children].forEach(x=>x.textContent===right&&x.classList.add('ok'));r||b.classList.add('bad');el('p',res,null,o.parts[i][1]);btn(res,'Дальше ›',next);res.scrollIntoView({block:'nearest'})})}};next()};
 const play=o=>{clearInterval(clock);box.textContent='';top();let sel=null,err=0,left=o.parts.length,hintUsed=0;const start=Date.now(),miss=new Set;
  const head=el('div',box,'o-head');btn(head,'‹ Все органы',menu,'tr-chip');const status=el('b',head);status.style.fontSize='13px';el('p',box,'tr-note',o.note).style.margin='4px 0';
  const tick=()=>status.textContent=`Осталось: ${left} · ошибок: ${err} · ${Math.round((Date.now()-start)/1000)} с`;
  const stage=el('div',box);stage.innerHTML=`<svg class="o-svg" viewBox="0 0 310 340" role="img" aria-label="${o.name}"><defs><radialGradient id="o-shade" cx=".34" cy=".28" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>${o.parts.map((p,i)=>`<path class="o-slot" data-i="${i}" fill-rule="nonzero" d="${p[3]}"/>`).join('')}<g class="o-nums"></g></svg>`;
  const svg=stage.firstChild,slots=[...svg.querySelectorAll('.o-slot')],nums=svg.querySelector('.o-nums');
  const tray=el('div',box,'o-tray'),info=el('div',box),legend=el('div',box);el('p',info,'o-tip','Листайте части вбок. Тяните часть вверх на рисунок или нажмите на неё, а потом на место.');
  const icon=(i,host)=>{const p=o.parts[i],ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');path.setAttribute('d',p[3]);path.setAttribute('fill',p[2]);s.appendChild(path);host.appendChild(s);
   const b=slots[i].getBBox();s.setAttribute('viewBox',`${b.x-3} ${b.y-3} ${b.width+6} ${b.height+6}`);return s};
  /* части под точкой: сначала верхний слой, затем ближайшие в пределах пальца */
  const under=(x,y)=>{const m=svg.getScreenCTM();if(!m)return[];const q=new DOMPoint(x,y).matrixTransform(m.inverse()),found=[];
   for(const r of [0,6,12])for(const [dx,dy] of r?[[r,0],[-r,0],[0,r],[0,-r],[r,r],[-r,-r],[r,-r],[-r,r]]:[[0,0]]){const pt=svg.createSVGPoint();pt.x=q.x+dx;pt.y=q.y+dy;for(let i=slots.length-1;i>=0;i--)if(slots[i].isPointInFill(pt)&&!found.includes(i))found.push(i)}
   return found};
  const place=(i,hits)=>{if(!hits.length)return;const free=hits.filter(h=>!slots[h].classList.contains('done'));
   if(free.includes(i)){const p=o.parts[i],s=slots[i];s.classList.add('done');s.style.fill=p[2];dress(svg,s,p,i);left--;PROG.add('Собери орган',!miss.has(i));
    const n=o.parts.length-left,b=s.getBBox(),pt=svg.createSVGPoint();pt.x=b.x+b.width/2;pt.y=b.y+b.height/2;
    if(o.parts[i][4]){pt.x=o.parts[i][4][0];pt.y=o.parts[i][4][1]}
    for(let k=0;k<400&&!s.isPointInFill(pt);k++){pt.x=b.x+b.width*((k%20)+.5)/20;pt.y=b.y+b.height*(Math.floor(k/20)+.5)/20}
    nums.insertAdjacentHTML('beforeend',`<text class="o-num" x="${pt.x}" y="${pt.y+4}">${n}</text>`);
    tray.querySelector(`[data-i="${i}"]`).remove();sel=null;info.textContent='';
    const row=el('div',legend,'d-row');el('b',row,null,`${n}. ${p[0]}`);el('small',row,null,p[1]);
    if(!left)finish()}
   else if(free.length){err++;miss.add(i);const s=slots[free[0]];s.classList.add('flash');setTimeout(()=>s.classList.remove('flash'),450)}
   tick()};
  const select=(i,b)=>{sel=i;[...tray.children].forEach(x=>x.classList.toggle('on',x===b));info.textContent='';const c=el('div',info,'o-tip'),t=el('span',c);el('b',t,null,o.parts[i][0]+'. ');t.append(o.parts[i][1]);
   btn(c,'💡 Где?',()=>{miss.add(i);hintUsed++;slots[i].classList.add('hint');setTimeout(()=>slots[i].classList.remove('hint'),1200);stage.scrollIntoView({block:'nearest'})},'tr-chip')};
  for(const i of mix(o.parts.map((_,i)=>i))){const b=el('button',tray,'o-piece');b.type='button';b.dataset.i=i;icon(i,b);el('span',b,null,o.parts[i][0]);
   let from=null,moved=false;
   b.onpointerdown=e=>{from=[e.clientX,e.clientY];moved=false;select(i,b);try{b.setPointerCapture(e.pointerId)}catch{}};
   b.onpointermove=e=>{if(!from)return;if(!moved&&Math.hypot(e.clientX-from[0],e.clientY-from[1])<8)return;moved=true;if(!ghost){ghost=icon(i,document.body);ghost.setAttribute('class','o-ghost')}ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'};
   b.onpointerup=e=>{from=null;drop();if(moved)place(i,under(e.clientX,e.clientY));};
   b.onpointercancel=()=>{from=null;drop()};
   b.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();select(i,b)}}}
  svg.onclick=e=>{if(sel!=null)place(sel,under(e.clientX,e.clientY))};
  const finish=()=>{clearInterval(clock);const sec=Math.round((Date.now()-start)/1000),best=store.get('atlasOrgan',{}),was=best[o.id];
   if(!hintUsed&&(!was||err<was.err||err===was.err&&sec<was.sec)){best[o.id]={err,sec};store.set('atlasOrgan',best)}
   const c=el('div',info,'tr-card');el('div',c,'tr-big','🎉 Орган собран!');el('p',c,null,`Ошибок: ${err}. Время: ${sec} с.`+(hintUsed?' С подсказками результат в рекорд не идёт.':''));
   btn(c,'↻ Ещё раз',()=>play(o));btn(c,'Другой орган',menu);c.scrollIntoView({block:'nearest'})};
  tick();clock=setInterval(()=>{if(left)tick()},1000)};
 menu()});

/* ================= словарь терминов ================= */
/* [часть, значение, пример, разбор примера] */
const DICT={
'Приставки':[
['а-, ан-','отсутствие, без','апноэ','остановка дыхания'],['гипер-','выше нормы','гипертония','повышенное давление'],['гипо-','ниже нормы','гипогликемия','мало глюкозы в крови'],['тахи-','быстрый','тахикардия','частое сердцебиение'],['бради-','медленный','брадикардия','редкое сердцебиение'],
['дис-','нарушение','диспноэ','затруднённое дыхание'],['эу-','норма, хорошо','эупноэ','нормальное дыхание'],['поли-','много','полиурия','много мочи'],['олиго-','мало','олигурия','мало мочи'],['пери-','вокруг','перикард','околосердечная сумка'],
['эндо-','внутри','эндокард','внутренняя оболочка сердца'],['экзо-','наружу','экзокринная железа','выделяет секрет через проток'],['интер-','между','интерстициальный','межтканевый'],['интра-','внутри','интраназально','в нос'],['суб-, гипо-','под','субфебрильная','чуть ниже высокой (о температуре)'],
['эпи-','над, на','эпидермис','верхний слой кожи'],['транс-','через','трансфузия','переливание'],['анти-','против','антисептик','средство против микробов'],['контра-','против','контрацепция','предупреждение зачатия'],['пост-','после','постинъекционный','после укола'],
['пре-, анте-','перед, до','пренатальный','до рождения'],['геми-','половина','гемипарез','слабость половины тела'],['моно-','один','монокуляр','для одного глаза'],['би-, ди-','два','бицепс','двуглавая мышца'],['ана-','вновь, вверх','анафилаксия','тяжёлая аллергическая реакция']],
'Корни':[
['кардио-','сердце','кардиология','наука о сердце'],['гастр-','желудок','гастрит','воспаление желудка'],['энтер-','тонкая кишка','энтерит','воспаление тонкой кишки'],['кол-, коло-','толстая кишка','колит','воспаление толстой кишки'],['гепат-','печень','гепатит','воспаление печени'],
['холе-','жёлчь','холецистит','воспаление жёлчного пузыря'],['цист-','пузырь','цистит','воспаление мочевого пузыря'],['нефр-, рен-','почка','нефрон','единица строения почки'],['ур-','моча','урология','о мочевых органах'],['пневм-, пульмон-','лёгкое, воздух','пневмония','воспаление лёгких'],
['бронх-','бронх','бронхит','воспаление бронхов'],['рин-','нос','ринит','насморк'],['от-','ухо','отит','воспаление уха'],['офтальм-','глаз','офтальмоскоп','прибор для осмотра дна глаза'],['ларинг-','гортань','ларингит','воспаление гортани'],
['фаринг-','глотка','фарингит','воспаление глотки'],['стомат-','рот','стоматит','воспаление слизистой рта'],['одонт-, дент-','зуб','периодонтит','воспаление тканей вокруг корня'],['гингив-','десна','гингивит','воспаление десны'],['глосс-','язык','глоссит','воспаление языка'],
['дерм-','кожа','дерматит','воспаление кожи'],['мио-','мышца','миокард','сердечная мышца'],['остео-','кость','остеопороз','разрежение кости'],['артр-','сустав','артрит','воспаление сустава'],['хондр-','хрящ','остеохондроз','изменения хряща и кости позвонков'],
['невр-, нейро-','нерв','неврит','воспаление нерва'],['энцефал-','головной мозг','энцефалит','воспаление мозга'],['миел-','спинной или костный мозг','миелит','воспаление спинного мозга'],['флеб-','вена','флебит','воспаление вены'],['ангио-','сосуд','ангиография','исследование сосудов'],
['гем-, гемато-','кровь','гематома','скопление крови'],['лейк-','белый','лейкоцит','белая клетка крови'],['эритр-','красный','эритроцит','красная клетка крови'],['цит-','клетка','цитология','наука о клетках'],['гистер-, метр-','матка','гистерэктомия','удаление матки'],
['маст-, мамм-','молочная железа','мастит','воспаление молочной железы'],['пиел-','лоханка','пиелонефрит','воспаление лоханки и почки'],['гидро-','вода, жидкость','гидроторакс','жидкость в плевральной полости'],['пио-','гной','пиодермия','гнойное поражение кожи'],['термо-','тепло','термометрия','измерение температуры']],
'Окончания':[
['-ит','воспаление','аппендицит','воспаление аппендикса'],['-оз','невоспалительное заболевание, состояние','артроз','изнашивание сустава'],['-ома','опухоль или скопление','миома','опухоль из мышечной ткани'],['-алгия','боль','невралгия','боль по ходу нерва'],['-эктомия','удаление','аппендэктомия','удаление аппендикса'],
['-томия','рассечение','трахеотомия','рассечение трахеи'],['-стомия','создание отверстия (свища)','колостомия','вывод толстой кишки на живот'],['-скопия','осмотр прибором','гастроскопия','осмотр желудка'],['-графия','запись или снимок','рентгенография','рентгеновский снимок'],['-грамма','результат записи','кардиограмма','запись работы сердца'],
['-метрия','измерение','спирометрия','измерение объёмов дыхания'],['-пластика','восстановление','ринопластика','восстановление формы носа'],['-терапия','лечение','инфузионная терапия','лечение вливаниями'],['-патия','болезнь без уточнения','нефропатия','поражение почек'],['-пения','недостаток','лейкопения','мало лейкоцитов'],
['-цитоз','избыток клеток','лейкоцитоз','много лейкоцитов'],['-емия','состояние крови','анемия','мало гемоглобина'],['-урия','состояние мочи','гематурия','кровь в моче'],['-пноэ','дыхание','апноэ','остановка дыхания'],['-рагия','кровотечение','геморрагия','кровоизлияние'],
['-рея','истечение','ринорея','выделения из носа'],['-плегия','паралич','гемиплегия','паралич половины тела'],['-парез','частичный паралич','парапарез','слабость обеих ног или рук'],['-стеноз','сужение','стеноз клапана','сужение отверстия'],['-ктазия','расширение','бронхоэктазия','расширение бронхов'],['-лиз','распад, растворение','гемолиз','разрушение эритроцитов'],['-генез','происхождение','патогенез','развитие болезни']]};
const ALL=Object.values(DICT).flat(),norm=s=>s.toLowerCase().replace(/ё/g,'е');
const quizQ=()=>{const group=pick(Object.values(DICT)),t=pick(group),w=mix([...new Set(group.map(x=>x[1]))].filter(x=>x!==t[1])).slice(0,3);return{q:`Что означает «${t[0]}»?`,a:t[1],w,why:`Пример: ${t[2]} — ${t[3]}.`}};
(window.QB||(window.QB={})).terms=quizQ;
/* разбор слова: самые длинные совпадения по частям */
const parse=word=>{const w=norm(word),found=[];
 for(const [kind,list] of Object.entries(DICT))for(const t of list)for(const raw of t[0].split(',')){const f=norm(raw.trim()),s=f.replace(/-/g,'');if(s.length<2&&kind!=='Приставки')continue;
  const at=kind==='Приставки'?(w.startsWith(s)?0:-1):kind==='Окончания'?(w.endsWith(s)?w.length-s.length:-1):w.indexOf(s);if(at>=0)found.push({at,len:s.length,kind,t})}
 found.sort((a,b)=>b.len-a.len);const used=[],out=[];for(const m of found){const end=m.at+m.len;if(used.some(([a,b])=>m.at<b&&end>a))continue;used.push([m.at,end]);out.push(m)}
 return out.sort((a,b)=>a.at-b.at)};
api.page('Игры и словарь','terms','📖 Словарь терминов','Приставки, корни и окончания: поиск, разбор слова и тест',box=>{
 const top=()=>box.closest('#tr').scrollTop=0;
 const cards=()=>{const GAPS=[1,3,7,30],KEY='atlasTermCards',day=n=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return d.getTime()};
   const m=store.get(KEY,{}),due=ALL.filter(t=>m[t[0]]&&m[t[0]].due<=Date.now()),fresh=ALL.filter(t=>!m[t[0]]);
   const queue=[...mix(due),...mix(fresh).slice(0,10)];let seen=0;const missed=new Set;
   const next=()=>{box.textContent='';top();btn(box,'‹ К словарю',list,'tr-chip');
    if(!queue.length){const c=el('div',box,'tr-card');el('p',c,null,seen?`Готово: ${seen} карточек.`:'На сегодня карточек нет. 👍').style.fontWeight='600';
     const left=ALL.filter(t=>!m[t[0]]).length;el('p',c,null,`Изучено: ${ALL.length-left} из ${ALL.length}.`);if(left)btn(box,'Взять ещё 10 новых',cards);return}
    const t=queue[0];el('p',box,'tr-note',`Осталось: ${queue.length}`);const c=el('div',box,'tr-card');el('div',c,'tr-big',t[0]);const res=el('div',box);
    const show=btn(box,'Показать значение',()=>{show.remove();el('p',c,null,t[1]).style.cssText='text-align:center;font-weight:600';el('p',c,'tr-note',`${t[2]}: ${t[3]}`).style.textAlign='center';
     const grade=r=>{queue.shift();PROG.add('Карточки терминов',r);
      if(r){const step=missed.has(t[0])?0:m[t[0]]?.box||0;m[t[0]]={box:step+1,due:day(GAPS[Math.min(step,3)])};seen++}else{missed.add(t[0]);m[t[0]]={box:0,due:0};queue.splice(Math.min(3,queue.length),0,t)}
      store.set(KEY,m);next()};
     btn(res,'✅ Знал',()=>grade(true));btn(res,'❌ Не знал',()=>grade(false))})};
   next()};
 const list=()=>{box.textContent='';let cat='Все';const find=el('input',box,'d-search');find.type='search';find.placeholder='🔍 Часть, значение или целое слово';find.setAttribute('aria-label','Поиск по словарю');
  const chips=el('div',box),out=el('div',box);
  for(const c of ['Все',...Object.keys(DICT)])btn(chips,c,()=>{cat=c;draw()},'tr-chip');
  box.insertBefore(btn(box,'🃏 Карточки: повторение по дням',cards),out);box.insertBefore(btn(box,'▶ Проверить себя: 10 вопросов',test),out);
  const draw=()=>{[...chips.children].forEach(c=>c.classList.toggle('on',c.textContent===cat));out.textContent='';const q=norm(find.value.trim());
   if(q.length>3){const m=parse(q);if(m.length&&!ALL.some(t=>norm(t[0]).replace(/-/g,'')===q)){const c=el('div',out,'tr-card');el('p',c,null,`Разбор слова «${find.value.trim()}»`).style.fontWeight='600';for(const x of m)el('p',c,null,`${x.t[0]} — ${x.t[1]}`);el('p',c,'tr-note','Разбор автоматический и может быть неполным.')}}
   let n=0;for(const [g,items] of Object.entries(DICT)){if(cat!=='Все'&&g!==cat)continue;const hit=items.filter(t=>!q||norm(t.join(' ')).includes(q)||norm(t[0]).replace(/-/g,'').includes(q.replace(/-/g,'')));if(!hit.length)continue;el('h3',out,null,g);
    for(const t of hit){n++;const r=el('div',out,'d-row');el('b',r,null,t[0]);r.append(' — '+t[1]);el('small',r,null,`${t[2]}: ${t[3]}`)}}
   if(!n&&!out.children.length)el('p',out,'tr-note','Ничего не найдено.')};
  find.oninput=draw;if(termWant){find.value=termWant;termWant=''}draw()};
 const test=()=>{let n=0,ok=0;const used=new Set;const next=()=>{box.textContent='';top();
   if(n===10){const c=el('div',box,'tr-card');el('div',c,'tr-big',`Верно ${ok} из 10`);btn(box,'↻ Ещё 10',test);btn(box,'‹ К словарю',list);return}
   let q=quizQ();for(let k=0;k<20&&used.has(q.q);k++)q=quizQ();used.add(q.q);n++;
   btn(box,'‹ К словарю',list,'tr-chip');el('p',box,'tr-note',`Вопрос ${n} из 10`);el('p',box,null,q.q).style.fontWeight='600';const area=el('div',box),res=el('div',box);let done=false;
   for(const o of mix([q.a,...q.w])){const b=btn(area,o,()=>{if(done)return;done=true;const r=o===q.a;ok+=r;PROG.add('Термины',r);window.atlasMiss?.(r,{src:'Термины',...q});
     [...area.children].forEach(x=>x.textContent===q.a&&x.classList.add('ok'));r||b.classList.add('bad');el('p',res,null,q.why);btn(res,'Дальше ›',next);res.scrollIntoView({block:'nearest'})})}};next()};
 list()});

/* ================= общий поиск ================= */
let termWant='';window.atlasTerm=q=>{termWant=q;api.show('terms')};
window.atlasSearch=(host,query)=>{const q=norm(query);if(q.length<3)return 0;let total=0;
 const group=(title,list)=>{if(!list.length)return;total+=list.length;el('h3',host,null,title);for(const [name,note,go] of list.slice(0,6)){const b=btn(host,name,go);if(note)el('small',b,null,note)}
  if(list.length>6)el('p',host,'tr-note',`И ещё ${list.length-6}. Уточните запрос.`)};
 const has=(...t)=>norm(t.join(' ')).includes(q),byTitle=(a,b)=>norm(b[0]).includes(q)-norm(a[0]).includes(q);
 group('⚖ Болезни',(window.physPath?.list()||[]).filter(x=>has(x.title,x.sub||'',...(x.info||[]).flat())).map(x=>[x.title,x.sub,()=>window.atlasCmp(x.id)]).sort(byTitle));
 group('📝 Шпаргалки',(window.SHEETS||[]).flatMap(([name,parts])=>{const line=parts.flatMap(([h,l])=>[h,...l]).find(t=>has(t));return line||has(name)?[[name,line,()=>window.atlasSheet(name)]]:[]}).sort(byTitle));
 group('📍 Где болит',Object.entries(window.PAIN||{}).filter(([,v])=>has(...v)).map(([id,v])=>[v[0],v[2],()=>window.atlasPain(id)]).sort(byTitle));
 group('📖 Термины',ALL.filter(t=>has(...t)||norm(t[0]).replace(/-/g,'').includes(q)).map(t=>[`${t[0]} — ${t[1]}`,`${t[2]}: ${t[3]}`,()=>window.atlasTerm(t[0])]));
 return total};

/* ================= связи разделов: шпаргалки и вопросы под болезнью ================= */
const LINKS={'Сердце и сосуды':['ЭКГ','Неотложные состояния','Сердечно-лёгочная реанимация'],'Дыхание':['Круги кровообращения и дыхание','Жизненные показатели взрослого'],'Обмен и гормоны':['Неотложные состояния','Инъекции'],
 'Нервная система':['Неотложные состояния','Пролежни и уход'],'Кровь и иммунитет':['Жизненные показатели взрослого'],'Пищеварение':['Круги кровообращения и дыхание'],'Почки и мочевые пути':['Жизненные показатели взрослого'],
 'Кости и суставы':['Кровотечения, ожоги, травмы'],'Травмы и отравления':['Кровотечения, ожоги, травмы','Неотложные состояния']};
const sick=x=>{const p=x.phases;return p[Math.min(2,p.length-1)][2]};
/* слова из названия прячутся, чтобы вопрос не подсказывал ответ */
const hide=(text,title)=>{const stems=norm(title).split(/[^а-яa-z]+/).filter(w=>w.length>3).map(w=>w.slice(0,5));return text.replace(/[А-Яа-яЁёA-Za-z]+/g,w=>stems.some(s=>norm(w).startsWith(s))?'…':w)};
window.atlasRelated=(host,x,all)=>{const box=el('div',host);el('h3',box,null,'Повторить по теме');
 for(const n of LINKS[x.sub]||[])btn(box,'📝 Шпаргалка: '+n,()=>window.atlasSheet(n));
 const quiz=el('div',box);btn(quiz,'❓ Вопросы по разделу «'+(x.sub||'Другое')+'»',()=>{
  const usable=all.filter(y=>y.phases?.length&&sick(y)),same=usable.filter(y=>y.sub===x.sub),queue=mix(same).slice(0,5);let n=0,ok=0;
  const next=()=>{quiz.textContent='';if(n===queue.length){const c=el('div',quiz,'tr-card');el('div',c,'tr-big',`Верно ${ok} из ${n}`);return}
   const y=queue[n],others=mix(same.filter(z=>z!==y)),w=[...others,...mix(usable.filter(z=>z.sub!==x.sub))].slice(0,3).map(z=>z.title);
   const q=`О какой болезни речь? «${hide(sick(y),y.title)}»`;el('p',quiz,'tr-note',`Вопрос ${n+1} из ${queue.length}`);el('p',quiz,null,q).style.fontWeight='600';
   const area=el('div',quiz),res=el('div',quiz);let done=false;
   for(const o of mix([y.title,...w])){const b=btn(area,o,()=>{if(done)return;done=true;const r=o===y.title;ok+=r;n++;PROG.add('Норма и патология',r);window.atlasMiss?.(r,{src:'Патология',q,a:y.title,w});
     [...area.children].forEach(c=>c.textContent===y.title&&c.classList.add('ok'));r||b.classList.add('bad');btn(res,'Дальше ›',next);res.scrollIntoView({block:'nearest'})})}
   quiz.scrollIntoView({block:'nearest'})};next()})};

/* ================= дуэль ================= */
const VER=1,TOPICS=['Медицина','Латынь','Расчёт доз','ЭКГ','Стоматология','Биомеханика','Термины'];
const enc=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const dec=text=>{try{const m=String(text).match(/duel=([\w-]+)/),raw=(m?m[1]:String(text).trim()).replace(/-/g,'+').replace(/_/g,'/');
 const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(raw),c=>c.charCodeAt(0))));
 const person=p=>p&&typeof p.name==='string'&&Number.isFinite(p.ok)&&Number.isFinite(p.sec);
 return o&&o.v===VER&&TOPICS.includes(o.t)&&Number.isInteger(o.s)&&(!o.a||person(o.a))&&(!o.b||person(o.b))?o:null}catch{return null}};
/* одинаковое зерно даёт обоим игрокам одинаковые вопросы */
const questions=async(topic,seed)=>{if(topic==='Латынь')await window.QB.latin(1);
 const real=Math.random;let a=seed>>>0;const seeded=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 let pending;Math.random=seeded;
 try{const bank=topic==='Термины'?()=>Array.from({length:30},()=>window.QB.terms()):window.BANKS[topic];pending=bank();
  if(pending?.then)pending=await pending;
  const seen=new Set,list=pending.filter(q=>{const k=q.q+'|'+q.a+'|'+(q.fig||'');return!seen.has(k)&&seen.add(k)});
  /* ритмов меньше десяти, поэтому на ЭКГ часть повторяется с новой записью */
  if(topic==='ЭКГ')list.push(...pending.slice(0,10));
  return mix(list).slice(0,10).map(q=>({...q,src:'Дуэль: '+topic,order:mix([q.a,...(q.w||[])])}))}
 finally{Math.random=real}};
const check=list=>list.map(q=>q.q+q.a).join('').split('').reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7);
const link=o=>(window.ATLAS_SITE&&location.protocol.startsWith('http')?location.origin+location.pathname:'https://loveirisha.github.io/atlasmy/')+'#duel='+enc(o);
let incoming=null;
api.page('Игры и словарь','duel','⚔ Дуэль с одногруппником','10 одинаковых вопросов: кто ответит лучше',box=>{
 const top=()=>box.closest('#tr').scrollTop=0;let clock=0;api.onLeave(()=>clearInterval(clock));
 const share=(host,o,text,label)=>{const url=link(o),msg=el('p',null),ta=el('textarea',null,'d-search');ta.rows=3;ta.readOnly=true;ta.value=url;ta.setAttribute('aria-label','Ссылка на дуэль');
  btn(host,label,async()=>{try{if(navigator.share){await navigator.share({text,url});return}}catch(e){if(e.name==='AbortError')return}
   ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch{}msg.textContent=ok?'✓ Ссылка скопирована.':'Скопируйте ссылку из поля долгим нажатием.';if(!ok)navigator.clipboard?.writeText(url).then(()=>msg.textContent='✓ Ссылка скопирована.',()=>{})});
  host.append(ta,msg)};
 const table=(host,o)=>{const c=el('div',host,'tr-card'),{a,b}=o;const row=p=>el('p',c,null,`${p.name}: ${p.ok} из 10, ${p.sec} с`);row(a);row(b);
  const win=a.ok!==b.ok?(a.ok>b.ok?a:b):a.sec!==b.sec?(a.sec<b.sec?a:b):null;el('div',c,'tr-big',win?`🏆 Победитель: ${win.name}`:'🤝 Ничья')};
 const nameInput=host=>{const i=el('input',host,'d-search');i.type='text';i.maxLength=20;i.placeholder='Ваше имя';i.value=store.get('atlasName','');i.setAttribute('aria-label','Ваше имя');return i};
 const setup=()=>{clearInterval(clock);box.textContent='';top();
  if(incoming){const o=incoming;
   if(o.b){el('h3',box,null,`Итог дуэли: ${o.t}`);table(box,o);btn(box,'Новая дуэль',()=>{incoming=null;setup()});return}
   const c=el('div',box,'tr-card');el('p',c,null,`${o.a.name} вызывает вас на дуэль.`).style.fontWeight='600';el('p',c,null,`Тема: ${o.t}. Результат соперника увидите после своих ответов.`);
   const name=nameInput(box),msg=el('p',null);btn(box,'⚔ Принять вызов',()=>start(o,name,msg));btn(box,'Отказаться',()=>{incoming=null;setup()},'tr-chip');box.append(msg);return}
  el('p',box,null,'Ответьте на 10 вопросов и отправьте ссылку одногруппнику. Ему выпадут те же вопросы. Кто ответит верно больше, тот победил; при равенстве — кто быстрее.');
  const name=nameInput(box);let topic=store.get('atlasDuelTopic','Медицина');el('h3',box,null,'Тема');const t=el('div',box);
  for(const n of TOPICS)btn(t,n,()=>{topic=n;store.set('atlasDuelTopic',n);[...t.children].forEach(x=>x.classList.toggle('on',x.textContent===n))},'tr-chip'+(n===topic?' on':''));
  const msg=el('p',null);btn(box,'▶ Начать дуэль',()=>start({v:VER,t:topic,s:Math.floor(Math.random()*2147483647)},name,msg));box.append(msg);
  el('h3',box,null,'Получили ссылку?');const ta=el('textarea',box,'d-search');ta.rows=2;ta.placeholder='Вставьте ссылку на дуэль';ta.setAttribute('aria-label','Ссылка соперника');
  const err=el('p',null);btn(box,'Открыть',()=>{const o=dec(ta.value);if(!o||!o.a){err.textContent='Это не похоже на ссылку дуэли.';return}incoming=o;setup()});box.append(err)};
 const start=async(o,nameBox,msg)=>{const name=nameBox.value.trim();if(!name){msg.textContent='Сначала напишите своё имя.';return}store.set('atlasName',name);msg.textContent='Готовлю вопросы…';
  let list;try{list=await questions(o.t,o.s)}catch(e){console.warn(e);msg.textContent='Не удалось собрать вопросы. Попробуйте другую тему.';return}
  if(list.length<10){msg.textContent='В этой теме пока мало вопросов.';return}
  if(o.a&&o.h!==check(list)){msg.textContent='У вас и соперника разные версии сайта, вопросы не совпадают. Обновите сайт у обоих и начните новую дуэль.';return}
  run(o,list,name)};
 const run=(o,list,name)=>{let i=0,ok=0;const t0=Date.now(),bad=[];
  const review=()=>{if(!bad.length){el('p',box,'tr-note','Без ошибок. Разбирать нечего.');return}el('h3',box,null,`Разбор ваших ошибок: ${bad.length}`);
   for(const [q,v] of bad){const d=el('div',box,'tr-card');el('p',d,null,q.q).style.fontWeight='600';const draw=q.fig&&window.FIGS?.[q.fig[0]];if(draw)draw(...q.fig.slice(1))(el('div',d,'x-fig'));
    el('p',d,null,`Ваш ответ: ${v}`);el('p',d,null,`Правильно: ${q.num?String(q.a).replace('.',',')+' '+(q.u||''):q.a}`);if(q.why)el('p',d,'tr-note',q.why)}};
  const next=()=>{clearInterval(clock);box.textContent='';top();if(i===list.length)return finish();
   const q=list[i],timer=el('p',box,'tr-note'),tick=()=>timer.textContent=`Вопрос ${i+1} из 10 · ⏱ ${Math.round((Date.now()-t0)/1000)} с`;tick();clock=setInterval(tick,1000);
   el('p',box,null,q.q).style.fontWeight='600';const draw=q.fig&&window.FIGS?.[q.fig[0]];if(draw)draw(...q.fig.slice(1))(el('div',box,'x-fig'));
   const area=el('div',box);let done=false;
   const answer=(r,v)=>{done=true;ok+=r;if(!r)bad.push([q,v]);PROG.add('Дуэль',r);const {order,...keep}=q;window.atlasMiss?.(r,keep);i++;setTimeout(()=>{if(box.isConnected)next()},800)};
   if(q.num){const f=el('input',area,'d-search');f.type='text';f.inputMode='decimal';f.placeholder='Ответ'+(q.u?', '+q.u:'');f.setAttribute('aria-label','Ответ');
    const go=()=>{const v=parseFloat(f.value.replace(',','.').replace(/\s/g,''));if(done||isNaN(v))return;const r=Math.abs(v-q.a)<=Math.max(.001,Math.abs(q.a)*.005);f.readOnly=true;el('p',area,null,r?'✅ Верно':`❌ Правильно: ${String(q.a).replace('.',',')}`);answer(r,f.value)};
    btn(area,'Ответить',go);f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}
   else for(const opt of q.order){const b=btn(area,opt,()=>{if(done)return;[...area.children].forEach(x=>x.textContent===q.a&&x.classList.add('ok'));if(opt!==q.a)b.classList.add('bad');answer(opt===q.a,opt)})}};
  const finish=()=>{const me={name,ok,sec:Math.max(1,Math.round((Date.now()-t0)/1000))};
   if(o.a){const res={...o,b:me};el('h3',box,null,'Итог дуэли');table(box,res);share(box,res,`Итог дуэли по теме «${o.t}»: ${res.a.name} ${res.a.ok}/10, ${me.name} ${me.ok}/10`,'📤 Отправить итог сопернику')}
   else{const res={...o,h:check(list),a:me};const c=el('div',box,'tr-card');el('div',c,'tr-big',`${ok} из 10`);el('p',c,null,`Время: ${me.sec} с. Теперь отправьте вызов одногруппнику.`);share(box,res,`${name} вызывает на дуэль по теме «${o.t}»!`,'📤 Отправить вызов')}
   incoming=null;btn(box,'Новая дуэль',setup);review()};
  next()};
 setup()});
const openDuel=()=>{if(!/^#duel=/.test(location.hash))return;const o=dec(location.hash);history.replaceState(null,'',location.pathname+location.search);if(o?.a){incoming=o;api.show('duel')}};
addEventListener('hashchange',openDuel);addEventListener('load',()=>setTimeout(openDuel,600));
})();
