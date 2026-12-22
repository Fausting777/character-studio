import * as T from 'three';
// Game props are authored in centimetres, then exported at metre scale.
// Each catalogue entry has its own mesh constructor; no external assets/API.
export const PROP_CATEGORIES={
 household:'Быт и уборка',kitchen:'Кухня и посуда',personal:'Личные вещи',office:'Канцелярия',
 electronics:'Электроника',street:'Улица и город',workshop:'Стройка и инструменты',interior:'Мебель и декор',packaging:'Упаковка и продукты',
arm_blades:"Клинки и мечи",
arm_poles:"Древковое оружие",
arm_heavy:"Топоры и ударный реквизит",
arm_archery:"Луки и арбалеты",
arm_shields:"Щиты и защитный реквизит",
arm_retro:"Историческое огнестрельное — реквизит",
arm_modern:"Современное огнестрельное — реквизит",
arm_scifi:"Научная фантастика",
arm_magic:"Магическое и фантастическое"
};
const rows=[
 ['bin','household','Мусорное ведро','Рифлёный корпус, съёмная крышка и ручки.','#858f87','#d8ddd5','#373f3d'],
 ['trashbag','household','Мешок для мусора','Мягкая форма с завязкой и складками.','#303938','#65756a','#1a2424'],
 ['broom','household','Веник / метла','Длинная ручка, крепление и пучки щетины.','#af8555','#d0b37c','#7d6040'],
 ['dustpan','household','Совок','Открытый совок с бортиками и ручкой.','#559da2','#9ed0c8','#314d55'],
 ['bucket','household','Ведро','Полая ёмкость с дугообразной ручкой.','#587d9e','#cfd7db','#3a4b64'],
 ['spray','household','Пульверизатор','Бутылка с распылителем и курком.','#9bcdd3','#e9eee7','#416f78'],
 ['soap','household','Дозатор мыла','Ёмкость с насосом и носиком.','#e6c6a9','#b5755b','#614e46'],
 ['laundry','household','Корзина для белья','Открытая корзина с решётчатыми стенками.','#a89d83','#ddd0b5','#705e49'],
 ['glass','kitchen','Стакан','Полое прозрачное стекло с утолщённым дном.','#bdd9e4','#eafaff','#8eb1be'],
 ['mug','kitchen','Кружка','Керамический корпус с ручкой и ободком.','#6dabe0','#ebe8db','#36536e'],
 ['waterbottle','kitchen','Бутылка воды','Прозрачная бутылка, крышка и этикетка.','#b4d7e5','#4683bd','#e7f2ef'],
 ['sodacan','kitchen','Банка напитка','Алюминиевая банка с верхним кольцом и табом.','#b75045','#e4c25b','#afbec0'],
 ['plate','kitchen','Тарелка','Профилированная керамическая тарелка.','#e9e3d4','#778da6','#a6b0bd'],
 ['bowl','kitchen','Миска','Глубокая полая миска с кольцом основания.','#95ac90','#e8dcb9','#507258'],
 ['kettle','kitchen','Чайник','Округлый корпус, носик, ручка и крышка.','#b9bec5','#526c7c','#2c404a'],
 ['thermos','kitchen','Термос','Цилиндр с крышкой-чашкой и нескользящей полосой.','#5f7c74','#c0c6c6','#2c403e'],
 ['cigpack','personal','Пачка сигарет','Без марки: картон, крышка и абстрактные полосы.','#e7e1d5','#9d4141','#acb4b3'],
 ['lighter','personal','Зажигалка','Декоративная модель корпуса, колпачка и ролика.','#d7b64f','#b7bebe','#4d5256'],
 ['wallet','personal','Кошелёк','Сложенная кожа, шов и вставка.','#805a45','#b8946e','#413229'],
 ['glasses','personal','Солнцезащитные очки','Оправы, линзы, дужки и перемычка.','#3f454e','#8097a0','#bc9567'],
 ['keyring','personal','Связка ключей','Декоративные условные ключи и кольцо.','#b7bfc4','#bf9559','#555e68'],
 ['bag','personal','Рюкзак','Мягкий объём, карман, молнии и лямки.','#536c64','#c09962','#303d3b'],
 ['umbrella','personal','Зонт','Раскрытый купол, спицы и рукоятка.','#55748e','#c8d2d3','#273e50'],
 ['watch','personal','Наручные часы','Циферблат, стрелки и ремешок.','#a5b0b9','#d9c99a','#5c4138'],
 ['book','office','Книга','Переплёт, блок страниц и тиснение.','#8e4045','#d9c7a6','#56333b'],
 ['notebook','office','Блокнот','Обложка, страницы и кольцевой переплёт.','#547a97','#ebdcc0','#a0a9ad'],
 ['pencil','office','Карандаш','Шестигранная форма, грифель и ластик.','#deac46','#d89a92','#536068'],
 ['pen','office','Ручка','Корпус, колпачок и клипса.','#436e91','#c0c6cc','#253848'],
 ['eraser','office','Ластик','Скруглённая резина и бумажная манжета.','#dc9f92','#b9c9d6','#6b7c8f'],
 ['tape','office','Рулон скотча','Полая лента на картонной втулке.','#d5ba78','#b89970','#f0dfb5'],
 ['stapler','office','Степлер','Откидная верхняя часть, основание и металлическая вставка.','#445c6e','#b7c2c8','#27343e'],
 ['desklamp','office','Настольная лампа','Шарнирная стойка, плафон и светлая вставка.','#bd8c51','#e4cda1','#54626a'],
 ['phone','electronics','Смартфон','Закруглённый корпус, экран, камеры и кнопки.','#758c9d','#4d6576','#18232b'],
 ['tablet','electronics','Планшет','Плоский корпус с экраном и камерой.','#8b9b9f','#7198a8','#222d36'],
 ['keyboard','electronics','Клавиатура','Клавиши отдельными мешами, пробел и корпус.','#57616d','#b7c3c6','#26323d'],
 ['mouse','electronics','Компьютерная мышь','Эргономичный корпус, разделение клавиш и колёсико.','#78858d','#88afaa','#293a44'],
 ['headphones','electronics','Наушники','Дуга оголовья, чашки, мягкие амбушюры.','#536b7d','#c2ad8e','#27343e'],
 ['speaker','electronics','Колонка','Корпус, динамик, решётка и регулятор.','#4c636c','#adbfbc','#26313a'],
 ['remote','electronics','Пульт','Отдельные кнопки, корпус и цифровая панель.','#65727e','#b4c3c9','#23313a'],
 ['radio','electronics','Радиоприёмник','Ретро корпус, шкала, динамик и антенна.','#966d4d','#d5c19e','#4e555a'],
 ['bench','street','Парковая скамейка','Рейки сиденья, спинка, боковые опоры.','#a47850','#52645e','#383f3d'],
 ['hydrant','street','Пожарный гидрант','Фланцы, боковые заглушки и крышка.','#b64b42','#d5bb78','#58646c'],
 ['cone','street','Дорожный конус','Устойчивое основание и отражающие полосы.','#d97136','#e7e4d7','#3e4849'],
 ['bollard','street','Уличный столбик','Металлическая стойка и светоотражающий ободок.','#586976','#d0be63','#35424b'],
 ['streetlamp','street','Уличный фонарь','Стойка, изогнутый кронштейн и плафон.','#54676e','#e7d6a5','#34444c'],
 ['mailbox','street','Почтовый ящик','Отдельная дверца, прорезь и стойка.','#537e94','#c8d3d4','#364d5d'],
 ['crate','street','Деревянный ящик','Отдельные доски и открытая полость.','#b58b5e','#d1ac7d','#75553c'],
 ['barrier','street','Дорожное ограждение','Рама, ножки и полосатая перекладина.','#dba448','#e7dfd0','#535e61'],
 ['paintcan','workshop','Банка краски','Металлическая банка, крышка, этикетка и ручка.','#7898ad','#d5dbc8','#59646d'],
 ['roller','workshop','Малярный валик','Ворсистый цилиндр, изогнутая стойка и рукоятка.','#d9c6a1','#c77942','#65717c'],
 ['brush','workshop','Малярная кисть','Щетина, металлическая обойма и деревянная ручка.','#b48954','#d4c7a8','#85949e'],
 ['toolbox','workshop','Ящик для инструментов','Крышка, ручка, замки и усиленные углы.','#b95b42','#d2ae66','#4b555d'],
 ['hammer','workshop','Молоток','Стальная головка и нескользящая рукоять.','#92724c','#a9b5b9','#303e45'],
 ['wrench','workshop','Гаечный ключ','Декоративный рожковый силуэт и кольцевая часть.','#abb8bf','#7a8991','#414e59'],
 ['screwdriver','workshop','Отвёртка','Ребристая рукоятка и гладкий стержень.','#cc8144','#aeb9bd','#384852'],
 ['helmet','workshop','Защитная каска','Купол с козырьком, рёбрами и ободком.','#e0b347','#f5d875','#686454'],
 ['stool','interior','Табурет','Круглое сиденье, ножки и поперечины.','#af845b','#dfba8c','#71583e'],
 ['chair','interior','Стул','Сиденье, спинка, четыре ножки.','#96714d','#bba487','#49564f'],
 ['table','interior','Стол','Столешница, царги и четыре опоры.','#a28363','#c4a780','#5b5147'],
 ['vase','interior','Ваза','Полая фигурная керамика с узким горлом.','#a57567','#dab7a0','#724f4d'],
 ['plant','interior','Горшок с растением','Горшок, грунт, ветви и листья.','#b77459','#639870','#5c493e'],
 ['clock','interior','Настенные часы','Круглый корпус, метки часов и стрелки.','#a28b6e','#e8dec8','#3a4850'],
 ['pillow','interior','Подушка','Скруглённая мягкая форма и кант.','#a9a0bb','#d8cde0','#7e728f'],
 ['shelf','interior','Стеллаж','Полки, вертикальные стойки, декоративные коробки.','#a48b6e','#d5c2a8','#5a605b'],
 ['carton','packaging','Картонная коробка','Створки, швы и упаковочная лента.','#ba9060','#d3b988','#79583a'],
 ['milk','packaging','Пакет молока','Картон с двускатным верхом и крышкой.','#e1e4dc','#6b95b7','#9aa6a9'],
 ['cereal','packaging','Коробка хлопьев','Цветная коробка с условной этикеткой.','#d5ad50','#e9d8a6','#9a6e48'],
 ['paperbag','packaging','Бумажный пакет','Открытый пакет со складками и ручками.','#b89a72','#d0b38b','#8b6a48'],
 ['jar','packaging','Баночка с крышкой','Стеклянный корпус, декоративное содержимое и крышка.','#b8d5d8','#a75b48','#879799'],
 ['takeout','packaging','Контейнер еды','Трапециевидная коробка с закрывающими клапанами.','#e3dfd1','#c6bdab','#a49e90'],
 ['pizzabox','packaging','Коробка пиццы','Плоская коробка с крышкой и вентиляцией.','#c2a077','#b85b4b','#8d704f'],
 ['parcel','packaging','Посылка','Крафтовая упаковка, скотч и условная наклейка.','#b89a6c','#e5e3d8','#6b7270'],
 ["arm_sword","arm_blades","Рыцарский меч","Широкий стилизованный клинок и золотой декор. Условный игровой масштаб; только внешний вид.","#7f9ba9","#c18a3d","#29404f"],
 ["arm_sabre","arm_blades","Сабля","Изогнутый декоративный силуэт. Условный игровой масштаб; только внешний вид.","#9cabb6","#b99b50","#683e37"],
 ["arm_rapier","arm_blades","Рапира","Тонкий театральный клинок с орнаментом. Условный игровой масштаб; только внешний вид.","#9aa8ba","#c2a15f","#3b3564"],
 ["arm_greatsword","arm_blades","Двуручный меч","Крупный фэнтезийный силуэт. Условный игровой масштаб; только внешний вид.","#758999","#ce934a","#2e3345"],
 ["arm_katana","arm_blades","Восточный меч","Плавный асимметричный силуэт. Условный игровой масштаб; только внешний вид.","#7e94a6","#a84d53","#323640"],
 ["arm_dagger","arm_blades","Кинжал","Короткий декоративный клинок. Условный игровой масштаб; только внешний вид.","#7896a2","#cfb26e","#315c61"],
 ["arm_spear","arm_poles","Копьё","Листовидное декоративное навершие. Условный игровой масштаб; только внешний вид.","#718d9e","#b99552","#5c4436"],
 ["arm_pike","arm_poles","Пика","Узкий условный силуэт. Условный игровой масштаб; только внешний вид.","#65788e","#c3a36a","#454958"],
 ["arm_halberd","arm_poles","Алебарда","Асимметричная фэнтезийная фигура. Условный игровой масштаб; только внешний вид.","#829198","#c17b44","#473949"],
 ["arm_glaive","arm_poles","Глефа","Широкое изогнутое навершие. Условный игровой масштаб; только внешний вид.","#829ca7","#77bbb1","#304a5e"],
 ["arm_trident","arm_poles","Трезубец","Три округлённых декоративных выступа. Условный игровой масштаб; только внешний вид.","#567f9f","#e3b764","#30495e"],
 ["arm_banner","arm_poles","Копьё-знамя","Орнамент и цветное знамя. Условный игровой масштаб; только внешний вид.","#6d8791","#a64f4d","#544939"],
 ["arm_axe","arm_heavy","Топор","Округлый декоративный силуэт. Условный игровой масштаб; только внешний вид.","#75808c","#d6a25f","#5b4240"],
 ["arm_doubleaxe","arm_heavy","Двойной топор","Симметричный фэнтезийный силуэт. Условный игровой масштаб; только внешний вид.","#76869c","#d7b674","#3e485e"],
 ["arm_hatchet","arm_heavy","Боевой топорик","Компактная мультяшная модель. Условный игровой масштаб; только внешний вид.","#7b939b","#d07e4a","#5a3933"],
 ["arm_mace","arm_heavy","Булава","Гранёное декоративное навершие. Условный игровой масштаб; только внешний вид.","#6d8294","#c8ae6f","#423957"],
 ["arm_warhammer","arm_heavy","Молот","Массивный стилизованный блок. Условный игровой масштаб; только внешний вид.","#697d88","#cf9753","#364653"],
 ["arm_club","arm_heavy","Палица","Округлая монолитная форма. Условный игровой масштаб; только внешний вид.","#91664e","#cca25f","#4b484c"],
 ["arm_longbow","arm_archery","Длинный лук","Цельная декоративная дуга без тетивы. Условный игровой масштаб; только внешний вид.","#825c41","#d9be80","#315d50"],
 ["arm_recurve","arm_archery","Изогнутый лук","S-образный декоративный профиль. Условный игровой масштаб; только внешний вид.","#576d76","#ce9468","#334658"],
 ["arm_shortbow","arm_archery","Короткий лук","Широкая мультяшная дуга. Условный игровой масштаб; только внешний вид.","#467c85","#e8b358","#4d405b"],
 ["arm_crystalbow","arm_archery","Кристальный лук","Светящиеся фэнтезийные вставки. Условный игровой масштаб; только внешний вид.","#355c89","#59e2df","#c2a1ed"],
 ["arm_crossbow","arm_archery","Арбалет","Монолитный декоративный силуэт. Условный игровой масштаб; только внешний вид.","#6b6178","#d4a36a","#304e51"],
 ["arm_fantasybow","arm_archery","Лук лесного духа","Листовой орнамент. Условный игровой масштаб; только внешний вид.","#4c7962","#d3c47c","#536341"],
 ["arm_roundshield","arm_shields","Круглый щит","Круглая выпуклая панель. Условный игровой масштаб; только внешний вид.","#456f92","#d39e47","#334c62"],
 ["arm_kiteshield","arm_shields","Каплевидный щит","Исторически вдохновлённый силуэт. Условный игровой масштаб; только внешний вид.","#864948","#d4b674","#4b3b58"],
 ["arm_heatershield","arm_shields","Рыцарский щит","Геральдическая панель. Условный игровой масштаб; только внешний вид.","#446a83","#d6ba75","#9d4b48"],
 ["arm_towershield","arm_shields","Башенный щит","Высокая монолитная панель. Условный игровой масштаб; только внешний вид.","#51657a","#c2a781","#354455"],
 ["arm_buckler","arm_shields","Малый щит","Компактный декоративный диск. Условный игровой масштаб; только внешний вид.","#7c7568","#d1aa55","#35585c"],
 ["arm_scifishield","arm_shields","Энергощит","Геометрическая фантастическая панель. Условный игровой масштаб; только внешний вид.","#3f5d89","#65e8d7","#3a3b61"],
 ["arm_handcannon","arm_retro","Ручная пищаль","Условная закрытая игрушечная форма. Условный игровой масштаб; только внешний вид.","#886453","#e3a34f","#4b3f58"],
 ["arm_flintpistol","arm_retro","Старинный пистолет","Театральный монолитный муляж. Условный игровой масштаб; только внешний вид.","#8e6e55","#edb778","#75525f"],
 ["arm_musket","arm_retro","Мушкет","Стилизованный декоративный силуэт. Условный игровой масштаб; только внешний вид.","#725b49","#ecad69","#465c67"],
 ["arm_revolver","arm_retro","Револьвер","Мультяшный муляж без механизмов. Условный игровой масштаб; только внешний вид.","#677784","#f9aa58","#775554"],
 ["arm_coach","arm_retro","Двустволка","Условный цельный реквизит. Условный игровой масштаб; только внешний вид.","#8c6654","#e7b565","#526577"],
 ["arm_western","arm_retro","Винтовка вестерн","Декоративная форма без рабочих частей. Условный игровой масштаб; только внешний вид.","#886f59","#eac06d","#594d65"],
 ["arm_pistol","arm_modern","Пистолет","Яркий закрытый игровой муляж. Условный игровой масштаб; только внешний вид.","#416b95","#eb973d","#26374b"],
 ["arm_compact","arm_modern","Компактный автомат","Условный мультяшный монолит. Условный игровой масштаб; только внешний вид.","#587d77","#f4ac52","#313d5a"],
 ["arm_carbine","arm_modern","Карабин","Фантазийный внешний силуэт. Условный игровой масштаб; только внешний вид.","#667aa2","#dc984f","#39465c"],
 ["arm_rifle","arm_modern","Винтовка","Условная цельная игровая форма. Условный игровой масштаб; только внешний вид.","#5b7182","#e1b354","#384e54"],
 ["arm_shotgun","arm_modern","Дробовик","Массивный закрытый силуэт. Условный игровой масштаб; только внешний вид.","#476d7b","#e2a04f","#494457"],
 ["arm_heavy","arm_modern","Тяжёлое оружие","Гипертрофированный игровый реквизит. Условный игровой масштаб; только внешний вид.","#625f93","#ffb54d","#34394d"],
 ["arm_ray","arm_scifi","Лучевой бластер","Цельный корпус с цветными кольцами. Условный игровой масштаб; только внешний вид.","#5d6397","#68e4e6","#352d55"],
 ["arm_plasma","arm_scifi","Плазменный бластер","Светящиеся декоративные панели. Условный игровой масштаб; только внешний вид.","#454e7e","#f2a64e","#282e4c"],
 ["arm_ion","arm_scifi","Ионный реквизит","Угловатый фантастический силуэт. Условный игровой масштаб; только внешний вид.","#436c91","#92e579","#354465"],
 ["arm_pulse","arm_scifi","Импульсный реквизит","Округлая футуристическая форма. Условный игровой масштаб; только внешний вид.","#627c91","#fa9b6a","#34455f"],
 ["arm_cryo","arm_scifi","Крио-бластер","Голубые кристаллические элементы. Условный игровой масштаб; только внешний вид.","#315b8e","#8ee5fb","#315f77"],
 ["arm_gravity","arm_scifi","Гравитационный бластер","Фантастическая форма с кольцами. Условный игровой масштаб; только внешний вид.","#474477","#ecb15c","#272b54"],
 ["arm_wand","arm_magic","Волшебная палочка","Орнамент и кристалл. Условный игровой масштаб; только внешний вид.","#6b518e","#a6dbef","#c4a765"],
 ["arm_staff","arm_magic","Посох мага","Кольцо и цветной камень. Условный игровой масштаб; только внешний вид.","#625b9d","#65d7d2","#bc9751"],
 ["arm_scythe","arm_magic","Коса-призрак","Изогнутая фэнтезийная пластина. Условный игровой масштаб; только внешний вид.","#4a6683","#92dcd3","#553b73"],
 ["arm_orb","arm_magic","Магическая сфера","Парящая визуальная сфера в ободе. Условный игровой масштаб; только внешний вид.","#67488f","#9ce6db","#d4b376"],
 ["arm_energyblade","arm_magic","Энергетический меч","Цветная декоративная пластина. Условный игровой масштаб; только внешний вид.","#44547e","#74e1d9","#c6a463"],
 ["arm_runehammer","arm_magic","Рунный молот","Кристаллическое навершие. Условный игровой масштаб; только внешний вид.","#4f5281","#90c9e8","#c39768"]
];
export const PROP_PRESETS=Object.fromEntries(rows.map(([type,category,label,description,main,accent,trim])=>[type,{type,category,label,description,name:label,main,accent,trim,scale:1,detail:true}]));
const clamp=(v,d,min,max)=>Number.isFinite(Number(v))?Math.max(min,Math.min(max,Number(v))):d;
const hex=(v,d)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:d;
export function normalizeProp(input={}){
 const type=Object.hasOwn(PROP_PRESETS,input.type)?input.type:'bin',p=PROP_PRESETS[type];
 return{type,name:typeof input.name==='string'&&input.name.trim()?input.name.trim().slice(0,48):p.name,main:hex(input.main,p.main),accent:hex(input.accent,p.accent),trim:hex(input.trim,p.trim),scale:clamp(input.scale,p.scale,.25,3),detail:typeof input.detail==='boolean'?input.detail:p.detail};
}


