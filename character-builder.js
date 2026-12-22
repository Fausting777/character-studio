
import * as T from 'three';
export const CHARACTER_PRESETS={
 scout:{name:'NOVA',type:'scout',skin:'#e0aa81',primary:'#334d59',accent:'#47c8be',trim:'#18282f',eye:'#84c8d6',headwear:'hair',backpack:true,armor:true,tail:false,height:1,body:1,head:1,arms:1,legs:1},
 robot:{name:'ATLAS',type:'robot',skin:'#c8d1d1',primary:'#e0e5df',accent:'#d87f39',trim:'#29363f',eye:'#64e5ff',headwear:'antenna',backpack:true,armor:true,tail:false,height:1.04,body:1.12,head:.93,arms:1.08,legs:1.06},
 creature:{name:'KIKO',type:'creature',skin:'#c9ae76',primary:'#4d9d89',accent:'#e8ab57',trim:'#303842',eye:'#74b6bf',headwear:'ears',backpack:false,armor:false,tail:true,height:.91,body:1,head:1.12,arms:.93,legs:.85}
};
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
 const spec=normalizeSpec(input),robot=spec.type==='robot',animal=spec.type==='creature';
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
 const radii={hips:Math.max(bodyW*.85,bodyD),head:Math.max(headX,headY,headZ)*.90};
 for(const s of ['L','R'])Object.assign(radii,{['arm'+s]:armR,['elbow'+s]:armR*.92,['hand'+s]:armR,['leg'+s]:legR,['knee'+s]:legR*.89,['foot'+s]:footR});
 root.userData.characterRig={radii,hipY,torsoMid,bodyD,bodyRadius:Math.max(bodyD,bodyW*.85),headCenter:[0,hc,0],face:[0,hc-headY*.18,headZ*.96],crest:[0,hc+headY*.79,0],headRadius:Math.max(headX,headY,headZ)*.92};
 root.updateMatrixWorld(true);
 return {root,parts:{eyes,brows,mouth,browRest:brows.map(b=>b.position.y)},spec};
}
