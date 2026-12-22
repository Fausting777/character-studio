import {PROP_CATEGORIES,PROP_PRESETS,normalizeProp,buildPropGeometry} from './prop-builder.js?v=0.16.0';
import {CHARACTER_PRESETS,CHARACTER_LABELS,CHARACTER_DESCRIPTIONS,normalizeSpec,buildCharacterGeometry,BUILDING_PRESETS,normalizeBuilding,buildBuildingGeometry} from './character-builder.js?v=0.8.0';
import * as T from 'three';
import {TransformControls} from 'three/addons/controls/TransformControls.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=id=>document.getElementById(id);
const view=$('viewport'), status=$('status');
function msg(s,err=false){status.textContent=s;status.classList.toggle('error',err)}
const scene=new T.Scene();scene.background=new T.Color('#60686c');
// Reduced CPU preview when the browser cannot create a WebGL context.
class SoftwarePreview {
 constructor(){this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d');this.ratio=1;this.width=1;this.height=1;this.toneMappingExposure=1.1;this.proxies=new WeakMap();this.last=0;this.shadowMap={};}
 setPixelRatio(r){this.ratio=Math.min(r,1.35)}
 setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.max(1,w*this.ratio);this.domElement.height=Math.max(1,h*this.ratio)}
 setAnimationLoop(fn){const loop=t=>{requestAnimationFrame(loop);if(t-this.last>45){this.last=t;fn()}};requestAnimationFrame(loop)}
 proxy(g){if(this.proxies.has(g))return this.proxies.get(g);const p=g.parameters||{};let low=g;
 switch(g.type){case 'SphereGeometry':low=new T.SphereGeometry(p.radius,14,9);break;case 'CapsuleGeometry':low=new T.CapsuleGeometry(p.radius,p.length,4,10);break;case 'ConeGeometry':low=new T.ConeGeometry(p.radius,p.height,16);break;case 'TubeGeometry':low=new T.TubeGeometry(p.path,12,p.radius,5,p.closed);break}
 this.proxies.set(g,low);return low}
 render(s,c){
  if(!this.ctx)return;const ctx=this.ctx,W=this.domElement.width,H=this.domElement.height;ctx.clearRect(0,0,W,H);const bg=s.background?.isColor?s.background:new T.Color('#60686c');ctx.fillStyle=bg.getStyle();ctx.fillRect(0,0,W,H);const grad=ctx.createRadialGradient(W*.5,H*.40,0,W*.5,H*.45,Math.max(W,H)*.65);grad.addColorStop(0,'rgba(255,255,255,.17)');grad.addColorStop(1,'rgba(0,0,0,.24)');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  if(!model)return;s.updateMatrixWorld(true);c.updateMatrixWorld(true);const faces=[],world=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),normal=new T.Vector3(),light=new T.Vector3(.5,1,.6).normalize(),eye=new T.Vector3();c.getWorldPosition(eye);
  const ground=new T.Vector3(0,0,0).project(c);if(Number.isFinite(ground.x)){const x=(ground.x+1)*W/2,y=(1-ground.y)*H/2;ctx.save();ctx.translate(x,y);ctx.scale(1,.26);const rad=Math.min(W,H)*.24;const shade=ctx.createRadialGradient(0,0,0,0,0,rad);shade.addColorStop(0,'rgba(0,0,0,.25)');shade.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=shade;ctx.fillRect(-rad,-rad,rad*2,rad*2);ctx.restore()}
  if(grid.visible){ctx.strokeStyle='rgba(215,220,220,.25)';ctx.lineWidth=1;for(let i=-5;i<=5;i++){for(const pair of [[[i,0,-5],[i,0,5]],[[-5,0,i],[5,0,i]]]){let a=new T.Vector3(...pair[0]).project(c),b=new T.Vector3(...pair[1]).project(c);if(a.z>1||b.z>1)continue;ctx.beginPath();ctx.moveTo((a.x+1)*W/2,(1-a.y)*H/2);ctx.lineTo((b.x+1)*W/2,(1-b.y)*H/2);ctx.stroke()}}}
  let total=0;model.traverse(o=>{if(o.isMesh&&o.visible){let g=this.proxy(o.geometry);total+=(g.index?.count||g.attributes.position.count)/3}});const skip=Math.max(1,Math.ceil(total/20000));
  model.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=this.proxy(o.geometry),p=g.attributes.position,idx=g.index,pts=[],worldPts=[],nm=new T.Matrix3().getNormalMatrix(o.matrixWorld);const ns=g.attributes.normal;for(let i=0;i<p.count;i++){world.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);worldPts.push(world.clone());pts.push(world.clone().project(c))}let material=Array.isArray(o.material)?o.material[0]:o.material;const color=material?.color||new T.Color('#a9a9a9');const N=idx?.count||p.count;
   for(let i=0;i+2<N;i+=3*skip){const a=idx?idx.getX(i):i,b=idx?idx.getX(i+1):i+1,d=idx?idx.getX(i+2):i+2;const A=pts[a],B=pts[b],D=pts[d];if(!A||!B||!D||Math.min(A.z,B.z,D.z)>1)continue;v1.subVectors(worldPts[b],worldPts[a]);v2.subVectors(worldPts[d],worldPts[a]);normal.crossVectors(v1,v2).normalize();if(normal.dot(v1.subVectors(eye,worldPts[a]))<0&&material?.side!==T.DoubleSide)continue;
     if(ns){normal.fromBufferAttribute(ns,a).add(v1.fromBufferAttribute(ns,b)).add(v2.fromBufferAttribute(ns,d)).applyMatrix3(nm).normalize()}
     let intensity=(.4+.68*Math.max(0,normal.dot(light)))*Math.min(1.4,this.toneMappingExposure);let rgb=color.clone().multiplyScalar(intensity).getStyle();faces.push({z:(A.z+B.z+D.z)/3,a:A,b:B,d:D,rgb})}});
  faces.sort((a,b)=>b.z-a.z);const pt=p=>[(p.x+1)*W/2,(1-p.y)*H/2];for(const f of faces){ctx.beginPath();ctx.moveTo(...pt(f.a));ctx.lineTo(...pt(f.b));ctx.lineTo(...pt(f.d));ctx.closePath();ctx.fillStyle=f.rgb;ctx.fill();ctx.strokeStyle=f.rgb;ctx.lineWidth=.65;ctx.stroke()}
  ctx.fillStyle='rgba(25,28,30,.82)';ctx.fillRect(W-151,47,140,21);ctx.fillStyle='#e3d5b8';ctx.font='11px system-ui';ctx.fillText('CPU PREVIEW / WebGL off',W-145,61)
 }
}
let renderer,software=false;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})}catch(err){software=true;renderer=new SoftwarePreview()}
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;view.append(renderer.domElement);
const camera=new T.PerspectiveCamera(42,1,.05,1000);camera.position.set(3.1,2.4,5.6);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.autoRotateSpeed=.9;controls.target.set(0,1.3,0);
if(!software){const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(room,.05);scene.environment=env.texture;room.dispose();pmrem.dispose();}
const hemi=new T.HemisphereLight(0xfff5e4,0x69757e,2.2);scene.add(hemi);
const key=new T.DirectionalLight(0xffead5,3.8);key.position.set(3,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=4;key.shadow.camera.bottom=-4;key.shadow.bias=-.0002;scene.add(key);
const rim=new T.DirectionalLight(0x99dbff,2.4);rim.position.set(-4,3,-4);scene.add(rim);
const fill=new T.DirectionalLight(0xffffff,.7);fill.position.set(-4,2,2);scene.add(fill);
const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x626969,roughness:.93}));floor.rotation.x=-Math.PI/2;floor.position.y=-.018;floor.receiveShadow=true;scene.add(floor);
const grid=new T.GridHelper(12,24,0x96948a,0x757c7d);grid.visible=false;grid.position.y=.006;scene.add(grid);
const holder=new T.Group();scene.add(holder);
let model=null, mixer=null, action=null, clips=[], materials=[], originals=new Map(), sampleParts=null, isPlaying=true, currentName='milo', frameRadius=3, viewCenter=new T.Vector3(), generation=0, refURL='';
const clock=new T.Clock();
const mat=(name,color,roughness=.55,metalness=0)=>new T.MeshStandardMaterial({name,color,roughness,metalness});
function ell(parent,name,pos,scale,material){const m=new T.Mesh(new T.SphereGeometry(1,28,20),material);m.name=name;m.position.set(...pos);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function group(parent,name,pos){const g=new T.Group();g.name=name;g.position.set(...pos);parent.add(g);return g}
function capsule(parent,name,a,b,r,m){const A=new T.Vector3(...a),B=new T.Vector3(...b),delta=B.clone().sub(A);const p=new T.Mesh(new T.CapsuleGeometry(r,Math.max(.001,delta.length()-2*r),8,16),m);p.name=name;p.position.copy(A.add(B).multiplyScalar(.5));p.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());p.castShadow=true;p.receiveShadow=true;parent.add(p);return p}
function bend(parent,name,points,r,m){const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const p=new T.Mesh(new T.TubeGeometry(c,24,r,8,false),m);p.name=name;p.castShadow=true;parent.add(p);return p}
function buildSample(){
  const root=new T.Group();root.name='MILO';
  const bodyMat=mat('01 / Ivory ceramic',0xe8cda8,.65),belly=mat('02 / Soft cream',0xffe6c6,.82),dark=mat('03 / Graphite',0x2a343a,.48,.2),teal=mat('04 / Jade',0x5cae99,.38,.16),gold=mat('05 / Copper',0xd8a05b,.4,.35),iris=mat('06 / Iris',0x488b9e,.22,.1),black=mat('07 / Pupil',0x0d1721,.08),white=mat('08 / Eye highlights',0xffffff,.2),pink=mat('09 / Peach',0xc68a7b,.68);
  const torso=group(root,'Torso',[0,0,0]);ell(torso,'Body',[0,.97,0],[.54,.72,.44],bodyMat);ell(torso,'Belly',[0,.91,.29],[.38,.49,.21],belly);
  const head=group(torso,'Head',[0,1.65,.018]);ell(head,'HeadShell',[0,.30,0],[.68,.59,.56],bodyMat);ell(head,'Muzzle',[0,.06,.47],[.36,.22,.19],belly);
  // layered, organic ears plus sculpted horns
  for(const s of [-1,1]){
    let ear=ell(head,'Ear'+s,[s*.60,.46,-.03],[.22,.31,.16],bodyMat);ear.rotation.z=-s*.48;
    let inner=ell(head,'EarInset'+s,[s*.64,.46,.075],[.13,.19,.075],pink);inner.rotation.z=-s*.48;
    let horn=new T.Mesh(new T.ConeGeometry(.15,.43,32,1),dark);horn.name='Antenna'+s;horn.position.set(s*.33,.79,-.025);horn.rotation.z=-s*.27;horn.castShadow=true;head.add(horn);
    ell(head,'HornBase'+s,[s*.33,.62,0],[.18,.12,.17],gold);
    ell(head,'Cheek'+s,[s*.35,.035,.43],[.13,.087,.07],pink);
  }
  let eyes=[],brows=[];
  for(const s of [-1,1]){
    const e=group(head,s<0?'EyeL':'EyeR',[s*.248,.27,.46]);
    ell(e,'EyeSocket'+s,[0,0,0],[.19,.224,.13],dark);
    ell(e,'Eyeball'+s,[0,0,.072],[.159,.187,.12],belly);
    ell(e,'Iris'+s,[0,-.005,.161],[.102,.122,.058],iris);
    ell(e,'Pupil'+s,[.008,-.006,.208],[.063,.079,.03],black);
    ell(e,'Catchlight'+s,[-.032,.04,.235],[.028,.034,.015],white);ell(e,'SmallLight'+s,[.037,-.047,.232],[.013,.018,.009],white);
    eyes.push(e);let b=group(head,s<0?'BrowL':'BrowR',[s*.25,.50,.49]);bend(b,'Brow'+s,[[-.105,-.005,0],[0,.034,.02],[.105,-.005,0]],.018,dark);brows.push(b);
  }
  ell(head,'Nose',[0,.067,.655],[.085,.057,.044],dark);const mouth=group(head,'Mouth',[0,-.025,.616]);bend(mouth,'Smile',[[-.116,.022,0],[-.06,-.035,.023],[0,-.05,.031],[.06,-.035,.023],[.116,.022,0]],.015,dark);
  // Independently articulated elbows and knees for visible pose checks.
  for(const s of [-1,1]){
    const suffix=s<0?'L':'R';
    const a=group(torso,'Arm'+suffix,[s*.43,1.27,0]);a.rotation.z=s*.15;
    capsule(a,'UpperArm'+s,[0,0,0],[s*.12,-.22,.02],.13,bodyMat);
    const elbow=group(a,'Elbow'+suffix,[s*.12,-.22,.02]);
    ell(elbow,'ElbowJoint'+s,[0,0,0],[.13,.13,.13],bodyMat);
    capsule(elbow,'Forearm'+s,[0,0,0],[s*.11,-.16,.02],.12,bodyMat);
    ell(elbow,'Cuff'+s,[s*.10,-.13,.02],[.155,.10,.15],gold);
    ell(elbow,'Paw'+s,[s*.13,-.24,.04],[.16,.19,.155],teal);
    for(let i=0;i<3;i++)ell(elbow,'Finger'+s+i,[s*.13+(i-1)*.07,-.35,.12],[.04,.061,.042],dark);
    const l=group(torso,'Leg'+suffix,[s*.22,.43,0]);
    capsule(l,'Thigh'+s,[0,0,0],[0,-.17,0],.15,bodyMat);
    const knee=group(l,'Knee'+suffix,[0,-.17,0]);
    capsule(knee,'Shin'+s,[0,0,0],[0,-.11,.02],.14,bodyMat);
    ell(knee,'Foot'+s,[0,-.14,.13],[.19,.13,.26],dark);
    ell(knee,'Toe'+s,[0,-.12,.29],[.15,.095,.105],teal);
  }
  ell(torso,'Collar',[0,1.57,0],[.38,.10,.35],dark);
  ell(torso,'Badge',[0,1.38,.408],[.105,.10,.04],teal);ell(torso,'BadgeCore',[0,1.38,.448],[.046,.046,.017],gold);
  const backpack=ell(torso,'Pack',[0,1.12,-.36],[.32,.37,.22],teal);ell(torso,'PackStripe',[0,1.12,-.55],[.07,.27,.02],gold);
  // tuft sculpting as small swept geometry rather than a heavy fur system
  for(let i=0;i<5;i++){let p=ell(head,'Tuft'+i,[(i-2)*.10,.77-Math.abs(i-2)*.027,.175],[.085,.19,.095],belly);p.rotation.z=(i-2)*.30}
  return {root,clips:buildMotionClips(root),parts:{eyes,brows,mouth,browRest:brows.map(b=>b.position.y)}};
}
function buildMotionClips(root){
  const torso=root.getObjectByName('Torso');
  // Sample complete joint rotations in quaternion form for real glTF clips.
  // Animations are original in-place demo poses, not mocap or automatic retargeting.
  const joints=['Torso','Head','ArmL','ArmR','ElbowL','ElbowR','LegL','LegR','KneeL','KneeR'].map(n=>root.getObjectByName(n));
  const rest=joints.map(o=>o.rotation.clone()),tau=Math.PI*2;
  const makeClip=(name,duration,pose)=>{
    const frames=Math.ceil(duration*30),times=[],rotations=joints.map(()=>[]),positions=[];
    for(let i=0;i<=frames;i++){
      const u=i/frames, p=pose(u,tau*u), rotationsByName=p.r||{};
      times.push(duration*u);
      joints.forEach((o,j)=>{
        o.rotation.copy(rest[j]);
        const d=rotationsByName[o.name]||[0,0,0];
        o.rotation.x+=d[0]||0;o.rotation.y+=d[1]||0;o.rotation.z+=d[2]||0;
        rotations[j].push(...o.quaternion.toArray());
      });
      torso.position.set(0,p.y||0,0);
      // Keep the lowest foot on or above the floor; jumping adds intentional flight.
      root.updateMatrixWorld(true);
      const feet=['Foot-1','Foot1','Toe-1','Toe1'];
      let lowest=Infinity;
      for(const id of feet){
        const f=root.getObjectByName(id);
        const box=new T.Box3().setFromObject(f);
        lowest=Math.min(lowest,box.min.y);
      }
      torso.position.y-=lowest;
      torso.position.y+=p.air||0;
      positions.push(...torso.position.toArray());
    }
    joints.forEach((o,j)=>o.rotation.copy(rest[j]));torso.position.set(0,0,0);
    return new T.AnimationClip(name,duration,[
      ...joints.map((o,j)=>new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,rotations[j])),
      new T.VectorKeyframeTrack('Torso.position',times,positions)
    ]);
  };
  const gait=(stride,knee,arm,bounce,lean)=>(u,t)=>{
    const w=Math.sin(t),a=Math.max(0,w),b=Math.max(0,-w);
    return {air:bounce*Math.abs(w),r:{
      Torso:[lean,.045*Math.sin(t),.035*Math.cos(t)],Head:[-lean*.7,0,-.025*Math.cos(t)],
      LegL:[-stride*w,0,0],LegR:[stride*w,0,0],KneeL:[knee*a,0,0],KneeR:[knee*b,0,0],
      ArmL:[arm*w,0,0],ArmR:[-arm*w,0,0],ElbowL:[-.35-.5*a,0,0],ElbowR:[-.35-.5*b,0,0]
    }};
  };
  const idle=makeClip('Idle · дыхание',2.4,(u,t)=>({air:.012*(1-Math.cos(t)),r:{Head:[.012*Math.sin(t),0,.025*Math.sin(t)]}}));
  const walk=makeClip('Walk · шаг',1.25,gait(.53,.48,.42,.015,.025));
  const run=makeClip('Run · бег',.76,gait(.85,.96,.78,.075,.105));
  const sprint=makeClip('Sprint · спринт',.56,gait(1.02,1.18,.97,.12,.19));
  const jump=makeClip('Jump · прыжок',1.5,u=>{
    const flight=Math.max(0,Math.min(1,(u-.23)/.51)),air=.62*4*flight*(1-flight);
    const dip=u<.23?Math.sin(Math.PI*u/.23):u>.74?Math.sin(Math.PI*(u-.74)/.26):.18*Math.sin(Math.PI*flight);
    return {air,r:{Torso:[.13*dip,0,0],LegL:[-.64*dip,0,0],LegR:[-.64*dip,0,0],KneeL:[1.15*dip,0,0],KneeR:[1.15*dip,0,0],ArmL:[-1.42*Math.sin(Math.PI*flight)+.4*dip,0,0],ArmR:[-1.42*Math.sin(Math.PI*flight)+.4*dip,0,0],ElbowL:[-.32*dip,0,0],ElbowR:[-.32*dip,0,0]}};
  });
  const crouch=makeClip('Crouch · приседание',2,u=>{
    const d=Math.sin(Math.PI*u)**2;
    return {r:{Torso:[.28*d,0,0],Head:[-.23*d,0,0],LegL:[-.85*d,0,0],LegR:[-.85*d,0,0],KneeL:[1.48*d,0,0],KneeR:[1.48*d,0,0],ArmL:[-.56*d,0,0],ArmR:[-.56*d,0,0]}};
  });
  const strafe=makeClip('Strafe · боковой шаг',1.2,(u,t)=>{
    const w=Math.sin(t);return {air:.025*Math.abs(w),r:{Torso:[.035,0,.07*w],LegL:[-.16*Math.max(0,w),0,-.32-.22*w],LegR:[-.16*Math.max(0,-w),0,.32-.22*w],KneeL:[.35*Math.max(0,w),0,0],KneeR:[.35*Math.max(0,-w),0,0],ArmL:[0,0,-.14-.13*w],ArmR:[0,0,.14-.13*w]}};
  });
  const turn=makeClip('Turn · разворот',1.8,(u,t)=>({air:.025*Math.abs(Math.sin(2*t)),r:{Torso:[0,t,0],LegL:[-.24*Math.sin(2*t),0,0],LegR:[.24*Math.sin(2*t),0,0],KneeL:[.34*Math.max(0,Math.sin(2*t)),0,0],KneeR:[.34*Math.max(0,-Math.sin(2*t)),0,0]}}));
  const wave=makeClip('Wave · приветствие',2.1,(u,t)=>{const a=Math.sin(Math.PI*u)**.7;return {r:{ArmR:[-.15*a,0,a*(1.55+.24*Math.sin(4*t))],ElbowR:[-.38*a,0,.35*a],Head:[0,0,-.09*a]}}});
  const cheer=makeClip('Cheer · радость',1.6,(u,t)=>{const a=Math.sin(Math.PI*u)**2;return {air:.24*a,r:{ArmL:[-.3*a,0,-2.05*a],ArmR:[-.3*a,0,2.05*a],ElbowL:[-.35*a,0,0],ElbowR:[-.35*a,0,0],Head:[-.12*a,0,.08*Math.sin(t)],KneeL:[.28*a,0,0],KneeR:[.28*a,0,0]}}});
  root.updateMatrixWorld(true);
  return [idle,walk,run,sprint,jump,crouch,strafe,turn,wave,cheer];

}


