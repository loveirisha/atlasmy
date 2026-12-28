/* Физиология: общие рисунки для дополнительных тем. Подключается до physio.js */
(window.PHYS_EXT=window.PHYS_EXT||[]).push(H=>{
const {P,E,sm,tube,rbc,mix,dot,line,box,flow,T2,card,arrow,hex,graph,blob,curve,seg,lerp,clamp,Y,bact,scale,RA,LA,RV,LV,WALL,vessels}=H;
const rnd=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const many=(n,f)=>{let s='';for(let i=0;i<n;i++)s+=f(i);return s};
const ring=(x,y,r,c,w=2,o='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${o}/>`;
const beat=(t,n)=>Math.max(0,Math.sin(t*n*6.283))**3;
const wbc=(x,y,r,t,c='#cdb7f2',n='#6b4fa8')=>blob(x,y,r,c,t)+dot(x+r*.12,y-r*.06,r*.5,n);
const clip=(id,d)=>`<clipPath id="${id}"><path d="${d}"/></clipPath>`;
const inside=(id,s)=>`<g clip-path="url(#${id})">${s}</g>`;
const virus=(x,y,r,c='#b7f06a')=>many(6,i=>line(x,y,x+Math.cos(i*1.05)*r*1.7,y+Math.sin(i*1.05)*r*1.7,c,1.4))+dot(x,y,r,c);
const heartIcon=(x,y,k,c='#e0554f')=>scale(x,y,k,P(`M${x} ${y+16}C${x-30} ${y-2} ${x-18} ${y-26} ${x} ${y-10}C${x+18} ${y-26} ${x+30} ${y-2} ${x} ${y+16}Z`,c,'#ffb0aa',1.5));
const A=H.art={};

/* ---------- сосуд вдоль ---------- */
A.vessel=(v,t,i,kind)=>{const top=112,bot=248,vein=kind==='vein'||kind==='dvt',th=kind==='htn'?10+16*v:vein?7:13,b=kind==='aneur'?72*v:kind==='vein'?30*v:0,col=vein?'#5b7fc4':'#d9807a';
const d=`M-240 ${top}H100C140 ${top} 140 ${top-b*.35} 180 ${top-b*.35}S220 ${top} 260 ${top}H600V${bot}H260C224 ${bot} 236 ${bot+b} 180 ${bot+b}S136 ${bot} 100 ${bot}H-240Z`;
const fill=vein?'#1c2647':'#4a1a22';let s=P(d,'none',col,th*2)+P(d,fill);
const narrow=kind==='plaque'?v:kind==='dvt'?v*.8:0,bump=x=>Math.max(0,1-((x-180)/82)**2);
const sp=2.4*(1-narrow*.55)*(kind==='aneur'?1-v*.4:1);
s+=many(66,n=>{let u=(t*sp*.5+rnd(n))%1;if(kind==='vein')u=(rnd(n)+t*.45+v*.045*Math.sin(t*60+n))%1;const x=u*800-220,lo=top+14+(kind==='plaque'?26*v*bump(x):0)-b*.2*bump(x),hi=bot-14-(kind==='plaque'?78*v*bump(x):0)-(kind==='dvt'?50*v*bump(x):0)+b*.8*bump(x);
return rbc(x,lerp(lo,hi,rnd(n+40))+Math.sin(u*14+n)*4,vein?'#9a3440':'#d9413d',11,8,(n*47)%180)});
if(kind==='plaque'){s+=P(`M96 ${bot}Q180 ${bot-156*v} 264 ${bot}Z`,'#f2c94c','#fff0b0',1.5)+P(`M124 ${top}Q180 ${top+56*v} 236 ${top}Z`,'#f2c94c','#fff0b0',1.5);if(v>.3)s+=P(`M112 ${bot-2}Q180 ${bot-134*v} 248 ${bot-2}`,'none','#f7ead0',3)+many(9,n=>dot(140+rnd(n)*80,bot-6-rnd(n+9)*42*v,3+rnd(n+3)*4,'#c99b2e',v))}
if(kind==='htn'){s+=[60,130,230,300].map(x=>arrow([[x,180-6],[x,top+14]],'#ffd166',1+4*v)+arrow([[x,180+6],[x,bot-14]],'#ffd166',1+4*v)).join('');s+=T2(180,184,v>.4?'давление на стенку растёт':'обычное давление','#fff',11,'middle')}
if(kind==='dvt'&&v>.05){s+=blob(178,bot-30*v,44*v,'#6e1620',.3,13)+many(8,n=>line(178-40*v+rnd(n)*80*v,bot-4-rnd(n+2)*60*v,178-40*v+rnd(n+5)*80*v,bot-4-rnd(n+7)*60*v,'#f4e3b0',1));if(i===2){const u=seg(t,.52,.74);if(u>0)s+=blob(200+u*190,bot-62-30*Math.sin(u*3.14),13,'#6e1620',t,9)+arrow([[220,96],[300,96]],'#ff8b86')+T2(300,86,'к лёгким','#ff8b86',11,'middle')}}
if(kind==='vein'){s+=[92,282].map(x=>{const g=4+56*v;return P(`M${x} ${top}Q${x+26} ${top+30} ${x+34} ${180-g}`,'none','#cfe0ff',5)+P(`M${x} ${bot}Q${x+26} ${bot-30} ${x+34} ${180+g}`,'none','#cfe0ff',5)}).join('');if(v>.3)s+=arrow([[250,205],[150,215]],'#ffd166',2+2*v)+T2(204,232,'обратный ток','#ffd166',11,'middle')}
if(kind==='aneur'){if(v>.2)s+=flow([[140,bot],[180,bot+b*.8],[220,bot],[180,bot-30],[140,bot]],t,7,4,'#ffb0aa',4);if(i===3){const u=seg(t,.75,.85);s+=`<g opacity="${u}">${box(78,top+6,204,bot-top-12,'#ffffff14','stroke="#dfe9e4" stroke-width="3"')}${many(12,n=>line(84+n*16,top+8,100+n*16,bot-8,'#dfe9e4aa',1.4)+line(100+n*16,top+8,84+n*16,bot-8,'#dfe9e4aa',1.4))}</g>`+T2(180,bot-20,'стент-графт','#fff',12,'middle')}}
return s+T2(12,top-th-8,vein?'стенка вены':'стенка артерии','#cfe3da',11)+T2(12,190,'кровь','#cfe3da',11)};

/* ---------- сердце в разрезе ---------- */
A.heart=(v,t,i,kind)=>{const dil=kind==='hf'?v:0,thick=kind==='avs'?v:0,af=kind==='afib'?v:0,vf=kind==='vfib'&&i<3?v:0,ang=kind==='angina'?v:0;
const bv=vf>.5?0:beat(t,kind==='hf'?11:af>.4?19:14)*(1-.7*dil),ba=af>.4?0:beat(t+.035,14),j=(n,k)=>Math.sin(t*900+n*2.1)*k;
const atria=scale(180,130,1-.09*ba,P(RA,'#3f5f9e','#8fb0ee',1.5)+P(LA,'#b8433f','#ff9a94',1.5));
const lvk=(1+.24*dil)*(1-.36*thick),vent=scale(184,222,(1-.15*bv)*(1+.1*dil),P(RV,'#3f5f9e','#8fb0ee',1.5)+scale(226,212,lvk,P(LV,'#b8433f','#ff9a94',1.5)));
let s=vessels()+P(WALL,mix('#a8494a','#8a6a72',dil),'#d98880',2);
s+=`<g transform="translate(${j(1,3*vf)} ${j(2,3*vf)})">${vent}</g>`+`<g transform="translate(${j(3,2*af)} ${j(4,2*af)})">${atria}</g>`;
if(af>.3)s+=many(22,n=>{const L=n%2,x=(L?228:120)+(rnd(n)-.5)*56,y=124+(rnd(n+4)-.5)*44;return dot(x,y,2.6,'#ffd166',Math.max(0,Math.sin(t*500+n*1.9))*af)});
if(af>.6&&i>=2)s+=blob(262,110,13,'#5e1418',.5,9)+T2(300,92,'тромб','#ffd166',11,'middle');
if(vf>.3)s+=many(30,n=>dot(120+rnd(n)*120,180+rnd(n+6)*90,2.8,'#ffd166',Math.max(0,Math.sin(t*600+n*2.7))*vf));
if(kind==='vfib'&&i===2&&Math.sin(t*120)>0)s+=P('M70 120l40 34h-22l46 40M300 140l-42 30h24l-50 44','none','#fff27a',6)+T2(180,60,'разряд дефибриллятора','#fff27a',14,'middle');
if(kind==='avs'){const g=13*(1-.82*v);s+=P(`M178 166L${192-g} 166M${192+g} 166L206 166`,'none','#f4e3b0',7+5*v)+flow([[228,222],[204,182],[192,166],[178,118],[192,56],[240,32]],t,9,3+2*(1-v),'#ffe0de',3+3*v)+T2(96,190,'клапан','#f4e3b0',11,'middle')+line(118,186,178,170,'#f4e3b0',1)}
if(kind==='hf'){s+=flow([[228,200],[262,130],[350,108]],t,8,4.5,'#8fc7ff',1.5*v)+(v>.3?many(10,n=>dot(318+rnd(n)*36,86+rnd(n+3)*56,3.5,'#8fc7ff',v))+T2(322,168,'застой','#8fc7ff',11,'middle'):'')}
if(kind==='angina'){s+=P('M196 190C216 180 256 186 262 182C256 220 236 252 214 264C200 244 192 214 196 190Z','#7a4a6a','#ffd166',1.5,`opacity="${ang}"`)+tube([[176,70],[196,130],[206,180],[214,240]],9,'#e8625d')+dot(200,150,4+5*Math.min(1,v+.2),'#f2c94c')+T2(70,160,'сужение','#f2c94c',11,'middle')+line(94,156,194,150,'#f2c94c',1)}
return s};

/* ---------- лёгкие ---------- */
const LL='M152 74C96 62 44 140 38 232C34 292 62 312 104 298C144 284 168 270 166 232L164 108Q162 80 152 74Z';
const LR='M208 74C264 62 316 140 322 232C326 292 298 312 256 298C216 284 192 270 194 232L196 108Q198 80 208 74Z';
A.lungs=(v,t,i,kind)=>{const br=1+.025*Math.sin(t*50),col='#d9868c';
const k=kind==='ptx'?1-.5*v:1;
let s=clip('plL',LL)+clip('plR',LR)+scale(180,180,br,P(LL,col,'#f0b0b4',2)+scale(214,160,k,P(LR,kind==='ptx'?mix('#d9868c','#8a4a52',v):col,'#f0b0b4',2)));
s+=tube([[180,36],[180,110]],18,'#d9d0b8')+tube([[180,106],[148,140],[118,168],[90,214]],9,'#d9d0b8')+scale(214,160,k,tube([[180,106],[212,140],[242,168],[270,214]],9,'#d9d0b8')+tube([[212,140],[222,200],[236,250]],5,'#d9d0b8'))+tube([[148,140],[132,200],[122,250]],5,'#d9d0b8');
if(kind==='ptx'){s+=P(LR,'none','#8fe3ff',2,'stroke-dasharray="6 5"')+many(Math.round(30*v),n=>dot(228+rnd(n)*92,90+rnd(n+11)*200,3,'#cfeeff',.7))+(i===3?line(346,130,268,148,'#dfe9e4',7)+T2(318,116,'дренаж','#dfe9e4',11,'middle'):'')+(v>.4?T2(286,316,'воздух в плевре','#8fe3ff',11,'middle'):'')}
if(kind==='pneum'&&v>.02)s+=inside('plL',blob(88,262,86*v,'#e8dc7acc',.6,14)+many(Math.round(14*v),n=>bact(52+rnd(n)*90,226+rnd(n+5)*70,rnd(n+2)*180,v)));
if(kind==='edema'&&v>.02){const y=300-190*v,w=`M0 ${y}Q45 ${y-8+Math.sin(t*40)*4} 90 ${y}T180 ${y}T270 ${y}T360 ${y}V320H0Z`;s+=inside('plL',P(w,'#8fc7ffaa'))+inside('plR',P(w,'#8fc7ffaa'))+many(8,n=>ring(70+rnd(n)*220,y+10+rnd(n+3)*60,3+rnd(n)*4,'#fff',1,`opacity="${v*Math.abs(Math.sin(t*30+n))}"`))}
if(kind==='pe'){s+=tube([[176,150],[146,160],[110,196],[74,236]],11,'#4f78c8')+tube([[184,150],[216,160],[250,196],[288,236]],11,'#4f78c8')+tube([[110,196],[108,250]],7,'#4f78c8')+tube([[250,196],[252,252]],7,'#4f78c8')+flow([[180,150],[146,160],[110,196],[74,236]],t,6,3,'#cfe0ff',4)+flow([[184,150],[216,160],[250,196],[288,236]],t,6,3,'#cfe0ff',4*(1-v));
if(v>.05){const x=lerp(330,232,clamp(v*1.6)),y=lerp(330,178,clamp(v*1.6));s+=inside('plR',P('M236 182L326 196L312 300L252 292Z','#5a4a58','none',1,`opacity="${seg(v,.4,1)*.85}"`))+blob(x,y,12,'#6e1620',.2,9)+T2(x+6,y-18,'тромб','#ffd166',11,'middle')}}
if(kind==='tbc'){s+=many(Math.round(16*v),n=>{const L=n%2,x=L?244+rnd(n)*52:64+rnd(n)*52,y=124+rnd(n+8)*(n<10?60:130);return dot(x,y,5+rnd(n+1)*5,'#f1e6b8')+ring(x,y,9+rnd(n+1)*5,'#c96a5a',1.6)});if(v>.6)s+=dot(112,128,20,'#4a2a30')+ring(112,128,22,'#f1e6b8',3)+T2(112,100,'полость','#f1e6b8',11,'middle')}
return s+P('M40 312Q180 262 320 312','none','#c96a5a',5)+T2(180,330,'диафрагма','#cfe3da',10,'middle')};

/* ---------- альвеолы ---------- */
A.alveoli=(v,t,i,kind)=>{const C=[[116,132],[180,108],[244,132],[112,232],[180,258],[248,232]],gone=kind==='copd'?v:0;
let s=E(180,184,142,130,'none','stroke="#8a3a44" stroke-width="22"')+many(20,n=>{const a=(t*(1.1-.4*v)+n/20)*6.283,ox=(Math.cos(a)+1)/2;return rbc(180+142*Math.cos(a),184+130*Math.sin(a),mix('#5f74d8','#ff4a42',ox*(1-v*.85)),9,6,a*57+90)});
s+=tube([[-6,184],[60,184],[180,184]],18,'#d9a0a0');
C.forEach(([x,y],n)=>{const r=44+gone*9,id='al'+n;s+=dot(x,y,r,'#2a3b44')+clip(id,`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0`);
if(kind==='pneum'||kind==='edema'){const h=2*r*v*(.55+.4*rnd(n));if(h>1)s+=inside(id,box(x-r,y+r-h,2*r,h+4,kind==='pneum'?'#d9cf6acc':'#7fb8e0cc'))+(kind==='pneum'?many(Math.round(4*v),m=>bact(x-20+rnd(n*5+m)*40,y+r-8-rnd(n*7+m)*h*.7,rnd(m)*180,1)):many(3,m=>ring(x-18+m*17,y+r-h+6+Math.sin(t*40+m+n)*3,4,'#fff',1)))}
s+=ring(x,y,r,'#f0b0b4',6-3*gone,gone?`stroke-dasharray="${60-40*gone} ${gone*40}"`:'')});
if(gone>.3)s+=P('M70 134C80 40 280 40 292 134C330 190 300 300 180 310C60 300 30 190 70 134Z','none','#f0b0b4',3,`opacity="${gone}" stroke-dasharray="8 6"`)+T2(180,186,'стенки разрушены','#ffd166',12,'middle');
s+=C.map(([x,y],n)=>many(Math.round(3*(1-v*.85)),m=>{const u=(t*3+m/3+n*.17)%1,dx=(x-180),dy=(y-184),L=Math.hypot(dx,dy)||1;return dot(x+dx/L*u*56,y+dy/L*u*56,3.6,'#8fe3ff',1-u*.4)})).join('');
return s+T2(8,38,'● кислород','#8fe3ff',11)+T2(352,38,'капилляр','#ff8b86',11,'end')+T2(8,166,'бронхиола','#cfe3da',10)+T2(180,330,'гроздь альвеол','#cfe3da',10,'middle')};

/* ---------- желудок и пищевод ---------- */
const GS='M156 104C192 68 302 92 298 180C294 272 196 308 108 284C78 274 72 244 96 236C124 230 134 250 170 240C204 228 196 180 182 150C174 134 156 126 156 104Z';
A.stomach=(v,t,i,kind)=>{const g=kind==='gerd'?v:0;
let s=tube([[166,30],[168,70],[170,112]],24,'#d9867f')+tube([[104,264],[66,262],[50,292],[68,322],[112,322]],28,'#d9867f')+clip('gs',GS)+P(GS,'#c9706c','#f0b5ad',5);
s+=inside('gs',P(`M60 ${214-20*g}Q120 ${204-20*g+Math.sin(t*40)*5} 180 ${214-20*g}T310 ${214-20*g}V320H60Z`,'#cfe86a55')+many(16,n=>dot(100+rnd(n)*190,220+rnd(n+3)*70+Math.sin(t*30+n)*4,3,'#e6f79a',.85)));
s+=P('M190 140C220 170 250 160 270 190M205 200C225 225 250 215 275 230M160 262C190 275 230 270 250 250','none','#e8a09a',3);
if(kind==='gastr')s+=inside('gs',many(12,n=>{const x=140+rnd(n)*140,y=130+rnd(n+7)*150,r=(6+rnd(n+2)*13)*v;return r>1?blob(x,y,r,'#e0302acc',n,9)+dot(x,y,r*.28,'#ffd0c0'):''}));
if(kind==='ulcer'){const r=2+22*v;s+=E(192,196,r+9,r+7,'#e0413daa')+E(192,196,r,r*.82,'#3a1014','stroke="#f4e3b0" stroke-width="2"')+(v>.8&&i===2?flow([[192,200],[200,240],[196,282]],t,8,4,'#ff3a34',5)+T2(232,270,'кровотечение','#ff8b86',11,'middle'):'')+many(i<3?6:1,n=>{const x=214+rnd(n)*50,y=150+rnd(n+4)*70+Math.sin(t*30+n)*4;return P(`M${x} ${y}q5 -8 10 0t10 0`,'none','#9bd35a',3)})+(i<3?T2(262,142,'H. pylori','#9bd35a',11,'middle'):'')+line(150,190,172,194,'#fff',1)+T2(120,188,'язва','#fff',12,'middle')}
if(kind==='gerd'){const gap=14*g;s+=ring(170,112,13,'#ffd166',5,`stroke-dasharray="${82-gap*3} ${gap*3}" stroke-dashoffset="-20"`)+tube([[168,40],[169,70],[170,106]],10,mix('#8a4a44','#e0302a',v),'#0000')+many(Math.round(14*g),n=>{const u=(t*3+n/14)%1;return dot(170+Math.sin(n*5)*6,126-u*88*g,4,'#e6f79a',1-u*.5)})+T2(94,108,'сфинктер','#ffd166',11,'middle')+line(120,106,156,111,'#ffd166',1)}
return s+T2(208,42,'пищевод','#cfe3da',11)+T2(344,150,'желудок','#cfe3da',11,'end')+T2(22,250,'12-перстная','#cfe3da',10)};

/* ---------- аппендикс ---------- */
A.append=(v,t,i)=>{let s=tube([[108,72],[104,150],[108,240]],60,'#d9867f')+many(6,n=>P(`M80 ${68+n*30}q28 12 56 0`,'none','#b9605a',2))+tube([[370,170],[270,196],[190,232],[134,232]],34,'#e59b8f')+E(110,254,42,38,'#d9867f','stroke="#f0b5ad" stroke-width="2"');
const w=15+22*v,path=[[122,284],[138,312],[176,318],[214,300]],cut=i===3?seg(t,.78,.92):0;
s+=`<g transform="translate(${cut*90} ${cut*-30})" opacity="${1-cut*.7}">${tube(path,w,mix('#e59b8f','#c02a26',v),'#ffffff55')}${v>.45?many(Math.round(10*v),n=>dot(140+rnd(n)*66,306+rnd(n+3)*12,3,'#e8dc7a')):''}</g>`;
if(v>.1)s+=ring(170,304,36+4*Math.sin(t*40),'#ff6b66',2.5,`opacity="${v*(1-cut)}" stroke-dasharray="7 6"`);
if(cut>0)s+=line(112,276,136,296,'#8fe3ff',5)+T2(196,344,'аппендикс удалён','#8fe3ff',12,'middle');
return s+T2(150,70,'восходящая кишка','#cfe3da',11)+T2(350,150,'тонкая кишка','#cfe3da',11,'end')+T2(20,300,'слепая','#cfe3da',11)+T2(256,330,cut?'':'аппендикс','#ffd166',12,'middle')};

/* ---------- жёлчный пузырь ---------- */
A.gall=(v,t,i)=>{let s=P('M30 80C110 40 300 48 332 100C300 140 240 130 208 156C160 196 70 208 46 170C30 140 22 104 30 80Z','#8e4438','#c07a6d',2);
s+=tube([[212,122],[198,160],[196,220],[200,262],[222,296]],12+6*v,mix('#5f9e56','#8fae2a',v))+tube([[152,192],[176,180],[196,194]],9,'#5f9e56')+tube([[82,318],[180,306],[280,318],[336,290]],36,'#d9867f');
const full=1+.18*v;s+=scale(140,220,full,`<g transform="rotate(35 140 220)">${E(140,220,27,50,mix('#5f9e56','#9a7a2a',v),'stroke="#a8e09a" stroke-width="2"')}</g>`);
const stone=(x,y,r)=>hex(x,y,r,'#e8d48a');s+=stone(128,236,10)+stone(146,246,8)+stone(120,218,6);
const k=clamp((v-.15)*1.6),path=[[140,206],[156,190],[176,180],[196,194],[198,230],[200,262]],p=H.along(path,k);s+=stone(p[0],p[1],10);
if(k>.9)s+=ring(200,262,20+3*Math.sin(t*50),'#ff6b66',3)+T2(268,262,'закупорка','#ff8b86',12,'middle')+arrow([[214,220],[214,150]],'#ffd166',3);else s+=flow([[212,122],[198,160],[196,220],[200,262],[222,296]],t,6,3.5,'#d8f08a',3);
return s+T2(66,116,'печень','#fff',12)+T2(60,262,'жёлчный пузырь','#cfe3da',11)+T2(226,142,'жёлчный проток','#cfe3da',10)+T2(300,336,'кишка','#cfe3da',10,'middle')};

/* ---------- поджелудочная железа ---------- */
A.pancreas=(v,t,i)=>{let s=tube([[104,74],[62,96],[52,160],[60,226],[106,262],[160,262]],36,'#d9867f');
const sh='M76 200C86 150 130 150 180 156C232 150 268 112 330 108C352 130 326 164 282 178C240 208 170 214 122 232C92 242 70 226 76 200Z';
s+=scale(190,175,1+.1*v,P(sh,mix('#e0b64a','#c0603a',v),'#f3d68a',2))+tube([[318,124],[262,152],[200,184],[130,194],[76,204]],6,'#8fd45f');
s+=many(34,n=>{const x=100+rnd(n)*220,y=Math.max(126,222-(x-80)*.34)+rnd(n+9)*30-12+Math.sin(t*30+n)*2;return dot(x,y,3.4,rnd(n+4)<v?'#ff4a42':'#fff3b0')});
if(v>.55)s+=many(5,n=>blob(130+n*38,208-n*18,11*v,'#4a2a20cc',n,8));
if(v>.15&&i<3)s+=hex(72,204,11,'#e8d48a')+T2(110,126,'камень в протоке','#ffd166',11,'middle')+line(96,132,74,194,'#ffd166',1);
return s+T2(200,248,'поджелудочная железа','#f3d68a',11,'middle')+T2(20,306,'12-перстная кишка','#cfe3da',11)+T2(352,324,'● ферменты активированы','#ff8b86',11,'end')};

/* ---------- печень ---------- */
const LV2='M36 112C110 52 296 62 334 132C302 176 250 170 214 204C156 258 58 262 44 208C28 170 28 134 36 112Z';
A.liver=(v,t,i,kind)=>{const c=kind==='cirr';let s=clip('lv',LV2);
if(c)s+=tube([[180,338],[184,270],[160,200]],18+18*v,'#4f78c8')+flow([[180,338],[184,270],[160,200]],t,6,4,'#cfe0ff',3*(1-v*.8));
s+=scale(180,150,c?1-.14*v:1+.07*v,P(LV2,mix('#8e4438',c?'#a8884a':'#c4502f',v),'#d98a70',2.5)+inside('lv',c?many(46,n=>{const r=(5+rnd(n+1)*11)*v;return r>2?dot(50+rnd(n)*270,84+rnd(n+5)*156,r,'#c7a86a')+ring(50+rnd(n)*270,84+rnd(n+5)*156,r+2,'#e8e0c8',1.5):''}):many(Math.round(18*v),n=>virus(60+rnd(n)*240+Math.sin(t*20+n)*5,96+rnd(n+5)*130,5))));
if(c&&v>.5)s+=P('M262 34C240 70 284 96 258 130S270 180 240 200','none','#5f84d8',8)+T2(306,50,'варикоз вен','#8fc7ff',11,'middle')+T2(306,64,'пищевода','#8fc7ff',11,'middle');
if(c&&v>.7)s+=P('M30 300Q180 278 330 300V336H30Z','#e8d48a44')+T2(100,322,'асцит','#e8d48a',12,'middle');
const y=mix('#f2f2ec','#f2d24a',c?v*.8:v);s+=E(296,252,46,24,y,'stroke="#c9a088" stroke-width="3"')+dot(296,252,13,'#5a7a9a')+dot(296,252,6,'#101010')+T2(296,292,'склера глаза','#cfe3da',10,'middle');
return s+T2(72,120,'печень','#fff',13)+(c?T2(216,330,'воротная вена','#8fc7ff',11,'middle'):'')};

/* ---------- почка, мочеточник, пузырь ---------- */
const KD='M128 52C62 36 26 100 34 168C42 236 104 268 148 236C172 216 150 192 146 164C142 134 178 118 172 92C168 68 152 58 128 52Z';
A.kidney=(v,t,i,kind)=>{const ck=kind==='ckd',up=[[132,162],[170,188],[180,238],[212,276],[238,296]];
let s=clip('kd',KD)+tube(up,11,'#e8d9a0')+scale(104,150,ck?1-.22*v:1,P(KD,mix('#a8524a','#8a7a70',ck?v:0),'#d98880',2.5)+inside('kd',many(5,n=>blob(74+Math.sin(n)*10,82+n*36,15,'#7e302c',n,8))));
const pelvis=kind==='stone'&&i>=2?v:0;s+=E(128,158,26+14*pelvis,40+12*pelvis,mix('#e8d9a0',kind==='pyelo'?'#e0603a':'#e8d9a0',v),'opacity=".92"');
if(!ck)s+=E(246,310,42+4*v*(kind==='cyst'),30,kind==='cyst'?mix('#d9b870','#e0503a',v):'#d9b870','stroke="#f3dca0" stroke-width="'+(3+(kind==='cyst'?5*v:0))+'"');
s+=flow(up,t,6,3,'#fff3a0',kind==='stone'&&i===2?.2:2.5);
if(kind==='stone'){const k=i<1?0:i<2?0:i===2?clamp(seg(t,.5,.7))*.72:.72+seg(t,.76,.9)*.28,p=i<1?[118,150]:H.along(up,k),r=i===0?3+4*v:11;s+=many(i<2?Math.round(3+8*v):0,n=>hex(114+rnd(n)*30,136+rnd(n+2)*44,3,'#f0e6c0'))+(i===3&&t>.9?'':hex(p[0],p[1],r,'#f5f0d8'));if(i===2)s+=ring(p[0],p[1],19+3*Math.sin(t*50),'#ff6b66',2.5)+T2(p[0]+66,p[1],'колика','#ff8b86',12,'middle')}
if(kind==='pyelo'||kind==='cyst'){const rev=[...up].reverse(),n=Math.round(14*v);s+=many(n,m=>bact(246-26+rnd(m)*52,296+rnd(m+3)*28,rnd(m)*180,1));if(kind==='pyelo'&&v>.35)s+=many(5,m=>{const q=H.along(rev,(t*2+m/5)%1);return bact(q[0],q[1],40,1)})+many(Math.round(9*v),m=>bact(100+rnd(m+20)*56,116+rnd(m+25)*84,rnd(m)*180,1))}
if(ck){s+=many(40,n=>dot(56+rnd(n)*66,78+rnd(n+8)*144,4,rnd(n+3)<v*.9?'#5a5a5a':'#8fe3ff'))+box(212,52,136,128,'#4a1a22')+many(Math.round(5+40*v),n=>dot(220+rnd(n)*120,62+((rnd(n+4)*108+t*200)%108),4,n%2?'#e8c84a':'#b98cf0'))+T2(280,44,'кровь: шлаки растут','#ffd166',11,'middle')+T2(280,204,'● работающие нефроны','#8fe3ff',10,'middle')+(i===3?arrow([[260,230],[260,300]],'#8fe3ff',4)+T2(262,326,'диализ или пересадка','#8fe3ff',12,'middle'):'')}
return s+T2(70,40,'почка','#cfe3da',11,'middle')+(ck?'':T2(246,356-12,'мочевой пузырь','#cfe3da',10,'middle')+T2(208,206,'мочеточник','#cfe3da',10))};

/* ---------- клубочек нефрона ---------- */
A.glom=(v,t,i)=>{const L=[[20,90],[96,110],[150,100],[240,110],[232,160],[150,150],[120,200],[180,220],[240,206],[232,250],[150,260],[100,220],[70,140],[20,130]];
let s=ring(178,182,132,'#e6b8a8',9)+tube([[180,310],[180,338]],40,'#e8d9a0')+E(180,184,116,116,'#2a2a22');
s+=tube(L,30,mix('#c8433f','#e06030',v),mix('#f4e3b0','#8a5a3a',v))+flow(L,t,20,5.5,'#ff8b86',1.2);
s+=many(Math.round(3+22*v),n=>{const u=(t*2+rnd(n))%1,x=88+rnd(n+1)*180,y=110+u*220;return n%2?rbc(x,y,'#d9413d',7,5,n*33):dot(x,y,4.5,'#f2e08a')});
if(v>.3)s+=many(Math.round(8*v),n=>wbc(90+rnd(n+9)*180,96+rnd(n+12)*180,9,t+n));
return s+T2(12,44,'капсула клубочка','#cfe3da',11)+T2(350,44,'● белок  ● эритроциты','#f2e08a',11,'end')+T2(236,336,'в мочу','#cfe3da',11)};

/* ---------- щитовидная железа ---------- */
A.thyroid=(v,t,i,kind)=>{const hi=kind==='hyper',treat=i===3,w=treat?v:v;
let s=P('M96 30C110 100 110 170 70 250C60 280 60 320 60 340H300C300 320 300 280 290 250C250 170 250 100 264 30Z','#c99a82','none',1,'opacity=".28"')+E(180,58,26,19,'#e8955a','stroke="#f5c39a" stroke-width="2"')+tube([[180,100],[180,336]],28,'#d9d0b8')+many(9,n=>line(167,118+n*24,193,118+n*24,'#b0a890',3));
const k=hi?1+.45*w:1-.28*w,col=mix('#b8504a',hi?'#e0302a':'#8a7a72',w);
s+=scale(180,232,k,P('M172 236C150 184 116 180 108 214C102 250 124 280 148 274C166 268 166 250 180 248C194 250 194 268 212 274C236 280 258 250 252 214C244 180 210 184 188 236Z',col,'#ff9a94',2));
s+=flow([[180,76],[140,140],[140,208]],t,Math.round(hi?6*(1-w):4+9*w),4.5,'#8fe3ff',3)+flow([[180,76],[220,140],[220,208]],t,Math.round(hi?6*(1-w):4+9*w),4.5,'#8fe3ff',3);
const n=Math.round(hi?8+22*w:12-10*w);s+=many(n,m=>{const u=(t*(hi?2.5:1)+m/n)%1,a=m*2.4;return dot(180+Math.cos(a)*(40+u*120),232+Math.sin(a)*(20+u*80),4,'#ffd166',1-u*.6)});
s+=heartIcon(310,300,1+.14*beat(t,hi?10+22*w:14-9*w))+T2(310,336,hi?(w>.4?'пульс частый':'пульс'):(w>.4?'пульс редкий':'пульс'),'#cfe3da',10,'middle');
return s+T2(214,54,'гипофиз','#cfe3da',11)+T2(12,92,'● ТТГ','#8fe3ff',12)+T2(12,112,'● Т4 и Т3','#ffd166',12)+T2(100,306,'щитовидная','#cfe3da',11,'middle')};

/* ---------- сахар и мозг ---------- */
A.sugar=(v,t,i)=>{let s='<g transform="translate(0 20)">'+P('M96 70C110 26 200 14 250 44C292 70 280 130 232 138C214 160 180 152 172 138C128 146 82 116 96 70Z',mix('#d99aa8','#5a5668',v),'#f0c0c8',2)+P('M120 70q30 -26 56 0t60 -6M112 104q34 -20 62 2t72 -10','none','#ffffff55',3);
if(v>.35)s+=many(5,n=>T2(112+n*34,28+Math.sin(t*40+n)*6,'✦','#ffd166',16,'middle'));
s+='</g>';
s+=tube([[-6,226],[120,214],[240,230],[366,218]],66,'#6d2630','#e8958d')+many(Math.round(5+30*(1-v)),n=>hex((t*500+rnd(n)*380)%380-10,206+rnd(n+3)*40,6))+many(9,n=>rbc((t*560+n*44)%390-12,212+rnd(n)*32,'#d9413d',10,7));
s+=arrow([[180,194],[180,176]],'#f5f0d8',1+4*(1-v));
if(i===3)s+=box(34,276,38,52,'#e8a030','stroke="#fff3c0" stroke-width="2"')+T2(53,344,'сок','#cfe3da',10,'middle')+flow([[60,292],[110,270],[160,236]],t,7,5,'#f5f0d8',4);
return s+T2(350,318,'мозг питается глюкозой','#cfe3da',11,'end')+T2(350,290,'● глюкоза в крови','#f5f0d8',11,'end')};

/* ---------- кость ---------- */
A.osteo=(v,t,i)=>{const B='M60 70C90 30 190 30 214 78C232 108 222 140 230 176L250 332H150L132 190C120 160 64 160 52 126C44 104 46 90 60 70Z';
let s=clip('bn',B)+P(B,'#e8dcc0','#fff6dc',2)+inside('bn',many(150,n=>{const c=n%10,r=Math.floor(n/10),x=54+c*21+(r%2)*10+rnd(n)*5,y=48+r*19+rnd(n+1)*5,q=3+6.5*v*(.6+rnd(n+2)*.7);return E(x,y,q,q*.85,'#8a5a4a')}))+P(B,'none','#fff6dc',15-10*v);
if(i>=2)s+=P('M150 196l20 10l-8 12l26 8l-6 14l30 10','none','#ff4a42',3,`opacity="${seg(t,.52,.6)}"`)+T2(278,240,'перелом','#ff8b86',12,'middle');
return s+T2(262,90,'плотная кость','#cfe3da',11)+line(260,86,214,100,'#cfe3da',1)+T2(262,150,'губчатая','#cfe3da',11)+line(260,146,190,130,'#cfe3da',1)+T2(30,300,'шейка и головка','#cfe3da',10)+T2(30,314,'бедренной кости','#cfe3da',10)};

A.fract=(v,t,i)=>{const gap=i===0?0:i===1?14*seg(t,.25,.33):i===2?14-12*seg(t,.5,.65):0,heal=seg(t,.75,.92);
const bone=(d)=>P(d,'#e8dcc0','#fff6dc',2);let s=P('M0 100Q180 70 360 100V280Q180 310 0 280Z','#8e4438','none',1,'opacity=".45"');
s+=bone(`M-4 160Q30 150 60 168H${180-gap}l-12 12l14 10l-12 12l8 12H60Q30 224 -4 214Z`)+`<g transform="rotate(${gap*.5} ${180+gap} 188)">${bone(`M${180+gap} 168H300Q330 150 364 160V214Q330 224 300 214H${188+gap}l-8 -12l12 -12l-14 -10Z`)}</g>`+line(10,190,170-gap,190,'#d9a070',8)+line(190+gap,190,350,190,'#d9a070',8);
if(i===1)s+=blob(180,190,40*seg(t,.27,.45),'#7a1a22cc',.4,12)+T2(180,126,'гематома','#ff8b86',12,'middle');
if(i===2)s+=blob(180,191,42,'#bfe0e8cc',.2,14)+many(9,n=>dot(156+rnd(n)*48,172+rnd(n+4)*40,3,'#6aa0b0'))+T2(180,130,'мягкая, затем костная мозоль','#bfe0e8',12,'middle');
if(i===3)s+=E(180,191,40-18*heal,38-14*heal,'#efe4c8','stroke="#fff6dc" stroke-width="2" opacity=".96"')+T2(180,130,'кость восстановлена','#55d6a5',12,'middle');
if(i>=1&&i<3)s+=box(60,234,240,20,'#8fc7ff55','stroke="#8fc7ff"')+T2(180,270,'шина или гипс: неподвижность','#8fc7ff',11,'middle');
return s+T2(180,332,'длинная трубчатая кость','#cfe3da',10,'middle')};

/* ---------- сустав ---------- */
A.joint=(v,t,i,kind)=>{const oa=kind==='oa',ra=kind==='ra',gt=kind==='gout',cart=oa?16*(1-v)+1:ra?16*(1-v*.7):16,bend=Math.sin(t*25)*4;
let s=P('M84 100C34 150 34 220 84 274M276 100C326 150 326 220 276 274','none',mix('#c9a8d8','#e0503a',ra||gt?v:0),10+(ra?22*v:gt?8*v:0))+E(180,186,110,44+(ra?16*v:0),mix('#8fd0e8','#c8906a',ra?v:gt?v:oa?v*.5:0),'opacity=".35"');
const up=P('M128 30H232V92C272 108 282 150 258 162C228 178 205 148 180 164C155 148 132 178 102 162C78 150 88 108 128 92Z','#e8dcc0','#fff6dc',2)+P('M96 158C108 180 150 178 180 164C210 178 252 180 264 158','none','#8fd8e8',cart);
const dn=P('M112 214C150 200 210 200 248 214C268 230 250 246 232 252V336H128V252C110 246 92 230 112 214Z','#e8dcc0','#fff6dc',2)+P('M108 214C146 196 214 196 252 214','none','#8fd8e8',cart);
s+=`<g transform="rotate(${bend*(1-v*.8)} 180 186)">${up}</g>`+dn;
if(oa&&v>.35){const h=22*v;s+=P(`M102 162l${-h} ${h*.6}l${h} ${h*.4}zM258 162l${h} ${h*.6}l${-h} ${h*.4}zM112 214l${-h} ${-h*.3}l${h*.7} ${h}zM248 214l${h} ${-h*.3}l${-h*.7} ${h}z`,'#e8dcc0','#ffd166',1.5)}
if(ra&&v>.15)s+=blob(108,188,34*v,'#e0605acc',.3,11)+blob(252,188,34*v,'#e0605acc',.9,11)+many(Math.round(10*v),n=>wbc(92+(n%2)*176+rnd(n)*18-9,170+rnd(n+3)*40,7,t+n));
if(gt)s+=many(Math.round(46*v),n=>{const x=100+rnd(n)*160,y=166+rnd(n+7)*44;return P(`M${x} ${y-7}l3 7l-3 7l-3 -7z`,'#fff','#c8d8ff',.8)});
if((ra||gt)&&v>.4)s+=ring(180,186,132+4*Math.sin(t*40),'#ff6b66',2.5,'stroke-dasharray="8 7"');
return s+T2(12,80,'кость','#cfe3da',11)+T2(350,80,'хрящ','#8fd8e8',11,'end')+line(318,86,262,160,'#8fd8e8',1)+T2(12,300,'капсула','#cfe3da',11)+line(46,292,62,250,'#cfe3da',1)+T2(350,300,gt?'кристаллы урата':ra?'воспалённая оболочка':oa?'костные шипы':'','#ffd166',11,'end')};

/* ---------- межпозвонковый диск (вид сверху) ---------- */
A.disc=(v,t,i)=>{const k=i===3?v*.8:v;let s=E(180,140,118,86,'#e8dcc0','stroke="#fff6dc" stroke-width="2"')+[104,86,68,52].map(r=>E(180,140,r,r*.7,'none','stroke="#7fb8c8" stroke-width="9"')).join('');
s+=E(180,264,62,44,'#2a3b44','stroke="#e8dcc0" stroke-width="9"')+E(180,264,30,22,'#e6d27a')+many(6,n=>dot(166+n*6,264+Math.sin(n*2)*9,3,'#b08a30'));
s+=tube([[196,256],[244,232],[290,244],[350,230]],13,mix('#e6d27a','#ff5a3a',seg(k,.5,1)))+tube([[164,256],[116,232],[70,244],[10,230]],13,'#e6d27a')+P('M180 308V340M140 296L96 326M220 296L264 326','none','#e8dcc0',14);
const x=180+44*k,y=136+86*k;s+=P(`M148 128C150 104 210 104 214 128C222 146 ${x+26} ${y-22} ${x+22} ${y}C${x+10} ${y+20} ${x-18} ${y+8} ${x-14} ${y-12}C${x-28} ${y-34} 142 170 148 128Z`,'#5ac0e8','#bfeaff',2);
if(k>.65)s+=ring(x+14,y+6,20+3*Math.sin(t*50),'#ff6b66',3)+flow([[244,232],[290,244],[350,230]],t,5,4,'#ff6b66',5)+T2(300,208,'боль в ногу','#ff8b86',12,'middle');
return s+T2(12,44,'фиброзное кольцо','#7fb8c8',11)+T2(350,44,'студенистое ядро','#5ac0e8',11,'end')+T2(64,278,'нервный корешок','#e6d27a',10,'middle')+T2(180,336,'спинномозговой канал','#cfe3da',10,'middle')};

/* ---------- мозг ---------- */
const BR=sm([[52,190],[50,128],[92,74],[160,48],[236,56],[296,100],[316,164],[290,212],[232,224],[214,254],[182,262],[150,232],[88,228],[52,190]])+'Z';
A.brain=(v,t,i,kind)=>{const al=kind==='alz';let s=clip('br',BR)+tube([[206,240],[214,290],[214,336]],30,'#c98f9c');
if(kind==='mening')s+=P(BR,'none',mix('#8a9ab0','#ff4a3a',v),18+14*v)+P(BR,'none','#e8e2cc',5);
s+=scale(184,150,al?1-.14*v:1,P(BR,'#d99aa8','#f0c0c8',2)+inside('br',P('M70 150q30 -40 62 -14t58 -22t52 14t64 6M96 96q30 24 58 2t66 6t52 34M72 196q36 -22 66 0t74 -8t82 4M150 52q-8 36 22 50M236 62q-22 30 6 60','none',al?mix('#b8788a','#4a2a38',v):'#b8788a',4+(al?9*v:0))+P('M222 206C250 180 300 190 300 214C280 240 236 236 222 206Z','#b8788a','#f0c0c8',1.5)));
if(al)s+=many(Math.round(44*v),n=>{const x=78+rnd(n)*210,y=72+rnd(n+6)*140;return n%3?dot(x,y,4.5,'#8a5a20')+ring(x,y,7,'#c89040',1):P(`M${x} ${y}q6 -7 2 4t8 -2q-9 10 -8 -4`,'none','#3a2430',2)});
if(kind==='hstroke'){s+=tube([[196,262],[190,200],[214,160],[246,140]],9,'#c8433f')+flow([[196,262],[190,200],[214,160],[246,140]],t,5,3,'#ffd0cd',4);if(v>.04)s+=inside('br',blob(214,156,66*v,'#8a0f16ee',.5,14))+flow([[214,160],[240,130]],t,4,5,'#ff3a34',6)+T2(300,80,'кровоизлияние','#ff8b86',12,'middle')}
if(kind==='epil'){const f=[120,120];s+=inside('br',many(5,n=>{const u=(t*7+n/5)%1;return ring(...f,8+u*230*v,'#ffd166',4,`opacity="${(1-u)*Math.min(1,v*1.6)}"`)})+many(Math.round(30*v),n=>T2(70+rnd(n)*220,80+rnd(n+3)*150,'ϟ',Math.sin(t*300+n)>0?'#ffd166':'#7a6a30',16,'middle')))+dot(...f,9,v>.05?'#ffd166':'#8a6a78')+T2(70,44,'очаг','#ffd166',12,'middle')+line(78,50,116,114,'#ffd166',1)}
if(kind==='mening')s+=many(Math.round(18*v),n=>bact(68+rnd(n)*240,56+rnd(n+2)*40,rnd(n)*180,v))+T2(20,316,v>.4?'оболочки воспалены':'','#ff8b86',12);
return s+T2(250,330,'ствол мозга','#cfe3da',10)};

/* ---------- синапс с дофамином ---------- */
A.dopa=(v,t,i)=>{const lv=i===3,n=Math.round(13-10*v+(lv?5:0));let s=P('M120 30H240V60C310 80 316 150 260 166H100C44 150 50 80 120 60Z','#4f9e86','#8fe0c8',2);
s+=many(n,m=>{const x=106+rnd(m)*150,y=84+rnd(m+4)*66;return ring(x,y,12,'#cfe3da',2)+dot(x-3,y,3,'#c79be0')+dot(x+4,y+3,3,'#c79be0')});
s+=many(Math.round(20-15*v+(lv?8:0)),m=>{const u=(t*4+rnd(m))%1;return dot(104+rnd(m+9)*152,168+u*56,4,'#c79be0')});
s+=P('M70 232H290C320 260 300 300 250 300H110C60 300 40 260 70 232Z','#8a6a9a','#c79be0',2)+many(8,m=>P(`M${84+m*26} 232v-8h14v8`,'none','#ffd166',3));
if(lv)s+=flow([[20,60],[80,90],[140,130]],t,6,5,'#8fe3ff',3)+T2(34,48,'леводопа','#8fe3ff',12);
const sh=Math.sin(t*260)*9*(lv?v*.35:v);s+=T2(324+sh,306,'✋','#fff',34,'middle')+T2(324,336,v>.4&&!lv?'дрожь':'движение','#cfe3da',10,'middle');
return s+T2(180,48,'нейрон чёрной субстанции','#fff',11,'middle')+T2(180,270,'нейрон полосатого тела','#fff',11,'middle')+T2(18,200,'● дофамин','#c79be0',12)};

/* ---------- аксон и миелин ---------- */
A.myelin=(v,t,i)=>{let s=many(7,n=>{const a=n*.9;return line(54,180,54+Math.cos(a+1.4)*48,180+Math.sin(a+1.4)*62,'#e6c36a',5)})+dot(54,180,28,'#e6c36a')+dot(54,180,11,'#8a6a9a')+line(80,180,340,180,'#e6c36a',10)+P('M340 180l18 -24M340 180l20 0M340 180l18 24','none','#e6c36a',5);
for(let n=0;n<5;n++){const x=94+n*50,bad=(n===1||n===3)?v:n===2?v*.6:0;s+=E(x+19,180,21,22-13*bad,mix('#8fc7ff','#5a4a58',bad),'stroke="#dff0ff" stroke-width="'+(2-bad)+'" opacity="'+(1-bad*.45)+'"');if(bad>.3)s+=wbc(x+19+Math.sin(t*20+n)*8,134+(n===3?96:0),13,t+n)+P(`M${x+8} 160l6 9l6 -8l6 9`,'none','#ff6b66',2)}
const u=(t*7*(1-.6*v))%1,x=80+260*u;s+=dot(x,180,11,'#fff27a',v>.6&&u>.45?.25:1)+T2(x,152,'⚡','#fff27a',18,'middle');
s+=box(20,262,320,58,'#101f1b')+T2(180,286,v<.2?'сигнал быстрый: скачками':v<.7?'сигнал замедляется':'сигнал теряется',v<.2?'#55d6a5':'#ffd166',14,'middle')+T2(180,308,'до мышцы или от органа чувств','#8fa89d',11,'middle');
return s+T2(54,100,'нейрон','#cfe3da',11,'middle')+T2(214,100,'миелиновая оболочка','#8fc7ff',11,'middle')+T2(214,240,v>.3?'иммунные клетки разрушают миелин':'','#ff8b86',11,'middle')};

/* ---------- кровь ---------- */
A.blood=(v,t,i,kind)=>{const an=kind==='anem';let s=box(0,44,360,276,'#4a2226');
const n=Math.round(62-(an?38:30)*v),c=an?mix('#d9413d','#e8a09a',v):'#d9413d';
s+=many(n,m=>{const x=(rnd(m)*380+t*(90+60*rnd(m+1)))%380-10,y=62+rnd(m+2)*240+Math.sin(t*20+m)*5,r=an?15-4*v*rnd(m+5):15;return rbc(x,y,c,r,r*.78,(m*53)%180)});
if(an)s+=many(7,m=>dot((rnd(m+30)*380+t*120)%380-10,80+rnd(m+31)*200,3.5,'#8fe3ff'));
s+=many(an?2:Math.round(2+22*v),m=>{const x=(rnd(m+50)*340+10+Math.sin(t*9+m)*16),y=70+rnd(m+51)*224;return an||v<.12?wbc(x,y,16,t+m):blob(x,y,19,'#d8b8e8',t+m,9)+blob(x+1,y,13,'#5a2a7a',t*.5+m,7)});
s+=many(Math.round(9-(an?0:7*v)),m=>E((rnd(m+70)*380+t*150)%380-10,70+rnd(m+71)*230,6,3.5,'#f0d27a'));
return s+T2(12,34,an?'● эритроциты  ● кислород':'● эритроциты  ● лейкоциты  ● тромбоциты','#cfe3da',11)+(an?'':T2(180,336,v>.4?'незрелые клетки вытесняют нормальные':'нормальный мазок крови','#cfe3da',11,'middle'))};

/* ---------- гемофилия ---------- */
A.hemo=(v,t,i)=>{const stop=i===3?seg(t,.78,.9):0,open=i===0?0:1-stop;
let s=box(0,80,360,130,'#4a1a22')+P('M0 80H360','none','#e8958d',16)+P(`M0 210H150M${210} 210H360`,'none','#e8958d',18)+(open?'':P('M150 210H210','none','#e8958d',18));
s+=many(24,m=>rbc((rnd(m)*380+t*500)%380-10,100+rnd(m+2)*92,'#d9413d',11,8,m*40));
if(i>0){s+=many(Math.round(20*open),m=>{const u=(t*4+m/20)%1;return rbc(160+rnd(m)*40+Math.sin(m)*u*30,210+u*120,'#d9413d',8,6,m*30)});s+=many(10,m=>blob(156+m*5.6,206+Math.sin(m*3)*5,7,'#f0d27a',t+m,7));const fib=i===3?stop:.12;s+=many(Math.round(18*fib),m=>line(146+rnd(m)*66,196+rnd(m+1)*28,146+rnd(m+2)*66,196+rnd(m+3)*28,'#fff3d0',1.6))}
s+=box(20,262+22,320,48,'#101f1b')+T2(30,304,'фактор VIII (IX):','#cfe3da',12)+many(10,m=>dot(148+m*19,300,7,i===3&&m<10*stop?'#8fe3ff':m<10-9*v?'#8fe3ff':'#33443e'))+T2(180,324,i===3&&stop>.5?'фактор введён: образуется фибрин':v>.5?'мало фактора: фибрина почти нет':'','#ffd166',11,'middle');
if(i>=2&&!stop)s+=T2(280,262,'долгое кровотечение','#ff8b86',11,'middle');
return s+T2(12,60,'повреждённый сосуд','#cfe3da',11)+T2(92,240,'рыхлая пробка','#f0d27a',i>0&&!stop?11:0,'middle')};

/* ---------- аллергия: тучная клетка ---------- */
A.allergy=(v,t,i)=>{const C=[158,192];let s=blob(...C,88,'#8a6ab8cc',.4,16)+dot(C[0]-16,C[1]+8,28,'#4a3070');
s+=many(10,n=>{const a=n/10*6.283;return Y(C[0]+Math.cos(a)*96,C[1]+Math.sin(a)*96,a*57.3+90,1.5,'#8fe3ff')});
s+=many(20,n=>{const a=n*2.4,r=30+rnd(n)*46,out=rnd(n+3)<v?1:0,u=out?(t*3+rnd(n))%1:0;return dot(C[0]+Math.cos(a)*(r+u*130),C[1]+Math.sin(a)*(r+u*110),out?4.5:8,out?'#ff9f5a':'#ffc28a',1-u*.6)});
if(i>0)s+=many(7,n=>{const a=n*.9-2,u=clamp(seg(t,.22+n*.012,.34+n*.012));return virus(lerp(350,C[0]+Math.cos(a)*108,u),lerp(40+n*40,C[1]+Math.sin(a)*108,u),7,'#f2e05a')});
if(v>.3&&i<3)s+=[['зуд',300,120],['насморк',308,180],['слёзы',302,240],['отёк',294,300]].map(([a,x,y])=>H.chip(x,y,a,1,'#ff8b86')).join('');
if(i===3)s+=H.chip(290,300,'антигистаминное',1,'#8fe3ff');
return s+T2(12,44,'тучная клетка','#c8b0f0',12)+T2(12,318,'Y — антитела IgE','#8fe3ff',11)+T2(12,334,'● гистамин','#ff9f5a',11)+T2(352,44,i>0?'✱ аллерген':'','#f2e05a',11,'end')};

/* ---------- глаз ---------- */
A.eyeBase=(o={})=>{const R=o.len||108,cx=176+(R-108);return E(cx,184,R,108,'#e8eef2','stroke="#cdd8de" stroke-width="3"')+E(cx-2,184,R-9,99,'#2c3848')+P(`M84 130C46 146 46 222 84 238`,'#bfe8ff55','#bfe8ff',4)+tube([[cx+R-4,194],[cx+R+30,204],[360,214]],18,'#e6d27a')+P(`M${cx+20} 86C${cx+R*.92} 104 ${cx+R*.98} 150 ${cx+R-9} 184C${cx+R*.98} 218 ${cx+R*.92} 264 ${cx+20} 282`,'none','#e8825a',o.hideRet?0:5)+P('M92 122L96 162M92 246L96 206','none','#8a5a3a',9)};
A.lens=(c,w=17)=>E(104,184,w,42,c,'stroke="#dff6ff" stroke-width="1.5"');
const rays=(f,t,c='#ffd166',pre='')=>[-26,0,26].map(d=>{const y=184+d,a=[[0,y],[104,y],[f,184],[f+(f-104)*.3,184-d*.3]];return P('M'+a.join('L'),'none',c,2)+flow(a,t,6,2.4,'#fff6c0',2)}).join('');
A.eye=(v,t,i,kind)=>{let s='';
if(kind==='catar'){s=A.eyeBase()+rays(281,t,'#ffd166')+A.lens(mix('#9fd8f0','#f2f0e4',v))+(v>.05?`<g opacity="${v}">${many(16,n=>dot(96+rnd(n)*16,156+rnd(n+3)*56,3+rnd(n+1)*4,'#cfc8a8'))}${i<3?many(6,n=>line(104,160+n*9,200+rnd(n)*70,120+rnd(n+2)*130,'#ffd16688',1.2)):''}</g>`:'');if(i===3&&t>.82)s+=A.lens('#8fe3ffaa',9)+T2(104,130,'искусственный хрусталик','#8fe3ff',11,'middle')}
if(kind==='glauc'){s=A.eyeBase()+A.lens('#9fd8f0')+many(Math.round(14+30*v),n=>dot(78+rnd(n)*60,148+rnd(n+5)*74,3,'#8fc7ff'))+[[180,108,180,88],[180,260,180,280],[232,184,270,184]].map(([a,b,c,d])=>arrow([[a,b],[c,d]],'#ff9f5a',1+4*v)).join('')+E(280,190,5+9*v,9+13*v,'#f5e8b0','stroke="#8a6a20" stroke-width="2"');
s+=dot(46,296,34,'#8fc7ff')+dot(46,296,34,'#000',.15)+ring(46,296,34-13*v,'#000',26*v)+T2(96,330,'поле зрения','#cfe3da',10)}
if(kind==='detach'){const k=i===3?v*.3:v;s=A.eyeBase({hideRet:1})+A.lens('#9fd8f0')+rays(281,t,'#ffd16688')+P(`M196 86C${275-60*k} 100 ${285-70*k} 150 ${281-64*k} ${150+10*k}C${285-20*k} 214 272 264 196 282`,'none','#e8825a',6)+(k>.2?dot(281,142,5,'#1a0808')+T2(300,110,'разрыв','#ff8b86',11,'middle')+flow([[281,142],[250,160],[262,190]],t,5,3,'#8fc7ff',2):'')+(i===3&&t>.8?many(7,n=>dot(282,128+n*10,3.5,'#8fff9f'))+T2(318,268,'лазер','#8fff9f',11,'middle'):'')}
if(kind==='refract'){const f=i===1?222:i===2?330:281,len=i===1?122:i===2?96:108;s=A.eyeBase({len:i===3?122:len})+A.lens('#9fd8f0')+rays(i===3?lerp(222,295,seg(t,.76,.86)):f,t);if(i===3)s+=P('M34 130Q46 184 34 238H52Q40 184 52 130Z','#8fe3ff88','#cfeeff',2)+T2(44,120,'очки −','#8fe3ff',11,'middle');s+=T2(180,318,i===1?'фокус перед сетчаткой':i===2?'фокус за сетчаткой':'фокус на сетчатке',i===1||i===2?'#ffd166':'#55d6a5',13,'middle')}
if(kind!=='glauc'&&kind!=='refract')s+=T2(110,318,'хрусталик','#cfe3da',11,'middle')+line(106,306,104,230,'#cfe3da',1);
return s+T2(30,92,'роговица','#cfe3da',11)+line(52,96,60,148,'#cfe3da',1)+T2(300,70,'сетчатка','#e8825a',11,'middle')+T2(322,240,'нерв','#e6d27a',11,'middle')};
A.conj=(v,t,i)=>{let s=P('M20 184C90 70 270 70 340 184C270 298 90 298 20 184Z',mix('#f4f2ec','#f0a8a0',v),'#c98a70',8)+clip('cj','M20 184C90 70 270 70 340 184C270 298 90 298 20 184Z');
s+=inside('cj',many(Math.round(4+22*v),n=>{const L=n%2,x=L?340:20,y=130+rnd(n)*108;return P(`M${x} ${y}q${L?-40:40} ${rnd(n+1)*30-15} ${L?-64-rnd(n+2)*30:64+rnd(n+2)*30} ${rnd(n+3)*40-20}`,'none','#d9413d',1+1.6*v)}))+dot(180,184,56,'#5a8aa8')+dot(180,184,24,'#0a0a0a')+dot(166,168,9,'#ffffffcc');
if(v>.4&&i<3)s+=many(5,n=>blob(60+n*58,232+Math.sin(n)*14,8*v,'#e8dc7acc',n,8))+many(3,n=>{const u=(t*2+n/3)%1;return dot(300+n*6,210+u*90,4,'#bfe8ff',1-u)});
if(i===3)s+=P('M250 40l10 44h-20z','#8fc7ff')+dot(250,96+((t*400)%1)*50,7,'#8fc7ff')+T2(296,60,'капли','#8fc7ff',11,'middle');
return s+T2(20,320,v>.4?'покраснение, отделяемое, слезотечение':'прозрачная конъюнктива','#cfe3da',12)};

/* ---------- ухо: среднее ---------- */
A.ear=(v,t,i)=>{const bul=12*v,wave=(1-v*.75);let s=P('M0 130C50 140 90 150 138 140V232C90 222 50 232 0 244Z','#c98a78','#e8b0a0',2)+box(146,104,92,162,mix('#2a3b44','#5a2a28',v));
s+=tube([[186,262],[200,300],[232,336]],16-8*v,mix('#b98a80','#c0302a',v));
if(v>.03){const h=150*v;s+=box(148,262-h,88,h,'#d9c46acc')+many(Math.round(9*v),n=>bact(156+rnd(n)*70,256-rnd(n+2)*h*.8,rnd(n)*180,1))}
s+=P(`M146 126Q${146-bul*2.4} 186 146 246`,'none',mix('#f0b8b0','#ff3a30',v),5+2*v);
const m=Math.sin(t*200)*3*wave;s+=P(`M${146-bul+m} 186L${170+m} 150L${196+m} 146L${206+m} 178L${232+m} 186`,'none','#f4ead0',9)+E(236+m,187,6,13,'#f4ead0');
const cp=[];for(let n=0;n<=40;n++){const u=n/40,a=u*15+3.1,r=44*(1-u*.72);cp.push([290+Math.cos(a)*r,190+Math.sin(a)*r])}s+=tube(cp,12,'#e8955a');
s+=many(5,n=>{const u=(t*6+n/5)%1;return P(`M${20+u*104} ${162}q14 24 0 48`,'none','#bfe8ff',3,`opacity="${1-u*.4}"`)})+flow(cp,t,6,3,'#fff27a',2*wave);
if(i===3&&t>.82)s+=T2(196,96,'жидкость уходит','#55d6a5',11,'middle');
return s+T2(56,126,'слуховой проход','#cfe3da',11,'middle')+T2(120,268,'перепонка','#cfe3da',11,'middle')+line(130,258,144,236,'#cfe3da',1)+T2(192,90,v>.3?'':'среднее ухо','#cfe3da',11,'middle')+T2(300,132,'улитка','#e8955a',11,'middle')+T2(270,336,'слуховая труба','#cfe3da',10,'middle')};

/* ---------- кожа и ожог ---------- */
A.skin=(v,t,i)=>{const d=[0,26,66,170][i]*(i?seg(t,i*.25,i*.25+.1):0);let s=box(0,110,360,30,'#d9a088')+box(0,140,360,112,'#c9787a')+box(0,250,360,66,'#e8cf7a')+box(0,314,360,22,'#8e4438');
s+=many(30,n=>E(14+n*11.6,266+(n%3)*17,8,9,'#f4e0a0'))+tube([[0,224],[90,206],[170,232],[260,206],[360,226]],7,'#c8433f')+tube([[0,238],[100,226],[190,246],[280,224],[360,240]],6,'#4f78c8');
s+=[56,150,262].map(x=>P(`M${x} 250C${x-8} 212 ${x+8} 180 ${x} 150`,'none','#f2e05a',3)+dot(x,150,5,'#f2e05a')).join('')+[100,212,312].map(x=>P(`M${x} 190q-12 12 0 24t0 22`,'none','#8a5a6a',5)+line(x,190,x+5,74,'#5a3a28',3)).join('');
if(i===1)s+=box(70,108,220,26,'#e0302acc');
if(i===2){s+=box(70,120,220,60,'#e0302a88')+[100,156,214,264].map((x,n)=>P(`M${x-26} 112Q${x} ${66-n%2*14} ${x+26} 112Z`,'#f2ecc8dd','#fff6c0',2)).join('')}
if(i===3){s+=P(`M62 108H298L282 ${108+d}Q230 ${122+d} 180 ${108+d}T78 ${108+d-12}Z`,'#2a1a14','#8a5a3a',3)+many(20,n=>dot(80+rnd(n)*200,116+rnd(n+2)*(d-20),4,'#000'))}
s+=many(3,n=>{const x=130+n*50,f=Math.sin(t*60+n*2)*6;return i?P(`M${x} 68q-16 -16 0 -30q${f} 10 6 14q4 -12 10 -16q14 22 -2 32z`,'#ff8a2a','#ffd166',1.5):''});
return s+T2(8,104,'эпидермис','#fff',11)+T2(8,168,'дерма','#fff',11)+T2(8,296,'жир','#fff',11)+T2(352,330,'мышца','#fff',10,'end')};

/* ---------- угарный газ ---------- */
A.co=(v,t,i)=>{const o2=i===3;let s=box(0,56,360,246,'#4a1a22');
s+=many(6,n=>{const x=74+(n%3)*106+Math.sin(t*20+n)*5,y=118+Math.floor(n/3)*116+Math.cos(t*17+n)*5;let g=E(x,y,48,44,'#c8433f','stroke="#ff9a94" stroke-width="2"');[[-20,-18],[20,-18],[-20,18],[20,18]].forEach(([a,b],m)=>{const co=rnd(n*4+m)<v*.95;g+=dot(x+a,y+b,15,co?'#6a6a72':'#3fa8d8')+T2(x+a,y+b+4,co?'CO':'O₂','#fff',10,'middle')});return g});
if(i>0&&!o2)s+=many(10,n=>{const u=(t*2.5+n/10)%1;return dot(rnd(n)*350+5,64+u*230,6,'#8a8a92',.8)});
if(o2)s+=box(20,304,120,30,'#2f7f9f')+T2(80,324,'кислород 100%','#fff',12,'middle')+flow([[80,300],[140,240],[200,180]],t,8,6,'#8fe3ff',3);
return s+T2(12,44,'гемоглобин в эритроцитах','#cfe3da',12)+T2(352,324,'CO держится в ~200 раз прочнее O₂','#ffd166',11,'end')};

/* ---------- общий каркас темы: этапы, рисунок, график ---------- */
H.mk=o=>{const n=o.ph.length,keys=[[0,o.sev[0]]];for(let j=1;j<n;j++)keys.push([j/n,o.sev[j-1]],[(j+.6)/n,o.sev[j]]);keys.push([1,o.sev[n-1]]);
return{id:o.id,sev:o.sev,c:o.c,sub:o.sub,title:o.title,note:o.note,dur:n*3.2,quiz:o.q,info:o.info,phases:o.ph.map((p,j)=>[j/n,p[0],p[1]]),
draw(t){const i=Math.min(n-1,Math.floor(t*n+1e-9)),v=curve(keys,t),ok=v<.15,col=o.col||(ok?'#55d6a5':'#ffd166');let s=o.art(v,t,i)+T2(180,22,o.ph[i][0],col,15,'middle');
if(o.g){const[label,f,st]=o.g;s+=card(8,348,344,94)+T2(18,366,label,'#8fa89d',10)+graph(20,374,322,58,u=>clamp(f(curve(keys,u),u)),t,o.gc||'#ffd166',o.g[4]||80)+(st?T2(340,366,st(v,i),col,12,'end'):'')}
else if(o.fact){const L=o.fact.flatMap((f,n)=>f.split(' ').reduce((a,w)=>{const last=a[a.length-1];if(last&&(last+' '+w).length<=48)a[a.length-1]=last+' '+w;else a.push(w);return a},[]).map(l=>[l,n]));s+=card(8,348,344,94)+L.slice(0,4).map(([l,n],k)=>T2(180,395-(L.length-1)*10+k*20,l,n?'#cfe3da':'#ffd166',12,'middle')).join('')}
return s}}};
H.tools={rnd,many,ring,beat,wbc,clip,inside,virus,heartIcon};
});