export function buildPropGeometry(input){
 const spec=normalizeProp(input),{type,detail}=spec;
 const root=new T.Group();root.name=spec.name;root.userData.propSpec={...spec,category:PROP_PRESETS[type].category};
 const material=(name,color,roughness=.65,metalness=0,extra={})=>new T.MeshStandardMaterial({name,color,roughness,metalness,...extra});
 const main=material('Основной материал',spec.main,.63),accent=material('Акцент',spec.accent,.44),trim=material('Отделка',spec.trim,.55),
 steel=material('Металл','#a0aeb6',.32,.72),rubber=material('Резина','#2f3b3e',.92),dark=material('Тёмная вставка','#202b32',.72),
 white=material('Светлая поверхность','#e9e5d7',.56),paper=material('Бумага','#e6dec9',.85),wood=material('Древесина','#926e4a',.82),
 glass=material('Стекло',spec.main,.16,.03,{transparent:true,opacity:.36,side:T.DoubleSide,depthWrite:false}),
 lens=material('Тёмное стекло','#273b4d',.18,.18),leaf=material('Листья','#6e9b64',.86),soil=material('Грунт','#674933',.97),
 light=material('Световая вставка','#fff1c8',.34,0,{emissive:'#ffe4b2',emissiveIntensity:.3});
 const m=(name,g,mat,x=0,y=0,z=0)=>{const n=g.attributes.normal;if(n){const v=new T.Vector3();for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i);if(v.lengthSq()<1e-14)v.set(0,1,0);else v.normalize();n.setXYZ(i,v.x,v.y,v.z)}n.needsUpdate=true;}const a=new T.Mesh(g,mat);a.name=name;a.position.set(x,y,z);a.castShadow=mat!==glass;a.receiveShadow=true;root.add(a);return a;};
 function rounded(w,h,d,r){
  const g=new T.BoxGeometry(w,h,d,4,4,4);r=Math.max(.001,Math.min(r,w*.49,h*.49,d*.49));
  const p=g.attributes.position,n=g.attributes.normal,v=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3(),iw=w/2-r,ih=h/2-r,id=d/2-r;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);c.set(T.MathUtils.clamp(v.x,-iw,iw),T.MathUtils.clamp(v.y,-ih,ih),T.MathUtils.clamp(v.z,-id,id));normal.copy(v).sub(c).normalize();v.copy(c).addScaledVector(normal,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z)}
  g.computeBoundingSphere();g.computeBoundingBox();return g;
 }
 const B=(name,x,y,z,w,h,d,mat,r=0)=>m(name,r>0?rounded(w,h,d,r):new T.BoxGeometry(w,h,d),mat,x,y,z);
 const C=(name,x,y,z,r,h,mat,rTop=r,n=24)=>m(name,new T.CylinderGeometry(rTop,r,h,n),mat,x,y,z);
 const E=(name,x,y,z,rx,ry,rz,mat)=>{const o=m(name,new T.SphereGeometry(1,24,16),mat,x,y,z);o.scale.set(rx,ry,rz);return o;};
 const R=(name,x,y,z,r,t,mat,plane='xy',arc=Math.PI*2)=>{const q=m(name,new T.TorusGeometry(r,t,8,32,arc),mat,x,y,z);if(plane==='xz')q.rotation.x=Math.PI/2;if(plane==='yz')q.rotation.y=Math.PI/2;return q;};
 const L=(name,profile,mat,x=0,y=0,z=0,n=40)=>m(name,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),n),mat,x,y,z);
 const rod=(name,a,b,r,mat,n=12)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),c=p.clone().add(q).multiplyScalar(.5),o=C(name,c.x,c.y,c.z,r,v.length(),mat,r,n);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 const beam=(name,a,b,w,mat,d=w)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),c=p.clone().add(q).multiplyScalar(.5),o=B(name,c.x,c.y,c.z,w,v.length(),d,mat,Math.min(w,d)*.13);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 const tube=(name,pts,r,mat)=>m(name,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,8),mat);
 const front=(name,x,y,z,w,h,mat,r=.05)=>B(name,x,y,z,w,h,.14,mat,r);
 const ring=(name,x,y,z,r,t,mat)=>R(name,x,y,z,r,t,mat,'xz');
 const band=(name,r,y,h,mat,x=0,z=0)=>L(name,[[r-.06,y-h/2],[r+.04,y-h/2],[r+.04,y+h/2],[r-.06,y+h/2]],mat,x,0,z,32);
 const label=(w,h,z,y,mat=accent)=>{front('Этикетка',0,y,z,w,h,mat,.12);if(detail)for(let i=0;i<3;i++)front('Графическая полоса '+i,0,y-h*.28+i*h*.13,z+.09,w*(.48-i*.08),h*.037,white,.01);};
 const hollow=(name,rBottom,rTop,h,t,mat)=>L(name,[[0,0],[rBottom*.85,0],[rBottom,.15],[rTop,h-.15],[rTop,h],[rTop-t,h],[rTop-t,h-.15],[rBottom-t,t],[0,t]],mat);
 const hinge=(name,x,y,z,w,mat)=>B(name,x,y,z,w,.45,.6,mat,.15);
 const screw=(name,x,y,z,r=.22)=>{const o=C(name,x,y,z,r,.12,steel);o.rotation.x=Math.PI/2;return o;};
 const archHandle=(name,x,y,z,w,h,r,mat)=>tube(name,[[x-w/2,y,z],[x-w*.44,y+h*.63,z],[x,y+h,z],[x+w*.44,y+h*.63,z],[x+w/2,y,z]],r,mat);
 const boxLid=(w,h,d)=>{B('Корпус',0,h*.45,0,w,h*.90,d,main,.15);B('Крышка',0,h*.92,0,w+.18,h*.16,d+.18,accent,.12);};
 const legs=(w,d,h,r=2,mat=wood)=>{for(const x of [-w/2+r,w/2-r])for(const z of [-d/2+r,d/2-r])B('Ножка',x,h/2,z,r*1.3,h,r*1.3,mat,.35);};

 // GAME ARMORY: stylized solid theatrical props, dimensions are art units only.
 // No real-world measurements, internal parts, openings, or mechanical simulation.
 function armory(){
  const item=type.slice(4),category=PROP_PRESETS[type].category;
  const shape=(name,pts,depth,mat,z=0,bevel=.85)=>{
   const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();
   const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,steps:1,curveSegments:18});
   g.translate(0,0,-depth/2);return m(name,g,mat,0,0,z);
  };
  const jewel=(name,x,y,z,r,mat=accent)=>m(name,new T.IcosahedronGeometry(r,0),mat,x,y,z);
  const badge=(x,y,z,r)=>{for(const s of [-1,1]){E('Декоративная эмблема',x,y,s*z,r,r,.8,accent);jewel('Камень эмблемы',x,y,s*(z+.8),r*.48,trim)}};
  const grip=(a,b,r=3)=>{rod('Цельная декоративная рукоять',a,b,r,trim,16);if(detail)for(let i=1;i<=5;i++){const t=i/6;const p=a.map((v,j)=>v+(b[j]-v)*t);E('Орнамент рукояти',...p,r*1.07,1.0,r*1.07,accent)}};

  // Art-direction only: satin enamel, ornamental metallic paint, gemstone highlights.
  const metalArt=['arm_blades','arm_poles','arm_heavy','arm_shields'].includes(category);
  main.roughness=metalArt?.39:.44;main.metalness=metalArt?.36:.13;
  accent.roughness=.32;accent.metalness=.22;trim.roughness=.72;
  const shade=(name,base,factor,rough=.44,metal=.12)=>material(name,new T.Color(base).multiplyScalar(factor),rough,metal);
  const midtone=shade('Тонированный декоративный рельеф',spec.main,.62,.43,metalArt?.3:.12);
  const highlight=shade('Светлый художественный акцент',spec.accent,1.10,.36,.15);
  const gemMat=material('Светящийся декоративный кристалл',spec.accent,.24,.16,{emissive:spec.accent,emissiveIntensity:.23});
  const inset=(pts,cx,cy,ratio)=>pts.map(([x,y])=>[cx+(x-cx)*ratio,cy+(y-cy)*ratio]);
  const panel=(name,pts,z,mat=midtone,depth=1.5,bevel=.55)=>{for(const s of [-1,1])shape(name,pts,depth,mat,s*z,bevel)};
  const ornament=(name,x,y,z,r,kind=0)=>{
   for(const s of [-1,1]){
    if(kind===0){R(name+' / обод',x,y,s*z,r,.65,accent);jewel(name+' / вставка',x,y,s*(z+.75),r*.48,highlight)}
    if(kind===1){const q=E(name,x,y,s*z,r*.36,r,.9,highlight);q.rotation.z=.62;const q2=E(name,x,y,s*z,r*.36,r,.9,accent);q2.rotation.z=-.62;}
    if(kind===2){shape(name,[[x,y-r],[x+r*.7,y],[x,y+r],[x-r*.7,y]],.7,accent,s*z,.3);jewel('Камень орнамента',x,y,s*(z+.75),r*.28,trim)}
   }
  };
  const reliefLine=(name,pts,z,mat=accent,r=.44)=>{for(const s of [-1,1])tube(name,pts.map(([x,y])=>[x,y,s*z]),r,mat)};

  const bladeShapes={
   sword:[[-7,25],[-7,81],[-3,95],[0,98],[3,95],[7,81],[7,25]],
   sabre:[[-6,25],[-4,53],[3,75],[18,96],[28,99],[22,88],[11,66],[6,42],[6,25]],
   rapier:[[-3.4,25],[-2.8,86],[0,99],[2.8,86],[3.4,25]],
   greatsword:[[-9,28],[-13,63],[-10,86],[-4,96],[0,99],[4,96],[10,86],[13,63],[9,28]],
   katana:[[-5.5,26],[-4,58],[2,81],[10,96],[17,100],[18,93],[10,73],[5.5,47],[5.5,26]],
   dagger:[[-9,25],[-12,50],[-6,62],[0,67],[6,62],[12,50],[9,25]]
  };
  if(category==='arm_blades'){
   grip([0,5,0],[0,25,0],4);
   shape('Стилизованный декоративный клинок',bladeShapes[item],3,main,0,1.05);
   const widths={sword:22,sabre:19,rapier:16,greatsword:31,katana:15,dagger:24};
   B('Орнамент перекрестья',0,24,0,widths[item],4,6,accent,1.4);
   E('Навершие',0,3,0,5,3.8,4,accent);
   if(item==='rapier'||item==='sabre')R('Декоративная дуга',1,17,0,9,1.5,accent);
   if(item==='greatsword'||item==='dagger')badge(0,33,2.4,3);

   // Individually painted heraldic motifs on the ornamental surface.
   const motifs={
    sword:{p:[[-2.8,31],[-3.0,76],[0,88],[3.0,76],[2.8,31]],y:40,k:2},
    sabre:{p:[[-2.4,32],[-.6,58],[7.2,78],[16.4,91],[12.6,83],[4.2,59],[2,32]],y:39,k:1},
    rapier:{p:[[-.85,35],[-.65,78],[0,90],[.65,78],[.85,35]],y:36,k:0},
    greatsword:{p:[[-5.7,34],[-7.6,62],[-5.1,82],[0,91],[5.1,82],[7.6,62],[5.7,34],[0,42]],y:50,k:2},
    katana:{p:[[-2,33],[-.4,57],[5.5,79],[12.3,94],[9.6,85],[2.3,61],[1.8,33]],y:38,k:1},
    dagger:{p:[[-4.8,30],[-7.6,49],[0,59],[7.6,49],[4.8,30],[0,36]],y:42,k:2}
   };
   const mot=motifs[item];panel('Тонированная художественная вставка',mot.p,2.38,midtone,.6,.26);
   if(item==='greatsword'||item==='dagger')ornament('Геральдическая руна',0,mot.y,3.15,item==='greatsword'?4.5:3.6,mot.k);
   const end=item==='rapier'?7:item==='katana'?6:widths[item]*.43;
   for(const s of [-1,1]){jewel('Камень декоративного перекрестья',s*end,24,0,item==='greatsword'?3.2:2.1,highlight);E('Фигурная накладка',s*end*.5,24,0,3.1,2.7,3.3,trim)}
   if(detail){
    for(const s of [-1,1])reliefLine('Орнамент перекрестья',[[s*2,24],[s*end*.55,26],[s*end,24]],3.8,highlight,.32);
    if(item!=='rapier')ornament('Малый цветной медальон',0,32,3.18,1.8,mot.k);
   }

   return;
  }
  const crowns={
   spear:[[-2,72],[-9,82],[-7,94],[0,100],[7,94],[9,82],[2,72]],
   pike:[[-2.8,72],[-4.5,93],[0,100],[4.5,93],[2.8,72]],
   halberd:[[-3,71],[-21,76],[-27,87],[-22,96],[-9,91],[-3,98],[3,100],[9,92],[8,84],[18,78],[3,71]],
   glaive:[[-3,70],[-5,85],[1,96],[14,100],[23,96],[18,89],[10,80],[4,70]],
   trident:[[-3,72],[-13,77],[-16,88],[-15,100],[-9,96],[-9,85],[-3,83],[-3,99],[3,99],[3,83],[9,85],[9,96],[15,100],[16,88],[13,77],[3,72]],
   banner:[[-3,74],[-8,91],[0,100],[8,91],[3,74]]
  };
  if(category==='arm_poles'){
   grip([0,2,0],[0,77,0],2.65);
   shape('Декоративное навершие',crowns[item],3.7,main,0,1.0);
   E('Цветное кольцо',0,71.5,0,4.4,3.2,4.4,accent);
   if(item==='banner'){shape('Плоскость знамени',[[3,78],[23,78],[32,65],[25,56],[3,61]],.6,accent,0,.25);badge(15,68,1.3,3)}

   const ornaments={spear:[0,85,3.8,2],pike:[0,85,1.7,2],halberd:[-14,85,5.3,0],glaive:[6,87,3.7,1],trident:[0,80,2.5,2],banner:[16,68,4.7,0]};
   const [ox,oy,or,ok]=ornaments[item];ornament('Фигурный герб',ox,oy,item==='banner'?1.5:3.2,or,ok);
   E('Декоративное навершие нижней части',0,4,0,3.8,4.8,3.8,accent);
   if(detail){for(let i=0;i<3;i++)E('Орнамент',0,65+i*2.8,0,3.1,.65,3.1,accent);for(let i=0;i<4;i++)E('Цветной орнамент основания',0,11+i*2.4,0,3.1,.65,3.1,accent)}

   return;
  }
  if(category==='arm_heavy'){
   const tall=item==='hatchet'?58:85;
   grip([0,3,0],[0,tall,0],4);
   E('Нижнее навершие',0,3,0,5,3,5,accent);
   if(item==='axe'||item==='doubleaxe'||item==='hatchet'){
    const y=tall, w=item==='hatchet'?18:25;
    const side=sign=>shape('Декоративная лопасть',[[0,y-8],[sign*w*.62,y-14],[sign*w,y-8],[sign*w,y+9],[sign*w*.55,y+15],[0,y+7]],7,main,0,1.8);
    side(1);if(item==='doubleaxe')side(-1);else E('Фигурная накладка',-4,y,0,5.4,6.6,5,accent);

    const art=sign=>panel('Контрастный герб',[ [sign*4,y-5],[sign*w*.53,y-9],[sign*w*.78,y-4],[sign*w*.8,y+5],[sign*w*.54,y+9],[sign*4,y+4]],5.1,midtone,1,.48);
    art(1);if(item==='doubleaxe')art(-1);
    ornament('Фигурная эмблема',w*.45,y,6.1,item==='hatchet'?3.1:4.7,2);
    if(item==='doubleaxe')ornament('Фигурная эмблема',-w*.45,y,6.1,4.7,2);

   }else if(item==='mace'){
    const head=m('Гранёное декоративное навершие',new T.DodecahedronGeometry(14,0),main,0,tall,0);head.scale.set(1,1.15,1);

    for(let i=0;i<6;i++){const a=i*Math.PI/3;jewel('Цветной орнамент',12*Math.cos(a),tall,12*Math.sin(a),3.6,accent);const r=R('Декоративная круглая печать',12*Math.cos(a),tall,12*Math.sin(a),4.4,.65,trim);r.rotation.y=Math.PI/2-a;}
    E('Декоративный верхний камень',0,tall+13,0,5.8,3.2,5.8,highlight);

   }else if(item==='warhammer'){
    B('Цельное округлённое навершие',0,tall,0,39,19,18,main,3.5);

    B('Накладка',0,tall,0,16,21,20,midtone,3);ornament('Крупная руна',0,tall,11,6.5,2);
    for(const x of [-14,14]){E('Цветная декоративная печать',x,tall,0,5.7,8.4,10.2,trim);ornament('Малая печать',x,tall,10.3,3.6,0)}

   }else{
    E('Декоративная массивная форма',0,62,0,10,35,10,main);

    for(let i=0;i<4;i++)E('Цветная вставка',0,58+i*7,0,10.4-i*.38,1.5,10.4-i*.38,accent);
    for(const s of [-1,1])for(let i=0;i<3;i++)jewel('Полированный орнамент',s*3,59+i*8,s*8,2.8,highlight);

   }
   return;
  }
  if(category==='arm_archery'){
   const curves={
    longbow:[[0,2,0],[15,24,0],[20,50,0],[15,77,0],[0,98,0]],
    recurve:[[9,2,0],[-3,13,0],[16,31,0],[21,50,0],[16,69,0],[-3,87,0],[9,98,0]],
    shortbow:[[0,14,0],[21,29,0],[29,50,0],[21,71,0],[0,86,0]],
    crystalbow:[[0,5,0],[22,20,0],[18,33,0],[28,50,0],[18,67,0],[22,80,0],[0,95,0]],
    fantasybow:[[7,0,0],[16,18,0],[12,30,0],[26,50,0],[12,70,0],[16,82,0],[7,100,0]]
   };
   if(item==='crossbow'){
    shape('Монолитный декоративный корпус',[[-14,5],[14,5],[8,46],[9,89],[0,95],[-9,89],[-8,46]],9,main,0,2);
    tube('Декоративная дуга',[[-38,73,0],[-23,58,0],[0,53,0],[23,58,0],[38,73,0]],4.7,accent);

    panel('Геральдическая панель',[[-7,21],[7,21],[5,46],[7,79],[0,84],[-7,79],[-5,46]],6,midtone,1.4,.65);
    ornament('Цветная эмблема',0,54,7.3,6,2);E('Декоративный камень',0,83,0,6,8,6,highlight);
    for(const s of [-1,1]){jewel('Декоративное окончание дуги',s*38,73,0,5.1,trim);ornament('Руна дуги',s*23,58,4.6,3.7,0);}

   }else{
    const p=curves[item];tube('Цельная декоративная дуга',p,item==='longbow'?3.1:4.2,main);
    const mid=p[Math.floor(p.length/2)];E('Цветная вставка',mid[0],mid[1],0,5.7,9,5.7,trim);
    for(const k of [0,p.length-1])jewel('Декоративное окончание',...p[k],4.7,accent);
    if(item==='crystalbow'||item==='fantasybow')for(let k=1;k<p.length-1;k++)jewel('Фантастический орнамент',p[k][0]+2,p[k][1],2,5,accent);

    // Luminous inlay follows the imaginary decorative arc, not a string.
    const z=item==='longbow'?3.0:4.0;
    for(const s of [-1,1])tube('Цветная полоса на дуге',p.map(([x,y])=>[x,y,s*z]),.65,item==='crystalbow'?gemMat:highlight);
    ornament('Центральный орнамент',mid[0],mid[1],5.8,4.1,item==='fantasybow'?1:2);
    for(const k of [1,p.length-2]){E('Контрастный узор',...p[k],4.9,3,4.9,accent);if(detail)ornament('Малый орнамент',p[k][0],p[k][1],5.5,3.0,item==='fantasybow'?1:0);}

   }
   return;
  }
  if(category==='arm_shields'){
   const outline={
    kiteshield:[[-29,79],[-22,92],[22,92],[29,79],[22,43],[0,3],[-22,43]],
    heatershield:[[-32,92],[32,92],[30,40],[18,18],[0,7],[-18,18],[-30,40]],
    towershield:[[-26,8],[-34,18],[-34,85],[-24,96],[24,96],[34,85],[34,18],[26,8]],
    scifishield:[[-18,4],[-37,27],[-37,76],[-18,96],[18,96],[37,76],[37,27],[18,4]]
   };
   if(item==='roundshield'||item==='buckler'){
    const r=item==='buckler'?29:44;
    E('Цельная выпуклая панель',0,50,0,r,r,5,main);
    R('Узор внешнего края',0,50,3,r*.88,2.2,accent);

    E('Центральная эмблема',0,50,6,r*.23,r*.23,5,trim);
    R('Внутренний геральдический обод',0,50,5.3,r*.48,1.3,highlight);
    for(let i=0;i<4;i++){const a=i*Math.PI/2;const o=E('Лепесток герба',r*.47*Math.cos(a),50+r*.47*Math.sin(a),5.5,r*.15,r*.065,1.3,midtone);o.rotation.z=a;}
    ornament('Центральный камень',0,50,11,r*.11,2);

    if(detail)for(let i=0;i<8;i++){const a=i*Math.PI/4;jewel('Орнамент',r*.68*Math.cos(a),50+r*.68*Math.sin(a),4,2.7,accent)}
   }else{
    const p=outline[item];shape('Цельный щит',p,6,main,0,2.3);
    const q=p.map(([x,y])=>[x*.86,50+(y-50)*.86]);

    shape('Цветная геральдическая панель',q,1.7,trim,4.7,.8);
    shape('Второй тон геральдики',inset(q,0,50,.72),1.2,midtone,6.1,.55);
    const kind=item==='kiteshield'?1:item==='heatershield'?2:0;
    ornament('Главный герб',0,50,7.5,13,kind);
    for(const y of [26,76])ornament('Малый герб',0,y,7.3,5.2,item==='scifishield'?2:kind);
    if(item==='scifishield'){for(const s of [-1,1])tube('Световая графика',[[-s*23,27,6.8],[-s*16,50,7.8],[-s*23,73,6.8]],1.2,gemMat)}

    if(detail)for(const [x,y] of q)jewel('Орнамент края',x*.85,50+(y-50)*.85,7,2.1,accent);
   }
   return;
  }
  // These are invented sealed silhouettes for games. All contours and
  // decorative overlays are arbitrary, not derived from real components.
  const silhouettes={
   handcannon:[[-44,18],[-28,20],[-14,29],[43,29],[48,36],[48,49],[35,54],[-21,48],[-35,39],[-45,30]],
   flintpistol:[[-42,12],[-33,8],[-20,31],[-5,36],[44,36],[49,45],[44,54],[-20,54],[-34,42]],
   musket:[[-48,17],[-35,13],[-15,27],[48,30],[48,46],[-11,46],[-34,39],[-48,40]],
   revolver:[[-43,7],[-23,5],[-14,24],[9,29],[44,30],[49,41],[43,53],[0,53],[-9,59],[-28,52],[-38,39]],
   coach:[[-48,14],[-30,12],[-12,28],[46,27],[49,37],[47,50],[-9,47],[-28,42],[-48,38]],
   western:[[-48,15],[-32,13],[-14,27],[44,29],[50,35],[46,48],[-13,49],[-30,43],[-48,37]],
   pistol:[[-42,11],[-20,5],[-8,34],[43,34],[47,51],[36,61],[-32,61],[-39,49]],
   compact:[[-49,29],[-32,29],[-23,14],[-9,7],[20,18],[33,29],[49,29],[49,47],[35,55],[-23,55],[-35,48],[-49,51]],
   carbine:[[-48,26],[-31,18],[-17,29],[-11,10],[3,10],[9,31],[49,31],[49,48],[18,49],[8,58],[-19,55],[-31,49],[-48,49]],
   rifle:[[-50,28],[-35,18],[-20,31],[-9,13],[9,13],[12,34],[50,35],[50,46],[25,49],[13,58],[-12,56],[-35,48],[-50,47]],
   shotgun:[[-49,21],[-34,15],[-20,30],[46,27],[50,39],[46,52],[-15,52],[-33,45],[-49,42]],
   heavy:[[-50,24],[-32,20],[-20,12],[12,8],[30,22],[49,24],[49,55],[26,66],[-23,66],[-36,51],[-50,49]],
   ray:[[-40,9],[-21,6],[-8,34],[15,27],[42,37],[50,53],[25,70],[-18,65],[-40,45]],
   plasma:[[-48,15],[-29,13],[-18,30],[0,17],[24,25],[46,38],[49,60],[28,72],[-19,70],[-43,48]],
   ion:[[-49,26],[-34,18],[-18,28],[-6,6],[9,13],[22,29],[49,31],[43,55],[17,71],[-28,65]],
   pulse:[[-49,28],[-39,12],[-20,9],[-8,27],[10,15],[38,20],[49,44],[44,62],[20,72],[-22,69],[-44,52]],
   cryo:[[-42,8],[-24,5],[-11,36],[8,19],[32,23],[49,41],[47,61],[15,73],[-20,69],[-39,47]],
   gravity:[[-50,23],[-36,11],[-18,25],[0,12],[24,15],[48,31],[49,61],[29,77],[-10,73],[-31,60],[-50,46]]
  };
  if(Object.hasOwn(silhouettes,item)){
   const sci=category==='arm_scifi',modern=category==='arm_modern',i=Object.keys(silhouettes).indexOf(item);
   shape('Монолитный игровой силуэт',silhouettes[item],sci?16:modern?12:10,main,0,2.2);

   const z=sci?10.3:modern?8.3:7.3;
   // A sculpted fantasy enamel shell and an individually styled collectible emblem.
   // Deformations remain exterior decorative forms only.
   const artShell={
    handcannon:[-4,38,33,10,5.6],flintpistol:[-7,43,30,9,6.1],musket:[-5,37,35,7,5.2],revolver:[-3,42,30,12,6.0],coach:[-4,38,34,8,5.3],western:[-4,39,34,8,5.5],
    pistol:[-5,47,30,10,6.0],compact:[-2,40,31,11,6.0],carbine:[-5,42,33,10,6.4],rifle:[0,43,32,8,5.6],shotgun:[0,40,34,9,6.0],heavy:[0,42,36,19,7.5],
    ray:[1,47,30,21,10],plasma:[0,46,34,21,12],ion:[-1,46,28,21,9],pulse:[1,44,32,24,12],cryo:[0,47,30,20,10],gravity:[0,46,35,23,13]
   };
   const [cx,cy,rx,ry,rz]=artShell[item];E('Объёмная декоративная оболочка',cx,cy,0,rx,ry,rz,midtone);
   for(const s of [-1,1]){
    const faceZ=Math.max(z,rz);
    E('Цветное выпуклое панно',cx-5,cy,s*(faceZ-.9),rx*.53,ry*.59,2.6,main);
    const motif=sci?2:(i%3);
    ornament('Авторская эмблема',cx-5,cy,faceZ+1.6,sci?6:3.7,motif);
    if(detail){
     for(let j=0;j<3;j++){const pos=cx+rx*.21+j*rx*.12;const stripe=E('Художественная цветовая метка',pos,cy,s*(faceZ+.15),1.6,ry*.20,.65,highlight);stripe.rotation.z=.38;}
    }
   }

   // Painted medallions and color blocks are intentionally non-mechanical.

   for(const s of [-1,1]){
    const pts=[[cx-rx*.72,cy-ry*.25],[cx-rx*.36,cy-ry*.62],[cx+rx*.66,cy-ry*.42],[cx+rx*.8,cy-ry*.06]];
    tube('Цветная декоративная окантовка',pts.map(([x,y])=>[x,y,s*(Math.max(z,rz)+.35)]),.8,accent);
   }

   if(sci){

    E('Светящийся фантастический камень',25,46,0,11,10,11,gemMat);
    for(const s of [-1,1])jewel('Цветной кристалл на оболочке',25,46,s*11,5.2,gemMat);
    if(item==='ray')R('Орнаментальная орбита',25,46,0,17,1.25,highlight,'xy');
    if(item==='plasma')for(const s of [-1,1])E('Цветная световая вставка',7,57,s*8,10,3.8,4,gemMat);
    if(item==='ion')for(let j=0;j<3;j++)jewel('Фантастический самоцвет',9+j*5,59,0,4.5,gemMat);
    if(item==='pulse')for(const s of [-1,1])R('Орнаментальный обод',-10,46,s*12,8,.95,highlight);

    R('Декоративный энергетический ореол',25,46,0,13,1.8,accent,'yz');
    if(item==='gravity')R('Второй ореол',31,46,0,16,1.9,trim,'yz');
    if(item==='cryo')for(const s of [-1,1])jewel('Кристалл',17,58,s*6,7,accent);
   }else{
    E('Яркая маркировка игрового реквизита',43,40,0,4.8,5.0,6.7,accent);
    if(i%3===0)badge(-23,40,z,3.1);
   }
   return;
  }
  if(category==='arm_magic'){
   if(item==='orb'){
    E('Магическая сфера',0,50,0,23,23,23,main);R('Орбита',0,50,0,29,2.4,accent,'xy');R('Наклонная орбита',0,50,0,32,1.8,trim,'xz').rotation.z=.6;

    for(let i=0;i<5;i++){const a=i*Math.PI*2/5;jewel('Руна',29*Math.cos(a),50+29*Math.sin(a),0,3.6,gemMat)}
    R('Третья декоративная орбита',0,50,0,34,1.2,highlight,'yz').rotation.x=.55;
    for(let i=0;i<6;i++){const a=i*Math.PI/3;jewel('Фантастическая вставка',16*Math.cos(a),50+16*Math.sin(a),17,3.1,gemMat)}

   }else{
    grip([0,3,0],[0,item==='wand'?69:item==='energyblade'?28:78,0],item==='wand'?2.4:3.7);
    if(item==='wand'){jewel('Кристалл',0,75,0,8,accent);E('Декоративное кольцо',0,67,0,4.5,2,4.5,main)}
    if(item==='staff'){R('Кольцо магии',0,85,0,16,2.7,accent);jewel('Кристалл',0,85,0,10,main);badge(0,70,4,3)}
    if(item==='scythe'){shape('Фантастическая дуга',[[0,76],[-18,85],[-37,84],[-48,72],[-45,91],[-29,100],[-9,98],[8,88],[6,76]],4,main,0,1.5);badge(-10,90,3.4,3)}
    if(item==='energyblade'){shape('Фантастическая цветная пластина',[[-6,29],[-11,65],[-7,90],[0,100],[7,90],[11,65],[6,29]],5,accent,0,1.5);B('Декоративное перекрестье',0,28,0,24,5,9,main,2)}

    if(item==='runehammer'){B('Рунный блок',0,83,0,34,21,16,main,3);jewel('Рунный камень',0,83,11,8,gemMat);jewel('Рунный камень',0,83,-11,8,gemMat)}
    if(item==='wand'){R('Кристальный орнамент',0,74,0,10,1.1,highlight);for(const s of [-1,1])jewel('Лепесток из света',s*5,69,0,3.1,gemMat);}
    if(item==='staff'){R('Орнаментальная внутренняя орбита',0,85,0,12,1.1,highlight,'yz');for(let i=0;i<4;i++){const a=i*Math.PI/2;jewel('Светящаяся руна',16*Math.cos(a),85+16*Math.sin(a),0,3.3,gemMat)}}
    if(item==='scythe'){reliefLine('Призрачная декоративная линия',[[2,84],[-9,94],[-26,96],[-40,89]],3.2,gemMat,.9);ornament('Фантастический герб',-12,92,3.7,3.3,2)}
    if(item==='energyblade'){panel('Внутренняя цветовая графика',[[-2.8,36],[-6.2,64],[0,92],[6.2,64],[2.8,36]],3.3,gemMat,.65,.25);ornament('Цветной кристалл',0,29,5.2,4,0);}
    if(item==='runehammer'){for(const x of [-13,13])ornament('Руна боковой панели',x,83,9.3,3.3,2);}
    if(detail)for(let i=0;i<3;i++)E('Орнамент основания',0,8+i*2.8,0,4.2,.7,4.2,highlight);

   }
   return;
  }
  throw Error('Unknown game prop: '+item);
 }

 if(type.startsWith('arm_'))armory();else switch(type){


 // HOUSEHOLD
 case 'bin': {
  hollow('Открытая ёмкость',13,17,40,.8,main);ring('Верхний обод',0,40,0,17,.75,trim);C('Крышка',0,41.4,0,18,2.4,accent,16.9);
  archHandle('Ручка крышки',0,43,0,12,4,.9,trim);
  if(detail){for(let i=0;i<16;i++){let a=i*Math.PI/8;rod('Рифление '+i,[13.7*Math.cos(a),3,13.7*Math.sin(a)],[16.4*Math.cos(a),38,16.4*Math.sin(a)],.36,trim)}for(const s of [-1,1]){const h=R('Боковая ручка',s*17,33,0,3,.65,trim,'yz');}}
  break;
 }
 case 'trashbag':{
  const g=new T.SphereGeometry(1,40,24);const p=g.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),f=1+.09*Math.sin(7*a+4*y)+.045*Math.cos(11*a-5*y);p.setXYZ(i,x*18*f,Math.max(-18,y*24)+21,z*15*f)}g.computeVertexNormals();m('Мягкий мешок со складками',g,main);
  C('Собранная горловина',0,45,0,3.8,5,trim,2.1);E('Узел',0,48,0,3.1,2.6,2.2,accent);for(const s of [-1,1]){const o=E('Конец завязки',s*4,50,0,4.2,1.3,1.6,trim);o.rotation.z=s*.52}break;
 }
 case 'broom':{
  rod('Деревянная ручка',[0,10,0],[0,115,-8],1.2,main);B('Держатель щётки',0,9,0,26,4.5,8,trim,1.1);
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){const x=(i-4)*2.8,z=(j-1)*2.35;rod('Пучок щетины',[x,7,z],[x*1.12,.6,z*1.1],1.05,accent,8);}
  if(detail)for(let i=0;i<5;i++)B('Усиление',i*5-10,11.3,0,.7,.5,7.1,steel,.1);break;
 }
 case 'dustpan':{
  B('Дно совка',0,.45,0,26,.9,24,main,.3);B('Задний борт',0,4.5,-11.6,26,8,.95,main,.35);
  for(const s of [-1,1])beam('Боковой борт',[s*12.6,1.1,11],[s*12.6,5,-11],.8,main,3.2);
  B('Резиновая кромка',0,.38,12.2,26.2,.60,1.8,trim,.18);rod('Ручка',[0,6,-11],[0,13,-30],1.6,accent);E('Кончики ручки',0,13,-30,1.65,1.65,1.65,trim);break;
 }
 case 'bucket':{
  hollow('Полый корпус',10,15,28,.65,main);ring('Кромка',0,28,0,15,.7,accent);band('Нижний обод',10.35,1.2,1.2,trim);
  archHandle('Подвижная дуга',0,25.8,0,29,18,.48,steel);B('Хват',0,43.6,0,9,2,2,trim,.8);
  for(const s of [-1,1])E('Крепление ручки',s*14.8,25.5,0,1.4,1.6,1.6,accent);break;
 }
 case 'spray':{
  L('Флакон',[[0,0],[3.3,0],[4,.8],[4.4,5],[4.2,13],[3.4,17],[2,18.3],[1.8,20],[0,20]],main);C('Резьбовое горло',0,20.7,0,2.1,2.2,trim);
  B('Головка',0,23,1,4.3,3.4,7,accent,.65);B('Сопло',0,23,5,3.2,2.3,2,trim,.35);B('Курок',0,20.7,3.2,1.9,4.3,1.6,trim,.5).rotation.x=.53;
  if(detail){label(4.5,5,4.32,9,accent);for(let i=0;i<5;i++)band('Кольцо горловины',2.12,19.8+i*.35,.14,steel)}break;
 }
 case 'soap':{
  L('Флакон',[[0,0],[4.4,0],[4.9,.7],[5.1,11],[4.6,14],[2.5,15.4],[2,17],[0,17]],main);C('Муфта насоса',0,17.2,0,2.6,2.1,accent);
  rod('Шток',[0,18,0],[0,20,0],.65,steel);B('Кнопка насоса',0,20.6,1.6,4.7,1.5,7,trim,.6);
  B('Излив',0,19.7,4.4,2.4,1.6,1.7,trim,.45);if(detail)label(5.4,6,5.08,8,white);break;
 }
 case 'laundry':{
  B('Дно корзины',0,1,0,34,2,24,main,.7);
  for(const x of [-17,17]){B('Нижняя рама',x,3,0,1.5,4,24,trim,.3);B('Верхняя рама',x,35,0,1.7,2.4,28,accent,.4);for(let z=-12;z<=12;z+=4)beam('Решётка',[x,4,z],[x*1.12,33.8,z*1.1],1.2,main);}
  for(const z of [-12,12]){B('Нижняя рама',0,3,z,34,3,1.6,trim,.3);B('Верхняя рама',0,35,z*1.1,39,2.4,1.7,accent,.4);for(let x=-15;x<=15;x+=3.75)beam('Решётка',[x,4,z],[x*1.12,33.8,z*1.1],1.2,main);}
  for(const y of [12,22]){for(const s of [-1,1]){B('Поперечина',s*(17+y*.06),y,0,1.1,1.15,25+y*.07,main);B('Поперечина',0,y,s*(12+y*.04),35+y*.10,1.15,1.1,main)}}break;
 }
 // KITCHEN
 case 'glass':{
  hollow('Стеклянная стенка',2.85,3.65,10.6,.24,glass);ring('Стеклянный край',0,10.6,0,3.53,.125,glass);C('Толстое дно',0,.36,0,2.85,.65,glass);
  if(detail)for(let i=0;i<12;i++){const a=i*Math.PI/6;rod('Грань',[2.93*Math.cos(a),.8,2.93*Math.sin(a)],[3.17*Math.cos(a),4.6,3.17*Math.sin(a)],.075,glass,8)}break;
 }
 case 'mug':{
  hollow('Керамический корпус',3.65,4.1,9.3,.33,main);ring('Ободок',0,9.3,0,4.02,.16,accent);
  tube('Ручка',[[3.85,7.8,0],[6.1,8.0,0],[7,5.1,0],[6.15,2.15,0],[3.95,2.0,0]],.60,trim);if(detail)band('Декор',4.04,7.9,.38,accent);break;
 }
 case 'waterbottle':{
  L('Прозрачный корпус',[[0,0],[3.1,0],[3.5,.7],[3.6,5],[3.25,8],[3.6,12],[3.4,17.5],[1.65,20],[1.55,22],[0,22]],glass);C('Крышка',0,22.7,0,1.8,1.5,accent);
  C('Внутренняя водная поверхность',0,8.8,0,3.25,16.7,material('Вода','#80b9df',.13,0,{transparent:true,opacity:.22,depthWrite:false}));
  band('Этикетка',3.63,12.2,4.8,accent);if(detail){for(let i=0;i<15;i++){let a=i*2*Math.PI/15;rod('Рифление крышки',[1.78*Math.cos(a),22.0,1.78*Math.sin(a)],[1.78*Math.cos(a),23.4,1.78*Math.sin(a)],.075,trim)}for(const y of [3,5,17])band('Рельеф бутылки',3.53,y,.18,glass)}break;
 }
 case 'sodacan':{
  L('Алюминиевый корпус',[[0,0],[2.7,0],[3.2,.33],[3.3,1.25],[3.3,10.9],[2.95,11.55],[2.77,11.9],[0,11.9]],main);ring('Верхний валик',0,11.8,0,2.86,.19,steel);C('Крышка',0,11.76,0,2.73,.14,steel);
  const tab=R('Кольцо открывания',-.65,12.0,0,.78,.18,steel,'xz');tab.scale.set(1,1.35,1);E('Заклёпка',0,12.02,0,.26,.12,.26,steel);E('Углубление',.95,11.88,0,.65,.06,1.05,trim);
  if(detail){band('Полоса оформления',3.32,4.9,1.35,accent);band('Тонкая полоса',3.32,6.1,.24,white)}break;
 }
 case 'plate':{
  L('Тарелка',[[0,.45],[7,.45],[10,.55],[13.2,1.8],[13.5,2.10],[13.4,2.35],[13.05,2.38],[9.9,1.15],[6.8,.91],[0,.91]],main);
  ring('Опорное кольцо',0,.45,0,6.8,.26,trim);ring('Декоративная кайма',0,2.28,0,12.63,.085,accent);break;
 }
 case 'bowl':{
  L('Чаша',[[0,0],[5.2,0],[6.0,.6],[8.6,3.8],[9.65,7.7],[9.75,8],[9.45,8.1],[9.2,7.6],[8.05,3.8],[5.7,1],[0,1]],main);
  ring('Кант',0,8.02,0,9.6,.16,accent);ring('Опора',0,.3,0,5.1,.2,trim);if(detail)band('Декор',9.55,7.3,.3,accent);break;
 }
 case 'kettle':{
  L('Корпус чайника',[[0,0],[7.2,0],[8.1,1.2],[9.5,5],[9.6,9],[7.4,13],[4.3,14.4],[0,14.4]],main);
  C('Крышка',0,14.45,0,5.0,1.0,trim,4.6);E('Ручка крышки',0,16.1,0,1.7,1.1,1.7,accent);
  tube('Носик',[[8,5,0],[11.3,6,0],[13.7,9,0],[14.5,12,0]],1.5,main);R('Край носика',14.5,12,0,1.48,.13,steel,'xz');
  tube('Ручка',[[ -7.5,11,0],[-13.5,14,0],[-16,9,0],[-12.6,3.8,0],[-8.3,3.7,0]],1.15,trim);break;
 }
 case 'thermos':{
  L('Термос',[[0,0],[3.6,0],[4.1,.6],[4.1,22.5],[3.7,24],[0,24]],main);C('Крышка-чашка',0,23.1,0,4.25,5.1,steel,4.1);
  band('Резиновый пояс',4.13,10.7,7.8,trim);if(detail)for(let y=7.5;y<14;y+=.8)band('Рифление',4.20,y,.16,accent);break;
 }


 // PERSONAL
 case 'cigpack':{
  B('Картонная пачка',0,4.0,0,5.6,8,2.25,main,.12);
  B('Откидная крышка',0,8.35,0,5.68,1.9,2.31,main,.10);
  front('Полоса шва крышки',0,7.40,1.193,5.54,.12,trim,.02);
  front('Цветной блок',0,6.0,1.19,5.36,2.4,accent,.03);front('Нейтральное поле',0,2.05,1.19,5.10,2.4,white,.03);
  if(detail){for(let i=0;i<3;i++)front('Условная печать',0,1.42+i*.38,1.29,3.8-i*.3,.09,trim,.01);B('Складка фольги',0,9.33,0,5.24,.12,2.04,steel,.025)}
  break;
 }
 case 'lighter':{
  B('Корпус',0,3.1,0,2.55,6.2,1.5,main,.48);B('Верхняя крышка',0,6.45,0,2.52,.9,1.52,steel,.22);
  const wheel=C('Декоративный ролик',.65,7,0,.49,.92,trim,.49,20);wheel.rotation.x=Math.PI/2;B('Кнопка',-.65,6.98,0,1.0,.48,1.22,accent,.18);if(detail)for(let i=0;i<3;i++)front('Отверстие колпачка',-.65+i*.37,6.42,.78,.20,.18,dark,.03);break;
 }
 case 'wallet':{
  B('Нижняя створка',0,.8,0,11.7,1.3,9,main,.65);B('Верхняя створка',0,2.05,0,11.6,1.35,9,main,.65);B('Сгиб',-5.3,1.45,0,1.2,2.55,9,trim,.55);
  B('Бумажная вставка',.2,1.39,4.55,9.7,.28,.8,paper,.1);
  if(detail){for(const x of [-4.6,4.6])for(let z=-3.3;z<=3.3;z+=.55)B('Шов',x,2.77,z,.15,.06,.25,accent);for(let x=-4;x<=4;x+=.60)for(const z of [-3.8,3.8])B('Шов',x,2.77,z,.25,.06,.13,accent);}break;
 }
 case 'glasses':{
  for(const s of [-1,1]){const frame=R('Оправа',s*3.65,3,1,2.38,.26,main);frame.scale.set(1.23,.86,1);E('Линза',s*3.65,3,1,2.82,1.98,.20,lens);E('Шарнир дужки',s*6.7,3.25,1,.46,.32,.50,accent);
   tube('Дужка',[[s*6.7,3.25,1],[s*7.0,3.4,-3],[s*6.9,3.1,-9],[s*6.2,1.0,-12]],.25,main);}
  tube('Перемычка',[[-.91,3.55,1],[-.45,4.08,1],[.45,4.08,1],[.91,3.55,1]],.25,main);break;
 }
 case 'keyring':{
  R('Кольцо',0,.3,0,2.3,.22,steel,'xz');
  for(const [angle,len,m] of [[-.58,7.2,main],[.18,6.0,accent],[.78,5.2,steel]]){const g=new T.Group();g.name='Условный декоративный ключ';root.add(g);g.rotation.y=angle;
   const a=B('Головка',0,.28,-3.0,2.35,.42,2.1,m,.32),b=B('Стержень',0,.24,-3.5-len*.38,.72,.35,len*.76,m,.12),c=R('Ушко',0,.53,-2.8,.52,.11,trim,'xz');for(const o of [a,b,c])g.add(o);}
  break;
 }
 case 'bag':{
  B('Основной объём',0,24,0,28,44,16,main,5);B('Боковины',0,24,-3.5,29,43,9,trim,3.8);B('Передний карман',0,12,9.2,23,17,7,accent,3.1);
  tube('Верхняя молния',[[-12,14,9],[-13,36,8],[-8,44,7],[8,44,7],[13,36,8],[12,14,9]],.50,trim);
  tube('Молния кармана',[[-9,17.5,13.2],[0,20,13.2],[9,17.5,13.2]],.36,trim);archHandle('Верхняя ручка',0,45,0,12,5,1.1,trim);
  for(const s of [-1,1])tube('Лямка',[[s*7,44,-7],[s*10,34,-13],[s*10,13,-13],[s*9,4,-7]],1.65,trim);
  if(detail)for(const s of [-1,1])B('Регулятор лямки',s*10,18,-13.1,4,2.8,1.2,steel,.45);break;
 }
 case 'umbrella':{
  main.side=T.DoubleSide;
  L('Купол',[[0,99],[8,98.5],[20,96],[34,89],[48,75],[50,72]],main,0,0,0,64);
  rod('Центральная стойка',[0,6,0],[0,101,0],.54,steel);tube('Крюк рукояти',[[0,13,0],[0,4,0],[3,0,0],[7,1,0],[8.2,5,0]],1.15,trim);
  E('Наконечник',0,100,0,1.1,2,1.1,accent);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;const p=(r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];tube('Спица',[[0,98,0],p(16,96),p(34,88),p(49,72)],.24,accent);if(detail)rod('Распорка',[0,72,0],p(34,88),.17,steel)}break;
 }
 case 'watch':{
  B('Ремешок верх',0,.48,-5.7,2.25,.78,8.3,trim,.28);B('Ремешок низ',0,.48,5.8,2.25,.78,8.4,trim,.28);
  C('Корпус часов',0,1.25,0,2.15,1.35,main);C('Циферблат',0,2.01,0,1.87,.14,white);ring('Безель',0,2.13,0,1.98,.17,accent);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;B('Часовая метка',1.58*Math.sin(a),2.13,1.58*Math.cos(a),.12,.10,.27,trim).rotation.y=a;}
  B('Часовая стрелка',.42,2.25,0,1.0,.08,.14,trim).rotation.y=-.6;B('Минутная стрелка',-.42,2.25,.45,.11,.08,1.42,main).rotation.y=.65;E('Ось',0,2.32,0,.15,.12,.15,steel);
  const crown=C('Заводная головка',2.24,1.4,0,.42,.55,steel);crown.rotation.z=Math.PI/2;for(let i=0;i<5;i++)C('Отметка ремешка',0,.91,4.5+i*.86,.17,.04,dark);
  break;
 }
 // OFFICE
 case 'book':{
  B('Стопка страниц',0,2.0,0,15,3.4,21,paper,.22);
  for(const y of [.23,3.85])B('Переплёт',0,y,0,15.9,.45,21.8,main,.16);
  B('Корешок',-7.65,2.04,0,1.0,3.85,21.6,trim,.32);B('Тиснёное поле',.3,4.12,-2.1,9.5,.1,10.5,accent,.06);
  if(detail){for(let i=0;i<8;i++)B('Край листа',7.54,.70+i*.38,0,.05,.045,20.8,accent);for(let i=0;i<4;i++)B('Условная строка',.3,4.19,-4.8+i*1.1,7.1-i*.55,.06,.14,main)}break;
 }
 case 'notebook':{
  B('Стопка листов',0,.8,0,14.4,1.35,20,paper,.12);B('Обложка низ',0,.13,0,15,.25,20.6,trim,.15);B('Обложка верх',0,1.62,0,15,.3,20.6,main,.15);
  for(let z=-9;z<=9;z+=1.35)R('Кольцо переплёта',-7.4,1.05,z,.95,.15,steel,'xy');B('Поле заметок',.5,1.82,-2.1,8,.08,7,accent,.05);if(detail)for(let i=0;i<3;i++)B('Условная строка',.5,1.89,-4+i*1.1,5.5-i*.43,.06,.13,white);break;
 }
 case 'pencil':{
  const c=C('Шестигранный корпус',0,.45,0,.44,15.5,main,.44,6);c.rotation.x=Math.PI/2;
  const tip=C('Дерево кончика',0,.45,8.55,.44,1.6,wood,.07,6);tip.rotation.x=Math.PI/2;const lead=C('Грифель',0,.45,9.5,.12,.50,trim,0,8);lead.rotation.x=Math.PI/2;
  const ferrule=C('Обойма',0,.45,-8.1,.46,.9,steel,.46,12);ferrule.rotation.x=Math.PI/2;const end=C('Ластик',0,.45,-8.8,.43,.75,accent,.4,16);end.rotation.x=Math.PI/2;break;
 }
 case 'pen':{
  const c=C('Корпус ручки',0,.58,0,.54,12,main);c.rotation.x=Math.PI/2;const top=C('Колпачок',0,.58,-5.3,.67,4.5,trim);top.rotation.x=Math.PI/2;
  const tip=C('Наконечник',0,.58,6.45,.52,1.7,steel,.1);tip.rotation.x=Math.PI/2;
  B('Клипса',.4,1.28,-4.4,.4,.36,3.9,accent,.16);if(detail)for(let z=3;z<5.8;z+=.45){let r=R('Пояс хвата',0,.58,z,.54,.07,trim,'xy')}break;
 }
 case 'eraser':{
  B('Резиновый брусок',0,.66,0,5.5,1.3,2.45,main,.34);B('Бумажная манжета',0,.67,-.16,3.1,1.36,2.52,accent,.12);
  if(detail)B('Полоса на манжете',0,1.38,-.16,2.65,.06,1.2,white,.02);break;
 }
 case 'tape':{
  L('Кольцо ленты',[[3,0],[5.3,0],[5.3,2.4],[3,2.4],[3,0]],main);L('Внутренняя втулка',[[2.72,.05],[3.02,.05],[3.02,2.35],[2.72,2.35],[2.72,.05]],accent);ring('Край ленты',0,2.40,0,5.17,.07,trim);if(detail)for(let y=.4;y<2.1;y+=.42)band('Слой ленты',5.31,y,.035,accent);break;
 }
 case 'stapler':{
  B('Подошва',0,.49,0,4.25,.98,14.6,trim,.42);B('Подкладка',0,1.14,0,3.8,.55,13.8,main,.25);B('Наковальня',0,1.46,4.8,2.35,.16,2.4,steel,.08);
  B('Металлический магазин',0,2.4,-.25,2.8,.85,12.5,steel,.1).rotation.x=.075;
  B('Верхний рычаг',0,3.6,-.35,4.0,2,13.0,main,.75).rotation.x=.08;for(const s of [-1,1]){const a=C('Шарнир',s*2.08,2,-5.8,.6,.23,accent);a.rotation.z=Math.PI/2}break;
 }
 case 'desklamp':{
  C('Основание',0,1.15,0,9.0,2.3,main,8.5);rod('Нижний рычаг',[0,2.2,0],[0,24,-5],.85,steel);rod('Верхний рычаг',[0,24,-5],[0,38,7],.85,steel);
  for(const [y,z] of [[2.3,0],[24,-5],[38,7]])E('Шарнир',0,y,z,1.8,1.6,1.6,trim);
  const shade=L('Конический плафон',[[0,0],[3.2,0],[3.5,1],[6.8,7.8],[7.1,8.0],[6.7,8.2],[6.4,7.7],[3.0,1],[0,1]],main,0,38,7);shade.rotation.x=Math.PI*.70;E('Световая вставка',0,33.2,11.9,4.6,.65,4.4,light);break;
 }


 // ELECTRONICS
 case 'phone':
 case 'tablet':{
  const phone=type==='phone',w=phone?7.4:17.9,d=phone?15.6:25.2,h=phone?.9:.85;
  B('Корпус',0,h/2,0,w,h,d,main,Math.min(w*.08,h*.45));
  B('Рамка',0,h+.04,0,w-.2,.10,d-.2,trim,.04);B('Экран',0,h+.11,0,w-.51,.09,d-.75,lens,.04);
  B('Отблеск экрана',-w*.27,h+.165,-d*.22,w*.14,.015,d*.48,accent,.007);
  E('Камера фронтальная',0,h+.16,-d*.446,.15,.035,.15,dark);
  const x=-w*.34,z=-d*.35;B('Блок задних камер',x,-.06,z,phone?2.45:3.0,.22,phone?2.75:3.2,accent,.103);
  for(let i=0;i<(phone?3:2);i++){const xx=x+(i%2-.50)*.8,zz=z+(Math.floor(i/2)-.35)*.8;C('Камера',xx,-.24,zz,.42,.18,steel);C('Линза',xx,-.352,zz,.31,.05,lens);}
  B('Кнопка питания',w/2+.065,h*.52,-d*.14,.15,.29,d*.16,accent,.07);
  B('Кнопка громкости',-w/2-.065,h*.52,-d*.20,.15,.29,d*.19,accent,.07);
  if(detail)for(let i=0;i<5;i++)B('Отверстие динамика',w*.12+i*.22,h*.45,d/2+.03,.12,.19,.08,dark,.025);break;
 }
 case 'keyboard':{
  B('Корпус',0,1.3,0,44.5,2.6,15,main,.85);B('Верхняя панель',0,2.64,0,43.5,.18,14.2,trim,.08);
  const key=(x,z,w=2.2)=>B('Клавиша',x,3.15,z,w,.84,2.05,accent,.24);
  for(let row=0;row<5;row++){for(let i=0;i<12;i++){if(row===4&&i>=3&&i<=8)continue;key(-19.1+i*2.9,-5.7+row*2.65,row===0?2.1:2.55)}}
  key(-3.15,4.9,17.1);for(let r=0;r<4;r++)for(let c=0;c<2;c++)key(16.2+c*2.8,-4.8+r*2.65);
  if(detail)for(let i=0;i<3;i++)E('Индикатор',17+i*1.35,2.88,-6.5,.24,.10,.24,light);break;
 }
 case 'mouse':{
  E('Эргономичный корпус',0,2.0,0,3.7,2.5,6.35,main);B('Дно',0,.35,0,5.9,.7,10.7,trim,.32);B('Разделитель клавиш',0,3.91,2.9,.16,.13,4.8,trim,.04);
  const wheel=C('Колёсико',0,4.1,2.1,.64,.84,rubber,.64,24);wheel.rotation.z=Math.PI/2;
  for(const s of [-1,1]){const e=E('Клавиша',s*1.57,3.15,2.85,1.55,1.15,3.0,accent);e.rotation.x=-.17;}
  if(detail)B('Индикатор',0,4.15,-2.05,.26,.1,1.3,light,.04);break;
 }
 case 'headphones':{
  tube('Оголовье',[[-8,10,0],[-8.75,18,0],[-5.4,23.3,0],[0,25.2,0],[5.4,23.3,0],[8.75,18,0],[8,10,0]],1.2,main);
  tube('Подкладка',[[-5.4,22.4,0],[0,23.9,0],[5.4,22.4,0]],.95,trim);
  for(const s of [-1,1]){B('Вилка чашки',s*8.15,10.5,0,1.5,6.3,2.0,steel,.45);E('Корпус чашки',s*8.3,6.0,0,2.9,5.2,4.0,main);E('Амбушюра',s*6.4,6.0,0,2.2,4.9,3.8,trim);E('Внутренняя сетка',s*5.25,6.0,0,1.05,3.5,2.65,accent);}
  break;
 }
 case 'speaker':{
  B('Корпус колонки',0,12,0,14,24,12,main,1.8);front('Фронтальная панель',0,12,6.06,12.4,20.9,trim,.12);
  for(const [y,r] of [[7.8,4.3],[17.7,2.15]]){const c=C('Динамик',0,y,6.14,r,.32,steel);c.rotation.x=Math.PI/2;R('Подвес динамика',0,y,6.35,r*.83,.32,rubber);E('Диффузор',0,y,6.3,r*.72,r*.72,.46,accent);E('Пылезащитный колпачок',0,y,6.75,r*.25,r*.25,.22,trim);}
  if(detail)E('Индикатор питания',4.5,22,6.18,.24,.24,.14,light);break;
 }
 case 'remote':{
  B('Корпус пульта',0,1.1,0,4.9,2.2,17.5,main,.85);B('Верхняя накладка',0,2.2,0,4.45,.16,16.9,trim,.08);C('Кнопка питания',0,2.54,-6.45,.60,.6,accent);
  ring('Навигационное кольцо',0,2.5,-2.55,1.38,.26,accent);C('OK',0,2.55,-2.55,.65,.56,main);
  for(let row=0;row<4;row++)for(let col=-1;col<=1;col++)B('Кнопка',col*1.23,2.51,.1+row*1.43,.93,.52,.9,accent,.24);
  B('ИК окно',0,1.31,-8.77,2.4,.74,.15,lens,.07);break;
 }
 case 'radio':{
  B('Ретро корпус',0,11,0,29,22,11,main,1.5);front('Передняя панель',0,11,5.61,27,19.5,accent,.12);
  front('Шкала настройки',5.1,16.5,5.80,13.2,3.1,dark,.12);
  if(detail){for(let i=0;i<13;i++)front('Деление шкалы',-.5+i*.86,16.6,5.92,.1,i%3?1.2:1.75,white,.01);for(let i=0;i<10;i++)front('Решётка',-7.5,5.8+i*1.03,5.82,9.3,.27,trim,.03);}
  for(const x of [3.0,9.5]){const a=C('Ручка регулятора',x,8,6.4,2.5,1.6,trim);a.rotation.x=Math.PI/2;front('Отметка',x,9.5,7.23,.3,.76,white,.03);}
  rod('Антенна',[10,20.8,-3],[17,39,-4],.24,steel);archHandle('Ручка переноски',0,22,-1.7,14,4,.72,trim);break;
 }
 // STREET
 case 'bench':{
  for(const s of [-1,1]){beam('Передняя опора',[s*75,1,18],[s*75,43,17],6,trim);beam('Задняя опора',[s*75,1,-17],[s*75,87,-23],6,trim);
   B('Перемычка',s*75,40,0,7,5,45,trim,1);tube('Подлокотник',[[s*78,43,20],[s*78,66,21],[s*78,66,-12],[s*78,59,-23]],2.25,trim)}
  for(let i=0;i<5;i++)B('Рейка сиденья',0,45,-22+i*10.7,170,4.3,9.4,main,1);
  for(let i=0;i<4;i++){const a=B('Рейка спинки',0,56+i*9,-24-i*.55,170,7.0,3.5,main,1);a.rotation.x=-.12;}
  if(detail)for(const x of [-75,75])for(let i=0;i<5;i++)C('Крепёж',x,47.2,-22+i*10.7,.78,.28,steel);break;
 }
 case 'hydrant':{
  C('Нижний фланец',0,4.1,0,15,8.2,trim,13.5);C('Корпус',0,35,0,10.2,60,main);C('Верхний фланец',0,65,0,13.1,3.7,steel);
  E('Купол',0,69,0,12.3,7,12.3,main);C('Верхняя гайка',0,77,0,4.2,4.6,accent,4.2,6);
  for(const s of [-1,1]){const a=C('Боковой патрубок',s*12,43,0,7.6,11.3,main);a.rotation.z=Math.PI/2;const b=C('Крышка',s*18,43,0,8.6,3.5,accent,8.1,12);b.rotation.z=Math.PI/2;}
  if(detail)for(let i=0;i<8;i++){let a=i*Math.PI/4;C('Болт основания',12.1*Math.cos(a),8.65,12.1*Math.sin(a),1.25,1.8,steel,1.25,6)}break;
 }
 case 'cone':{
  B('Основание',0,2,0,37,4,37,trim,2);L('Конус',[[0,4],[14,4],[13.2,6],[3.1,48],[2.65,52],[0,52]],main);
  L('Нижняя отражающая полоса',[[11.14,15],[8.76,25]],accent);L('Верхняя отражающая полоса',[[7.31,31],[5.41,39]],accent);
  C('Верхняя вставка',0,51.6,0,2.55,.45,trim);break;
 }
 case 'bollard':{
  C('Монтажная пластина',0,1.5,0,11.5,3,trim);C('Стойка',0,48,0,7.3,93,main);E('Купол',0,94.5,0,7.3,4.6,7.3,main);
  band('Светоотражатель',7.4,83.5,8,accent);if(detail)for(let i=0;i<4;i++){const a=i*Math.PI/2;C('Болт',9.5*Math.cos(a),3.7,9.5*Math.sin(a),.9,1.4,steel,.9,6);}break;
 }
 case 'streetlamp':{
  C('Фундамент',0,4,0,16,8,trim);C('Нижняя стойка',0,55,0,6.5,100,main,5.4);C('Верхняя стойка',0,213,0,5.4,216,main,3.9);
  tube('Кронштейн',[[0,319,0],[0,337,0],[0,345,15],[0,346,45]],3.8,main);B('Плафон',0,344,52,22,10,32,trim,3.2);B('Световая панель',0,338.7,52,17,.75,25,light,.3);
  if(detail){B('Сервисный люк',0,53,6.2,7.5,13,.4,accent,.14);C('Декор стойки',0,17,0,7.4,4,steel)}break;
 }
 case 'mailbox':{
  C('Стойка',0,46,-7,4.1,92,trim);B('Площадка крепления',0,90,-7,31,4,18,steel,1);B('Корпус',0,111,0,33,40,25,main,3.0);
  front('Дверца',0,108,12.65,27.8,30.5,accent,.2);front('Прорезь',0,119.7,12.87,24,3.1,dark,.08);front('Крышка прорези',0,122,13.1,26,2,main,.07);B('Ручка',0,98,13.1,8,1.8,2.3,trim,.65);if(detail)front('Условная табличка',0,111,12.94,15,5,white,.04);break;
 }
 case 'crate':{
  B('Дно',0,1,0,52,2,36,main,.3);
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){let y=4.5+j*7.2;B('Боковая доска',side*25,y,0,1.7,6.4,36,main,.24);B('Торцевая доска',0,y,side*17,49,6.4,1.7,accent,.24);}
   for(const z of [-17,17])B('Угловая стойка',side*25,16,z,3.8,31,3.8,trim,.35);}
  if(detail)for(const s of [-1,1])for(const x of [-18,18])for(let j=0;j<4;j++)screw('Крепёж',x,4.5+j*7.2,s*18.05,.4);break;
 }
 case 'barrier':{
  for(const s of [-1,1]){beam('Стойка',[s*68,2,0],[s*68,92,0],5.5,trim);B('Поперечная нога',s*68,3,0,8,6,47,trim,1);}
  B('Панель',0,71,0,156,32,6,main,1.5);B('Нижняя перемычка',0,29,0,140,4,4,trim);
  for(let i=0;i<7;i++){const x=-65+i*20.8;B('Светоотражающая полоса',x,71,3.15,9,25,.24,accent,.08).rotation.z=-.42;}
  break;
 }


 // WORKSHOP
 case 'paintcan':{
  C('Банка',0,10.5,0,9.8,21,main);ring('Нижний валик',0,.45,0,9.78,.42,steel);ring('Верхний валик',0,21,0,9.86,.52,steel);
  C('Крышка',0,21.5,0,9.85,.85,accent);band('Этикетка',9.87,10.4,10.4,accent);band('Цветовой образец',9.92,12.6,2.1,main);
  archHandle('Ручка',0,18.3,0,20,13,.4,steel);for(const s of [-1,1])E('Крепление',s*10,18.5,0,1.05,1.1,1.1,trim);if(detail)band('Нижняя строка этикетки',9.93,6.6,.38,white);break;
 }
 case 'roller':{
  let a=C('Валик',0,20,0,2.75,22,main,2.75,32);a.rotation.z=Math.PI/2;
  for(const s of [-1,1]){const e=C('Торцевая втулка',s*11.1,20,0,2.4,.4,trim);e.rotation.z=Math.PI/2;}
  tube('Изогнутая стойка',[[11.1,20,0],[13,20,0],[14,15.5,0],[7,10,0],[0,9,0],[0,3.8,0]],.43,steel);
  B('Рукоять',0,3.1,0,3.6,6.2,3.65,accent,1.5);
  if(detail)for(let i=0;i<5;i++)B('Противоскользящий рельеф',0,1.0+i*.9,1.8,2.75,.26,.16,trim,.08);break;
 }
 case 'brush':{
  B('Ручка',0,12.1,0,2.9,11.5,1.4,main,.57);B('Расширение ручки',0,6.5,0,5.45,3.2,1.5,main,.7);
  B('Обойма',0,4.35,0,6,2.7,1.9,trim,.22);B('Щетина',0,1.25,0,5.9,2.6,1.72,accent,.20);
  if(detail){for(let i=0;i<12;i++)B('Прядь щетины',(i-5.5)*.49,1.2,.89,.075,2.2,.09,wood,.025);for(const s of [-1,1])screw('Заклёпка',s*1.9,4.55,1.0,.21)}
  break;
 }
 case 'toolbox':{
  B('Корпус',0,9.1,0,43,18.2,20,main,2.0);B('Крышка',0,20.0,0,43.5,5.5,20.6,trim,1.1);
  archHandle('Ручка',0,22.7,0,19,6,1.55,accent);
  for(const s of [-1,1]){B('Защёлка',s*13,18.6,10.8,5.8,6.5,1.6,steel,.48);B('Накладка уголка',s*19.0,5.5,9.8,5,11,1.2,trim,.55);}
  if(detail)for(let x=-15;x<=15;x+=6)B('Усиление корпуса',x,9,10.12,.65,12.8,.40,accent,.16);break;
 }
 case 'hammer':{
  B('Рукоять',0,13,0,3.7,26,3.1,main,1.35);B('Накладка хвата',0,6.7,0,3.95,13.4,3.4,trim,1.4);
  B('Стальная головка',0,27,0,12.3,5.0,4.25,accent,1.0);const face=C('Ударная площадка',6.3,27,0,2.85,1.1,steel,2.7,20);face.rotation.z=Math.PI/2;
  const back=B('Задняя часть головки',-5.4,27.7,0,5.5,3.5,3.7,steel,.7);back.rotation.z=-.22;break;
 }
 case 'wrench':{
  B('Рукоять ключа',0,.48,0,2.2,.96,17.8,main,.25);R('Кольцевая головка',0,.48,-10.65,2.25,.62,accent,'xz');
  const g=new T.TorusGeometry(2.65,.79,10,32,Math.PI*1.44),a=m('Рожковая головка',g,steel,0,.49,10.1);a.rotation.x=Math.PI/2;a.rotation.z=-Math.PI*.20;
  B('Выдавленная вставка',0,.985,0,.6,.07,12.2,trim,.025);break;
 }
 case 'screwdriver':{
  L('Рукоятка',[[0,0],[1.5,0],[2.25,1.2],[2.15,7.8],[1.4,9.3],[1.5,10],[0,10]],main);
  for(let i=0;i<8;i++){const a=i*Math.PI/4;rod('Рифление рукояти',[1.92*Math.cos(a),1.5,1.92*Math.sin(a)],[1.92*Math.cos(a),7.8,1.92*Math.sin(a)],.26,trim)}
  C('Воротник',0,10.05,0,1.38,1.2,accent);C('Стержень',0,16.9,0,.47,13.0,steel);C('Условный наконечник',0,23.5,0,.47,.8,steel,.18,12);break;
 }
 case 'helmet':{
  main.side=T.DoubleSide;
  const dome=m('Купол каски',new T.SphereGeometry(1,40,20,0,Math.PI*2,0,Math.PI/2),main,0,3.5,-1.2);dome.scale.set(12.0,14.4,14.0);
  const brim=E('Козырёк',0,3.45,3.8,13.0,.68,15.3,accent);ring('Ободок',0,3.5,-1.2,11.8,.44,trim).scale.z=1.15;
  if(detail)for(const x of [-3.5,0,3.5])tube('Ребро жёсткости',[[x,7,10],[x,15,7],[x,18,-1],[x,13,-10],[x,6,-13]],.37,main);break;
 }
 // INTERIOR
 case 'stool':{
  C('Сиденье',0,45,0,17.5,4,main,17.5);for(let i=0;i<4;i++){let a=Math.PI/4+i*Math.PI/2;beam('Ножка',[13.7*Math.cos(a),0,13.7*Math.sin(a)],[10.5*Math.cos(a),43,10.5*Math.sin(a)],3.7,trim);}
  for(const x of [-10.5,10.5])beam('Распорка',[x,20,-11],[x,20,11],2.2,accent);for(const z of [-10.5,10.5])beam('Распорка',[-11,20,z],[11,20,z],2.2,accent);break;
 }
 case 'chair':{
  legs(43,43,44,3.5,trim);B('Сиденье',0,46,0,46,4,46,main,1.6);
  for(const s of [-1,1])beam('Задняя стойка',[s*19,42,-19],[s*19,89,-25],4,trim);
  for(let i=0;i<3;i++){const a=B('Рейки спинки',0,61+i*10,-22-i*1.25,42,7,3.7,accent,1.1);a.rotation.x=-.12;}
  for(const z of [-18,18])B('Царга',0,34,z,37,5,2.6,trim,.35);break;
 }
 case 'table':{
  legs(95,58,72,5,trim);B('Столешница',0,74.1,0,100,4.2,62,main,1.3);
  for(const s of [-1,1]){B('Царга',0,67.3,s*26.2,90,7.1,3.1,accent,.5);B('Царга',s*44.5,67.3,0,3.1,7.1,51,accent,.5);}
  if(detail)for(let i=0;i<6;i++)B('Шов доски',0,76.24,-25+i*10,98,.035,.15,trim);break;
 }
 case 'vase':{
  L('Полая ваза',[[0,0],[5.3,0],[6.2,.8],[8.6,5.2],[9.1,12],[7.2,18.8],[4.0,24],[4.3,27],[4.45,27.4],[4.02,27.55],[3.62,27],[3.65,24],[6.8,18.7],[8.55,12],[8.0,5.2],[5.3,1],[0,1]],main);
  ring('Кант горлышка',0,27.35,0,4.18,.19,accent);
  if(detail){L('Декор вазы',[[8.96,9.5],[9.12,12],[8.9,13.8]],accent);ring('Декоративная линия',0,5.3,0,8.65,.09,trim)}break;
 }
 case 'plant':{
  hollow('Глиняный горшок',7,11,17,.75,main);ring('Край горшка',0,17,0,10.8,.65,accent);C('Грунт',0,15.4,0,9.8,1.9,soil);
  for(let i=0;i<7;i++){const a=i*2.39996,r=5+i*.7,y=26+i*2.8,x=Math.cos(a)*r,z=Math.sin(a)*r;rod('Стебель',[0,16,0],[x,y,z],.28,trim);const e=E('Лист',x*1.1,y-.4,z*1.1,3.7,1.0,7.0,i%2?leaf:accent);e.rotation.y=-a;e.rotation.x=.45;const tip=E('Верхний лист',x*.66,y+3,z*.66,2.8,.8,5.1,leaf);tip.rotation.y=a+.6;tip.rotation.x=.70;}
  break;
 }
 case 'clock':{
  const c=C('Корпус часов',0,15,0,15,3.6,main);c.rotation.x=Math.PI/2;
  const face=C('Циферблат',0,15,2.0,13.6,.6,white);face.rotation.x=Math.PI/2;R('Обод',0,15,2.22,14.1,.72,accent);
  for(let i=0;i<12;i++){let a=i*Math.PI/6;B('Деление',12*Math.sin(a),15+12*Math.cos(a),2.42,.55,1.8,.25,trim,.08).rotation.z=-a;}
  B('Часовая стрелка',1.8,16.4,2.56,.65,5.4,.24,trim,.1).rotation.z=-.90;B('Минутная стрелка',-1.6,18.9,2.76,.38,9.0,.2,main,.08).rotation.z=.40;E('Ось',0,15,3,.75,.75,.35,steel);break;
 }
 case 'pillow':{
  const g=new T.BoxGeometry(47,12,47,24,10,24);const p=g.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const x=v.x/23.5,z=v.z/23.5,y=v.y/6;const h=(.42+.58*Math.pow(Math.max(0,1-x*x),.38)*Math.pow(Math.max(0,1-z*z),.38));p.setXYZ(i,v.x*(1-.09*z*z),v.y*h+6,v.z*(1-.09*x*x));}g.computeVertexNormals();m('Мягкая подушка',g,main);
  const pts=[];for(let i=0;i<=32;i++){const a=i*Math.PI/16,x=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.3)*21.4,z=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.3)*21.4;pts.push([x,6,z])}tube('Кант шва',pts,.38,accent);if(detail)E('Декоративная пуговица',0,12.2,0,1.25,.33,1.25,trim);break;
 }
 case 'shelf':{
  for(const s of [-1,1])for(const z of [-17,17])B('Стойка',s*40,90,z,4,180,4,trim,.5);
  for(let i=0;i<5;i++)B('Полка',0,5+i*42,0,84,3.4,38,main,.8);
  if(detail){for(let i=0;i<3;i++){B('Коробка',-25+i*25,58,0,20,19,23,accent,.55);B('Крышка коробки',-25+i*25,68,0,20.6,2.4,23.7,trim,.6);}for(let i=0;i<5;i++)B('Книги',-30+i*5.2,103,-2,4.65,17.0+i*.8,20,i%2?accent:main,.3);}
  break;
 }
 // PACKAGING
 case 'carton':{
  B('Коробка',0,14,0,35,28,26,main,.22);B('Лента упаковочная',0,28.17,0,5.2,.27,26.2,accent,.04);B('Лента сбоку',0,22,13.13,5.2,12.1,.25,accent,.04);
  B('Шов крышки',0,28.36,0,.19,.04,25.9,trim);if(detail){for(const x of [-14,14])front('Условная метка',x,6,13.16,3.7,3.2,trim,.03);for(let i=0;i<3;i++)front('Штрих',-10+i*.65,8.7,13.21,.25,2.0,white,.01)}break;
 }
 case 'milk':{
  B('Картонный корпус',0,10.2,0,7.2,20.4,7.2,main,.14);
  const sh=new T.Shape();sh.moveTo(-3.6,0);sh.lineTo(3.6,0);sh.lineTo(0,3.6);sh.closePath();m('Двускатная верхушка',new T.ExtrudeGeometry(sh,{depth:7.2,bevelEnabled:false}),main,0,20.4,-3.6);
  B('Запаянный шов',0,24.4,0,.65,.9,7.25,accent,.09);const cap=C('Крышка',2.2,22.46,.75,1.35,1.26,trim);cap.rotation.z=-.70;
  label(6.6,7.8,3.66,11.7,accent);if(detail)front('Графический круг',0,15.6,3.78,2.3,.65,white,.04);break;
 }
 case 'cereal':{
  B('Коробка',0,14,0,19,28,5.6,main,.16);label(17.5,22,2.88,14,accent);
  E('Графическое изображение миски',0,11.5,3.06,5.8,2.6,.12,white);if(detail)for(let i=0;i<9;i++)E('Графическое зерно',(i%5-2)*1.7,12.5+Math.floor(i/5)*.6,3.25,.7,.42,.09,trim);break;
 }
 case 'paperbag':{
  B('Дно пакета',0,.45,0,22,.9,12,main,.2);
  for(const s of [-1,1]){B('Стенка пакета',0,15.2,s*5.95,22,29.9,.26,main,.08);B('Боковина',s*10.9,15.2,0,.25,29.9,12,accent,.08);
   B('Складка',s*10.74,15.2,0,.08,29.4,.22,trim,.02);tube('Ручка',[[ -5,28.8,s*5.6],[-5,36,s*5.6],[0,39,s*5.6],[5,36,s*5.6],[5,28.8,s*5.6]],.44,trim);}
  break;
 }
 case 'jar':{
  L('Стеклянная банка',[[0,0],[4.5,0],[5.25,.65],[5.25,10.2],[4.7,11.4],[4.55,12.3],[4.25,12.3],[4.28,11.3],[4.92,10.2],[4.92,.8],[0,.8]],glass);
  C('Условное содержимое',0,5.6,0,4.86,9.2,accent);C('Крышка',0,12.65,0,4.9,2.2,trim,4.8);band('Этикетка',5.28,5.8,4.6,paper);
  if(detail)for(let i=0;i<20;i++){let a=i*Math.PI/10;rod('Рифление крышки',[4.88*Math.cos(a),11.7,4.88*Math.sin(a)],[4.88*Math.cos(a),13.55,4.88*Math.sin(a)],.13,steel,8)}break;
 }
 case 'takeout':{
  B('Дно контейнера',0,.35,0,13.2,.7,10.3,main,.26);
  for(const s of [-1,1]){beam('Боковая створка',[s*6.4,.6,0],[s*8.6,8.5,0],.42,main,12.0);const f=B('Торцевая створка',0,4.6,s*6.1,16.9,8.6,.36,main,.17);f.rotation.x=-s*.18;}
  B('Верхние клапаны',0,8.8,0,17.6,.52,13.2,accent,.25);B('Сгиб клапана',0,9.15,0,.24,.14,13.0,trim,.05);B('Фиксирующий язычок',0,9.22,2.7,2.2,.25,5.1,main,.1);break;
 }
 case 'pizzabox':{
  B('Основание',0,1.9,0,32.4,3.8,32.4,main,.25);B('Крышка',0,3.85,0,32.6,.48,32.65,accent,.22);B('Передний клапан',0,2.15,16.43,31.0,2.6,.24,main,.11);B('Шов',0,2.8,16.61,12,.14,.12,trim,.025);
  const a=R('Условный рисунок на крышке',0,4.14,0,9.8,.4,main,'xz');if(detail){for(let i=0;i<5;i++)front('Отверстие вентиляции',(i-2)*5.4,2.1,-16.31,1.1,.65,trim,.04);for(let i=0;i<6;i++){let q=i*Math.PI/3;C('Графическая метка',5.7*Math.cos(q),4.15,5.7*Math.sin(q),1.4,.12,trim)}}break;
 }
 case 'parcel':{
  B('Крафтовая посылка',0,9,0,28,18,21,main,.52);
  for(const x of [-8,8]){B('Упаковочная лента',x,18.13,0,3.7,.26,21.2,accent,.06);B('Лента на торце',x,9,10.58,3.7,18,.18,accent,.05);}
  B('Наклейка',0,18.31,-2.5,11.5,.15,8.9,paper,.05);
  if(detail){for(let i=0;i<9;i++)B('Условный штрихкод',-4.3+i*.55,18.42,-.8,.20+(i%3)*.10,.07,3.3,trim);for(let i=0;i<2;i++)B('Условная строка',-.8,18.42,-5.7+i*.85,7.0-i*1.8,.06,.12,trim);}
  break;
 }
 default: throw new Error('Неизвестный предмет: '+type);
 }
 // Centre the footprint and set the lowest point on the ground, at real
 // metre scale. The viewer can fit the model without changing model units.
 root.updateMatrixWorld(true);const bounds=new T.Box3().setFromObject(root),center=bounds.getCenter(new T.Vector3());
 const content=new T.Group();content.name='Geometry';while(root.children.length)content.add(root.children[0]);
 content.position.set(-center.x,-bounds.min.y,-center.z);root.add(content);root.scale.setScalar(spec.scale*.01);root.updateMatrixWorld(true);
 return{root,spec};
}