const RIG_ROLES=[
 ['hips','Корпус','Torso',['hips','pelvis']],
 ['head','Голова','Head',['head']],
 ['armL','Плечо L','ArmL',['leftarm','upperarml','lupperarm','leftupperarm','arml']],
 ['elbowL','Предплечье L','ElbowL',['leftforearm','lowerarml','lforearm','leftlowerarm','forearml','elbowleft']],
 ['handL','Кисть L','Paw-1',['lefthand','handl','lhand']],
 ['armR','Плечо R','ArmR',['rightarm','upperarmr','rupperarm','rightupperarm','armr']],
 ['elbowR','Предплечье R','ElbowR',['rightforearm','lowerarmr','rforearm','rightlowerarm','forearmr','elbowright']],
 ['handR','Кисть R','Paw1',['righthand','handr','rhand']],
 ['legL','Бедро L','LegL',['leftupleg','thighl','lthigh','leftupperleg','upperlegl','leftthigh']],
 ['kneeL','Голень L','KneeL',['leftleg','calfl','lcalf','leftlowerleg','lowerlegl','shinl']],
 ['footL','Стопа L','Foot-1',['leftfoot','footl','lfoot']],
 ['legR','Бедро R','LegR',['rightupleg','thighr','rthigh','rightupperleg','upperlegr','rightthigh']],
 ['kneeR','Голень R','KneeR',['rightleg','calfr','rcalf','rightlowerleg','lowerlegr','shinr']],
 ['footR','Стопа R','Foot1',['rightfoot','footr','rfoot']]
];
const RIG_NEXT={hips:'head',armL:'elbowL',elbowL:'handL',armR:'elbowR',elbowR:'handR',legL:'kneeL',kneeL:'footL',legR:'kneeR',kneeR:'footR'};
const RIG_RADII={hips:.43,head:.53,armL:.12,armR:.12,elbowL:.115,elbowR:.115,handL:.15,handR:.15,legL:.14,legR:.14,kneeL:.13,kneeR:.13,footL:.145,footR:.145};
const normalizeBone=s=>s.toLowerCase().split(':').pop().replace(/^mixamorig\d*/,'').replace(/[^a-z0-9]/g,'');
const ancestor=(a,b)=>{for(let p=b?.parent;p;p=p.parent)if(p===a)return true;return false};
function rigValidation(rig){
 if(!rig)return 'Нет модели';
 if(rig.demo)return '';
 const bones=RIG_ROLES.map(([id])=>rig.map[id]);
 if(bones.some(b=>!b))return 'Назначь все 14 ролей костям.';
 if(new Set(bones).size!==bones.length)return 'Каждой роли нужна отдельная кость.';
 const m=rig.map;const wp=n=>n.getWorldPosition(new T.Vector3());const across=wp(m.legR).sub(wp(m.legL)),up=wp(m.armL).add(wp(m.armR)).sub(wp(m.legL)).sub(wp(m.legR));if(across.lengthSq()<1e-10||up.lengthSq()<1e-10||Math.abs(across.clone().normalize().dot(up.clone().normalize()))>.98)return 'Проверь положение правого и левого бедра и плеч.';if(bones.slice(1).some(b=>!ancestor(m.hips,b)))return 'Корпус должен быть родителем (предком) всех назначенных костей.';
 for(const [a,b] of Object.entries(RIG_NEXT))if(!ancestor(m[a],m[b]))return 'Проверь иерархию: '+a+' → '+b;
 for(const [a,b] of Object.entries(RIG_NEXT))if(m[a].getWorldPosition(new T.Vector3()).distanceTo(m[b].getWorldPosition(new T.Vector3()))<.00001)return 'Совпадают позиции суставов '+a+' и '+b;
 return '';
}
function makeRig(root,demo,scale){
 const nodes=[],map={},colliders={};root.traverse(o=>{if(o.isBone||(demo&&RIG_ROLES.some(r=>r[2]===o.name)))nodes.push(o)});
 for(const [id,,name,aliases] of RIG_ROLES){
  map[id]=demo?root.getObjectByName(name):nodes.find(o=>aliases.includes(normalizeBone(o.name)))||null;
  const radius=demo?(root.userData.characterRig?.radii?.[id]||RIG_RADII[id])*scale:({hips:.22,head:.17,handL:.075,handR:.075,footL:.09,footR:.09}[id]||.09);
  colliders[id]={shape:RIG_NEXT[id]?'capsule':'sphere',radius:T.MathUtils.clamp(radius,.02,.8),center:id==='head'?.45:RIG_NEXT[id]?.5:0,length:RIG_NEXT[id]?.8:0};
 }
 return {root,demo,nodes,map,colliders,pose:new Map(nodes.map(o=>[o,o.quaternion.clone()]))};
}
let rigState=null,rigEditing=false,rigOverlay=null;
function refreshRigOption(){
 const select=$('clip');let option=Array.from(select.options).find(o=>o.value==='ragdoll');
 const issue=rigValidation(rigState);
 if(!issue&&!option){option=new Option('Ragdoll · физическое падение','ragdoll');select.append(option)}
 if(issue&&option)option.remove();
 select.disabled=!clips.length&&!!issue;
 $('rig-status').textContent=rigState?.demo?'Готовая шарнирная схема. Размеры коллайдеров применяются в Ragdoll.':issue||'14 ролей назначены. Ragdoll доступен в меню анимаций.';
}
function rigPausePose(){
 if(!rigEditing){
  if(ragdoll)leaveRagdoll();
  if(action)action.stop();action=null;
  setPlaying(false);rigEditing=true;
  $('clip').selectedIndex=-1;
  for(const id of ['timeline','play','rewind','step-back','step-forward','loop','speed'])$(id).disabled=true;
  $('time').textContent='Режим позы';
  $('timeline').value=0;
 }
}
function refreshRigRole(){
 if(!rigState)return;const role=$('rig-role').value,conf=rigState.colliders[role],node=rigState.map[role];
 $('rig-bone').value=node?String(rigState.nodes.indexOf(node)):'';
 $('rig-bone').disabled=rigState.demo||!rigState.nodes.length;
 $('rig-shape').value=conf.shape;$('rig-radius').value=conf.radius;$('rig-center').value=conf.center;$('rig-length').value=conf.length;
 for(const id of ['rig-radius','rig-center','rig-length']){
  $(id).disabled=conf.shape==='none'||(id==='rig-length'&&conf.shape!=='capsule');
  $(id+'-value').textContent=Number($(id).value).toFixed(2);
 }
 const quat=node?.quaternion;const base=node&&rigState.pose.get(node);
 const e=quat&&base?new T.Euler().setFromQuaternion(base.clone().invert().multiply(quat),'XYZ'):new T.Euler();
 for(const ax of ['x','y','z']){$('rig-r'+ax).value=Math.round(T.MathUtils.radToDeg(e[ax]));$('rig-r'+ax+'-value').textContent=$('rig-r'+ax).value+'°';$('rig-r'+ax).disabled=!node}
}
function setRigUI(){
 $('rig-role').replaceChildren(...RIG_ROLES.map(([id,label])=>new Option(label,id)));
 $('rig-bone').replaceChildren(new Option('— не назначена —',''),...rigState.nodes.map((o,i)=>new Option(o.name||'Bone '+(i+1),i)));
 $('rig-role').value='hips';
 $('rig-summary').textContent=rigState.demo?'Шарнирный персонаж из конструктора':rigState.nodes.length?rigState.nodes.length+' костей в модели':'Нет скелета. Импортируй GLB с костями из Blender.';
 $('rig-controls').hidden=!rigState.nodes.length;
 refreshRigRole();refreshRigOption();
}
function editCollider(){
 if(!rigState)return;const conf=rigState.colliders[$('rig-role').value];
 conf.shape=$('rig-shape').value;conf.radius=Number($('rig-radius').value);conf.center=Number($('rig-center').value);conf.length=Number($('rig-length').value);
 // Stop a live simulation before changing its collision volumes.
 if(ragdoll)rigPausePose();
 refreshRigRole();
}
function exportRig(){
 if(!rigState)return;rigPausePose();const mapping={},pose={};
 for(const [id] of RIG_ROLES){const n=rigState.map[id];mapping[id]=n?n.name:null;if(n)pose[id]=n.quaternion.toArray()}
 const data={version:1,model:currentName,units:'preview scene units; model normalized to longest dimension 2.8',mapping,colliders:rigState.colliders,pose};
 download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),currentName.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'-rig.json');
}
function bindRigUI(){
 $('rig-role').onchange=refreshRigRole;
 $('rig-bone').onchange=e=>{if(rigState.demo)return;rigPausePose();rigState.map[$('rig-role').value]=e.target.value===''?null:rigState.nodes[Number(e.target.value)];refreshRigRole();refreshRigOption()};
 $('rig-auto').onclick=()=>{if(!rigState)return;rigPausePose();const updated=makeRig(model,rigState.demo,holder.scale.y);rigState.map=updated.map;refreshRigRole();refreshRigOption()};
 $('rig-shape').onchange=editCollider;for(const id of ['rig-radius','rig-center','rig-length'])$(id).oninput=editCollider;
 for(const ax of ['x','y','z'])$('rig-r'+ax).oninput=()=>{
   const n=rigState?.map[$('rig-role').value];if(!n)return;
   // Capture slider values before stopping a clip.
   const vals=['x','y','z'].map(a=>T.MathUtils.degToRad(Number($('rig-r'+a).value)));
   rigPausePose();n.quaternion.copy(rigState.pose.get(n)).multiply(new T.Quaternion().setFromEuler(new T.Euler(...vals,'XYZ')));model.updateMatrixWorld(true);refreshRigRole();
 };
 $('rig-reset').onclick=()=>{if(!rigState)return;rigPausePose();for(const [n,q] of rigState.pose)n.quaternion.copy(q);model.updateMatrixWorld(true);refreshRigRole()};
 $('rig-export').onclick=exportRig;
 $('rig-import').onclick=()=>$('rig-file').click();
 $('rig-file').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file||file.size>150000||!rigState)return;
  try{
   const data=JSON.parse(await file.text());if(data.version!==1||!data.mapping||!data.colliders)throw Error('Неверный формат');
   const map={},colliders={};
   for(const [id] of RIG_ROLES){
    const c=data.colliders[id];if(!c||!['sphere','capsule','none'].includes(c.shape)||![c.radius,c.center,c.length].every(Number.isFinite))throw Error('Некорректный коллайдер '+id);
    const matches=rigState.nodes.filter(n=>n.name===data.mapping[id]);map[id]=data.mapping[id]==null?null:matches.length===1?matches[0]:null;
    colliders[id]={shape:c.shape,radius:T.MathUtils.clamp(c.radius,.02,.8),center:T.MathUtils.clamp(c.center,0,1),length:T.MathUtils.clamp(c.length,0,1)};
   }
   if(rigState.demo&&RIG_ROLES.some(([id])=>map[id]!==rigState.map[id]))throw Error('Настройки не для этой схемы');
   rigPausePose();rigState.map=map;rigState.colliders=colliders;
   for(const [id] of RIG_ROLES){const n=map[id],q=data.pose?.[id];if(n&&Array.isArray(q)&&q.length===4&&q.every(Number.isFinite)&&q.some(v=>Math.abs(v)>.0001))n.quaternion.fromArray(q).normalize()}
   model.updateMatrixWorld(true);refreshRigRole();refreshRigOption();msg('Настройки скелета и коллайдеров импортированы');
  }catch(err){msg('Ошибка импорта настроек: '+err.message,true)}
 };
 $('rig-panel').addEventListener('toggle',()=>{if($('rig-panel').open)refreshRigRole()});
 rigOverlay=document.createElement('canvas');rigOverlay.setAttribute('aria-hidden','true');rigOverlay.style.pointerEvents='none';rigOverlay.style.display='none';view.append(rigOverlay);
}
// Project actual joint locations and collider geometry onto a separate overlay,
// so it works even in the reduced CPU rendering mode.
function drawRig(){
 if(!rigOverlay)return;
 if(!$('rig-panel').open||!$('rig-show').checked||!rigState){rigOverlay.hidden=true;rigOverlay.style.display='none';return}
 rigOverlay.hidden=false;rigOverlay.style.display='block';const w=view.clientWidth,h=view.clientHeight;
 const d=Math.min(2,window.devicePixelRatio||1);if(rigOverlay.width!==Math.round(w*d)||rigOverlay.height!==Math.round(h*d)){rigOverlay.width=Math.round(w*d);rigOverlay.height=Math.round(h*d)}
 const ctx=rigOverlay.getContext('2d');if(!ctx)return;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
 model.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const project=p=>{const v=p.clone().project(camera);return [(v.x+1)*w/2,(1-v.y)*h/2,v.z]};
 const scale=holder.scale.y;
 const point=o=>o.getWorldPosition(new T.Vector3());
 const segments=ragdoll?.contactSegments||null;
 const visualSegment=(id)=>{
   if(segments?.[id]){const [a,b]=segments[id];return [model.localToWorld(a.p.clone()),model.localToWorld(b.p.clone())]}
   const a=rigState.map[id];if(!a)return null;
   if(rigState.demo&&id==='hips')return [model.localToWorld(new T.Vector3(0,model.userData.characterRig?.hipY??.43,0).applyQuaternion(model.getObjectByName('Torso').quaternion).add(model.getObjectByName('Torso').position)),point(rigState.map.head)];
   if(rigState.demo&&id==='head'){const p=point(a);return [p,a.localToWorld(new T.Vector3(...(model.userData.characterRig?.crest||[0,.64,0])))]}
   if(id==='head'){const p=point(a),up=p.clone().sub(point(rigState.map.hips||a)).normalize();return [p,p.clone().addScaledVector(up,.26)]}
   const b=rigState.map[RIG_NEXT[id]];return [point(a),b?point(b):point(a)];
 };
 const role=$('rig-role').value,drawLine=(a,b,color,width)=>{const A=project(a),B=project(b);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(A[0],A[1]);ctx.lineTo(B[0],B[1]);ctx.stroke()};
 for(const [id] of RIG_ROLES){const ab=visualSegment(id);if(!ab)continue;const [a,b]=ab;drawLine(a,b,id===role?'#fff5b8':'#8de1de',id===role?3:1.5);
  const c=rigState.colliders[id];if(c.shape==='none'||!$('rig-colliders').checked)continue;
  const ts=c.shape==='capsule'?[Math.max(0,c.center-c.length/2),Math.min(1,c.center+c.length/2)]:[c.center];
  const p1=a.clone().lerp(b,ts[0]),p2=a.clone().lerp(b,ts.at(-1)),A=project(p1),B=project(p2);
  const cameraRight=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
  const edge=project(p1.clone().addScaledVector(cameraRight,c.radius)),r=Math.max(2,Math.hypot(edge[0]-A[0],edge[1]-A[1]));
  ctx.save();ctx.strokeStyle=id===role?'rgba(246,219,140,.9)':'rgba(104,222,193,.6)';ctx.lineWidth=1.6;
  ctx.fillStyle=id===role?'rgba(246,219,140,.16)':'rgba(104,222,193,.08)';
  if(c.shape==='capsule'&&Math.hypot(A[0]-B[0],A[1]-B[1])>1){
    const angle=Math.atan2(B[1]-A[1],B[0]-A[0]);ctx.beginPath();ctx.arc(B[0],B[1],r,angle-Math.PI/2,angle+Math.PI/2);ctx.arc(A[0],A[1],r,angle+Math.PI/2,angle+3*Math.PI/2);ctx.closePath();
  }else{ctx.beginPath();ctx.arc(A[0],A[1],r,0,Math.PI*2)}
  ctx.fill();ctx.stroke();ctx.restore();
 }
 for(const n of rigState.nodes){if(!n.isBone)continue;const p=project(point(n));ctx.fillStyle='#cef8e9';ctx.beginPath();ctx.arc(p[0],p[1],2.2,0,Math.PI*2);ctx.fill();if(n.parent?.isBone)drawLine(point(n.parent),point(n),'rgba(135,230,220,.45)',1)}
}

