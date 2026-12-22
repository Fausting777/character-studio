
import * as T from 'three';
export const CHARACTER_PRESETS={
 scout:{name:'NOVA',type:'scout',skin:'#e0aa81',primary:'#334d59',accent:'#47c8be',trim:'#18282f',eye:'#84c8d6',headwear:'hair',backpack:true,armor:true,tail:false,height:1,body:1,head:1,arms:1,legs:1},
 robot:{name:'ATLAS',type:'robot',skin:'#c8d1d1',primary:'#e0e5df',accent:'#d87f39',trim:'#29363f',eye:'#64e5ff',headwear:'antenna',backpack:true,armor:true,tail:false,height:1.04,body:1.12,head:.93,arms:1.08,legs:1.06},
 creature:{name:'KIKO',type:'creature',skin:'#c9ae76',primary:'#4d9d89',accent:'#e8ab57',trim:'#303842',eye:'#74b6bf',headwear:'ears',backpack:false,armor:false,tail:true,height:.91,body:1,head:1.12,arms:.93,legs:.85}
};

// Archetypes share the existing humanoid joint contract, but have their own
// silhouette, palette and geometry details. No remote asset dependencies.
const VARIANTS={
 astronaut:{base:'scout',name:'ORION',label:'Космонавт',description:'Скафандр, шлем с визором, кислородные баллоны.',skin:'#c8af94',primary:'#e0dcd1',accent:'#e3ae47',trim:'#394c58',eye:'#8acbe0',headwear:'helmet',backpack:true,armor:true,body:1.13,head:1.13},
 knight:{base:'scout',name:'SIR ARGENT',label:'Рыцарь',description:'Сегментированные латы, забрало и геральдическая грудная пластина.',skin:'#c4a99a',primary:'#aebbc4',accent:'#bf934b',trim:'#303944',eye:'#83aaa8',headwear:'helmet',armor:true,backpack:false,body:1.25,arms:1.12},
 mage:{base:'scout',name:'LUMEN',label:'Маг',description:'Высокая шляпа, многослойная мантия и магический медальон.',skin:'#e3bd93',primary:'#514074',accent:'#dcc17b',trim:'#29263f',eye:'#8fceaa',headwear:'none',armor:false,backpack:false,height:1.18,body:.91},
 elf:{base:'scout',name:'SYLVA',label:'Эльф',description:'Удлинённые уши, тонкая фигура, листовой орнамент.',skin:'#e1b78d',primary:'#326e57',accent:'#b9cb69',trim:'#263c32',eye:'#8ad19d',headwear:'hair',armor:false,backpack:false,height:1.07,body:.78,legs:1.22},
 orc:{base:'creature',name:'GRUM',label:'Орк',description:'Массивный корпус, клыки, тяжёлые кожаные накладки.',skin:'#708d51',primary:'#805844',accent:'#bd8b52',trim:'#343b31',eye:'#e2b85c',headwear:'none',armor:true,backpack:false,tail:false,body:1.34,head:.91,arms:1.30,legs:1.12},
 alien:{base:'creature',name:'VESPER',label:'Инопланетянин',description:'Вытянутый череп, крупные глаза и светящиеся биодетали.',skin:'#91a9bf',primary:'#4b587c',accent:'#90d9c9',trim:'#313851',eye:'#89e7ff',headwear:'antenna',armor:false,backpack:false,tail:false,body:.76,head:1.32,arms:1.2,legs:1.22},
 android:{base:'robot',name:'ECHO',label:'Андроид',description:'Узкий синтетический корпус, многослойная лицевая панель и световые линии.',skin:'#d3d9da',primary:'#566d7c',accent:'#7ee2d1',trim:'#22323e',eye:'#7bf9ea',headwear:'none',armor:false,backpack:false,body:.8,head:.86,legs:1.28,arms:1.18},
 beast:{base:'creature',name:'FEN',label:'Зверолюд',description:'Волчья морда, заострённые уши, грива и когти.',skin:'#817269',primary:'#b5a28b',accent:'#d7bb7f',trim:'#403b40',eye:'#f1ba6d',headwear:'ears',armor:false,backpack:false,tail:true,body:1.20,head:1.08,arms:1.12,legs:1.12}
};
for(const [type,{base,...p}] of Object.entries(VARIANTS))CHARACTER_PRESETS[type]={...CHARACTER_PRESETS[base],...p,type};
export const CHARACTER_LABELS={scout:'Гуманоид / разведчик',robot:'Робот',creature:'Существо',...Object.fromEntries(Object.entries(VARIANTS).map(([k,v])=>[k,v.label]))};
export const CHARACTER_DESCRIPTIONS={scout:'Гуманоид-разведчик: костюм, лицо и снаряжение.',robot:'Механический персонаж: панельный корпус, шарниры, светящиеся глаза.',creature:'Стилизованное существо: органические формы, крупные глаза, уши или рога.',...Object.fromEntries(Object.entries(VARIANTS).map(([k,v])=>[k,v.description]))};

