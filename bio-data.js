/* Биомеханика: крепления мышц, движения и тексты */
;(()=>{
const B=()=>window.BIO,G=window.BIOG;
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const R=(s,ax,a)=>({s,ax,a}),T=(s,t)=>({s,t});
const ORD=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth'];
const RIBS=(a,b)=>ORD.slice(a-1,b).map(o=>o+'_rib');
const VT=(t,a,b)=>ORD.slice(a-1,b).map(o=>`${o}_${t}_vertebra`);

/* ---------- крепления: [сегмент начала, цепь прикрепления, кости начала, кости прикрепления] ---------- */
const SK={};
const def=(names,v)=>names.split(' ').forEach(n=>SK[n]=v);
const hum=['humerus'],pelv=['hip_bone','sacrum'],thigh=['femur'],leg=['femur','tibia','fibula'];
def('clavicular_part_of_deltoid clavicular_part_of_pectoralis_major',['clavD',hum,['clavicle'],hum]);
def('acromial_part_of_deltoid spinal_part_of_deltoid coracobrachialis teres_major teres_minor infraspinatus_muscle subscapularis supraspinatus',['scapula',hum,['scapula'],hum]);
def('sternocostal_part_of_pectoralis_major',['T5',hum,['body_of_sternum','manubrium',...RIBS(2,6)],hum]);
def('abdominal_part_of_pectoralis_major',['T8',hum,RIBS(5,7),hum]);
def('latissimus_dorsi_muscle',['spine',hum,['sacrum','hip_bone',...VT('lumbar',1,5),...VT('thoracic',7,12)],hum]);
def('serratus_anterior',['spine',['scapula'],RIBS(1,9),['scapula']]);
def('pectoralis_minor',['spine',['scapula'],RIBS(3,5),['scapula']]);
def('descending_part_of_trapezius',['spine',['scapula'],['occipital_bone',...VT('cervical',3,7)],['scapula','clavicle']]);
def('transverse_part_of_trapezius ascending_part_of_trapezius',['spine',['scapula'],VT('thoracic',1,12),['scapula']]);
def('rhomboid_major rhomboid_minor',['spine',['scapula'],[...VT('thoracic',1,5),'seventh_cervical_vertebra'],['scapula']]);
def('levator_scapulae',['spine',['scapula'],['atlas','axis',...VT('cervical',3,4)],['scapula']]);
def('long_head_of_biceps_brachii short_head_of_biceps_brachii',['scapula',['humerus','ulna','radius'],['scapula'],['radius','ulna','humerus']]);
def('long_head_of_triceps_brachii',['scapula',['humerus','ulna'],['scapula'],['ulna','humerus']]);
def('lateral_head_of_triceps_brachii medial_head_of_triceps_brachii anconeus brachialis',[null,['humerus','ulna']]);
def('brachioradialis humeral_head_of_pronator_teres ulnar_head_of_pronator_teres supinator',[null,['humerus','ulna','radius']]);
def('pronator_quadratus',[null,['ulna','radius']]);
def('flexor_carpi_radialis palmaris_longus humeral_head_of_flexor_carpi_ulnaris ulnar_head_of_flexor_carpi_ulnaris extensor_carpi_ulnaris extensor_carpi_radialis_longus extensor_carpi_radialis_brevis abductor_pollicis_longus',[null,['humerus','ulna','radius','radiusD','hand']]);
def('flexor_digitorum_superficialis flexor_digitorum_profundus extensor_digitorum extensor_indicis extensor_digiti_minimi',[null,['humerus','ulna','radius','radiusD','hand','fingers']]);
def('flexor_pollicis_longus extensor_pollicis_longus extensor_pollicis_brevis',[null,['humerus','ulna','radius','radiusD','hand','thumb']]);
def('set_of_lumbricals_of_hand set_of_palmar_interossei_of_hand set_of_dorsal_interossei_of_hand',[null,['hand','fingers']]);
def('flexor_pollicis_brevis abductor_pollicis_brevis opponens_pollicis superficial_head_of_flexor_pollicis_brevis oblique_head_of_adductor_pollicis transverse_head_of_adductor_pollicis',[null,['th1','th2']]);
def('psoas_major',['spine',thigh,['twelfth_thoracic_vertebra',...VT('lumbar',1,5)],thigh]);
def('iliacus gluteus_medius gluteus_minimus piriformis obturator_externus obturator_internus gemellus_superior gemellus_inferior quadratus_femoris pectineus adductor_longus adductor_brevis adductor_magnus adductor_minimus',['pelvis',thigh,pelv,thigh]);
def('gluteus_maximus tensor_fasciae_latae',['pelvis',thigh,pelv,thigh]);
def('rectus_femoris sartorius gracilis semitendinosus semimembranosus long_head_of_biceps_femoris iliotibial_tract',['pelvis',['femur','tibia'],['hip_bone'],leg]);
def('short_head_of_biceps_femoris vastus_lateralis vastus_medialis vastus_intermedius popliteus',[null,['femur','tibia']]);
def('lateral_head_of_gastrocnemius medial_head_of_gastrocnemius plantaris',[null,['femur','tibia','foot']]);
def('soleus calcaneal_tendon',[null,['tibia','foot']]);
def('tibialis_anterior tibialis_posterior fibularis_longus fibularis_brevis fibularis_tertius extensor_digitorum_longus extensor_hallucis_longus flexor_digitorum_longus flexor_hallucis_longus',[null,['tibia','foot','toes']]);
def('sternocleidomastoid',['T2',['head'],['clavicle','manubrium'],['temporal_bone','occipital_bone']]);
def('splenius_capitis semispinalis_capitis longus_capitis longissimus_capitis',['spine',['head'],[...VT('thoracic',1,6),...VT('cervical',3,7)],['temporal_bone','occipital_bone']]);
def('splenius_cervicis semispinalis_cervicis longissimus_cervicis scalenus_anterior scalenus_medius scalenus_posterior superior_oblique_part_of_longus_colli inferior_oblique_part_of_longus_colli vertical_intermediate_part_of_longus_colli rectus_abdominis_muscle external_oblique internal_abdominal_oblique_muscle transversus_abdominis_muscle quadratus_lumborum_muscle iliocostalis_lumborum iliocostalis_thoracis iliocostalis_cervicis longissimus_thoracis spinalis_thoracis semispinalis_thoracis linea_alba',['spine']);
def('superficial_part_of_masseter deep_part_of_masseter temporalis_muscle medial_pterygoid_muscle inferior_head_of_lateral_pterygoid_muscle superior_head_of_lateral_pterygoid_muscle',['head',['jaw'],['temporal_bone','parietal_bone','sphenoid_bone','zygomatic_bone','maxilla','frontal_bone'],['mandible']]);
def('digastric',['head',['jaw'],['temporal_bone','hyoid_bone'],['mandible']]);
def('mylohyoid geniohyoid',['C3',['jaw'],['hyoid_bone'],['mandible']]);
/* связки, хрящи и грудная клетка */
def('glenoid_labrum articular_capsule_of_glenohumeral_joint inferior_glenohumeral_ligament middle_glenohumeral_ligament superior_glenohumeral_ligament coracohumeral_ligament',['scapula',hum,['scapula'],hum]);
def('annular_ligament_of_radius',['ulna',['radius'],['ulna'],['radius']]);
def('ulnar_collateral_ligament radial_collateral_ligament articular_capsule_of_elbow_joint',['humerus',['ulna'],hum,['ulna','radius']]);
def('dorsal_radiocarpal_ligament radial_collateral_ligament_of_wrist_joint dorsal_ulnocarpal_ligament articular_capsule_of_radiocarpal_joint',['radius',['hand'],['radius','ulna'],['lunate','scaphoid','capitate']]);
def('descending_part_of_iliofemoral_ligament transverse_part_of_iliofemoral_ligament pubofemoral_ligament ischiofemoral_ligament articular_capsule_of_hip_joint ligament_of_head_of_femur acetabular_labrum',['pelvis',thigh,['hip_bone'],thigh]);
def('anterior_cruciate_ligament posterior_cruciate_ligament fibular_collateral_ligament superficial_part_of_tibial_collateral_ligament medial_meniscus lateral_meniscus',['femur',['tibia'],thigh,['tibia','fibula']]);
def('anterior_talofibular_ligament calcaneofibular_ligament posterior_talofibular_ligament tibionavicular_ligament tibiocalcaneal_ligament',['tibia',['foot'],['tibia','fibula'],['talus','calcaneus','navicular_bone_of_foot']]);
def('nuchal_ligament anterior_longitudinal_ligament posterior_longitudinal_ligament supraspinous_ligament',['spine']);
def('lateral_temporomandibular_ligament sphenomandibular_ligament stylomandibular_ligament articular_capsule_of_temporomandibular_joint',['head',['jaw'],['temporal_bone','sphenoid_bone'],['mandible']]);
const skin=k=>{if(SK[k])return SK[k];
 if(/^intervertebral_disk/.test(k)||k==='pubic_symphysis'||k==='sacrococcygeal_symphysis')return['spine'];
 const m=/^(\w+)_costal_cartilage$/.exec(k);if(m){const i=ORD.indexOf(m[1])+1;return['T'+Math.min(i,7),['T5'],[m[1]+'_rib'],['body_of_sternum','manubrium']]}
 if(k==='body_of_sternum'||k==='manubrium'||k==='xiphoid_process')return[null,['T5']];
 if(k==='hyoid_bone')return[null,['C3']];
 return null};

/* ---------- движения ---------- */
/* лопатка и ключица помогают поднимать руку: после 30° на каждые 2° плеча приходится 1° лопатки */
const rhythm=a=>Math.max(0,a-30)/3;
const girdle=a=>[R('clavicle_l',Z,a*.45),R('scapula_l',Z,a*.55),R('humerus_l',Z,-a)];
const elbow=a=>[R('ulna_l',G.SEG.ulna_l.axis,-a)];
const knee=(s,a)=>[R('tibia_'+s,X,a),R('patella_'+s,X,a*.65)];
const forearm=a=>[{s:'radius_l',ax:G.SEG.radius_l.dir,a}];
const fingers=v=>{const m=[];for(let f=2;f<=5;f++)m.push(R(`f${f}_1_l`,X,-v),R(`f${f}_2_l`,X,-v*1.1),R(`f${f}_3_l`,X,-v*.75));m.push(R('th1_l',X,-v*.25),R('th1_l',Z,-v*.15),R('th2_l',Z,-v*.55),R('th3_l',Z,-v*.7));return m};
/* доли движения по позвонкам */
const NECK_F={head:.2,C1:.1,C2:.09,C3:.11,C4:.13,C5:.15,C6:.13,C7:.09},NECK_R={head:.02,C1:.54,C2:.06,C3:.08,C4:.09,C5:.09,C6:.07,C7:.05};
const LUMB=['L1','L2','L3','L4','L5'],THOR=['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];
const share=(l,t,shL=[.14,.18,.2,.22,.26])=>{const o={};LUMB.forEach((s,i)=>o[s]=l*shL[i]);THOR.forEach(s=>o[s]=t/12);return o};
const bend=(dist,ax,deg)=>Object.entries(dist).map(([s,f])=>R(s,ax,deg*f));

/* руки свободно свисают при наклоне туловища */
const hang=a=>[R('humerus_l',X,a),R('humerus_r',X,a)];
const AX={fe:['сагиттальная','фронтальная (поперечная)'],abd:['фронтальная','сагиттальная (передне-задняя)'],rot:['горизонтальная','вертикальная']};
/* движение: n название, max градусы, m(v) поза, a основные, s помогают, t стабилизаторы, x антагонисты */
const mv=(n,max,norm,kind,m,a,s,x,info,t)=>({n,max,norm,kind,m,a,s,x,t,info});
const L=s=>s?s.split(' '):[];
const mvw=(yaw,pitch,...a)=>({...mv(...a),yaw,pitch});

const JOINTS=[
{id:'sh',n:'Плечо',full:'Плечевой сустав',
 about:'Шаровидный сустав: головка плечевой кости и суставная впадина лопатки. Самый подвижный в теле: впадина мелкая, её углубляет суставная губа. Устойчивость дают в основном мышцы вращательной манжеты (надостная, подостная, малая круглая, подлопаточная).',
 lig:'glenoid_labrum coracohumeral_ligament inferior_glenohumeral_ligament',focus:['humerus','scapula','clavicle','radius','third_metacarpal_bone'],tip:['hand_l','third_metacarpal_bone','humerus_l'],
 moves:[
  mv('Сгибание',180,'0–180°','fe',v=>{const k=rhythm(v);return[R('humerus_l',X,-v),...girdle(k)]},L('clavicular_part_of_deltoid clavicular_part_of_pectoralis_major coracobrachialis'),L('long_head_of_biceps_brachii short_head_of_biceps_brachii serratus_anterior descending_part_of_trapezius'),L('latissimus_dorsi_muscle teres_major spinal_part_of_deltoid'),'Рука поднимается вперёд и вверх. Примерно 120° даёт сам плечевой сустав, остальное — поворот лопатки и ключицы.'),
  mv('Разгибание',50,'0–50°','fe',v=>[R('humerus_l',X,v)],L('latissimus_dorsi_muscle teres_major spinal_part_of_deltoid'),L('long_head_of_triceps_brachii'),L('clavicular_part_of_deltoid clavicular_part_of_pectoralis_major coracobrachialis'),'Движение руки назад. Ограничено клювовидно-плечевой связкой и передней частью капсулы.'),
  mv('Отведение',180,'0–180°','abd',v=>{const k=rhythm(v);return[R('humerus_l',Z,v),R('humerus_l',Y,Math.max(0,v-60)*.5),...girdle(k)]},L('supraspinatus acromial_part_of_deltoid'),L('serratus_anterior descending_part_of_trapezius ascending_part_of_trapezius'),L('latissimus_dorsi_muscle teres_major sternocostal_part_of_pectoralis_major'),'Плече-лопаточный ритм: начиная с 30° на каждые 2° в плечевом суставе лопатка поворачивается на 1°. Выше 90° плечо поворачивается наружу, чтобы большой бугорок не упёрся в акромион. Болезненная дуга 60–120° бывает при импинджмент-синдроме.',L('infraspinatus_muscle teres_minor subscapularis')),
  mv('Приведение',45,'0–45° (перед туловищем)','abd',v=>[R('humerus_l',Z,-v*.55),R('humerus_l',X,-v*.6)],L('sternocostal_part_of_pectoralis_major latissimus_dorsi_muscle teres_major'),L('coracobrachialis long_head_of_triceps_brachii abdominal_part_of_pectoralis_major'),L('acromial_part_of_deltoid supraspinatus'),'Чтобы пройти мимо туловища, рука уходит немного вперёд. Из положения отведения приведение идёт до исходной позы с большой силой.'),
  mvw(25,28,'Наружная ротация',90,'0–80…90°','rot',v=>[R('humerus_l',Y,v),...elbow(90)],L('infraspinatus_muscle teres_minor'),L('spinal_part_of_deltoid'),L('subscapularis teres_major sternocostal_part_of_pectoralis_major latissimus_dorsi_muscle'),'Локоть согнут на 90°, предплечье показывает угол поворота. При капсулите («замороженное плечо») это движение ограничивается первым.'),
  mvw(25,28,'Внутренняя ротация',70,'0–70…90°','rot',v=>[R('humerus_l',Z,8),R('humerus_l',Y,-v),...elbow(90)],L('subscapularis teres_major'),L('latissimus_dorsi_muscle sternocostal_part_of_pectoralis_major clavicular_part_of_deltoid'),L('infraspinatus_muscle teres_minor'),'Клинически проверяют, до какого позвонка пациент дотягивается большим пальцем за спиной.')]},
{id:'el',n:'Локоть',full:'Локтевой сустав',
 about:'Сложный сустав из трёх: плечелоктевого (блоковидный), плечелучевого (шаровидный) и проксимального лучелоктевого (цилиндрический) в одной капсуле. Удерживают локтевая и лучевая коллатеральные связки и кольцевая связка лучевой кости.',
 lig:'ulnar_collateral_ligament radial_collateral_ligament annular_ligament_of_radius',focus:['humerus','radius','ulna','third_metacarpal_bone'],tip:['hand_l','third_metacarpal_bone','ulna_l'],yaw:90,
 moves:[
  mv('Сгибание',145,'0–140…150°','fe',v=>elbow(v),L('brachialis long_head_of_biceps_brachii short_head_of_biceps_brachii brachioradialis'),L('humeral_head_of_pronator_teres extensor_carpi_radialis_longus flexor_carpi_radialis'),L('long_head_of_triceps_brachii lateral_head_of_triceps_brachii medial_head_of_triceps_brachii anconeus'),'Плечевая мышца работает при любом положении кисти, двуглавая сильнее всего при супинированном предплечье, плечелучевая — при нейтральном.'),
  {...mv('Разгибание',145,'до 0° (иногда −5…−10°)','fe',v=>elbow(145-v),L('long_head_of_triceps_brachii lateral_head_of_triceps_brachii medial_head_of_triceps_brachii'),L('anconeus'),L('brachialis long_head_of_biceps_brachii short_head_of_biceps_brachii brachioradialis'),'Показано разгибание из согнутого положения. Дальше 0° движение останавливает локтевой отросток, упираясь в ямку плечевой кости.'),back:true}]},
{id:'fa',zoom:1.25,n:'Предплечье',full:'Лучелоктевые суставы: пронация и супинация',
 about:'Проксимальный и дистальный лучелоктевые суставы работают вместе. Локтевая кость остаётся на месте, лучевая вращается вокруг неё по оси от головки лучевой кости к головке локтевой и уносит за собой кисть. При пронации лучевая кость перекрещивается с локтевой.',
 lig:'annular_ligament_of_radius',focus:['radius','ulna','third_metacarpal_bone','distal_phalanx_of_thumb'],tip:['th3_l','distal_phalanx_of_thumb','hand_l'],yaw:15,pitch:25,
 moves:[
  mv('Пронация',85,'0–80…90° от среднего положения','rot',v=>[...elbow(90),...forearm(85+v)],L('pronator_quadratus humeral_head_of_pronator_teres ulnar_head_of_pronator_teres'),L('flexor_carpi_radialis brachioradialis'),L('supinator long_head_of_biceps_brachii'),'Ладонь поворачивается вниз. Отсчёт от среднего положения, когда большой палец смотрит вверх.'),
  mv('Супинация',85,'0–80…90° от среднего положения','rot',v=>[...elbow(90),...forearm(85-v)],L('supinator long_head_of_biceps_brachii short_head_of_biceps_brachii'),L('brachioradialis'),L('pronator_quadratus humeral_head_of_pronator_teres'),'Ладонь поворачивается вверх. Супинация сильнее пронации, поэтому винты и краны «закручиваются» под правую руку.')]},
{id:'wr',n:'Запястье',full:'Лучезапястный сустав',
 about:'Эллипсовидный сустав между лучевой костью с суставным диском и первым рядом костей запястья. Работает вместе со среднезапястным суставом. Две оси: сгибание-разгибание и отклонение в стороны.',
 lig:'dorsal_radiocarpal_ligament radial_collateral_ligament_of_wrist_joint',focus:['lunate','third_metacarpal_bone','distal_phalanx_of_middle_finger','radius'],tip:['f3_3_l','distal_phalanx_of_middle_finger','hand_l'],yaw:90,
 moves:[
  mv('Сгибание',80,'0–80°','fe',v=>[R('hand_l',X,-v)],L('flexor_carpi_radialis humeral_head_of_flexor_carpi_ulnaris palmaris_longus'),L('flexor_digitorum_superficialis flexor_digitorum_profundus'),L('extensor_carpi_radialis_longus extensor_carpi_radialis_brevis extensor_carpi_ulnaris'),'Ладонь приближается к передней поверхности предплечья.'),
  mv('Разгибание',70,'0–70°','fe',v=>[R('hand_l',X,v)],L('extensor_carpi_radialis_longus extensor_carpi_radialis_brevis extensor_carpi_ulnaris'),L('extensor_digitorum'),L('flexor_carpi_radialis humeral_head_of_flexor_carpi_ulnaris palmaris_longus'),'В положении лёгкого разгибания (20–30°) хват самый сильный: это функциональное положение кисти при иммобилизации.'),
  {...mv('Лучевое отклонение',20,'0–20°','abd',v=>[R('hand_l',Z,v)],L('flexor_carpi_radialis extensor_carpi_radialis_longus'),L('extensor_carpi_radialis_brevis abductor_pollicis_longus'),L('extensor_carpi_ulnaris humeral_head_of_flexor_carpi_ulnaris'),'Отклонение в сторону большого пальца. Ограничено шиловидным отростком лучевой кости.'),yaw:0},
  {...mv('Локтевое отклонение',35,'0–30…40°','abd',v=>[R('hand_l',Z,-v)],L('extensor_carpi_ulnaris humeral_head_of_flexor_carpi_ulnaris ulnar_head_of_flexor_carpi_ulnaris'),[],L('flexor_carpi_radialis extensor_carpi_radialis_longus'),'Отклонение в сторону мизинца. Амплитуда больше лучевого, потому что шиловидный отросток локтевой кости короче.'),yaw:0}]},
{id:'fi',zoom:1.15,n:'Пальцы',full:'Суставы пальцев кисти',
 about:'Пястно-фаланговые суставы (эллипсовидные) и межфаланговые (блоковидные). У большого пальца есть седловидный запястно-пястный сустав: благодаря ему возможно противопоставление, основа хвата.',
 focus:['lunate','third_metacarpal_bone','distal_phalanx_of_middle_finger','distal_phalanx_of_thumb'],tip:['f2_3_l','distal_phalanx_of_index_finger','f2_1_l'],yaw:70,
 moves:[
  mv('Сжать кулак',85,'пястно-фаланговые 90°, межфаланговые 100° и 70°','fe',v=>fingers(v),L('flexor_digitorum_profundus flexor_digitorum_superficialis flexor_pollicis_longus'),L('set_of_lumbricals_of_hand set_of_palmar_interossei_of_hand'),L('extensor_digitorum extensor_indicis extensor_digiti_minimi extensor_pollicis_longus'),'Поверхностный сгибатель сгибает средние фаланги, глубокий — ногтевые. Их проверяют по отдельности при порезах ладони.'),
  {...mv('Раскрыть кисть',85,'до 0° (пястно-фаланговые до −20…−40°)','fe',v=>fingers(85-v),L('extensor_digitorum extensor_indicis extensor_digiti_minimi extensor_pollicis_longus'),L('set_of_lumbricals_of_hand set_of_dorsal_interossei_of_hand'),L('flexor_digitorum_profundus flexor_digitorum_superficialis'),'Червеобразные и межкостные мышцы разгибают межфаланговые суставы, одновременно сгибая пястно-фаланговые.'),back:true}]},
{id:'hip',n:'Бедро',full:'Тазобедренный сустав',
 about:'Чашеобразный сустав: головка бедренной кости глубоко сидит в вертлужной впадине, увеличенной хрящевой губой. Очень прочный: подвздошно-бедренная связка — самая крепкая в теле, она не даёт туловищу опрокинуться назад при стоянии.',
 lig:'descending_part_of_iliofemoral_ligament pubofemoral_ligament ischiofemoral_ligament',focus:['hip_bone','femur','tibia','calcaneus'],tip:['foot_l','talus','femur_l'],
 moves:[
  {...mv('Сгибание',120,'0–120° (с прямым коленом около 90°)','fe',v=>[R('femur_l',X,-v),...knee('l',Math.min(v,110))],L('psoas_major iliacus'),L('rectus_femoris sartorius tensor_fasciae_latae pectineus'),L('gluteus_maximus long_head_of_biceps_femoris semitendinosus semimembranosus'),'Подвздошно-поясничная мышца — главный сгибатель. С прямым коленом сгибанию мешает натяжение задней группы бедра.'),yaw:90},
  {...mv('Разгибание',25,'0–20…30°','fe',v=>[R('femur_l',X,v)],L('gluteus_maximus long_head_of_biceps_femoris semitendinosus semimembranosus'),L('adductor_magnus'),L('psoas_major iliacus rectus_femoris'),'Большая ягодичная мышца нужна при подъёме по лестнице и вставании со стула.'),yaw:90},
  mv('Отведение',45,'0–45°','abd',v=>[R('femur_l',Z,v)],L('gluteus_medius gluteus_minimus'),L('tensor_fasciae_latae piriformis'),L('adductor_longus adductor_brevis adductor_magnus gracilis'),'Средняя ягодичная удерживает таз ровно при стоянии на одной ноге. При её слабости таз проваливается на здоровую сторону — симптом Тренделенбурга.'),
  mv('Приведение',30,'0–30°','abd',v=>[R('femur_l',Z,-v),R('femur_l',X,-v*.6)],L('adductor_longus adductor_brevis adductor_magnus'),L('gracilis pectineus'),L('gluteus_medius gluteus_minimus tensor_fasciae_latae'),'Нога идёт внутрь, чуть впереди опорной.'),
  mv('Наружная ротация',45,'0–45°','rot',v=>[R('femur_l',Y,v)],L('piriformis obturator_internus gemellus_superior gemellus_inferior quadratus_femoris obturator_externus'),L('gluteus_maximus sartorius'),L('gluteus_minimus gluteus_medius tensor_fasciae_latae'),'Носок стопы поворачивается наружу. Стойкая наружная ротация ноги в положении лёжа — признак перелома шейки бедра.'),
  mv('Внутренняя ротация',40,'0–40°','rot',v=>[R('femur_l',Y,-v)],L('gluteus_minimus gluteus_medius tensor_fasciae_latae'),[],L('piriformis obturator_internus quadratus_femoris gluteus_maximus'),'Работают в основном передние пучки средней и малой ягодичных мышц.')]},
{id:'kn',n:'Колено',full:'Коленный сустав',
 about:'Самый крупный и сложный сустав: мыщелки бедренной и большеберцовой костей и надколенник. Мениски увеличивают площадь опоры и смягчают удары. Крестообразные связки не дают голени смещаться вперёд и назад, коллатеральные — в стороны.',
 lig:'anterior_cruciate_ligament posterior_cruciate_ligament medial_meniscus lateral_meniscus fibular_collateral_ligament superficial_part_of_tibial_collateral_ligament',focus:['femur','tibia','calcaneus'],tip:['foot_l','talus','tibia_l'],yaw:90,
 moves:[
  mv('Сгибание',140,'0–135…150°','fe',v=>knee('l',v),L('long_head_of_biceps_femoris short_head_of_biceps_femoris semitendinosus semimembranosus'),L('gracilis sartorius popliteus medial_head_of_gastrocnemius lateral_head_of_gastrocnemius'),L('rectus_femoris vastus_lateralis vastus_medialis vastus_intermedius'),'Начинает сгибание подколенная мышца: она «отпирает» выпрямленное колено, слегка поворачивая голень внутрь.'),
  {...mv('Разгибание',140,'до 0°','fe',v=>knee('l',140-v),L('rectus_femoris vastus_lateralis vastus_medialis vastus_intermedius'),L('tensor_fasciae_latae'),L('long_head_of_biceps_femoris semitendinosus semimembranosus'),'Надколенник увеличивает плечо силы четырёхглавой мышцы. Последние градусы сопровождаются небольшим поворотом голени наружу («замыкание»).'),back:true},
  {...mv('Ротация голени внутрь',15,'около 10° (только при согнутом колене)','rot',v=>[R('femur_l',X,-90),R('tibia_l',Y,-v),...knee('l',90)],L('popliteus semitendinosus semimembranosus'),L('gracilis sartorius'),L('long_head_of_biceps_femoris short_head_of_biceps_femoris'),'При выпрямленном колене связки натянуты и ротация невозможна.'),yaw:30},
  {...mv('Ротация голени наружу',35,'30–40° (только при согнутом колене)','rot',v=>[R('femur_l',X,-90),R('tibia_l',Y,v),...knee('l',90)],L('long_head_of_biceps_femoris short_head_of_biceps_femoris'),[],L('popliteus semitendinosus semimembranosus'),'Единственный наружный ротатор голени из крупных мышц — двуглавая мышца бедра.'),yaw:30}]},
{id:'an',n:'Стопа',full:'Голеностопный и подтаранный суставы',
 about:'Голеностопный сустав (блоковидный): вилка из лодыжек и блок таранной кости — сгибание и разгибание стопы. Подтаранный и соседние суставы дают инверсию и эверсию. Наружные связки (таранно-малоберцовые и пяточно-малоберцовая) травмируются чаще всего.',
 lig:'anterior_talofibular_ligament calcaneofibular_ligament posterior_talofibular_ligament tibionavicular_ligament tibiocalcaneal_ligament',focus:['calcaneus','talus','distal_phalanx_of_big_toe','fifth_metatarsal_bone'],tip:['toes_l','distal_phalanx_of_big_toe','foot_l'],yaw:90,
 moves:[
  mv('Тыльное сгибание',20,'0–20°','fe',v=>[R('foot_l',X,-v)],L('tibialis_anterior'),L('extensor_digitorum_longus extensor_hallucis_longus fibularis_tertius'),L('medial_head_of_gastrocnemius lateral_head_of_gastrocnemius soleus'),'Носок на себя. При параличе малоберцового нерва стопа «свисает», и человек при ходьбе высоко поднимает колено (степпаж).'),
  mv('Подошвенное сгибание',50,'0–40…50°','fe',v=>[R('foot_l',X,v)],L('medial_head_of_gastrocnemius lateral_head_of_gastrocnemius soleus'),L('tibialis_posterior flexor_hallucis_longus flexor_digitorum_longus fibularis_longus fibularis_brevis'),L('tibialis_anterior extensor_digitorum_longus'),'Носок от себя. Ахиллово сухожилие передаёт силу икроножной и камбаловидной мышц на пяточную кость.'),
  {...mv('Инверсия',35,'0–35°','abd',v=>[R('foot_l',Z,-v)],L('tibialis_posterior tibialis_anterior'),L('flexor_hallucis_longus flexor_digitorum_longus'),L('fibularis_longus fibularis_brevis fibularis_tertius'),'Подошва поворачивается внутрь. Чрезмерная инверсия — самый частый механизм растяжения связок.'),yaw:0},
  {...mv('Эверсия',20,'0–20°','abd',v=>[R('foot_l',Z,v)],L('fibularis_longus fibularis_brevis'),L('fibularis_tertius extensor_digitorum_longus'),L('tibialis_posterior tibialis_anterior'),'Подошва поворачивается наружу. Малоберцовые мышцы защищают связки от подворачивания стопы.'),yaw:0}]},
{id:'nk',n:'Шея',full:'Шейный отдел позвоночника',both:true,
 about:'Семь позвонков и атлантозатылочный сустав. Кивок «да» в основном происходит между черепом и атлантом, поворот «нет» примерно наполовину между атлантом и осевым позвонком (вокруг зуба осевого позвонка).',
 lig:'nuchal_ligament',focus:['frontal_bone','occipital_bone','mandible','seventh_cervical_vertebra','clavicle'],tip:['head','nasal_bone','C7'],yaw:90,
 moves:[
  mv('Сгибание',50,'0–45…60°','fe',v=>bend(NECK_F,X,v),L('sternocleidomastoid longus_capitis scalenus_anterior'),L('superior_oblique_part_of_longus_colli inferior_oblique_part_of_longus_colli vertical_intermediate_part_of_longus_colli'),L('splenius_capitis semispinalis_capitis descending_part_of_trapezius'),'Подбородок к груди. Обе грудино-ключично-сосцевидные мышцы работают вместе.'),
  mv('Разгибание',60,'0–60…75°','fe',v=>bend(NECK_F,X,-v),L('splenius_capitis semispinalis_capitis splenius_cervicis'),L('descending_part_of_trapezius longissimus_cervicis semispinalis_cervicis'),L('sternocleidomastoid longus_capitis'),'Запрокидывание головы. При подозрении на травму шеи голову не разгибают.'),
  {...mv('Наклон влево',45,'0–45°','abd',v=>bend(NECK_F,Z,-v),L('scalenus_anterior scalenus_medius scalenus_posterior sternocleidomastoid'),L('splenius_capitis levator_scapulae longissimus_cervicis'),[],'Ухо к плечу. Работают мышцы той же стороны.'),yaw:0,oneSide:'l'},
  {...mv('Поворот влево',75,'0–70…80°','rot',v=>bend(NECK_R,Y,v),[],[],[],'Поворот влево выполняют правая грудино-ключично-сосцевидная и левая ременная мышцы: перекрёстная работа пары.'),yaw:0,pairs:[['sternocleidomastoid','r','a'],['splenius_capitis','l','a'],['splenius_cervicis','l','s'],['sternocleidomastoid','l','n']]}]},
{id:'tr',n:'Туловище',full:'Грудной и поясничный отделы',both:true,
 about:'12 грудных и 5 поясничных позвонков. Каждая пара соседних позвонков соединена диском и парой дугоотростчатых суставов. Направление движения задаёт форма этих суставов: грудной отдел хорошо поворачивается, поясничный — сгибается и разгибается, но почти не поворачивается.',
 lig:'anterior_longitudinal_ligament',focus:['frontal_bone','hip_bone','femur'],tip:['head','frontal_bone','L5'],yaw:90,
 moves:[
  mv('Сгибание',80,'около 80° (вместе с тазом и бёдрами больше)','fe',v=>[...bend(share(v*.68,v*.32),X,1),...hang(-v)],L('rectus_abdominis_muscle external_oblique internal_abdominal_oblique_muscle'),L('psoas_major'),L('iliocostalis_lumborum iliocostalis_thoracis longissimus_thoracis spinalis_thoracis'),'Наклон вперёд. В крайней части наклона мышцы спины расслабляются, и нагрузку берут связки и диски.'),
  mv('Разгибание',30,'0–25…30°','fe',v=>[...bend(share(v*.7,v*.3),X,-1),...hang(v)],L('iliocostalis_lumborum iliocostalis_thoracis longissimus_thoracis spinalis_thoracis'),L('quadratus_lumborum_muscle'),L('rectus_abdominis_muscle external_oblique'),'Выпрямитель спины идёт вдоль всего позвоночника тремя колоннами.'),
  {...mv('Наклон влево',35,'0–35°','abd',v=>[...bend(share(v*.58,v*.42),Z,-1),R('humerus_l',Z,v*.75),R('humerus_r',Z,v*.75)],L('quadratus_lumborum_muscle external_oblique internal_abdominal_oblique_muscle'),L('iliocostalis_lumborum longissimus_thoracis psoas_major'),[],'Работают мышцы той же стороны, что и наклон.'),yaw:0,oneSide:'l'},
  {...mv('Поворот влево',45,'0–45° (почти весь в грудном отделе)','rot',v=>bend(share(v*.16,v*.84),Y,1),[],[],[],'Поворот влево выполняют правая наружная косая и левая внутренняя косая мышцы живота.'),yaw:0,pairs:[['external_oblique','r','a'],['internal_abdominal_oblique_muscle','l','a'],['external_oblique','l','n'],['internal_abdominal_oblique_muscle','r','n']]}]}
];

/* мышцы движения в список для сцены */
const muscleList=(J,m)=>{if(m.pairs)return m.pairs.map(([n,side,role])=>({m:n,side,role,label:(G.cat.s?.[n+'_'+side]?.ru||n)+(side==='r'?' (правая)':' (левая)')}));
 const out=[];for(const[list,role]of[[m.a,'a'],[m.s,'s'],[m.t,'t'],[m.x,'n']])for(const n of list||[])out.push({m:n,role});return out};
const actSwing=(e,v,max)=>{const f=Math.max(0,Math.min(1,v/(max||1)));return e.role==='a'?.45+.55*f:e.role==='s'?.3+.4*f:e.role==='t'?.6:.3};

const sideOfTip=(k)=>{const V=G.verts(G.MESH[k+'_l']?k+'_l':k);if(!V.length)return[0,0,0];
 if(/nasal|frontal/.test(k)){const z=G.ext(V,2)[1];return G.mean(V.filter(v=>v[2]>z-.006))}
 const y=G.ext(V,1)[0];return G.mean(V.filter(v=>v[1]<y+.008))};
/* сцена движения сустава */
/* что остаётся непрозрачным при изучении сустава */
const BRIGHT={sh:/^(clav\w*|scapula|humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/,el:/^(humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$|^scapula_l$/,fa:/^(humerus|ulna|radius\w*|hand|th\d|f\d_\d)_l$/,wr:/^(ulna|radius\w*|hand|th\d|f\d_\d)_l$/,fi:/^(radius\w*|hand|th\d|f\d_\d)_l$/,
 hip:/^(pelvis|femur_l|tibia_l|patella_l|foot_l|toes_l)$/,kn:/^(femur_l|tibia_l|patella_l|foot_l|toes_l)$/,an:/^(tibia_l|foot_l|toes_l)$/,nk:/^(head|C\d|T1|T2|T3|clavicle_l|clavicle_r|clavD_l|clavD_r|jaw)$/};
const jointScene=(J,m)=>{let tip=null;const s={side:'l',bright:BRIGHT[J.id],bothSides:!!J.both&&!m.oneSide,muscles:muscleList(J,m),lig:L(J.lig),focus:J.focus,zoom:J.zoom,yaw:m.yaw??J.yaw??0,pitch:m.pitch??J.pitch,min:0,max:m.max,mode:'swing',dur:5,pose:m.m,
 ghost:true,act:(e,v)=>actSwing(e,v,m.max),
 read:(v,dir)=>`${m.n}: ${Math.round(v)}°`+(dir===1?'\nк крайнему положению':dir===-1?'\nвозврат':''),
 extra:(c,v)=>{if(!J.tip)return;const[seg,bone,piv]=J.tip;if(!tip)tip=bone==='nasal_bone'||bone==='frontal_bone'?sideOfTip(bone):sideOfTip(bone);
  if(m.kind==='rot'&&(J.id==='nk'||J.id==='tr')){const p=J.id==='nk'?G.add(c.at('head',G.SEG.head.c),[0,.15,0]):G.add(c.at('head',G.SEG.head.c),[0,.17,0]),pts=[];for(let i=0;i<=20;i++){const a=v*i/20*G.D2R;pts.push([p[0]+Math.sin(a)*.14,p[1],p[2]+Math.cos(a)*.14])}
   c.tube(p,[p[0],p[1],p[2]+.15],.003,[.7,.7,.75],{flat:true,top:true});c.fan(p,pts,[1,.8,.2],.3);for(let i=1;i<pts.length;i++)c.tube(pts[i-1],pts[i],.004,[1,.8,.2],{flat:true,top:true});return}
  if(J.id==='sh'&&m.kind==='rot')c.arc(seg,tip,v,0,[1,.8,.2],.9,'ulna_l');else if(J.id==='kn'&&m.kind==='rot')c.arc('toes_l',sideOfTip('distal_phalanx_of_big_toe'),v,0,[1,.8,.2],1,'foot_l');
  else c.arc(seg,tip,v,0,[1,.8,.2],J.id==='fi'?.45:.62,piv)}};
 return s};

/* ---------- общие элементы страницы ---------- */
const chips=(box,names,cur,fn)=>{const{el,btn}=B(),row=el('div',box,'bio-chips');const bs=names.map((n,i)=>btn(row,n,()=>{bs.forEach((b,k)=>b.classList.toggle('on',k===i));fn(i);bs[i].scrollIntoView({block:'nearest',inline:'center'})},'bio-chip'));bs[cur]&&bs[cur].classList.add('on');setTimeout(()=>bs[cur]&&(row.scrollLeft=bs[cur].offsetLeft-bs[0].offsetLeft-60));return bs};
const html=(box,h,cls)=>{const d=B().el('div',box,cls);d.innerHTML=h;return d};
const names=list=>list.map(n=>(G.cat.s?.[n+'_l']||G.cat.s?.[n])?.ru||n);
/* показать сцену и дождаться каталога, чтобы подписи были по-русски */
const run=async(scene,after)=>{const ok=await B().show(scene);if(ok!==undefined&&after)after(ok)};

const jointsPage={title:'Суставы и движения',render(box,arg){const{el}=B();let ji=arg?.j??0,mi=arg?.m??0;
 const r1=el('div',box),r2=el('div',box),body=el('div',box);
 const pickJoint=i=>{ji=i;mi=0;r2.textContent='';chips(r2,JOINTS[ji].moves.map(m=>m.n),0,j=>{mi=j;draw()});draw()};
 const draw=async()=>{const J=JOINTS[ji],m=J.moves[mi];body.textContent='';
  const scene=jointScene(J,m);const p=B().show(scene);
  html(body,`<h3>${J.full}: ${m.n.toLowerCase()}</h3><table><tr><th>Норма</th><td>${m.norm}</td></tr><tr><th>Плоскость</th><td>${AX[m.kind][0]}</td></tr><tr><th>Ось</th><td>${AX[m.kind][1]}</td></tr></table><p>${m.info}</p>`);
  const tg=el('div',body),lg=el('div',body);
  html(body,`<h3>О суставе</h3><p>${J.about}</p><p class="bio-note">Движения показаны на левой стороне. Амплитуды — ориентиры (по шкале AAOS и учебникам), у людей они различаются с возрастом, полом и тренированностью.</p>`);
  await p;if(B().scene!==scene&&B().scene)return;if(!lg.isConnected)return;
  B().toggles(tg,{lig:!!J.lig});tg.firstChild&&html(tg,'Нажмите на название мышцы, чтобы найти её на модели.','bio-note');
  B().legend(lg,scene.muscles)};
 chips(r1,JOINTS.map(j=>j.n),ji,pickJoint);chips(r2,JOINTS[ji].moves.map(m=>m.n),mi,j=>{mi=j;draw()});draw()}};

window.BIOD={skin,mv,hang,jointPick:JOINTS,JOINTS,jointScene,muscleList,chips,html,names,knee,elbow,girdle,forearm,fingers,bend,share,rhythm,NECK_F,NECK_R,LUMB,THOR,L,R,T,X,Y,Z,ORD,
 pages:{joints:jointsPage},
 home(box){const{el,btn}=B();const w=el('div',box,'bio-home');
  el('p',w,null,'Как движется тело: настоящие 3D-кости и мышцы, суставы поворачиваются вокруг своих осей.');
  for(const[id,n,d]of window.BIOD.menu){const b=btn(w,n,()=>B().go(id));el('small',b,null,d)}},
 menu:[['basics','📐 Основы','Плоскости и оси, рычаги тела, виды сокращения и роли мышц'],['joints','🦾 Суставы и движения','10 суставов: анимация, градусы, какие мышцы работают'],['spine','🦴 Позвоночник','Изгибы, осанка, нагрузка на диски, как поднимать пациента'],['gait','🚶 Ходьба','Фазы шага, работающие мышцы, нарушения походки'],['tmj','🦷 Жевание и ВНЧС','Движения нижней челюсти, диск, мышцы, жевательный цикл'],['injury','🩹 Механизмы травм','Вывихи, переломы и растяжения на модели, первая помощь'],['quiz','✅ Проверка знаний','Вопросы по движениям и мышцам, в том числе по 3D']]};
})();