// Ragdoll: fixed-step Verlet particles, rigid torso/head clusters, distance and
// bend constraints, floor contacts and friction. Separate from animation clips.
class DemoRagdoll {
  constructor(root,floorY,scale,rig=null){
    this.root=root;this.floorY=floorY;this.gravity=9.81/Math.max(.01,scale);
    this.dt=1/120;this.duration=6;this.time=0;this.carry=0;this.points=[];this.constraints=[];this.limbs=[];
    root.updateMatrixWorld(true);
    this.rig=rig;this.scale=scale;this.contactSegments={};this.contacts=[];
    if(rig&&!rig.demo){this.initMapped(rig);this.reset();return;}
    this.torso=root.getObjectByName('Torso');this.head=root.getObjectByName('Head');
    this.rest=new Map();
    for(const n of ['Torso','Head','ArmL','ArmR','ElbowL','ElbowR','LegL','LegR','KneeL','KneeR']){
      const o=root.getObjectByName(n);this.rest.set(o,{pos:o.position.clone(),q:o.quaternion.clone()});
    }
    const v=(x,y,z)=>new T.Vector3(x,y,z);
    const local=(o,p=new T.Vector3())=>root.worldToLocal(o.localToWorld(p.clone()));
    const pt=(o,p,r,w)=>this.point(local(o,p),r,w);
    const joint=(n,r,w)=>pt(root.getObjectByName(n),v(0,0,0),r,w);
    this.hipL=joint('LegL',.13,.45);this.hipR=joint('LegR',.13,.45);
    this.shoulderL=joint('ArmL',.13,.45);this.shoulderR=joint('ArmR',.13,.45);
    this.neck=joint('Head',.22,.45);
    const info=root.userData.characterRig;
    const chest=pt(this.torso,v(0,info?.torsoMid??.98,0),info?.bodyRadius??.48,.45);
    const pack=pt(this.torso,v(0,info?.torsoMid??1.12,-(info?.bodyD??.36)),.25,.45);
    const hipCenter=pt(this.torso,v(0,info?.hipY??.43,0),.14,.45);
    this.cluster([this.hipL,this.hipR,this.shoulderL,this.shoulderR,this.neck,chest,pack,hipCenter]);
    this.hipRest=this.hipL.start.clone().add(this.hipR.start).multiplyScalar(.5);
    this.headCenter=pt(this.head,v(...(info?.headCenter||[0,.30,0])),info?.headRadius??.59,.65);
    this.face=pt(this.head,v(...(info?.face||[0,.08,.56])),.22,.65);
    const crest=pt(this.head,v(...(info?.crest||[0,.88,0])),.16,.65);
    this.cluster([this.neck,this.headCenter,this.face,crest]);
    this.contactSegments.hips=[hipCenter,this.neck];this.contactSegments.head=[this.neck,crest];
    // The rigid head shares a neck pivot with the torso.
    this.headRestForward=this.face.start.clone().sub(this.neck.start);
    this.headRestUp=this.headCenter.start.clone().sub(this.neck.start);
    for(const side of ['L','R']){
      const sign=side==='L'?-1:1;
      for(const type of ['Arm','Leg']){
        const top=root.getObjectByName(type+side),end=root.getObjectByName((type==='Arm'?'Elbow':'Knee')+side);
        const first=type==='Arm'?this['shoulder'+side]:this['hip'+side];
        const middle=joint(end.name,.125,1.1);
        const tipLocal=root.getObjectByName((type==='Arm'?'Paw':'Foot')+sign)?.position.clone()||(type==='Arm'?v(sign*.13,-.24,.04):v(0,-.14,.13));
        const tip=pt(end,tipLocal,type==='Arm'?.15:.145,1.35);
        this.link(first,middle);this.link(middle,tip);
        // Keep limb chains from folding completely in on themselves.
        const min=Math.sqrt(first.start.distanceToSquared(middle.start)+middle.start.distanceToSquared(tip.start)-1.12*first.start.distanceTo(middle.start)*middle.start.distanceTo(tip.start));
        this.link(first,tip,min,true);
        this.limbs.push({top,end,first,middle,tip,tipLocal});
        this.contactSegments[(type==='Arm'?'arm':'leg')+side]=[first,middle];this.contactSegments[(type==='Arm'?'elbow':'knee')+side]=[middle,tip];this.contactSegments[(type==='Arm'?'hand':'foot')+side]=[tip,tip];
      }
    }
    if(rig)this.installContacts(rig);
    this.reset();
  }

