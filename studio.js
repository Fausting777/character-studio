import * as T from 'three';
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
  return {root,clips:[idle,walk,run,sprint,jump,crouch,strafe,turn,wave,cheer],parts:{eyes,brows,mouth}};

}

// Ragdoll: fixed-step Verlet particles, rigid torso/head clusters, distance and
// bend constraints, floor contacts and friction. Separate from animation clips.
class DemoRagdoll {
  constructor(root,floorY,scale){
    this.root=root;this.floorY=floorY;this.gravity=9.81/Math.max(.01,scale);
    this.dt=1/120;this.duration=6;this.time=0;this.carry=0;this.points=[];this.constraints=[];this.limbs=[];
    root.updateMatrixWorld(true);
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
    const chest=pt(this.torso,v(0,.98,0),.48,.45);
    const pack=pt(this.torso,v(0,1.12,-.36),.25,.45);
    this.cluster([this.hipL,this.hipR,this.shoulderL,this.shoulderR,this.neck,chest,pack]);
    this.hipRest=this.hipL.start.clone().add(this.hipR.start).multiplyScalar(.5);
    this.headCenter=pt(this.head,v(0,.30,0),.59,.65);
    this.face=pt(this.head,v(0,.08,.56),.22,.65);
    const crest=pt(this.head,v(0,.88,0),.16,.65);
    this.cluster([this.neck,this.headCenter,this.face,crest]);
    // The rigid head shares a neck pivot with the torso.
    this.headRestForward=this.face.start.clone().sub(this.neck.start);
    this.headRestUp=this.headCenter.start.clone().sub(this.neck.start);
    for(const side of ['L','R']){
      const sign=side==='L'?-1:1;
      for(const type of ['Arm','Leg']){
        const top=root.getObjectByName(type+side),end=root.getObjectByName((type==='Arm'?'Elbow':'Knee')+side);
        const first=type==='Arm'?this['shoulder'+side]:this['hip'+side];
        const middle=joint(end.name,.125,1.1);
        const tipLocal=type==='Arm'?v(sign*.13,-.24,.04):v(0,-.14,.13);
        const tip=pt(end,tipLocal,type==='Arm'?.15:.145,1.35);
        this.link(first,middle);this.link(middle,tip);
        // Keep limb chains from folding completely in on themselves.
        const min=Math.sqrt(first.start.distanceToSquared(middle.start)+middle.start.distanceToSquared(tip.start)-1.12*first.start.distanceTo(middle.start)*middle.start.distanceTo(tip.start));
        this.link(first,tip,min,true);
        this.limbs.push({top,end,first,middle,tip,tipLocal});
      }
    }
    this.reset();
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
      for(const q of this.points)q.p.y=Math.max(q.p.y,this.floorY+q.r);
    }
    // Ground friction and low restitution, applied once per timestep.
    for(const q of this.points)if(q.p.y<=this.floorY+q.r+.001){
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
  leaveRagdoll();
  if(mixer){mixer.stopAllAction();mixer.uncacheRoot(model)}if(model){holder.remove(model);dispose(model)}
  holder.position.set(0,0,0); holder.scale.setScalar(1);model=root;holder.add(model);clips=animations||[];sampleParts=parts;currentName=name;mixer=new T.AnimationMixer(model);mixer.addEventListener('finished',e=>{if(e.action===action){setPlaying(false);updateTime()}});action=null;materials=[];originals=new Map();
  let triangles=0;
  model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.geometry?.attributes.position)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!materials.includes(m)){materials.push(m);originals.set(m,{color:m.color?.clone(),roughness:m.roughness,metalness:m.metalness})}}});
  $('model-name').textContent=name;$('model-type').textContent=demo?'Демо · оригинальная геометрия':'Импортированный glTF';$('triangles').textContent=Math.round(triangles).toLocaleString('ru');$('materials').textContent=materials.length;$('animations').textContent=clips.length;$('stats').textContent=Math.round(triangles).toLocaleString('ru')+' tris';
  $('material').replaceChildren(...materials.map((m,i)=>new Option(m.name||'Материал '+(i+1),i)));$('clip').replaceChildren(...(clips.length?clips.map((c,i)=>new Option(c.name||'Clip '+(i+1),i)):[new Option('Нет анимаций','')]));
  if(demo)$('clip').append(new Option('Ragdoll · физическое падение','ragdoll'));
  $('clip').disabled=!clips.length&&!demo;
  $('motion-hint').textContent=demo?'10 движений MILO + Ragdoll · гравитация и столкновение с полом':clips.length?'Доступные клипы из импортированного GLB':'У модели нет клипов. Добавь скелет и анимации в Blender; автоматического переноса движений пока нет.';
  syncMaterial();buildExpressions();fit();selectClip(0);msg((demo?'Готово · демонстрационный персонаж':'Импортировано: '+name)+(software?' · CPU-просмотр (упрощено)':''));
}
function fit(){if(!model)return;if(ragdoll){setView('iso');return;}holder.position.set(0,0,0);holder.scale.setScalar(1);holder.updateMatrixWorld(true);const b=new T.Box3().setFromObject(model);if(b.isEmpty())return;const size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const s=2.8/Math.max(size.x,size.y,size.z,.0001);holder.scale.setScalar(s);holder.position.set(-c.x*s,-b.min.y*s,-c.z*s);viewCenter.set(0,size.y*s*.51,0);frameRadius=Math.max(2.4,size.length()*s);setView('iso');}
function setView(which){const dir={front:[0,.13,1],side:[1,.13,0],back:[0,.13,-1],iso:[.55,.22,1]}[which];const aspect=Math.max(.4,camera.aspect);let d=frameRadius*1.6/Math.min(1,aspect);camera.position.copy(viewCenter).add(new T.Vector3(...dir).normalize().multiplyScalar(d));controls.target.copy(viewCenter);controls.minDistance=frameRadius*.35;controls.maxDistance=frameRadius*7;controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===which))}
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
  leaveRagdoll();
  if(action)action.stop();action=null;
  if(i==='ragdoll'&&sampleParts){
    ragdoll=new DemoRagdoll(model,-holder.position.y/holder.scale.y,holder.scale.y);
    $('timeline').max=ragdoll.duration;$('endtime').textContent=ragdoll.duration.toFixed(2)+'s';
    for(const id of ['timeline','play','rewind','step-back','step-forward','loop','speed'])$(id).disabled=false;
    msg('Ragdoll · физический тест MILO, не клип GLB');updateTime();return;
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
function buildExpressions(){const e=$('expressions');e.replaceChildren();if(sampleParts){let p=sampleParts;e.append(slider('Веки',1,v=>p.eyes.forEach(o=>o.scale.y=Math.max(.03,v))),slider('Брови',0,v=>p.brows.forEach(o=>o.position.y=.50+v*.09),-1,1),slider('Улыбка',1,v=>p.mouth.scale.y=.25+v*.75));return}let n=0;model.traverse(o=>{if(!o.morphTargetDictionary||!o.morphTargetInfluences)return;for(const [name,i]of Object.entries(o.morphTargetDictionary)){e.append(slider((o.name?o.name+' / ':'')+name,o.morphTargetInfluences[i],v=>o.morphTargetInfluences[i]=v));n++}});if(!n){const p=document.createElement('p');p.className='hint';p.textContent='У модели нет morph targets. Добавь мимику в Blender и повторно импортируй GLB.';e.append(p)}}
function loadDemo(){generation++;const {root,clips,parts}=buildSample();setAsset(root,clips,'MILO / 01',true,parts)}
async function importFiles(list){const files=Array.from(list);const source=files.find(f=>/\.glb$/i.test(f.name))||files.find(f=>/\.gltf$/i.test(f.name));if(!source){msg('Выбери .glb или .gltf вместе с его ресурсами.',true);return}let ticket=++generation;msg('Импортирую '+source.name+'…');let urls=new Map();const manager=new T.LoadingManager();for(const f of files){urls.set(f.name,URL.createObjectURL(f))}manager.setURLModifier(url=>{if(url.startsWith('data:')||url.startsWith('blob:'))return url;const name=decodeURIComponent(url.split('/').pop());return urls.get(name)||url});try{const data=await source.arrayBuffer();const gltf=await new GLTFLoader(manager).parseAsync(data,'');if(ticket!==generation){dispose(gltf.scene);return}setAsset(gltf.scene,gltf.animations,source.name.replace(/\.[^.]+$/,''))}catch(e){if(ticket===generation)msg('Не удалось импортировать. Проверь GLB или приложи текстуры и BIN. '+e.message,true)}finally{urls.forEach(URL.revokeObjectURL);$('files').value=''}}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function exportModel(){if(!model)return;const b=$('export');b.disabled=true;const wasPlaying=isPlaying;isPlaying=false;const exported=model,physics=ragdoll;if(physics)physics.restore();const name=currentName.replace(/[^\p{L}\p{N}_-]+/gu,'-');try{msg('Собираю GLB…');const result=await new GLTFExporter().parseAsync(exported,{binary:true,animations:clips,onlyVisible:false});download(new Blob([result],{type:'model/gltf-binary'}),name+'.glb');msg('GLB экспортирован · '+(result.byteLength/1024/1024).toFixed(2)+' MB')}catch(e){msg('Ошибка экспорта: '+e.message,true)}finally{if(physics&&ragdoll===physics)physics.apply();isPlaying=wasPlaying;b.disabled=false}}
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
loadDemo();$('loading').hidden=true;
renderer.setAnimationLoop(()=>{let dt=Math.min(.05,clock.getDelta());if(isPlaying&&ragdoll){ragdoll.advance(dt*Number($('speed').value));if(ragdoll.time>=ragdoll.duration){if($('loop').getAttribute('aria-pressed')==='true')ragdoll.reset();else setPlaying(false)}updateTime()}else if(isPlaying&&action){mixer.update(dt);updateTime()}controls.update();renderer.render(scene,camera)});