const hex=(v,f)=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v)?v:f;
const clamp=(v,f,lo,hi)=>Number.isFinite(Number(v))?T.MathUtils.clamp(Number(v),lo,hi):f;
export function normalizeSpec(input={}){
 const type=Object.hasOwn(CHARACTER_PRESETS,input.type)?input.type:'scout',p=CHARACTER_PRESETS[type];
 const name=typeof input.name==='string'?input.name.trim().slice(0,48):p.name;
 const out={type,name:name||p.name};
 for(const k of ['skin','primary','accent','trim','eye'])out[k]=hex(input[k],p[k]);
 for(const k of ['height','body','head','arms','legs'])out[k]=clamp(input[k],p[k],.75,1.35);
 out.headwear=['none','hair','helmet','antenna','ears','horns'].includes(input.headwear)?input.headwear:p.headwear;
 for(const k of ['backpack','armor','tail'])out[k]=typeof input[k]==='boolean'?input[k]:p[k];
 return out;
}
// Smooth beveled primitive. Vertices are rounded around an inset box; normals
// are analytic so the six faces join smoothly without visible seams.
function roundedGeometry(w,h,d,r){
 const g=new T.BoxGeometry(w,h,d,8,8,8),p=g.attributes.position,n=g.attributes.normal;
 r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);
 const inner=new T.Vector3(w/2-r,h/2-r,d/2-r),v=new T.Vector3(),c=new T.Vector3(),dir=new T.Vector3();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);c.set(T.MathUtils.clamp(v.x,-inner.x,inner.x),T.MathUtils.clamp(v.y,-inner.y,inner.y),T.MathUtils.clamp(v.z,-inner.z,inner.z));dir.copy(v).sub(c).normalize();v.copy(c).addScaledVector(dir,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,dir.x,dir.y,dir.z);
 }
 p.needsUpdate=n.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function buildCharacterGeometry(input,{mat,ell,group,capsule,bend}){
 const spec=normalizeSpec(input),base=VARIANTS[spec.type]?.base||spec.type,robot=base==='robot',animal=base==='creature';
 const root=new T.Group();root.name=spec.name;
 const soft=mat('01 / Skin or shell',spec.skin,robot?.38:.66,robot?.35:0),suit=mat('02 / Main surface',spec.primary,robot?.32:.72,robot?.40:.03);
 const accent=mat('03 / Accent parts',spec.accent,robot?.31:.44,robot?.55:.12),trim=mat('04 / Flexible joints',spec.trim,.69,robot?.2:0);
 const ocular=mat('05 / Iris or signal',spec.eye,.20,robot?.15:0),black=mat('06 / Dark detail',0x101b23,.35,.08),white=mat('07 / Highlights',0xf3f2e8,.3),pink=mat('08 / Skin detail',new T.Color(spec.skin).multiplyScalar(.73),.72);
 if(robot){ocular.emissive.set(spec.eye);ocular.emissiveIntensity=.9}
 const box=(parent,name,pos,size,material,r=.05)=>{
   const m=new T.Mesh(roundedGeometry(...size,r),material);m.name=name;m.position.set(...pos);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
 };
 const plane=(parent,name,pos,size,material,r=.06)=>box(parent,name,pos,size,material,r);
 const cone=(parent,name,at,r,h,material,angle=0)=>{const m=new T.Mesh(new T.ConeGeometry(r,h,32,1),material);m.name=name;m.position.set(...at);m.rotation.z=angle;m.castShadow=true;parent.add(m);return m};
 const bodyW=(animal?.41:robot?.38:.33)*spec.body,bodyD=(animal?.32:robot?.27:.235)*Math.sqrt(spec.body);
 const upperLeg=(animal?.24:.36)*spec.legs,lowerLeg=(animal?.22:.34)*spec.legs,footR=animal?.105:.095,hipY=upperLeg+lowerLeg+footR+.035;
 const torsoH=(animal?.73:.80)*spec.height,torsoMid=hipY+torsoH*.5,shoulderY=hipY+torsoH*.78,neckY=hipY+torsoH;
 const headX=(animal?.52:robot?.40:.325)*spec.head,headY=(animal?.49:robot?.36:.39)*spec.head,headZ=(animal?.44:robot?.32:.30)*spec.head;
 const torso=group(root,'Torso',[0,0,0]);
 if(robot){
  box(torso,'Body',[0,torsoMid,0],[bodyW*1.94,torsoH*.93,bodyD*1.88],suit,.13);
  box(torso,'Reactor housing',[0,torsoMid+.055,bodyD*.91],[bodyW*1.45,torsoH*.66,.14],trim,.08);
  box(torso,'Reactor plate',[0,torsoMid+.055,bodyD*1.18],[bodyW*1.15,torsoH*.48,.10],accent,.055);
  for(let i=0;i<3;i++)box(torso,'Core vent '+i,[0,torsoMid-.14+i*.095,bodyD*1.43],[bodyW*.72,.038,.045],black,.018);
 }else{
  ell(torso,'Body',[0,torsoMid,0],[bodyW,torsoH*.59,bodyD],animal?soft:suit);
  ell(torso,'Belly',[0,torsoMid-.04,bodyD*.63],[bodyW*.7,torsoH*.43,bodyD*.42],animal?suit:trim);
  if(!animal){for(const s of [-1,1])box(torso,'Chest seam '+s,[s*bodyW*.43,torsoMid+.12,bodyD*.91],[.046,torsoH*.46,.05],accent,.018)}
 }
 const hips=hipY+.03;
 box(torso,'Belt',[0,hips+.06,0],[bodyW*1.6,.105,bodyD*1.78],trim,.05);
 box(torso,'Buckle',[0,hips+.06,bodyD*.92],[.13,.09,.06],accent,.025);
 ell(torso,'Collar',[0,neckY-.045,0],[headX*.68,.095,headZ*.72],trim);
 if(spec.armor){
  for(const s of [-1,1]){
   const plate=box(torso,'Rib plate '+s,[s*bodyW*.70,torsoMid+.01,bodyD*.74],[bodyW*.46,torsoH*.42,.095],accent,.04);plate.rotation.z=-s*.12;
  }
 }
 if(spec.backpack){
  box(torso,'Pack',[0,torsoMid,-bodyD*.94],[bodyW*1.33,torsoH*.75,bodyD*.97],trim,.1);
  box(torso,'Pack panel',[0,torsoMid,-bodyD*1.43],[bodyW*.96,torsoH*.49,.10],accent,.045);
  for(const s of [-1,1])capsule(torso,'Side canister '+s,[s*bodyW*.74,torsoMid-.19,-bodyD*.91],[s*bodyW*.74,torsoMid+.18,-bodyD*.91],.075,soft);
 }
 if(spec.tail&&!robot){
  bend(torso,'Tail',[[0,hipY+.12,-bodyD*.8],[0,hipY+.01,-bodyD-.22],[.07,hipY+.13,-bodyD-.43],[.19,hipY+.32,-bodyD-.55]],.095,soft);
  ell(torso,'Tail tip',[.19,hipY+.32,-bodyD-.55],[.13,.15,.13],accent);
 }
 const head=group(torso,'Head',[0,neckY,0]);const hc=headY*.80;
 if(robot){
  box(head,'HeadShell',[0,hc,0],[headX*2,headY*1.78,headZ*1.95],soft,.13);
  box(head,'Visor housing',[0,hc+.02,headZ*.91],[headX*1.65,headY*1.15,.12],trim,.10);
  box(head,'Visor glass',[0,hc+.02,headZ*1.12],[headX*1.46,headY*.87,.058],black,.075);
  for(const s of [-1,1]){box(head,'Audio module '+s,[s*headX,.65*headY,0],[.12,headY*.83,.29],accent,.05);ell(head,'Bolt '+s,[s*(headX+.061),.65*headY,0],[.036,.10,.10],trim)}
 }else{
  ell(head,'HeadShell',[0,hc,0],[headX,headY,headZ],soft);
  if(animal)ell(head,'Muzzle',[0,hc-headY*.43,headZ*.72],[headX*.61,headY*.38,headZ*.48],suit);
  for(const s of [-1,1]){ell(head,'Side ear '+s,[s*headX*.93,hc-.06,-.015],[headX*.17,headY*.23,headZ*.18],soft)}
 }
 const faceZ=robot?headZ*1.23:headZ*.83,eyeY=hc+headY*.12,eyeX=headX*(animal?.46:.43),eyeR=headX*(animal?.32:robot?.25:.22);
 let eyes=[],brows=[];
 for(const s of [-1,1]){
  const e=group(head,s<0?'EyeL':'EyeR',[s*eyeX,eyeY,faceZ]);
  if(robot){
   box(e,'Signal eye '+s,[0,0,0],[eyeR*1.7,eyeR*.83,.045],ocular,.035);
  }else{
   ell(e,'EyeSocket'+s,[0,0,0],[eyeR*1.12,eyeR*1.31,eyeR*.62],trim);
   ell(e,'Eyeball'+s,[0,0,eyeR*.25],[eyeR,eyeR*1.17,eyeR*.55],white);
   ell(e,'Iris'+s,[0,0,eyeR*.72],[eyeR*.61,eyeR*.68,eyeR*.32],ocular);
   ell(e,'Pupil'+s,[0,0,eyeR*.98],[eyeR*.32,eyeR*.39,eyeR*.17],black);
   ell(e,'Catchlight'+s,[-eyeR*.16,eyeR*.24,eyeR*1.11],[eyeR*.14,eyeR*.16,eyeR*.08],white);
  }
  eyes.push(e);const b=group(head,s<0?'BrowL':'BrowR',[s*eyeX,eyeY+eyeR*1.45,faceZ]);brows.push(b);
  box(b,'Brow '+s,[0,0,0],[eyeR*1.8,.032,.045],robot?accent:trim,.012).rotation.z=s*.07;
 }
 if(!robot)ell(head,'Nose',[0,hc-headY*.21,headZ*(animal?1.13:1.02)],[headX*(animal?.18:.125),headY*.12,headZ*.18],animal?trim:pink);
 const mouth=group(head,'Mouth',[0,hc-headY*.48,headZ*(animal?1.14:robot?1.01:.91)]);
 if(robot){
  for(let i=-1;i<=1;i++)box(mouth,'Mouth vent '+i,[i*.08,0,.03],[.053,.033,.026],accent,.012);
 }else bend(mouth,'Smile',[[-headX*.25,.015,0],[-headX*.12,-.027,.018],[0,-.038,.026],[headX*.12,-.027,.018],[headX*.25,.015,0]],.013,trim);
 const wear=spec.headwear;
 if(wear==='hair'){
  ell(head,'Hair cap',[0,hc+headY*.50,-headZ*.09],[headX*1.03,headY*.58,headZ*1.02],trim);
  for(let i=0;i<5;i++){const m=ell(head,'Hair lock '+i,[(i-2)*headX*.25,hc+headY*.88-Math.abs(i-2)*headY*.09,headZ*.24],[headX*.23,headY*.30,headZ*.66],trim);m.rotation.z=(i-2)*.24}
 }else if(wear==='helmet'){
  ell(head,'Helmet shell',[0,hc+headY*.39,-headZ*.08],[headX*1.10,headY*.72,headZ*1.04],suit);
  for(const s of [-1,1])ell(head,'Helmet pad '+s,[s*headX*.91,hc-.01,0],[headX*.21,headY*.44,headZ*.73],accent);
  box(head,'Helmet crest',[0,hc+headY*.95,0],[headX*.34,.075,headZ*1.3],accent,.035);
 }else if(wear==='antenna'){
  capsule(head,'Antenna stem',[headX*.30,hc+headY*.78,0],[headX*.36,hc+headY*1.55,0],.035,trim);
  ell(head,'Antenna tip',[headX*.36,hc+headY*1.55,0],[.07,.07,.07],ocular);
 }else if(wear==='horns'){
  for(const s of [-1,1]){cone(head,'Horn '+s,[s*headX*.54,hc+headY*1.05,0],headX*.22,headY*.83,accent,-s*.35)}
 }else if(wear==='ears'){
  for(const s of [-1,1]){
   ell(head,'Long ear '+s,[s*headX*.78,hc+headY*.74,-.025],[headX*.29,headY*.77,headZ*.26],soft).rotation.z=-s*.49;
   ell(head,'Ear inset '+s,[s*headX*.84,hc+headY*.77,headZ*.12],[headX*.15,headY*.48,headZ*.13],pink).rotation.z=-s*.49;
  }
 }
 const upperArm=(animal?.25:.32)*spec.arms,lowerArm=(animal?.225:.29)*spec.arms,armR=(animal?.125:robot?.10:.093)*Math.sqrt(spec.body),legR=(animal?.14:robot?.125:.112)*Math.sqrt(spec.body);
 for(const s of [-1,1]){
  const suffix=s<0?'L':'R',a=group(torso,'Arm'+suffix,[s*(bodyW*.88),shoulderY,0]);a.rotation.z=s*.15;
  ell(a,'Shoulder joint '+s,[0,0,0],[armR*1.30,armR*1.30,armR*1.30],trim);
  if(robot)box(a,'UpperArm'+s,[s*.025,-upperArm*.47,0],[armR*1.9,upperArm*.91,armR*1.85],suit,.05);
  else capsule(a,'UpperArm'+s,[0,0,0],[s*.035,-upperArm,0],armR,animal?soft:suit);
  if(spec.armor)box(a,'Shoulder armor '+s,[s*armR*.48,-.045,.012],[armR*2.35,.17,armR*2.1],accent,.06);
  const el=group(a,'Elbow'+suffix,[s*.035,-upperArm,0]);ell(el,'Elbow joint '+s,[0,0,0],[armR,armR,armR],trim);
  if(robot)box(el,'Forearm'+s,[0,-lowerArm*.44,0],[armR*1.9,lowerArm*.86,armR*1.9],soft,.045);
  else capsule(el,'Forearm'+s,[0,0,0],[s*.025,-lowerArm,0],armR*.92,animal?soft:suit);
  box(el,'Cuff'+s,[0,-lowerArm*.78,0],[armR*1.9,.075,armR*1.8],accent,.03);
  const handY=-lowerArm-.07;
  if(robot)box(el,'Paw'+s,[s*.025,handY,.016],[armR*1.65,.17,armR*1.55],trim,.045);
  else ell(el,'Paw'+s,[s*.025,handY,.016],[armR*1.04,.105,armR*.91],animal?accent:soft);
  for(let k=0;k<3;k++)ell(el,'Finger'+s+k,[s*.025+(k-1)*armR*.50,handY-.065,.08],[armR*.27,.055,.038],robot?accent:animal?trim:soft);
  const l=group(torso,'Leg'+suffix,[s*bodyW*.46,hipY,0]);
  ell(l,'Hip joint '+s,[0,0,0],[legR*1.1,legR*1.1,legR*1.1],trim);
  if(robot)box(l,'Thigh'+s,[0,-upperLeg*.48,0],[legR*2.1,upperLeg*.88,legR*1.95],suit,.06);
  else capsule(l,'Thigh'+s,[0,0,0],[0,-upperLeg,0],legR,animal?soft:suit);
  const knee=group(l,'Knee'+suffix,[0,-upperLeg,0]);ell(knee,'Knee joint '+s,[0,0,0],[legR,legR,legR],trim);
  if(robot)box(knee,'Shin'+s,[0,-lowerLeg*.45,0],[legR*2,lowerLeg*.90,legR*2],soft,.055);
  else capsule(knee,'Shin'+s,[0,0,0],[0,-lowerLeg,0],legR*.86,animal?soft:suit);
  if(spec.armor)box(knee,'Knee pad '+s,[0,-.035,legR*.81],[legR*1.65,.13,.09],accent,.04);
  const fY=-lowerLeg-.02,footW=legR*2.10,footD=animal?.32:.31;
  box(knee,'Foot'+s,[0,fY,.061],[footW,footR*1.72,footD],trim,.055);
  box(knee,'Toe'+s,[0,fY+.035,.153],[footW*.93,footR*1.30,footD*.51],accent,.045);
 }

 // Distinct model parts follow their parent joints throughout all animations.
 switch(spec.type){
 case 'astronaut': {
  // A sealed helmet around the existing face, not just a palette swap.
  const visor=mat('Astronaut / tinted glass',spec.eye,.16,.57);
  ell(head,'Pressure visor',[0,hc+.015,headZ*.72],[headX*.91,headY*.77,headZ*.61],visor);
  ell(head,'Helmet pressure ring',[0,.035,0],[headX*.99,.09,headZ*.97],accent);
  for(const s of [-1,1]){capsule(torso,'Oxygen tank '+s,[s*bodyW*.77,torsoMid-.24,-bodyD*1.3],[s*bodyW*.77,torsoMid+.27,-bodyD*1.3],.09,soft);bend(torso,'Air hose '+s,[[s*bodyW*.8,torsoMid+.22,-bodyD*1.3],[s*bodyW,torsoMid+.26,0],[s*bodyW*.63,neckY-.02,bodyD*.65]],.032,trim)}
  break;
 }
 case 'knight': {
  box(head,'Steel visor',[0,hc+.01,headZ*.92],[headX*1.86,headY*1.34,.16],suit,.075);
  for(let i=0;i<5;i++)box(head,'Visor slit '+i,[(i-2)*headX*.28,hc+.06,headZ*1.20],[headX*.17,.045,.035],black,.009);
  for(const s of [-1,1]){const a=torso.getObjectByName(s<0?'ArmL':'ArmR');ell(a,'Steel pauldron '+s,[s*.04,-.04,0],[armR*1.62,.15,armR*1.5],suit);for(let i=0;i<3;i++)box(torso,'Lamellar plate '+s+i,[s*bodyW*.43,hipY+.14+i*.10,bodyD*.93],[bodyW*.82,.095,.07],suit,.021)}
  box(torso,'Heraldic plate',[0,torsoMid+.12,bodyD*1.06],[bodyW*.64,.30,.075],accent,.035);
  break;
 }
 case 'mage': {
  const hat=new T.Mesh(new T.CylinderGeometry(headX*.39,headX*.76,headY*1.24,32),suit);hat.name='Wizard hat';hat.position.set(0,hc+headY*1.17,0);hat.rotation.z=-.13;head.add(hat);
  ell(head,'Hat brim',[0,hc+headY*.65,0],[headX*1.44,.048,headZ*1.46],accent);
  const brim=new T.Mesh(new T.CylinderGeometry(headX*.36,headX*.49,.10,32),trim);brim.position.set(-.03,hc+headY*.95,0);head.add(brim);
  const robe=new T.Mesh(new T.CylinderGeometry(bodyW*.69,bodyW*1.25,torsoH*.38,32,1,true),suit);robe.name='Robe hem';robe.position.y=hipY+.08;torso.add(robe);
  ell(torso,'Medallion',[0,torsoMid+.17,bodyD*1.03],[.09,.12,.038],accent);
  break;
 }
 case 'elf': {
  for(const s of [-1,1]){const ear=cone(head,'Pointed ear '+s,[s*headX*1.04,hc+.14,-.018],headX*.22,headY*.83,soft,-s*.85);ear.rotation.x=-.14;ell(torso,'Leaf brooch '+s,[s*bodyW*.46,torsoMid+.17,bodyD*.96],[.055,.15,.035],accent).rotation.z=s*.48}
  break;
 }
 case 'orc': {
  for(const s of [-1,1]){cone(head,'Tusk '+s,[s*headX*.28,hc-headY*.35,headZ*1.06],headX*.14,headY*.52,white,-s*.24);ell(torso,'Leather shoulder '+s,[s*bodyW*.79,shoulderY,0],[.17,.13,.20],accent)}
  break;
 }
 case 'alien': {
  ell(head,'Cranium crest',[0,hc+headY*.49,-headZ*.21],[headX*.74,headY*.73,headZ*.78],soft);
  const glow=mat('Bioluminescence',spec.accent,.35,.15);glow.emissive.set(spec.accent);glow.emissiveIntensity=.7;
  for(const s of [-1,1])for(let i=0;i<3;i++)ell(head,'Luminous cheek '+s+i,[s*headX*(.5+i*.12),hc-headY*(.37+i*.08),headZ*.89],[.025,.035,.025],glow);
  ell(torso,'Bioluminescent core',[0,torsoMid+.1,bodyD*1.06],[.12,.16,.025],glow);break;
 }
 case 'android': {
  for(const s of [-1,1]){box(head,'Face panel '+s,[s*headX*.53,hc-.07,headZ*.91],[.09,headY*.7,.06],accent,.024);const a=torso.getObjectByName(s<0?'ElbowL':'ElbowR');box(a,'Forearm light '+s,[0,-lowerArm*.44,armR*.99],[.034,lowerArm*.54,.035],ocular,.013);}
  box(torso,'Central light strip',[0,torsoMid+.055,bodyD*1.49],[.028,torsoH*.48,.035],ocular,.01);break;
 }
 case 'beast': {
  ell(head,'Wolf muzzle',[0,hc-headY*.37,headZ*1.02],[headX*.53,headY*.29,headZ*.64],suit);
  ell(head,'Wolf nose',[0,hc-headY*.27,headZ*1.61],[headX*.25,headY*.15,.06],black);
  for(const s of [-1,1]){cone(head,'Pointed ear '+s,[s*headX*.65,hc+headY*.86,0],headX*.25,headY*.78,soft,-s*.22);for(let i=0;i<4;i++){const m=ell(head,'Mane '+s+i,[s*headX*(.76-i*.1),hc-headY*(.21+i*.13),-headZ*.12],[.10,.17,.19],pink);m.rotation.z=s*.28}}
  break;
 }
 }

 const radii={hips:Math.max(bodyW*.85,bodyD),head:Math.max(headX,headY,headZ)*.90};
 for(const s of ['L','R'])Object.assign(radii,{['arm'+s]:armR,['elbow'+s]:armR*.92,['hand'+s]:armR,['leg'+s]:legR,['knee'+s]:legR*.89,['foot'+s]:footR});
 root.userData.characterRig={radii,hipY,torsoMid,bodyD,bodyRadius:Math.max(bodyD,bodyW*.85),headCenter:[0,hc,0],face:[0,hc-headY*.18,headZ*.96],crest:[0,hc+headY*.79,0],headRadius:Math.max(headX,headY,headZ)*.92};
 root.updateMatrixWorld(true);
 return {root,parts:{eyes,brows,mouth,browRest:brows.map(b=>b.position.y)},spec};
}