  installContacts(rig){
    // Contacts along segments enforce sphere/capsule-to-floor collisions.
    // No implicit collision spheres remain when custom colliders are active.
    this.points.forEach(p=>p.r=null);
    this.contacts=[];
    for(const [id,c] of Object.entries(rig.colliders)){
      const ab=this.contactSegments[id];if(!ab||c.shape==='none')continue;
      const ts=c.shape==='capsule'?[Math.max(0,c.center-c.length/2),Math.min(1,c.center+c.length/2)]:[c.center];
      for(const t of ts)this.contacts.push({a:ab[0],b:ab[1],t,r:c.radius/this.scale});
    }
  }
  initMapped(rig){
    const m=rig.map,local=o=>this.root.worldToLocal(o.getWorldPosition(new T.Vector3()));
    this.mapped=true;this.rest=new Map();this.mappedPoints={};this.mappedBones=m;
    for(const [id] of RIG_ROLES){
      const o=m[id];this.rest.set(o,{pos:o.position.clone(),q:o.quaternion.clone()});this.mappedPoints[id]=this.point(local(o),0,id==='hips'?.35:1);
    }
    const p=this.mappedPoints;
    this.hipL=p.legL;this.hipR=p.legR;this.shoulderL=p.armL;this.shoulderR=p.armR;
    let direction=p.head.start.clone().sub(p.hips.start).normalize();if(direction.lengthSq()<.5)direction.set(0,1,0);
    const tip=this.point(p.head.start.clone().addScaledVector(direction,.26/this.scale),0,.7);
    this.cluster([p.hips,p.armL,p.armR,p.legL,p.legR,p.head]);this.link(p.head,tip);
    for(const side of ['L','R'])for(const [a,b,c] of [['arm','elbow','hand'],['leg','knee','foot']]){
      const x=p[a+side],y=p[b+side],z=p[c+side];this.link(x,y);this.link(y,z);
      this.link(x,z,Math.max(.0001,.34*(x.start.distanceTo(y.start)+y.start.distanceTo(z.start))),true);
    }
    for(const [id] of RIG_ROLES)this.contactSegments[id]=[p[id],id==='head'?tip:p[RIG_NEXT[id]]||p[id]];
    this.hipFrame=()=>this.orientation(p.armL.p.clone().add(p.armR.p).sub(p.legL.p).sub(p.legR.p),p.legR.p.clone().sub(p.legL.p));
    this.oldFrame=this.hipFrame();this.hipsWorldQ=m.hips.getWorldQuaternion(new T.Quaternion());
    this.aims=[];
    for(const [a,b] of Object.entries(RIG_NEXT)){
      if(a==='hips')continue;
      const bone=m[a],next=m[b],v=bone.worldToLocal(next.getWorldPosition(new T.Vector3()));
      this.aims.push({bone,v,start:p[a],end:p[b]});
    }
    this.aims.unshift({bone:m.head,v:m.head.worldToLocal(this.root.localToWorld(tip.start.clone())),start:p.head,end:tip});
    this.installContacts(rig);
  }
  applyMapped(){
    const m=this.mappedBones,p=this.mappedPoints;
    const rootQ=this.root.getWorldQuaternion(new T.Quaternion());
    const delta=this.hipFrame().multiply(this.oldFrame.clone().invert());
    const worldDelta=rootQ.clone().multiply(delta).multiply(rootQ.clone().invert());
    const parentQ=m.hips.parent.getWorldQuaternion(new T.Quaternion());
    m.hips.position.copy(m.hips.parent.worldToLocal(this.root.localToWorld(p.hips.p.clone())));
    m.hips.quaternion.copy(parentQ.invert().multiply(worldDelta).multiply(this.hipsWorldQ));
    m.hips.updateMatrixWorld(true);
    for(const a of this.aims)this.aim(a.bone,a.v,a.end.p.clone().sub(a.start.p));
    this.root.updateMatrixWorld(true);
  }
  point(start,r,w){const p={start:start.clone(),p:start.clone(),prev:start.clone(),r,w};this.points.push(p);return p}
  link(a,b,length=a.start.distanceTo(b.start),minimum=false){this.constraints.push({a,b,length,minimum})}
  cluster(ps){for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++)this.link(ps[i],ps[j])}
  reset(){
    this.time=0;this.carry=0;
    for(const q of this.points){
      q.p.copy(q.start);q.p.y+=.36;
      // Initial lateral impulse topples the character, not a prerecorded pose.
      q.prev.copy(q.p).addScaledVector(new T.Vector3(-.2-q.start.y*.68,-.08,-.28),this.dt);
    }
    this.apply();
  }
  restore(){for(const [o,r] of this.rest){o.position.copy(r.pos);o.quaternion.copy(r.q)}this.root.updateMatrixWorld(true)}
  tick(){
    const delta=new T.Vector3();
    for(const q of this.points){
      delta.subVectors(q.p,q.prev).multiplyScalar(.992);
      q.prev.copy(q.p);q.p.add(delta);q.p.y-=this.gravity*this.dt*this.dt;
    }
    for(let i=0;i<12;i++){
      for(const {a,b,length,minimum} of this.constraints){
        delta.subVectors(b.p,a.p);const len=delta.length();
        if(len<1e-8||(minimum&&len>=length))continue;
        delta.multiplyScalar((len-length)/(len*(a.w+b.w)));
        a.p.addScaledVector(delta,a.w);b.p.addScaledVector(delta,-b.w);
      }
      for(const q of this.points)if(q.r!==null)q.p.y=Math.max(q.p.y,this.floorY+q.r);
      for(const {a,b,t,r} of this.contacts){
        const y=a.p.y*(1-t)+b.p.y*t,depth=this.floorY+r-y;if(depth<=0)continue;
        if(a===b){a.p.y+=depth;continue}
        const wa=(1-t)*a.w,wb=t*b.w,den=wa*(1-t)+wb*t;
        a.p.y+=depth*wa/den;b.p.y+=depth*wb/den;
      }
    }
    // Ground friction and low restitution, applied once per timestep.
    const grounded=new Set(this.points.filter(q=>q.r!==null&&q.p.y<=this.floorY+q.r+.001));
    for(const {a,b,t,r} of this.contacts)if(a.p.y*(1-t)+b.p.y*t<=this.floorY+r+.002){grounded.add(a);grounded.add(b)}
    for(const q of grounded){
      q.prev.x=q.p.x+(q.prev.x-q.p.x)*.70;
      q.prev.z=q.p.z+(q.prev.z-q.p.z)*.70;
      if(q.prev.y>q.p.y)q.prev.y=q.p.y-(q.prev.y-q.p.y)*.06;
    }
    this.time+=this.dt;
  }
  advance(seconds){
    this.carry+=Math.max(0,seconds);
    while(this.carry+1e-8>=this.dt&&this.time<this.duration-1e-6){this.tick();this.carry-=this.dt}
    if(this.time>=this.duration-1e-6){this.time=this.duration;this.carry=0}
    this.apply();
  }
  seek(seconds){
    const target=Math.round(T.MathUtils.clamp(seconds,0,this.duration)/this.dt)*this.dt;
    if(target<this.time-1e-6)this.reset();
    this.carry=0;this.advance(Math.max(0,target-this.time));
  }
  // Recover a rigid orientation from two perpendicular directions.
  orientation(up,right){
    const y=up.clone().normalize(),x=right.clone().addScaledVector(y,-right.dot(y)).normalize();
    const z=new T.Vector3().crossVectors(x,y).normalize();x.crossVectors(y,z).normalize();
    return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z));
  }
  aim(o,localVector,targetInRoot){
    // Parent orientation is relative to model root, excluding preview transform.
    let parentQ=new T.Quaternion();o.parent.getWorldQuaternion(parentQ);
    const rootQ=new T.Quaternion();this.root.getWorldQuaternion(rootQ);
    parentQ.premultiply(rootQ.invert());
    const direction=targetInRoot.clone().normalize().applyQuaternion(parentQ.invert());
    const rest=this.rest.get(o).q;
    const base=localVector.clone().normalize().applyQuaternion(rest);
    o.quaternion.copy(rest).premultiply(new T.Quaternion().setFromUnitVectors(base,direction));
    o.updateMatrixWorld(true);
  }
  apply(){
    if(this.mapped){this.applyMapped();return}
    const hip=this.hipL.p.clone().add(this.hipR.p).multiplyScalar(.5);
    const shoulder=this.shoulderL.p.clone().add(this.shoulderR.p).multiplyScalar(.5);
    const up=shoulder.sub(hip),right=this.hipR.p.clone().sub(this.hipL.p);
    this.torso.quaternion.copy(this.orientation(up,right));
    this.torso.position.copy(hip).sub(this.hipRest.clone().applyQuaternion(this.torso.quaternion));
    this.torso.updateMatrixWorld(true);
    const hu=this.headCenter.p.clone().sub(this.neck.p),hf=this.face.p.clone().sub(this.neck.p);
    const hr=new T.Vector3().crossVectors(hu,hf);
    const headQ=this.orientation(hu,hr);
    this.head.quaternion.copy(this.torso.quaternion.clone().invert().multiply(headQ));
    this.head.updateMatrixWorld(true);
    for(const l of this.limbs){
      this.aim(l.top,l.end.position,l.middle.p.clone().sub(l.first.p));
      this.aim(l.end,l.tipLocal,l.tip.p.clone().sub(l.middle.p));
    }
    this.root.updateMatrixWorld(true);
  }
}
let ragdoll=null;
function leaveRagdoll(){if(ragdoll){ragdoll.restore();ragdoll=null;}}

function dispose(obj){const geos=new Set(),mats=new Set(),tex=new Set();obj.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v)}});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());tex.forEach(t=>t.dispose())}
function setAsset(root,animations,name,demo=false,parts=null){
  leaveRagdoll();rigEditing=false;
  if(mixer){mixer.stopAllAction();mixer.uncacheRoot(model)}if(model){holder.remove(model);dispose(model)}
  holder.position.set(0,0,0); holder.scale.setScalar(1);model=root;holder.add(model);clips=animations||[];sampleParts=parts;currentName=name;mixer=new T.AnimationMixer(model);mixer.addEventListener('finished',e=>{if(e.action===action){setPlaying(false);updateTime()}});action=null;materials=[];originals=new Map();
  let triangles=0;
  model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.geometry?.attributes.position)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!materials.includes(m)){materials.push(m);originals.set(m,{color:m.color?.clone(),roughness:m.roughness,metalness:m.metalness})}}});
  $('model-name').textContent=name;$('model-type').textContent=demo?(root.userData.characterRig?'Конструктор · своя модель':'Демо · оригинальная геометрия'):root.userData.buildingSpec?'Конструктор · здание':root.userData.propSpec?(armoryCategory(root.userData.propSpec.category||'')?'Конструктор · игровой реквизит':'Конструктор · предмет'):root.userData.forgeCustom?'Своя модель · с нуля':'Импортированный glTF';$('triangles').textContent=Math.round(triangles).toLocaleString('ru');$('materials').textContent=materials.length;$('animations').textContent=clips.length;$('stats').textContent=Math.round(triangles).toLocaleString('ru')+' tris';
  $('material').replaceChildren(...materials.map((m,i)=>new Option(m.name||'Материал '+(i+1),i)));$('clip').replaceChildren(...(clips.length?clips.map((c,i)=>new Option(c.name||'Clip '+(i+1),i)):[new Option('Нет анимаций','')]));
  
  $('clip').disabled=!clips.length&&!demo;
  $('motion-hint').textContent=demo?'10 движений + Ragdoll · гравитация и столкновение с полом':clips.length?'Доступные клипы из импортированного GLB':root.userData.buildingSpec?'Статичный архитектурный ассет · экспорт в метрах':root.userData.propSpec?(armoryCategory(root.userData.propSpec.category||'')?'Декоративная модель · условный масштаб':'Статичный предмет окружения · экспорт в метрах'):root.userData.forgeCustom?'Собственная статичная модель · экспорт в метрах':'У модели нет клипов. Добавь скелет и анимации в Blender; автоматического переноса движений пока нет.';
  syncMaterial();buildExpressions();fit();rigState=makeRig(model,demo,holder.scale.y);setRigUI();$('rig-panel').hidden=!!(root.userData.buildingSpec||root.userData.propSpec||root.userData.forgeCustom);selectClip(0);partNewAsset();msg((demo?'Готово · демонстрационный персонаж':'Импортировано: '+name)+(software?' · CPU-просмотр (упрощено)':''));
}
function fit(){if(!model)return;if(ragdoll){setView('iso');return;}holder.position.set(0,0,0);holder.scale.setScalar(1);holder.updateMatrixWorld(true);const b=new T.Box3().setFromObject(model);if(b.isEmpty()){viewCenter.set(0,.35,0);frameRadius=2.4;setView('iso');return;}const size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const s=2.8/Math.max(size.x,size.y,size.z,.0001);holder.scale.setScalar(s);holder.position.set(-c.x*s,-b.min.y*s,-c.z*s);viewCenter.set(0,size.y*s*.51,0);frameRadius=Math.max(2.4,size.length()*s);setView('iso');}
function setView(which){const dir={front:[0,.13,1],side:[1,.13,0],back:[0,.13,-1],iso:(model?.userData.buildingSpec||model?.userData.propSpec||model?.userData.forgeCustom)?[.75,.65,1]:[.55,.22,1]}[which];const aspect=Math.max(.4,camera.aspect);let d=frameRadius*1.6/Math.min(1,aspect);camera.position.copy(viewCenter).add(new T.Vector3(...dir).normalize().multiplyScalar(d));controls.target.copy(viewCenter);controls.minDistance=frameRadius*.35;controls.maxDistance=frameRadius*7;controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===which))}
function setPlaying(value){
  isPlaying=value;
  if(ragdoll&&value&&ragdoll.time>=ragdoll.duration)ragdoll.reset();
  if(action){
    if(value&&action.time>=action.getClip().duration-.00001){action.reset().play();configureLoop()}
    action.paused=!value;
  }
  $('play').textContent=value?'❚❚':'▶';
}
function configureLoop(){if(action){action.setLoop($('loop').getAttribute('aria-pressed')==='true'?T.LoopRepeat:T.LoopOnce,$('loop').getAttribute('aria-pressed')==='true'?Infinity:1);action.clampWhenFinished=true;}}
function selectClip(i){
  if($('parts-panel').open){$('parts-panel').open=false;partEditEnd();}
  leaveRagdoll();if(rigEditing&&i!=='ragdoll'&&rigState)for(const [n,q] of rigState.pose)n.quaternion.copy(q);rigEditing=false;
  if(action)action.stop();action=null;
  if(i==='ragdoll'&&!rigValidation(rigState)){
    ragdoll=new DemoRagdoll(model,-holder.position.y/holder.scale.y,holder.scale.y,rigState);
    $('timeline').max=ragdoll.duration;$('endtime').textContent=ragdoll.duration.toFixed(2)+'s';
    for(const id of ['timeline','play','rewind','step-back','step-forward','loop','speed'])$(id).disabled=false;
    msg('Ragdoll · физический тест с настроенными коллайдерами');updateTime();return;
  }
  i=Number(i);
  if(clips[i]){action=mixer.clipAction(clips[i]);action.reset().play();configureLoop();action.paused=!isPlaying;action.timeScale=Number($('speed').value);$('timeline').max=Math.max(.001,clips[i].duration);$('endtime').textContent=clips[i].duration.toFixed(2)+'s';mixer.update(0)}
  else{$('timeline').max=1;$('endtime').textContent='0s'}
  for(const id of ['timeline','play','rewind','step-back','step-forward','loop','speed'])$(id).disabled=!action;
  updateTime();
}
function seek(time){if(ragdoll){setPlaying(false);ragdoll.seek(time);updateTime();return}if(!action)return;setPlaying(false);action.enabled=true;action.time=T.MathUtils.clamp(time,0,action.getClip().duration);mixer.update(0);updateTime()}
function updateTime(){const duration=ragdoll?.duration||action?.getClip().duration||0,time=ragdoll?.time||action?.time||0;$('timeline').value=time;$('time').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' s'}
function syncMaterial(){const m=materials[Number($('material').value)];$('material').disabled=!m;$('color').disabled=!m?.color;$('rough').disabled=typeof m?.roughness!=='number';$('metal').disabled=typeof m?.metalness!=='number';$('reset-material').disabled=!m;if(m?.color)$('color').value='#'+m.color.getHexString();if(typeof m?.roughness==='number')$('rough').value=m.roughness;if(typeof m?.metalness==='number')$('metal').value=m.metalness;$('rough-value').textContent=Number($('rough').value).toFixed(2);$('metal-value').textContent=Number($('metal').value).toFixed(2)}
function slider(title,v,fn,min=0,max=1){const label=document.createElement('label');label.className='range';label.append(document.createTextNode(title));const out=document.createElement('output');out.textContent=v.toFixed(2);label.append(out);const inp=document.createElement('input');Object.assign(inp,{type:'range',min,max,step:.01,value:v});inp.setAttribute('aria-label',title);inp.addEventListener('input',()=>{let x=+inp.value;out.textContent=x.toFixed(2);fn(x)});label.append(inp);return label}
function buildExpressions(){const e=$('expressions');e.replaceChildren();if(sampleParts){let p=sampleParts;e.append(slider('Веки',1,v=>p.eyes.forEach(o=>o.scale.y=Math.max(.03,v))),slider('Брови',0,v=>p.brows.forEach((o,i)=>o.position.y=(p.browRest?.[i]??.50)+v*.09),-1,1),slider('Улыбка',1,v=>p.mouth.scale.y=.25+v*.75));return}let n=0;model.traverse(o=>{if(!o.morphTargetDictionary||!o.morphTargetInfluences)return;for(const [name,i]of Object.entries(o.morphTargetDictionary)){e.append(slider((o.name?o.name+' / ':'')+name,o.morphTargetInfluences[i],v=>o.morphTargetInfluences[i]=v));n++}});if(!n){const p=document.createElement('p');p.className='hint';p.textContent=(model.userData.buildingSpec||model.userData.propSpec)?'Статичная модель. Материалы доступны в инспекторе.':'У модели нет morph targets. Добавь мимику в Blender и повторно импортируй GLB.';e.append(p)}}

let lastCreatorSpec={...CHARACTER_PRESETS.scout};
function readCreatorForm(){
 const input={name:$('create-name').value,type:$('create-type').value,headwear:$('create-headwear').value};
 for(const k of ['skin','primary','accent','trim','eye','height','body','head','arms','legs'])input[k]=$('create-'+k).value;
 for(const k of ['armor','backpack','tail'])input[k]=$('create-'+k).checked;
 return normalizeSpec(input);
}
function showCreatorSpec(input){
 const c=normalizeSpec(input);
 for(const k of ['name','type','headwear','skin','primary','accent','trim','eye','height','body','head','arms','legs'])$('create-'+k).value=c[k];
 for(const k of ['armor','backpack','tail'])$('create-'+k).checked=c[k];
 for(const k of ['height','body','head','arms','legs'])$('create-'+k+'-value').textContent=Number($('create-'+k).value).toFixed(2)+'×';
 $('create-description').textContent=CHARACTER_DESCRIPTIONS[c.type];
}
function createFromSpec(input){
 const {root,parts,spec}=buildCharacterGeometry(input,{mat,ell,group,capsule,bend});
 const animations=buildMotionClips(root);generation++;
 setAsset(root,animations,spec.name,true,parts);
 lastCreatorSpec=spec;
 msg('Создан персонаж '+spec.name+' · 10 анимаций · Ragdoll');
}
function bindCreator(){
 const dialog=$('character-create-dialog');$('create-type').replaceChildren(...Object.entries(CHARACTER_LABELS).map(([k,v])=>new Option(v,k)));$('create-character').onclick=()=>{showCreatorSpec(lastCreatorSpec);$('create-error').textContent='';dialog.showModal()};
 $('create-close').onclick=()=>dialog.close();
 $('create-type').onchange=e=>showCreatorSpec(CHARACTER_PRESETS[e.target.value]);
 for(const k of ['height','body','head','arms','legs'])$('create-'+k).oninput=e=>$('create-'+k+'-value').textContent=Number(e.target.value).toFixed(2)+'×';
 $('create-random').onclick=()=>{
  const keys=Object.keys(CHARACTER_PRESETS),type=keys[Math.floor(Math.random()*keys.length)],p={...CHARACTER_PRESETS[type]};
  const colors=['#7b9db6','#41786b','#d58e47','#a29acb','#586778','#87594c','#bec3c5','#d9af96'];
  p.name=type.toUpperCase()+'-'+Math.floor(10+Math.random()*90);
  p.primary=colors[Math.floor(Math.random()*colors.length)];p.accent=colors[Math.floor(Math.random()*colors.length)];
  p.height=.8+Math.random()*.5;p.body=.8+Math.random()*.5;p.head=.8+Math.random()*.5;p.arms=.8+Math.random()*.5;p.legs=.8+Math.random()*.5;
  p.headwear=['none','hair','helmet','antenna','ears','horns'][Math.floor(Math.random()*6)];p.armor=Math.random()>.4;p.backpack=Math.random()>.4;p.tail=CHARACTER_PRESETS[type].tail&&Math.random()>.4;
  showCreatorSpec(p);
 };
 $('create-recipe-save').onclick=()=>{const c=readCreatorForm();download(new Blob([JSON.stringify({version:1,character:c},null,2)],{type:'application/json'}),c.name.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'-character.json')};
 $('create-recipe-open').onclick=()=>$('create-recipe-file').click();
 $('create-recipe-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>100000)throw Error('Слишком большой файл');const json=JSON.parse(await f.text());if(json.version!==1||!json.character||!Object.hasOwn(CHARACTER_PRESETS,json.character.type))throw Error('Это не рецепт Character Studio');showCreatorSpec(json.character);$('create-error').textContent='Рецепт загружен. Нажми «Создать модель».'}catch(err){$('create-error').textContent=err.message}};
 $('create-form').onsubmit=e=>{e.preventDefault();try{createFromSpec(readCreatorForm());dialog.close()}catch(err){$('create-error').textContent='Не удалось построить модель: '+err.message}};
}


let lastBuildingSpec={...BUILDING_PRESETS.cottage,type:'cottage'};
function readBuildingForm(){
 const input={name:$('building-name').value,type:$('building-type').value,detail:$('building-detail').checked};
 for(const k of ['width','depth','levels','wall','roof','trim','glass'])input[k]=$('building-'+k).value;
 return normalizeBuilding(input);
}
function showBuildingSpec(input){
 const b=normalizeBuilding(input);
 for(const k of ['name','type','width','depth','levels','wall','roof','trim','glass'])$('building-'+k).value=b[k];
 $('building-detail').checked=b.detail;
 for(const k of ['width','depth','levels'])$('building-'+k+'-value').textContent=b[k]+(k==='levels'?'':' м');
 $('building-description').textContent=BUILDING_PRESETS[b.type].description;
 // Greenhouse geometry uses height of the arch, not stacked storeys.
 $('building-levels').disabled=b.type==='greenhouse';
}
function bindBuilding(){
 const dialog=$('building-create-dialog');
 $('building-type').replaceChildren(...Object.entries(BUILDING_PRESETS).map(([k,v])=>new Option(v.label,k)));
 $('create-building').onclick=()=>{showBuildingSpec(lastBuildingSpec);$('building-error').textContent='';dialog.showModal()};
 $('building-close').onclick=()=>dialog.close();
 $('building-type').onchange=e=>showBuildingSpec({...BUILDING_PRESETS[e.target.value],type:e.target.value});
 for(const k of ['width','depth','levels'])$('building-'+k).oninput=e=>$('building-'+k+'-value').textContent=e.target.value+(k==='levels'?'':' м');
 $('building-random').onclick=()=>{const keys=Object.keys(BUILDING_PRESETS),type=keys[Math.floor(Math.random()*keys.length)],p={...BUILDING_PRESETS[type],type};p.width=Math.round(p.width*(.8+Math.random()*.4)*2)/2;p.depth=Math.round(p.depth*(.8+Math.random()*.4)*2)/2;p.name=p.name+' '+Math.floor(10+Math.random()*90);showBuildingSpec(p)};
 $('building-save').onclick=()=>{const b=readBuildingForm();download(new Blob([JSON.stringify({version:1,building:b},null,2)],{type:'application/json'}),b.name.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'-building.json')};
 $('building-open').onclick=()=>$('building-file').click();
 $('building-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>100000)throw Error('Слишком большой файл');const json=JSON.parse(await f.text());if(json.version!==1||!json.building||!Object.hasOwn(BUILDING_PRESETS,json.building.type))throw Error('Это не рецепт здания');showBuildingSpec(json.building);$('building-error').textContent='Рецепт загружен.'}catch(err){$('building-error').textContent=err.message}};
 $('building-form').onsubmit=e=>{e.preventDefault();try{const {root,spec}=buildBuildingGeometry(readBuildingForm());generation++;setAsset(root,[],spec.name);lastBuildingSpec=spec;msg('Создано здание '+spec.name+' · статичный GLB');dialog.close()}catch(err){$('building-error').textContent='Не удалось построить модель: '+err.message}};
}


let lastPropSpec={...PROP_PRESETS.bin},lastArmorySpec={...PROP_PRESETS.arm_ref01};
const BLENDER_MODELS=new Set(Array.from({length:54},(_,i)=>'arm_ref'+String(i+1).padStart(2,'0')));
async function loadBlenderProp(spec){
 const path='./assets/armory/'+spec.type+'.glb?v=2';
 const res=await fetch(path,{credentials:'same-origin'});if(!res.ok)throw Error('Файл Blender пока недоступен');
 const gltf=await new GLTFLoader().parseAsync(await res.arrayBuffer(),'');
 const root=gltf.scene;root.name=spec.name;root.scale.multiplyScalar(spec.scale);root.userData.propSpec={...spec,category:PROP_PRESETS[spec.type].category};root.userData.blenderArtwork=true;
 return{root,spec};
}

const armoryCategory=k=>typeof k==='string'&&k.startsWith('arm_');
function readPropForm(){
 return normalizeProp({type:$('prop-type').value,name:$('prop-name').value,scale:$('prop-scale').value,detail:$('prop-detail').checked,main:$('prop-main').value,accent:$('prop-accent').value,trim:$('prop-trim').value});
}
function showPropSpec(input){
 const p=normalizeProp(input),preset=PROP_PRESETS[p.type],category=preset.category;
 const armory=armoryCategory(category);
 $('prop-category').replaceChildren(...Object.entries(PROP_CATEGORIES).filter(([k])=>armoryCategory(k)===armory).map(([k,v])=>new Option(v,k)));
 $('prop-title').textContent=armory?'Создать игровой реквизит оружия':'Создать предмет';
 $('prop-intro').textContent=armory?'Новая коллекция по 54 эскизам (01–54). Оригинальные декоративные игровые формы без рабочих механизмов.':'Полностью локальные модели окружения с реальным масштабом. Выбери категорию и предмет; настрой цвета, размер и детализацию.';
 $('prop-count').textContent=Object.values(PROP_PRESETS).filter(o=>armoryCategory(o.category)===armory).length+' MODELS';
 $('prop-category').value=category;
 $('prop-type').replaceChildren(...Object.values(PROP_PRESETS).filter(o=>o.category===category).map(o=>new Option(o.label,o.type)));
 for(const k of ['type','name','scale','main','accent','trim'])$('prop-'+k).value=p[k];
 $('prop-detail').checked=p.detail;$('prop-scale-value').textContent=Number(p.scale).toFixed(2)+'×';
 const baked=BLENDER_MODELS.has(p.type);for(const k of ['main','accent','trim','detail'])$('prop-'+k).disabled=baked;
 $('prop-selected').textContent=PROP_CATEGORIES[category]+' / '+preset.label+(baked?' · BLENDER PBR':'');$('prop-description').textContent=preset.description+(baked?' Обработано в Blender по эскизу Gemini. Материалы и детали редактируются в инспекторе после загрузки.':'');
}
function bindProps(){
 const dialog=$('prop-create-dialog');
 $('prop-category').replaceChildren(...Object.entries(PROP_CATEGORIES).map(([k,v])=>new Option(v,k)));
 $('prop-count').textContent=Object.keys(PROP_PRESETS).length+' MODELS';
 $('create-prop').onclick=()=>{showPropSpec(lastPropSpec);$('prop-error').textContent='';dialog.showModal()};
 $('create-armory').onclick=()=>{showPropSpec(lastArmorySpec);$('prop-error').textContent='';dialog.showModal()};
 $('prop-close').onclick=()=>dialog.close();
 $('prop-category').onchange=e=>showPropSpec(Object.values(PROP_PRESETS).find(p=>p.category===e.target.value));
 $('prop-type').onchange=e=>showPropSpec(PROP_PRESETS[e.target.value]);
 $('prop-scale').oninput=e=>$('prop-scale-value').textContent=Number(e.target.value).toFixed(2)+'×';
 $('prop-random').onclick=()=>{const p=Object.values(PROP_PRESETS).filter(o=>armoryCategory(o.category)===armoryCategory($('prop-category').value));showPropSpec(p[Math.floor(Math.random()*p.length)])};
 $('prop-save').onclick=()=>{const p=readPropForm();download(new Blob([JSON.stringify({version:1,prop:p},null,2)],{type:'application/json'}),p.name.replace(/[^\p{L}\p{N}_-]+/gu,'-')+'-prop.json')};
 $('prop-open').onclick=()=>$('prop-file').click();
 $('prop-file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>100000)throw Error('Слишком большой файл');const json=JSON.parse(await f.text());if(json.version!==1||!json.prop||!Object.hasOwn(PROP_PRESETS,json.prop.type))throw Error('Это не рецепт предмета');showPropSpec(json.prop);$('prop-error').textContent='Рецепт загружен.'}catch(err){$('prop-error').textContent=err.message}};
 $('prop-form').onsubmit=async e=>{e.preventDefault();const spec=readPropForm(),submit=$('prop-form').querySelector('[type=submit]');let ticket=++generation;submit.disabled=true;try{if(BLENDER_MODELS.has(spec.type))$('prop-error').textContent='Загружаю модель Blender…';const {root}=BLENDER_MODELS.has(spec.type)?await loadBlenderProp(spec):buildPropGeometry(spec);if(ticket!==generation||!dialog.open){dispose(root);return}setAsset(root,[],spec.name);if(armoryCategory(PROP_PRESETS[spec.type].category))lastArmorySpec=spec;else lastPropSpec=spec;
 const dim=new T.Box3().setFromObject(root).getSize(new T.Vector3()).toArray().map(x=>(x*100).toFixed(1)).join(' × ');
 msg((root.userData.blenderArtwork?'Blender / Gemini: ':'Создан: ')+spec.name+' · '+dim+' см · статичный GLB');dialog.close()}catch(err){$('prop-error').textContent='Не удалось загрузить модель: '+err.message}finally{submit.disabled=false}};
}

function loadDemo(){generation++;const {root,clips,parts}=buildSample();setAsset(root,clips,'MILO / 01',true,parts)}
async function importFiles(list){const files=Array.from(list);const source=files.find(f=>/\.glb$/i.test(f.name))||files.find(f=>/\.gltf$/i.test(f.name));if(!source){msg('Выбери .glb или .gltf вместе с его ресурсами.',true);return}let ticket=++generation;msg('Импортирую '+source.name+'…');let urls=new Map();const manager=new T.LoadingManager();for(const f of files){urls.set(f.name,URL.createObjectURL(f))}manager.setURLModifier(url=>{if(url.startsWith('data:')||url.startsWith('blob:'))return url;const name=decodeURIComponent(url.split('/').pop());return urls.get(name)||url});try{const data=await source.arrayBuffer();const gltf=await new GLTFLoader(manager).parseAsync(data,'');if(ticket!==generation){dispose(gltf.scene);return}if(!gltf.animations.length&&gltf.scene.children.some(o=>o.userData.forgeCustom))gltf.scene.userData.forgeCustom=true;setAsset(gltf.scene,gltf.animations,source.name.replace(/\.[^.]+$/,''))}catch(e){if(ticket===generation)msg('Не удалось импортировать. Проверь GLB или приложи текстуры и BIN. '+e.message,true)}finally{urls.forEach(URL.revokeObjectURL);$('files').value=''}}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function exportModel(){if(!model||!partList.length)return;const b=$('export');b.disabled=true;const wasPlaying=isPlaying;isPlaying=false;const exported=model,physics=ragdoll;if(physics)physics.restore();const name=currentName.replace(/[^\p{L}\p{N}_-]+/gu,'-');try{msg('Собираю GLB…');const result=await new GLTFExporter().parseAsync(exported,{binary:true,animations:clips,onlyVisible:false});download(new Blob([result],{type:'model/gltf-binary'}),name+'.glb');msg('GLB экспортирован · '+(result.byteLength/1024/1024).toFixed(2)+' MB')}catch(e){msg('Ошибка экспорта: '+e.message,true)}finally{if(physics&&ragdoll===physics)physics.apply();isPlaying=wasPlaying;b.disabled=!partList.length}}
$('sample').onclick=loadDemo;$('import').onclick=()=>$('files').click();$('files').onchange=e=>importFiles(e.target.files);$('reference').onclick=$('ref-preview').onclick=()=>$('ref-file').click();$('ref-file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(refURL)URL.revokeObjectURL(refURL);refURL=URL.createObjectURL(f);const img=new Image();img.alt='Эскиз персонажа';img.src=refURL;$('ref-preview').replaceChildren(img);msg('Эскиз загружен локально')};
$('export').onclick=exportModel;$('png').onclick=()=>{renderer.render(scene,camera);renderer.domElement.toBlob(b=>{if(b){download(b,'character-preview.png');msg('PNG экспортирован')}},'image/png')};$('fit').onclick=fit;$('grid').onclick=e=>{grid.visible=!grid.visible;e.currentTarget.setAttribute('aria-pressed',grid.visible)};$('spin').onclick=e=>{controls.autoRotate=!controls.autoRotate;e.currentTarget.setAttribute('aria-pressed',controls.autoRotate)};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('material').onchange=syncMaterial;$('color').oninput=e=>materials[+$('material').value]?.color?.set(e.target.value);$('rough').oninput=e=>{const m=materials[+$('material').value];if(m)m.roughness=+e.target.value;$('rough-value').textContent=(+e.target.value).toFixed(2)};$('metal').oninput=e=>{const m=materials[+$('material').value];if(m)m.metalness=+e.target.value;$('metal-value').textContent=(+e.target.value).toFixed(2)};$('reset-material').onclick=()=>{const m=materials[+$('material').value],o=originals.get(m);if(!o)return;if(o.color)m.color.copy(o.color);if(o.roughness!==undefined)m.roughness=o.roughness;if(o.metalness!==undefined)m.metalness=o.metalness;syncMaterial()};
$('play').onclick=()=>setPlaying(!isPlaying);
$('rewind').onclick=()=>seek(0);
$('step-back').onclick=()=>seek((ragdoll?.time||action?.time||0)-1/30);
$('step-forward').onclick=()=>seek((ragdoll?.time||action?.time||0)+1/30);
$('loop').onclick=e=>{const b=e.currentTarget;b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));if(action){const old=action.time;action.reset().play();configureLoop();action.timeScale=Number($('speed').value);action.time=old;action.paused=!isPlaying;mixer.update(0);updateTime()}};
$('clip').onchange=e=>{selectClip(e.target.value);setPlaying(true)};
$('speed').onchange=e=>{if(action)action.timeScale=+e.target.value};
$('timeline').oninput=e=>seek(+e.target.value);
const presets={studio:['#60686c',0xffead5,3.8,0x99dbff,2.4,2.2],warm:['#756357',0xffbe83,4.2,0xfedcb6,1.7,1.7],night:['#293a50',0x86b9ff,2.8,0xf3b568,3.1,.7]};
document.querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>{const p=presets[b.dataset.light];scene.background.set(p[0]);floor.material.color.set(p[0]);$('background').value=p[0];key.color.setHex(p[1]);key.intensity=p[2];rim.color.setHex(p[3]);rim.intensity=p[4];hemi.intensity=p[5];document.querySelectorAll('[data-light]').forEach(x=>x.classList.toggle('active',x===b))});$('exposure').oninput=e=>{renderer.toneMappingExposure=+e.target.value;$('exposure-value').textContent=(+e.target.value).toFixed(2)};$('background').oninput=e=>{scene.background.set(e.target.value);floor.material.color.set(e.target.value)};
view.addEventListener('dragover',e=>{e.preventDefault();view.style.outline='2px solid #d3b985'});view.addEventListener('dragleave',()=>view.style.outline='');view.addEventListener('drop',e=>{e.preventDefault();view.style.outline='';importFiles(e.dataTransfer.files)});
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();if(model)setView('iso');}).observe(view);