export const BUILDING_PRESETS={
 cottage:{name:'Birch Cottage',label:'Частный дом',description:'Двускатная крыша, крыльцо, ставни, труба.',width:8,depth:6,levels:1,wall:'#d7b79a',roof:'#8e4d3e',trim:'#ebe0cc',glass:'#799eaf'},
 apartment:{name:'Park Residence',label:'Жилой дом',description:'Повторяемые этажи, балконы и входная группа.',width:12,depth:9,levels:4,wall:'#cec5b3',roof:'#6a6e74',trim:'#a18e78',glass:'#6b98b7'},
 tower:{name:'Horizon Tower',label:'Небоскрёб',description:'Стеклянный фасад, вертикальные рёбра, техническая крыша.',width:10,depth:10,levels:9,wall:'#536b7d',roof:'#34404d',trim:'#c9d4db',glass:'#7fc3d6'},
 warehouse:{name:'Depot 04',label:'Склад / ангар',description:'Широкий промышленный корпус, ворота и вентиляция.',width:16,depth:12,levels:1,wall:'#9ba1a0',roof:'#4b6269',trim:'#e2b55a',glass:'#9cbec9'},
 castle:{name:'Stonekeep',label:'Средневековый замок',description:'Каменный донжон, четыре башни, зубчатые парапеты.',width:14,depth:12,levels:3,wall:'#a0a09b',roof:'#566772',trim:'#c4b8a1',glass:'#5a625f'},
 greenhouse:{name:'Botanic Lab',label:'Теплица',description:'Стеклянная арочная кровля и грядки внутри.',width:9,depth:14,levels:1,wall:'#668b6f',roof:'#b3d6d5',trim:'#526a62',glass:'#9fcbc7'},
 habitat:{name:'Aurora Habitat',label:'Космическая база',description:'Модульная станция, шлюз, солнечные панели и купол.',width:12,depth:8,levels:1,wall:'#dad8c9',roof:'#719da9',trim:'#375d63',glass:'#76c6d3'},
 shop:{name:'Corner Café',label:'Магазин / кафе',description:'Витрины, козырёк, вывеска и верхние окна.',width:9,depth:7,levels:2,wall:'#e0bd8e',roof:'#674d45',trim:'#bd795a',glass:'#8cc1ce'}
};
export function normalizeBuilding(input={}){
 const type=Object.hasOwn(BUILDING_PRESETS,input.type)?input.type:'cottage',p=BUILDING_PRESETS[type];
 const name=typeof input.name==='string'?input.name.trim().slice(0,48):p.name;
 const s={type,name:name||p.name,width:clamp(input.width,p.width,4,24),depth:clamp(input.depth,p.depth,4,24),levels:type==='greenhouse'?1:Math.round(clamp(input.levels,p.levels,1,12)),detail:typeof input.detail==='boolean'?input.detail:true};
 for(const k of ['wall','roof','trim','glass'])s[k]=hex(input[k],p[k]);return s;
}
export function buildBuildingGeometry(input){
 const spec=normalizeBuilding(input),{type,width:w,depth:d,levels:n,detail}=spec;
 const root=new T.Group();root.name=spec.name;root.userData.buildingSpec=spec;
 const material=(name,color,roughness=.7,metalness=0,extra={})=>new T.MeshStandardMaterial({name,color,roughness,metalness,...extra});
 const wall=material('Walls',spec.wall),roof=material('Roof',spec.roof,.58,.12),trim=material('Frames / trim',spec.trim,.55,.12),gl=material('Windows',spec.glass,.22,.35),door=material('Doors',new T.Color(spec.trim).multiplyScalar(.62),.65),base=material('Foundation',0x757b7a),dark=material('Recesses',0x26373e,.82),metal=material('Service hardware',0x87989c,.48,.48);
 const mesh=(name,g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.name=name;a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;root.add(a);return a;};
 const box=(name,x,y,z,a,b,c,m)=>mesh(name,new T.BoxGeometry(a,b,c),m,x,y,z);
 const cylinder=(name,x,y,z,r,h,m,r2=r)=>mesh(name,new T.CylinderGeometry(r2,r,h,32),m,x,y,z);
 const sphere=(name,x,y,z,r,m,sx=1,sy=1,sz=1)=>{const a=mesh(name,new T.SphereGeometry(r,24,16),m,x,y,z);a.scale.set(sx,sy,sz);return a;};
 const beam=(name,a,b,size,m)=>{const pa=new T.Vector3(...a),pb=new T.Vector3(...b),v=pb.clone().sub(pa),c=pa.clone().add(pb).multiplyScalar(.5),o=box(name,c.x,c.y,c.z,size,v.length(),size,m);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
 const foundation=.24,story=type==='warehouse'?4.4:type==='castle'?3.5:2.9,h=n*story,top=foundation+h;
 box('Foundation',0,foundation/2,0,w+.30,foundation,d+.30,base);
 // Windows have recessed frames, glass surfaces and optional mullions.
 const window=(side,u,y,ww,hh,balcony=false)=>{
  const front=side===0||side===2,s=side===0||side===1?1:-1,z=front?s*(d/2+.065):u,x=front?u:s*(w/2+.065);
  const a=box('Window frame',x,y,z,front?ww+.14:.14,hh+.14,front?.14:ww+.14,trim);
  box('Window glass',x+(front?0:s*.081),y,z+(front?s*.081:0),front?ww:.05,hh,front?.05:ww,gl);
  if(detail)box('Mullion',x+(front?0:s*.114),y,z+(front?s*.114:0),front?.045:.055,hh,front?.055:.045,trim);
  if(balcony){box('Balcony slab',x+(front?0:s*.49),y-hh*.66,z+(front?s*.49:0),front?ww+.55:.90,.14,front?.9:ww+.55,base);box('Balcony rail',x+(front?0:s*.90),y-hh*.66+.48,z+(front?s*.90:0),front?ww+.55:.06,.055,front?.06:ww+.55,metal);for(const off of [-.42,0,.42])box('Balcony post',x+(front?off*ww:s*.90),y-hh*.66+.24,z+(front?s*.90:off*ww),.045,.48,.045,metal);}
 };
 const entry=(wide=1.3,height=2.15)=>{wide=Math.min(w*.75,wide);height=Math.min(h*.89,height);box('Entry frame',0,foundation+height/2,d/2+.055,wide+.16,height+.14,.20,trim);box('Entry',0,foundation+height/2,d/2+.18,wide,height,.09,door);if(detail)box('Handle',wide*.33,foundation+height*.48,d/2+.24,.055,.12,.08,metal);};
 const flatRoof=()=>{box('Roof slab',0,top+.13,0,w+.28,.26,d+.28,roof);if(detail){box('Mechanical housing',w*.22,top+.55,-d*.22,w*.25,.75,d*.22,metal);for(const x of [-w*.40,w*.40])box('Parapet',x,top+.43,0,.15,.55,d+.2,trim);}};
 const gable=(rise=Math.min(w,d)*.25)=>{
  const shape=new T.Shape();shape.moveTo(-w/2-.28,0);shape.lineTo(0,rise);shape.lineTo(w/2+.28,0);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:d+.56,bevelEnabled:false});mesh('Gable roof',g,roof,0,top,-d/2-.28);
  if(detail){for(const z of [-d/2-.30,d/2+.30])for(const x of [-1,1])beam('Roof fascia',[x*(w/2+.31),top,z],[0,top+rise,z],.12,trim);box('Chimney',w*.24,top+rise*.65,-d*.22,.57,rise*.92,.66,base);}
 };
 if(type==='greenhouse'){
  const glass=material('Glazed canopy',spec.glass,.17,.10,{transparent:true,opacity:.37,side:T.DoubleSide,depthWrite:false});
  const height=Math.max(2.4,h*.58),radius=w/2;
  for(const x of [-w/2,w/2])box('Glazed side',x,foundation+height/2,0,.08,height,d,glass);
  for(const z of [-d/2,d/2])box('Glazed end',0,foundation+height/2,z,w,height,.08,glass);
  const positions=[],indices=[];for(let i=0;i<=32;i++){const a=i*Math.PI/32;for(const z of [-d/2,d/2])positions.push(radius*Math.cos(a),radius*Math.sin(a),z);if(i<32){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(indices);g.computeVertexNormals();mesh('Arched glazing',g,glass,0,foundation+height,0);
  // Arc coordinates are explicit, ensuring roof ribs meet the side walls.
  const ribs=Math.max(3,Math.round(d/2.5));
  for(let i=0;i<=ribs;i++){const z=-d/2+d*i/ribs;for(const x of [-radius,radius])beam('Frame upright',[x,foundation,z],[x,foundation+height,z],.11,trim);for(let j=0;j<20;j++){const a=j*Math.PI/20,b=(j+1)*Math.PI/20;beam('Roof rib',[radius*Math.cos(a),foundation+height+radius*Math.sin(a),z],[radius*Math.cos(b),foundation+height+radius*Math.sin(b),z],.09,trim)}}
  const soil=material('Soil',0x634733),leaf=material('Plants',0x649846);
  for(const side of [-1,1]){box('Raised bed',side*w*.25,.42,0,w*.35,.35,d*.77,soil);if(detail)for(let j=0;j<8;j++)sphere('Seedling',side*w*.25,.78,(j-3.5)*d*.095,.27,leaf,1,.65,1);}
  entry(1.4,2.1);
 }else if(type==='habitat'){
  const r=Math.min(w*.23,d*.36),length=d*.72;
  for(const s of [-1,1]){
   const x=s*w*.23,y=foundation+r;let pod=cylinder('Pressure module',x,y,0,r,length,wall);pod.rotation.x=Math.PI/2;
   for(const z of [-length/2,length/2])sphere('End cap',x,y,z,r,wall,1,1,.42);
   for(const z of [-length*.29,length*.29]){const band=cylinder('Hull band',x,y,z,r*1.03,.15,trim);band.rotation.x=Math.PI/2}
   box('Module foot',x,foundation+.16,0,r*1.3,.32,length*.80,metal);
  }
  box('Connecting airlock',0,foundation+r*.9,d*.17,w*.46,r*1.6,d*.46,trim);
  box('Pressure door',0,foundation+r*.9,d*.40,w*.16,r*1.4,.15,door);
  sphere('Observation dome',0,foundation+r*1.75,-d*.13,r*.72,gl,1,.55,1);
  if(detail){const solar=material('Solar cells',0x274665,.24,.52);for(const s of [-1,1]){box('Solar mounting',s*w*.34,foundation+r*2.15,-d*.10,.15,r*.7,.15,metal);const y=foundation+r*2.48;for(let i=0;i<4;i++)box('Solar cell '+i,s*w*.34,y,(i-1.5)*d*.13,w*.25,.08,d*.12,solar)}beam('Antenna',[0,foundation+r*1.9,-d*.24],[0,foundation+r*3.0,-d*.24],.10,metal);}
  // Additional storeys form stacked connecting service modules.
  for(let i=1;i<n;i++){const y=foundation+r*2.6+(i-.5)*story;box('Service module '+i,0,y,0,w*.45,story*.94,d*.48,wall);box('Service window '+i,0,y,d*.25,w*.30,story*.36,.08,gl);}
 }else{
  box('Main structure',0,foundation+h/2,0,w,h,d,wall);
  if(type==='cottage'){gable();entry();if(detail){box('Porch',0,.12,d/2+.60,2.2,.24,1.3,base);box('Porch canopy',0,foundation+2.35,d/2+.52,2.4,.16,1.24,roof);for(const s of [-1,1])box('Porch column',s*.99,1.24,d/2+1.01,.14,2.25,.14,trim);}}
  else if(type==='warehouse'){gable(Math.min(w,d)*.13);entry(w*.45,Math.min(3.2,h*.75));if(detail)for(let i=0;i<7;i++)box('Door rib',0,foundation+.3+i*.35,d/2+.25,w*.45,.055,.05,metal);}
  else if(type==='castle'){
   box('Keep roof',0,top+.12,0,w+.2,.24,d+.2,roof);entry(2.5,2.8);
   const r=Math.min(w,d)*.15,th=h+Math.min(2.5,h*.25);
   for(const x of [-w/2+r*.45,w/2-r*.45])for(const z of [-d/2+r*.45,d/2-r*.45]){
    cylinder('Corner tower',x,foundation+th/2,z,r,th,wall);cylinder('Tower crown',x,foundation+th+.12,z,r*1.12,.24,trim);
    for(let i=0;i<8;i++){const a=i*Math.PI/4;box('Battlement',x+Math.cos(a)*r*.9,foundation+th+.44,z+Math.sin(a)*r*.9,r*.42,.65,r*.42,wall).rotation.y=-a;}
   }
   for(const side of [-1,1])for(let i=0;i<Math.max(3,Math.round(w/1.5));i++)box('Keep battlement',-w*.45+i*w*.9/(Math.max(3,Math.round(w/1.5))-1),top+.42,side*(d/2-.10),.65,.6,.35,trim);
  }else{flatRoof();entry(type==='tower'?2.4:1.55);if(type==='shop'){for(const s of [-1,1]){box('Shopfront frame',s*w*.28,foundation+1.48,d/2+.11,w*.36,2.2,.17,trim);box('Display glazing',s*w*.28,foundation+1.48,d/2+.22,w*.32,1.96,.07,gl);}box('Signboard',0,foundation+2.68,d/2+.17,w*.76,.38,.16,trim);box('Awning',0,foundation+2.34,d/2+.62,w*.9,.12,1.22,roof).rotation.x=.12;}}
  for(let level=0;level<n;level++){
   const y=foundation+(level+.58)*story;if(detail&&(type==='apartment'||type==='tower'))box('Floor band',0,foundation+(level+1)*story-.12,0,w+.12,.14,d+.12,trim);
   for(let side=0;side<4;side++){const span=side%2?d:w,count=type==='castle'?Math.max(2,Math.floor(span/3.3)):Math.min(8,Math.max(2,Math.floor(span/(type==='tower'?1.6:2.5)))),step=span/(count+1);
    for(let i=0;i<count;i++){const u=(i+1)*step-span/2;if(side===0&&level===0&&(type==='shop'||Math.abs(u)<(type==='warehouse'?w*.27:type==='castle'?1.8:1.15)))continue;
     window(side,u,y,type==='castle'?.38:Math.min(step*.64,type==='tower'?1.4:1.22),type==='warehouse'?.65:type==='tower'?story*.78:1.20,detail&&type==='apartment'&&side===0&&level>0&&i%2===0);
    }
   }
  }
  if(detail&&type==='tower')for(const s of [-1,1])for(const z of [-d*.47,d*.47])box('Vertical facade rib',s*w*.495,foundation+h/2,z,.19,h,.19,trim);
 }
 root.updateMatrixWorld(true);return{root,spec};
}