// Mesh-level editing. Original hierarchy and animation targets remain intact.
let part=null, partList=[], partRest=new WeakMap(), partUndo=[], partRedo=[], partSerial=0, partDrag=null;
const partRay=new T.Raycaster(), partPointer=new T.Vector2();
const partGizmo=software?null:new TransformControls(camera,renderer.domElement);
const partBox=new T.BoxHelper(new T.Mesh(),0xf6d17b);partBox.visible=false;partBox.material.depthTest=false;partBox.renderOrder=10;scene.add(partBox);
if(partGizmo){partGizmo.setSpace('local');partGizmo.setSize(.75);partGizmo.enabled=false;scene.add(partGizmo.getHelper());}
const partAxes=['x','y','z'];
const getTransform=n=>({p:n.position.toArray(),q:n.quaternion.toArray(),s:n.scale.toArray()});
const setTransform=(n,t)=>{n.position.fromArray(t.p);n.quaternion.fromArray(t.q);n.scale.fromArray(t.s);n.updateMatrix();n.updateMatrixWorld(true)};
function partProtected(n){
 if(!n||n.isSkinnedMesh||n.children.length||Object.values(rigState?.map||{}).includes(n))return true;
 return clips.some(c=>c.tracks.some(track=>{try{const p=T.PropertyBinding.parseTrackName(track.name);return T.PropertyBinding.findNode(model,p.nodeName)===n}catch{return true}}));
}
function partCanDelete(n){return !partProtected(n)&&(!clips.length||n.userData.forgeAdded===true)}
function partHistory(){ $('part-undo').disabled=!partUndo.length;$('part-redo').disabled=!partRedo.length }
function partRecord(entry){partUndo.push(entry);partRedo=[];if(partUndo.length>50)partUndo.shift();partHistory()}
function partRefreshStats(){
 let count=0;materials=[];model.traverse(o=>{if(!o.isMesh)return;count+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of Array.isArray(o.material)?o.material:[o.material])if(m&&!materials.includes(m)){materials.push(m);if(!originals.has(m))originals.set(m,{color:m.color?.clone(),roughness:m.roughness,metalness:m.metalness})}});
 const old=$('material').value;$('material').replaceChildren(...materials.map((m,i)=>new Option(m.name||'Материал '+(i+1),i)));$('material').value=+old<materials.length?old:'0';syncMaterial();$('triangles').textContent=Math.round(count).toLocaleString('ru');$('stats').textContent=Math.round(count).toLocaleString('ru')+' tris';$('materials').textContent=materials.length;
}
// Source of truth: meshes actually present in this model, never a guessed catalogue.
let partRows=[],partGroups=[];
const partTranslations={
 headshell:'Голова',body:'Корпус',belly:'Живот',muzzle:'Морда',nose:'Нос',mouth:'Рот',smile:'Улыбка',
 eyesocket:'Глазница',eyeball:'Глаз',iris:'Радужка',pupil:'Зрачок',catchlight:'Блик',smalllight:'Малый блик',
 brow:'Бровь',ear:'Ухо',earinset:'Внутреннее ухо',sideear:'Ухо',longear:'Длинное ухо',cheek:'Щека',
 horn:'Рог',hornbase:'Основание рога',antenna:'Антенна',antennastem:'Стойка антенны',antennatip:'Конец антенны',
 torso:'Корпус',head:'Голова',eyel:'Левый глаз',eyer:'Правый глаз',browl:'Левая бровь',browr:'Правая бровь',
 arml:'Левая рука',armr:'Правая рука',elbowl:'Левый локоть',elbowr:'Правый локоть',legl:'Левая нога',legr:'Правая нога',kneel:'Левое колено',kneer:'Правое колено',
 upperarm:'Плечо',forearm:'Предплечье',elbowjoint:'Локтевой сустав',shoulderjoint:'Плечевой сустав',shoulderarmor:'Наплечник',paw:'Кисть',finger:'Палец',cuff:'Манжета',
 thigh:'Бедро',shin:'Голень',foot:'Стопа',toe:'Носок',hipjoint:'Тазобедренный сустав',kneejoint:'Коленный сустав',kneepad:'Наколенник',
 collar:'Воротник',badge:'Значок',badgecore:'Центр значка',pack:'Рюкзак',packstripe:'Полоска рюкзака',packpanel:'Панель рюкзака',tuft:'Прядь',
 haircap:'Волосы',hairlock:'Прядь волос',helmetshell:'Шлем',helmetpad:'Накладка шлема',helmetcrest:'Гребень шлема',
 belt:'Ремень',buckle:'Пряжка',ribplate:'Боковая пластина',tail:'Хвост',tailtip:'Кончик хвоста',sidecanister:'Боковой контейнер',
 reactorhousing:'Корпус реактора',reactorplate:'Панель реактора',corevent:'Вентиляция реактора',visorhousing:'Корпус визора',visorglass:'Стекло визора',pressurevisor:'Герметичный визор',helmetpressurering:'Кольцо шлема',oxygentank:'Кислородный баллон',airhose:'Воздушный шланг',
 audiomodule:'Аудиомодуль',bolt:'Болт',signaleye:'Световой глаз',mouthvent:'Вентиляция рта',chestseam:'Шов груди',
 geometry:'Геометрия',forgebox:'Куб',forgesphere:'Сфера',forgecylinder:'Цилиндр',forgecone:'Конус',forgetorus:'Кольцо',forgecapsule:'Капсула',forgecopy:'Копия'
};
function partHumanName(raw){
 const key=raw.toLowerCase().replace(/[-_ ]/g,'').replace(/\d+$/,'');
 return partTranslations[key]||raw;
}
function partNormalize(text){return text.toLocaleLowerCase('ru').replace(/ё/g,'е').trim()}
function partBuildRows(){
 partList=[];model?.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position){partList.push(o);if(!partRest.has(o))partRest.set(o,getTransform(o))}});
 partGroups=[];const groupIds=new Map();
 partRows=partList.map((o,i)=>{
  const raw=o.name||(Array.isArray(o.material)?o.material[0]?.name:o.material?.name)||'Mesh';
  const display=partHumanName(raw),name=display===raw?raw:display+' ('+raw+')';
  let group='';
  const parent=o.parent;
  if(parent&&parent!==model){
   if(!groupIds.has(parent)){const label=parent.name||'Группа '+(partGroups.length+1),path=[];for(let p=parent;p&&p!==model;p=p.parent)path.unshift(partHumanName(p.name||'Группа'));
    groupIds.set(parent,parent.uuid);partGroups.push({id:groupIds.get(parent),label:path.join(' › ')||label,raw:label});}
   group=groupIds.get(parent);
  }
  const parentLabel=group?partGroups.find(g=>g.id===group).label:'';
  const label=name+' · '+(i+1);
  return {o,i,group,label,search:partNormalize([label,raw,parentLabel,parent?.name||''].join(' '))};
 });
 const prev=$('part-group').value;$('part-group').replaceChildren(new Option('Все группы',''),...partGroups.map(g=>new Option(g.label,g.id)));
 $('part-group').value=partGroups.some(g=>g.id===prev)?prev:'';
 $('part-group-label').hidden=partGroups.length<2;
 const list=$('part-suggestions');list.replaceChildren(...partRows.map(row=>new Option(row.label,row.label)));
}
function partFilterRows(){
 const q=partNormalize($('part-search').value),group=$('part-group').value;
 const words=q.split(/\s+/).filter(Boolean);
 return partRows.filter(r=>(!group||r.group===group)&&words.every(w=>r.search.includes(w)));
}
function partRenderList(){
 const rows=partFilterRows(),count=partRows.length,selected=part?String(partList.indexOf(part)):'';
 $('part-select').replaceChildren(...rows.map(r=>new Option(r.label,String(r.i))));
 $('part-select').value=selected; // no implicit first-option selection
 $('part-count').textContent=rows.length===count?'Всего деталей: '+count:'Найдено: '+rows.length+' из '+count;
 $('part-no-results').hidden=rows.length>0;
 $('part-select').disabled=!rows.length;
 // Keep the search suggestions in the same known group, regardless of partial query.
 const group=$('part-group').value;
 $('part-suggestions').replaceChildren(...partRows.filter(r=>!group||r.group===group).map(r=>new Option(r.label,r.label)));
 customEmptyState();return rows;
}
function partPopulate(){partBuildRows();return partRenderList()}
function partSearchChanged(){
 const rows=partRenderList(),exact=rows.find(r=>partNormalize(r.label)===partNormalize($('part-search').value));
 if(exact)partSelect(exact.o);
}
function partRevealSelection(n){
 if(!n)return;
 const row=partRows.find(r=>r.o===n);
 if(row&&!partFilterRows().includes(row)){
  $('part-search').value='';$('part-group').value='';partRenderList();
 }
}

function partSyncMaterial(){
 const m=part&&(Array.isArray(part.material)?part.material[+$('part-slot').value]:part.material);
 $('part-color').disabled=!m?.color;if(m?.color)$('part-color').value='#'+m.color.getHexString();
 for(const [id,k] of [['part-rough','roughness'],['part-metal','metalness'],['part-opacity','opacity']]){$(id).disabled=typeof m?.[k]!=='number';$(id).value=typeof m?.[k]==='number'?m[k]:''}
 $('part-paint').disabled=!m;
}
function partLocalSize(n){
 n.geometry.computeBoundingBox();n.updateWorldMatrix(true,false);const base=n.geometry.boundingBox.getSize(new T.Vector3()),w=n.matrixWorld.elements,scalar=100/holder.scale.x;
 return [base.x*Math.hypot(w[0],w[1],w[2])*scalar,base.y*Math.hypot(w[4],w[5],w[6])*scalar,base.z*Math.hypot(w[8],w[9],w[10])*scalar];
}
function partApplySize(){
 if(!part||partProtected(part))return;
 const n=part,before=getTransform(n),base=partLocalSize(n);const values=partAxes.map(ax=>$('part-d'+ax).value);
 if(values.some((v,i)=>base[i]>1e-8&&(v.trim()===''||!Number.isFinite(+v)||+v<=0||+v/base[i]>10000||+v/base[i]<.0001)))return msg('Укажи положительные размеры без чрезмерного изменения.',true);
 for(let i=0;i<3;i++)if(base[i]>1e-8)n.scale[partAxes[i]]*=+values[i]/base[i];
 n.updateMatrixWorld(true);const after=getTransform(n);partRecord({undo:()=>setTransform(n,before),redo:()=>setTransform(n,after),node:n});partSyncValues(false);msg('Размеры детали изменены в сантиметрах.');
}

function partSyncValues(syncMat=true){
 if(!part)return;
 for(const ax of partAxes){
 $('part-p'+ax).value=Number(part.position[ax].toPrecision(7));$('part-r'+ax).value=Number(T.MathUtils.radToDeg(part.rotation[ax]).toFixed(3));$('part-s'+ax).value=Number(part.scale[ax].toPrecision(7));
 }
 const sz=new T.Box3().setFromObject(part,true).getSize(new T.Vector3()).divideScalar(holder.scale.x);
 $('part-dimensions').textContent='Габарит по осям модели: '+sz.toArray().map(x=>Number(x.toPrecision(4))).join(' × ')+' м';
 const locked=partProtected(part);
 for(const id of ['part-apply','part-reset','part-mode',...partAxes.flatMap(ax=>['part-p'+ax,'part-r'+ax,'part-s'+ax])])$(id).disabled=locked;
 $('part-duplicate').disabled=locked;$('part-delete').disabled=!partCanDelete(part);$('part-name').value=part.name||'';$('part-name').disabled=$('part-rename').disabled=locked||!!(clips.length&&!part.userData.forgeAdded);
  const actual=partLocalSize(part);partAxes.forEach((ax,i)=>{const input=$('part-d'+ax);input.value=Number(actual[i].toPrecision(6));input.disabled=locked||actual[i]<1e-8});$('part-size').disabled=locked;
 if(syncMat){const ms=Array.isArray(part.material)?part.material:[part.material];$('part-slot').replaceChildren(...ms.map((m,i)=>new Option(m?.name||'Слой '+(i+1),i)));partSyncMaterial()}
 $('part-selected').textContent=(part.name||'Mesh')+' · '+(locked?'геометрия связана со скелетом/анимацией; доступен материал':'локальная трансформация');
}
function partSelect(n){
 part=n||null;if(part)partRevealSelection(part);partRenderList();$('part-properties').hidden=!part;
 $('part-selected').textContent=part?'':'Выбери деталь';
 $('part-select').value=part?String(partList.indexOf(part)):'';
 partGizmo?.detach();partBox.visible=!!part&&!software&&$('parts-panel').open;
 if(part){partBox.setFromObject(part);partSyncValues();if(partGizmo&&$('parts-panel').open&&!partProtected(part)){partGizmo.enabled=true;partGizmo.attach(part)}}
}
function partNewAsset(){
 partGizmo?.detach();partBox.visible=false;part=null;partList=[];partRest=new WeakMap();partUndo=[];partRedo=[];partSerial=0;$('part-search').value='';$('part-group').value='';partHistory();partPopulate();partSelect(null);customEmptyState();
 if($('parts-panel').open) $('parts-panel').open=false;
}
function partEditBegin(){
 if(!model)return;
 rigPausePose();controls.autoRotate=false;$('spin').setAttribute('aria-pressed','false');
 if(partGizmo)partGizmo.enabled=true;partPopulate();partSelect(part);
}
function partEditEnd(){partGizmo?.detach();if(partGizmo)partGizmo.enabled=false;partBox.visible=false;controls.enabled=true}
function partAfterMutation(n){const wasEmpty=!partList.length;model.updateMatrixWorld(true);partRefreshStats();partPopulate();if(wasEmpty!==!partList.length)fit();partSelect(n&&partList.includes(n)?n:null);customEmptyState()}
function partTransformApply(){
 if(!part||partProtected(part))return;
 const n=part,before=getTransform(n),p=[],r=[],s=[];
 for(const a of partAxes){
 const f=['p','r','s'].map(k=>$('part-'+k+a));if(f.some(x=>x.value.trim()===''||!Number.isFinite(+x.value)))return msg('Введи корректные числа.',true);
 p.push(+f[0].value);r.push(T.MathUtils.degToRad(+f[1].value));s.push(+f[2].value);
 }
 if(s.some(v=>Math.abs(v)<.000001||Math.abs(v)>100000)||p.some(v=>Math.abs(v)>1000000))return msg('Масштаб не может быть нулевым; проверь диапазон.',true);
 n.position.fromArray(p);n.rotation.set(...r,n.rotation.order);n.scale.fromArray(s);n.updateMatrixWorld(true);
 const after=getTransform(n);partRecord({undo:()=>setTransform(n,before),redo:()=>setTransform(n,after),node:n});partSyncValues(false);msg('Трансформация детали изменена.');
}
function partTransformReset(){
 if(!part||partProtected(part))return;
 const n=part,before=getTransform(n),after=partRest.get(n);if(!after)return;setTransform(n,after);
 partRecord({undo:()=>setTransform(n,before),redo:()=>setTransform(n,after),node:n});partSyncValues(false);
}
function partPaint(){
 if(!part)return;const n=part,old=n.material,slot=+$('part-slot').value,m=Array.isArray(old)?old[slot]:old;if(!m)return;
 const copy=m.clone();copy.name=(m.name||'Material')+' / '+(n.name||'Detail');
 if(copy.color)copy.color.set($('part-color').value);
 for(const [id,k] of [['part-rough','roughness'],['part-metal','metalness'],['part-opacity','opacity']]){
 const value=$(id).value;if(typeof copy[k]==='number'&&value!==''&&Number.isFinite(+value))copy[k]=T.MathUtils.clamp(+value,0,1);
 }
 copy.transparent=copy.opacity<1||m.transparent;copy.depthWrite=copy.opacity>=1&&m.depthWrite;copy.needsUpdate=true;
 const next=Array.isArray(old)?old.map((v,i)=>i===slot?copy:v):copy;n.material=next;
 partRecord({undo:()=>n.material=old,redo:()=>n.material=next,node:n});partRefreshStats();partSyncValues();msg('Материал изменён независимо от остальных деталей.');
}
function partUnique(base){let name;do{name='Forge_'+base+'_'+(++partSerial)}while(model.getObjectByName(name));return name}
function partAddNode(n,parent){
 if(n.parent!==parent)parent.add(n);n.userData.forgeAdded=true;partRest.set(n,getTransform(n));
 partRecord({undo:()=>parent.remove(n),redo:()=>parent.add(n),node:n});partAfterMutation(n);
}
function partDuplicate(){
 if(!part||partProtected(part))return;
 const n=part.clone(false);n.geometry=part.geometry.clone();n.material=Array.isArray(part.material)?part.material.map(m=>m.clone()):part.material.clone();n.name=uniquePartName(part.name+' — копия','Копия');
 part.geometry.computeBoundingBox();const width=part.geometry.boundingBox.getSize(new T.Vector3()).x*Math.abs(part.scale.x);
 n.position.x+=Math.max(width*.9,.001);partAddNode(n,part.parent);msg('Создана отдельная копия детали.');
}
function partDelete(){
 if(!partCanDelete(part))return;
 const n=part,parent=n.parent;if(partList.length<=1&&!model.userData.forgeCustom)return msg('Нельзя удалить последнюю деталь модели.',true);
 const index=parent.children.indexOf(n);parent.remove(n);
 partRecord({undo:()=>{parent.add(n);const i=parent.children.indexOf(n);parent.children.splice(i,1);parent.children.splice(index,0,n)},redo:()=>parent.remove(n),node:n});partAfterMutation(null);msg('Деталь удалена. Можно отменить.');
}

// Empty-scene modeling and independent primitive/profile builders.
let profilePoints=[];
const PRIMITIVE_LABELS={box:'Куб',sphere:'Сфера',cylinder:'Цилиндр',cone:'Конус',torus:'Кольцо',capsule:'Капсула',pyramid:'Пирамида',hemisphere:'Полусфера',tube:'Труба',disc:'Диск',octahedron:'Октаэдр',icosahedron:'Икосаэдр',plane:'Плоскость',profile:'Контур'};
function validateProfile(points){
 if(points.length<3||points.length>64)return 'Нужно от 3 до 64 точек.';
 if(points.some(p=>!Array.isArray(p)||p.length!==2||p.some(x=>!Number.isFinite(x))))return 'Неверные координаты.';
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]),on=(a,b,c)=>Math.abs(cross(a,b,c))<1e-8&&c[0]>=Math.min(a[0],b[0])-1e-8&&c[0]<=Math.max(a[0],b[0])+1e-8&&c[1]>=Math.min(a[1],b[1])-1e-8&&c[1]<=Math.max(a[1],b[1])+1e-8;
 let area=0;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length];if(Math.hypot(a[0]-b[0],a[1]-b[1])<.001)return 'Две соседние точки совпадают.';
  area+=a[0]*b[1]-b[0]*a[1];
  for(let j=i+2;j<points.length;j++){if(i===0&&j===points.length-1)continue;const c=points[j],d=points[(j+1)%points.length];
   if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return 'Контур пересекает сам себя. Удали последнюю точку или нарисуй заново.';
  }
 }
 if(Math.abs(area)<1)return 'Контур слишком маленький или плоский.';
 return '';
}
function makePrimitiveGeometry(type,points=[],depthRatio=.2){
 let g;
 switch(type){
 case 'box':g=new T.BoxGeometry(1,1,1);break;
 case 'sphere':g=new T.SphereGeometry(.5,32,24);break;
 case 'cylinder':g=new T.CylinderGeometry(.5,.5,1,40);break;
 case 'cone':g=new T.ConeGeometry(.5,1,40);break;
 case 'torus':g=new T.TorusGeometry(.36,.14,18,48);break;
 case 'capsule':g=new T.CapsuleGeometry(.25,.5,10,32);break;
 case 'pyramid':g=new T.ConeGeometry(.5,1,4,1);g.rotateY(Math.PI/4);break;
 case 'hemisphere':{const p=[new T.Vector2(0,0),new T.Vector2(.5,0)];for(let i=1;i<=16;i++){const a=i/16*Math.PI/2;p.push(new T.Vector2(Math.cos(a)*.5,Math.sin(a)*.5))}g=new T.LatheGeometry(p,40);break}
 case 'tube':g=new T.LatheGeometry([[.36,-.5],[.5,-.5],[.5,.5],[.36,.5],[.36,-.5]].map(p=>new T.Vector2(...p)),40);break;
 case 'disc':g=new T.CylinderGeometry(.5,.5,.1,48);break;
 case 'octahedron':g=new T.OctahedronGeometry(.5);break;
 case 'icosahedron':g=new T.IcosahedronGeometry(.5);break;
 case 'plane':g=new T.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);break;
 case 'profile':{
  const invalid=validateProfile(points);if(invalid)throw Error(invalid);
  if(!Number.isFinite(depthRatio)||depthRatio<=0)throw Error('Неверная глубина контура.');
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys),d=Math.max(w,h);
  const shape=new T.Shape();points.forEach((p,i)=>{const x=(p[0]-Math.min(...xs))/d,y=(Math.max(...ys)-p[1])/d;if(i===0)shape.moveTo(x,y);else shape.lineTo(x,y)});shape.closePath();
  g=new T.ExtrudeGeometry(shape,{depth:depthRatio,bevelEnabled:false,steps:1});break;
 }
 default:throw Error('Неизвестный тип формы.');
 }
 g.center();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function updateProfileUI(){
 $('profile-controls').hidden=$('part-primitive').value!=='profile';
 $('profile-polygon').setAttribute('points',profilePoints.map(p=>p.join(',')).join(' '));
 const svgNS='http://www.w3.org/2000/svg';$('profile-dots').replaceChildren(...profilePoints.map(p=>{const c=document.createElementNS(svgNS,'circle');c.setAttribute('cx',p[0]);c.setAttribute('cy',p[1]);c.setAttribute('r','2.3');c.setAttribute('fill','#ffe1a0');return c}));
 $('profile-count').textContent='Точек: '+profilePoints.length+(profilePoints.length<3?' (нужно не менее 3)':'');
}
function uniquePartName(raw,fallback,except=null){
 const base=(raw||'').trim().slice(0,64)||fallback;let name=base,n=1;
 const occupied=x=>{let taken=false;model.traverse(o=>{if(o!==except&&o.name===x)taken=true});return taken};
 while(occupied(name))name=base+' '+(++n);return name;
}
function partRename(){
 if(!part||partProtected(part)||clips.length&&!part.userData.forgeAdded)return;
 const n=part,before=n.name,next=uniquePartName($('part-name').value,before||'Деталь',n);
 if(next===before)return;n.name=next;
 partRecord({undo:()=>n.name=before,redo:()=>n.name=next,node:n});partAfterMutation(n);msg('Деталь переименована.');
}
function customEmptyState(){
 const custom=!!model?.userData.forgeCustom,empty=!partList.length;
 $('custom-empty').hidden=!(custom&&empty);$('export').disabled=empty;
 if(empty){$('part-no-results').hidden=false;$('part-no-results').textContent=custom?'Сцена пустая. Добавь геометрию выше.':'В модели нет отдельных mesh-деталей.'}
 else $('part-no-results').textContent='Нет совпадений. Нажми «Показать все», чтобы вернуться к каталогу.';
}
function createCustom(name,size){
 const root=new T.Group();root.name=name;root.userData.forgeCustom=true;generation++;
 setAsset(root,[],name);$('part-new-size').value=size;$('part-new-name').value='';$('part-primitive').value='box';$('part-placement').value='side';
 grid.visible=true;$('grid').setAttribute('aria-pressed','true');$('parts-panel').open=true;$('part-add-panel').open=true;profilePoints=[];updateProfileUI();customEmptyState();
 msg('Пустая сцена «'+name+'» · добавь первую деталь.');
}
function bindCustom(){
 const dialog=$('custom-model-dialog');$('create-custom').onclick=()=>dialog.showModal();$('custom-close').onclick=()=>dialog.close();
 $('custom-model-form').onsubmit=e=>{e.preventDefault();const name=$('custom-name').value.trim(),size=Number($('custom-size').value);if(!name||!Number.isFinite(size)||size<.1||size>10000)return;dialog.close();createCustom(name,size)};
 $('part-primitive').onchange=updateProfileUI;
 $('profile-canvas').addEventListener('pointerdown',e=>{if(profilePoints.length>=64)return msg('Не более 64 точек.',true);const svg=$('profile-canvas'),p=svg.createSVGPoint(),matrix=svg.getScreenCTM();if(!matrix)return;p.x=e.clientX;p.y=e.clientY;const local=p.matrixTransform(matrix.inverse());profilePoints.push([Math.round(T.MathUtils.clamp(local.x,0,200)*10)/10,Math.round(T.MathUtils.clamp(local.y,0,150)*10)/10]);updateProfileUI();e.preventDefault()});
 $('profile-undo').onclick=()=>{profilePoints.pop();updateProfileUI()};$('profile-clear').onclick=()=>{profilePoints=[];updateProfileUI()};$('part-rename').onclick=partRename;
}
function partAddPrimitive(){
 if(!model)return;
 const type=$('part-primitive').value,size=Number($('part-new-size').value),depth=Number($('profile-depth').value);
 if(!Number.isFinite(size)||size<.1||size>10000)return msg('Размер должен быть от 0,1 до 10 000 см.',true);
 if(type==='profile'&&(!Number.isFinite(depth)||depth<.05||depth>10000))return msg('Укажи корректную глубину контура.',true);
 let geo;try{geo=makePrimitiveGeometry(type,profilePoints,depth/size)}catch(e){return msg(e.message,true)}
 const isEmpty=!partList.length,custom=model.userData.forgeCustom,parent=custom?model:(part&&!part.isSkinnedMesh?part.parent:model);
 holder.updateMatrixWorld(true);
 const d=size/100*holder.scale.x,base=geo.boundingBox.getSize(new T.Vector3()),longest=type==='profile'?Math.max(base.x,base.y):Math.max(base.x,base.y,base.z);
 const n=new T.Mesh(geo,new T.MeshStandardMaterial({name:'Forge / '+(PRIMITIVE_LABELS[type]||type),color:$('part-new-color').value,roughness:.65,side:type==='plane'?T.DoubleSide:T.FrontSide}));
 n.name=uniquePartName($('part-new-name').value,PRIMITIVE_LABELS[type]||'Деталь');n.castShadow=n.receiveShadow=true;
 const ps=parent.getWorldScale(new T.Vector3()),s=d/Math.max(longest,1e-8);n.scale.set(s/Math.max(Math.abs(ps.x),1e-8),s/Math.max(Math.abs(ps.y),1e-8),s/Math.max(Math.abs(ps.z),1e-8));
 const box=new T.Box3().setFromObject(part||model),place=$('part-placement').value,origin=model.getWorldPosition(new T.Vector3());
 parent.add(n);n.updateWorldMatrix(true,false);const nb=new T.Box3().setFromObject(n),actual=nb.getSize(new T.Vector3()),nc=nb.getCenter(new T.Vector3());
 const target=box.isEmpty()?origin.clone():box.getCenter(new T.Vector3());
 if(isEmpty||place==='origin'){target.copy(origin);target.y+=actual.y/2}
 else if(place==='top'){target.y=box.max.y+actual.y/2}
 else if(place==='side'){target.x=box.max.x+actual.x*.65;target.y=origin.y+actual.y/2}
 const world=n.getWorldPosition(new T.Vector3()).add(target.sub(nc));n.position.copy(parent.worldToLocal(world));n.updateMatrixWorld(true);
 partAddNode(n,parent);$('part-new-name').value='';msg('Создана отдельная деталь «'+n.name+'».');
}

function partDoHistory(forward){
 const from=forward?partRedo:partUndo,to=forward?partUndo:partRedo,op=from.pop();if(!op)return;
 (forward?op.redo:op.undo)();to.push(op);partHistory();partAfterMutation(op.node);
}
function partDraw(){
 if(!part||!$('parts-panel').open)return;
 if(!software){partBox.update();return}
 const b=new T.Box3().setFromObject(part),ctx=renderer.ctx;if(!ctx||b.isEmpty())return;
 const pts=[];for(let i=0;i<8;i++){const p=new T.Vector3(i&1?b.max.x:b.min.x,i&2?b.max.y:b.min.y,i&4?b.max.z:b.min.z).project(camera);pts.push([(p.x+1)*renderer.domElement.width/2,(1-p.y)*renderer.domElement.height/2])}
 ctx.save();ctx.strokeStyle='#f6d17b';ctx.lineWidth=2;for(let i=0;i<8;i++)for(const bit of [1,2,4])if(!(i&bit)){ctx.beginPath();ctx.moveTo(...pts[i]);ctx.lineTo(...pts[i|bit]);ctx.stroke()}ctx.restore();
}
function bindPartEditor(){
 $('parts-panel').addEventListener('toggle',()=>{$('parts-panel').open?partEditBegin():partEditEnd()});
 $('part-search').oninput=partSearchChanged;
 $('part-search').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const rows=partFilterRows();if(rows.length===1)partSelect(rows[0].o)}};
 $('part-group').onchange=()=>{$('part-search').value='';partRenderList()};
 $('part-all').onclick=()=>{$('part-search').value='';$('part-group').value='';partRenderList()};
 $('part-select').onchange=e=>{if(e.target.value!=='')partSelect(partList[+e.target.value])};$('part-clear').onclick=()=>partSelect(null);
 $('part-mode').onchange=e=>partGizmo?.setMode(e.target.value);
 $('part-size').onclick=partApplySize;$('part-apply').onclick=partTransformApply;$('part-reset').onclick=partTransformReset;$('part-slot').onchange=partSyncMaterial;$('part-paint').onclick=partPaint;
 $('part-undo').onclick=()=>partDoHistory(false);$('part-redo').onclick=()=>partDoHistory(true);$('part-duplicate').onclick=partDuplicate;$('part-delete').onclick=partDelete;$('part-add').onclick=partAddPrimitive;
 if(partGizmo){
 partGizmo.addEventListener('dragging-changed',e=>controls.enabled=!e.value);
 partGizmo.addEventListener('mouseDown',()=>{if(part)partDrag={node:part,before:getTransform(part)}});
 partGizmo.addEventListener('objectChange',()=>partSyncValues(false));
 partGizmo.addEventListener('mouseUp',()=>{if(partDrag){const {node,before}=partDrag;let after=getTransform(node);if(after.s.some(v=>!Number.isFinite(v)||Math.abs(v)<.000001||Math.abs(v)>100000)||after.p.some(v=>!Number.isFinite(v)||Math.abs(v)>1000000)){setTransform(node,before);after=before;partSyncValues(false);msg('Недопустимый масштаб или координаты.',true)}if(JSON.stringify(before)!==JSON.stringify(after))partRecord({undo:()=>setTransform(node,before),redo:()=>setTransform(node,after),node});partDrag=null}});
 }
 let pointerStart=null;
 const canvas=renderer.domElement;
 canvas.addEventListener('pointerdown',e=>{pointerStart={x:e.clientX,y:e.clientY,gizmo:!!partGizmo?.axis};});
 canvas.addEventListener('pointerup',e=>{
 if(!$('parts-panel').open||!pointerStart||pointerStart.gizmo||partGizmo?.dragging||Math.hypot(e.clientX-pointerStart.x,e.clientY-pointerStart.y)>6)return;
 const rect=canvas.getBoundingClientRect();partPointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 partRay.setFromCamera(partPointer,camera);const hit=partRay.intersectObjects(partList,false).find(x=>x.object.visible);if(hit)partSelect(hit.object);
 });
 document.addEventListener('keydown',e=>{if(!$('parts-panel').open||e.target.closest?.('input,select,textarea,button,dialog'))return;if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();partDoHistory(e.shiftKey)}else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();partDoHistory(true)}});
}


function bindToolbarMenus(){
 const menus=[...document.querySelectorAll('.toolbar-menu')];
 const close=(menu,focus=false)=>{menu.open=false;if(focus)menu.querySelector('summary').focus({preventScroll:true})};
 for(const menu of menus){
  menu.addEventListener('toggle',()=>{if(menu.open)for(const other of menus)if(other!==menu&&other.open)close(other)});
  menu.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled)'))close(menu,true)},true);
 }
 document.addEventListener('pointerdown',e=>{for(const menu of menus)if(menu.open&&!menu.contains(e.target))close(menu)});
 document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const open=menus.find(menu=>menu.open);if(open){e.preventDefault();e.stopPropagation();close(open,true)}},true);
}
bindToolbarMenus();

bindCustom();bindPartEditor();bindRigUI();bindCreator();bindBuilding();bindProps();loadDemo();$('loading').hidden=true;
renderer.setAnimationLoop(()=>{let dt=Math.min(.05,clock.getDelta());if(isPlaying&&ragdoll){ragdoll.advance(dt*Number($('speed').value));if(ragdoll.time>=ragdoll.duration){if($('loop').getAttribute('aria-pressed')==='true')ragdoll.reset();else setPlaying(false)}updateTime()}else if(isPlaying&&action){mixer.update(dt);updateTime()}controls.update();if(!software)partDraw();renderer.render(scene,camera);if(software)partDraw();drawRig()});
