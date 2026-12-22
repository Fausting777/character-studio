import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=id=>document.getElementById(id);
const view=$('viewport'), status=$('status');
function msg(s,err=false){status.textContent=s;status.classList.toggle('error',err)}
const scene=new T.Scene();scene.background=new T.Color('#60686c');
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;view.append(renderer.domElement);
const camera=new T.PerspectiveCamera(42,1,.05,1000);camera.position.set(3.1,2.4,5.6);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.autoRotateSpeed=.9;controls.target.set(0,1.3,0);
const room=new RoomEnvironment(),pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(room,.05);scene.environment=env.texture;room.dispose();pmrem.dispose();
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
  let arms=[],legs=[];
  for(const s of [-1,1]){
    const a=group(torso,s<0?'ArmL':'ArmR',[s*.43,1.27,0]);a.rotation.z=s*.15;
    capsule(a,'UpperArm'+s,[0,0,0],[s*.23,-.38,.04],.13,bodyMat);ell(a,'Cuff'+s,[s*.22,-.35,.04],[.155,.10,.15],gold);ell(a,'Paw'+s,[s*.25,-.46,.06],[.16,.19,.155],teal);for(let i=0;i<3;i++)ell(a,'Finger'+s+i,[s*.25+(i-1)*.07,-.57,.14],[.04,.061,.042],dark);arms.push(a);
    const l=group(torso,s<0?'LegL':'LegR',[s*.22,.43,0]);capsule(l,'Shin'+s,[0,0,0],[0,-.28,.02],.15,bodyMat);ell(l,'Foot'+s,[0,-.31,.13],[.19,.13,.26],dark);ell(l,'Toe'+s,[0,-.29,.29],[.15,.095,.105],teal);legs.push(l);
  }
  ell(torso,'Collar',[0,1.57,0],[.38,.10,.35],dark);
  ell(torso,'Badge',[0,1.38,.408],[.105,.10,.04],teal);ell(torso,'BadgeCore',[0,1.38,.448],[.046,.046,.017],gold);
  const backpack=ell(torso,'Pack',[0,1.12,-.36],[.32,.37,.22],teal);ell(torso,'PackStripe',[0,1.12,-.55],[.07,.27,.02],gold);
  // tuft sculpting as small swept geometry rather than a heavy fur system
  for(let i=0;i<5;i++){let p=ell(head,'Tuft'+i,[(i-2)*.10,.77-Math.abs(i-2)*.027,.175],[.085,.19,.095],belly);p.rotation.z=(i-2)*.30}
  const keys=(name,prop,t,v)=>new T.NumberKeyframeTrack(name+'.'+prop,t,v);
  const idle=new T.AnimationClip('Idle · дыхание',2.4,[keys('Torso','position[y]',[0,.6,1.2,1.8,2.4],[0,.024,0,.024,0]),keys('Head','rotation[z]',[0,1.2,2.4],[-.025,.025,-.025])]);
  const walk=new T.AnimationClip('Walk · шаг',1.25,[keys('ArmL','rotation[x]',[0,.3125,.625,.9375,1.25],[0,.46,0,-.46,0]),keys('ArmR','rotation[x]',[0,.3125,.625,.9375,1.25],[0,-.46,0,.46,0]),keys('LegL','rotation[x]',[0,.3125,.625,.9375,1.25],[0,-.48,0,.48,0]),keys('LegR','rotation[x]',[0,.3125,.625,.9375,1.25],[0,.48,0,-.48,0]),keys('Torso','position[y]',[0,.3125,.625,.9375,1.25],[0,.055,0,.055,0])]);
  const wave=new T.AnimationClip('Wave · приветствие',2.1,[keys('ArmR','rotation[z]',[0,.35,.75,1.15,1.55,2.1],[.15,1.95,1.55,1.95,1.55,.15]),keys('Head','rotation[z]',[0,.6,1.5,2.1],[0,-.1,-.1,0])]);
  const rot=new T.Euler(),q=new T.Quaternion();
  // glTF supports quaternion rotation tracks. Convert scalar Euler tracks into whole-quaternion keys.
  for(const clip of [idle,walk,wave])clip.tracks=clip.tracks.map(tr=>{if(!tr.name.includes('rotation['))return tr;const match=tr.name.match(/^(.*)\.rotation\[([xyz])\]$/);const o=root.getObjectByName(match[1]);const vals=[];for(const value of tr.values){rot.copy(o.rotation);rot[match[2]]=value;q.setFromEuler(rot);vals.push(q.x,q.y,q.z,q.w)}return new T.QuaternionKeyframeTrack(match[1]+'.quaternion',tr.times,vals)}).map(tr=>{if(tr.name!=='Torso.position[y]')return tr;return new T.VectorKeyframeTrack('Torso.position',tr.times,Array.from(tr.values).flatMap(y=>[0,y,0]))});
  return {root,clips:[idle,walk,wave],parts:{eyes,brows,mouth}};
}
function dispose(obj){const geos=new Set(),mats=new Set(),tex=new Set();obj.traverse(o=>{if(o.geometry)geos.add(o.geometry);for(const m of (Array.isArray(o.material)?o.material:o.material?[o.material]:[])){mats.add(m);for(const v of Object.values(m))if(v?.isTexture)tex.add(v)}});geos.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());tex.forEach(t=>t.dispose())}
function setAsset(root,animations,name,demo=false,parts=null){
  if(mixer){mixer.stopAllAction();mixer.uncacheRoot(model)}if(model){holder.remove(model);dispose(model)}
  holder.position.set(0,0,0); holder.scale.setScalar(1);model=root;holder.add(model);clips=animations||[];sampleParts=parts;currentName=name;mixer=new T.AnimationMixer(model);action=null;materials=[];originals=new Map();
  let triangles=0;
  model.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;if(o.geometry?.attributes.position)triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;for(const m of (Array.isArray(o.material)?o.material:[o.material]))if(m&&!materials.includes(m)){materials.push(m);originals.set(m,{color:m.color?.clone(),roughness:m.roughness,metalness:m.metalness})}}});
  $('model-name').textContent=name;$('model-type').textContent=demo?'Демо · оригинальная геометрия':'Импортированный glTF';$('triangles').textContent=Math.round(triangles).toLocaleString('ru');$('materials').textContent=materials.length;$('animations').textContent=clips.length;$('stats').textContent=Math.round(triangles).toLocaleString('ru')+' tris';
  $('material').replaceChildren(...materials.map((m,i)=>new Option(m.name||'Материал '+(i+1),i)));$('clip').replaceChildren(...(clips.length?clips.map((c,i)=>new Option(c.name||'Clip '+(i+1),i)):[new Option('Нет анимаций','')]));
  $('clip').disabled=!clips.length;syncMaterial();buildExpressions();fit();selectClip(0);msg(demo?'Готово · демонстрационный персонаж':'Импортировано: '+name);
}
function fit(){if(!model)return;holder.position.set(0,0,0);holder.scale.setScalar(1);holder.updateMatrixWorld(true);const b=new T.Box3().setFromObject(model);if(b.isEmpty())return;const size=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());const s=2.8/Math.max(size.x,size.y,size.z,.0001);holder.scale.setScalar(s);holder.position.set(-c.x*s,-b.min.y*s,-c.z*s);viewCenter.set(0,size.y*s*.51,0);frameRadius=Math.max(2.4,size.length()*s);setView('iso');}
function setView(which){const dir={front:[0,.13,1],side:[1,.13,0],back:[0,.13,-1],iso:[.55,.22,1]}[which];const aspect=Math.max(.4,camera.aspect);let d=frameRadius*1.6/Math.min(1,aspect);camera.position.copy(viewCenter).add(new T.Vector3(...dir).normalize().multiplyScalar(d));controls.target.copy(viewCenter);controls.minDistance=frameRadius*.35;controls.maxDistance=frameRadius*7;controls.update();document.querySelectorAll('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===which))}
function selectClip(i){if(action)action.stop();action=null;if(clips[i]){action=mixer.clipAction(clips[i]);action.reset().play();action.paused=!isPlaying;action.timeScale=Number($('speed').value);$('timeline').max=Math.max(.001,clips[i].duration);$('endtime').textContent=clips[i].duration.toFixed(2)+'s'}else{$('timeline').max=1;$('endtime').textContent='0s'}$('timeline').disabled=!action;$('play').disabled=!action;$('rewind').disabled=!action;updateTime()}
function updateTime(){const duration=action?.getClip().duration||0,time=action?.time||0;$('timeline').value=time;$('time').textContent=time.toFixed(2)+' / '+duration.toFixed(2)+' s'}
function syncMaterial(){const m=materials[Number($('material').value)];$('material').disabled=!m;$('color').disabled=!m?.color;$('rough').disabled=typeof m?.roughness!=='number';$('metal').disabled=typeof m?.metalness!=='number';$('reset-material').disabled=!m;if(m?.color)$('color').value='#'+m.color.getHexString();if(typeof m?.roughness==='number')$('rough').value=m.roughness;if(typeof m?.metalness==='number')$('metal').value=m.metalness;$('rough-value').textContent=Number($('rough').value).toFixed(2);$('metal-value').textContent=Number($('metal').value).toFixed(2)}
function slider(title,v,fn,min=0,max=1){const label=document.createElement('label');label.className='range';label.append(document.createTextNode(title));const out=document.createElement('output');out.textContent=v.toFixed(2);label.append(out);const inp=document.createElement('input');Object.assign(inp,{type:'range',min,max,step:.01,value:v});inp.setAttribute('aria-label',title);inp.addEventListener('input',()=>{let x=+inp.value;out.textContent=x.toFixed(2);fn(x)});label.append(inp);return label}
function buildExpressions(){const e=$('expressions');e.replaceChildren();if(sampleParts){let p=sampleParts;e.append(slider('Веки',1,v=>p.eyes.forEach(o=>o.scale.y=Math.max(.03,v))),slider('Брови',0,v=>p.brows.forEach(o=>o.position.y=.50+v*.09),-1,1),slider('Улыбка',1,v=>p.mouth.scale.y=.25+v*.75));return}let n=0;model.traverse(o=>{if(!o.morphTargetDictionary||!o.morphTargetInfluences)return;for(const [name,i]of Object.entries(o.morphTargetDictionary)){e.append(slider((o.name?o.name+' / ':'')+name,o.morphTargetInfluences[i],v=>o.morphTargetInfluences[i]=v));n++}});if(!n){const p=document.createElement('p');p.className='hint';p.textContent='У модели нет morph targets. Добавь мимику в Blender и повторно импортируй GLB.';e.append(p)}}
function loadDemo(){generation++;const {root,clips,parts}=buildSample();setAsset(root,clips,'MILO / 01',true,parts)}
async function importFiles(list){const files=Array.from(list);const source=files.find(f=>/\.glb$/i.test(f.name))||files.find(f=>/\.gltf$/i.test(f.name));if(!source){msg('Выбери .glb или .gltf вместе с его ресурсами.',true);return}let ticket=++generation;msg('Импортирую '+source.name+'…');let urls=new Map();const manager=new T.LoadingManager();for(const f of files){urls.set(f.name,URL.createObjectURL(f))}manager.setURLModifier(url=>{if(url.startsWith('data:')||url.startsWith('blob:'))return url;const name=decodeURIComponent(url.split('/').pop());return urls.get(name)||url});try{const data=await source.arrayBuffer();const gltf=await new GLTFLoader(manager).parseAsync(data,'');if(ticket!==generation){dispose(gltf.scene);return}setAsset(gltf.scene,gltf.animations,source.name.replace(/\.[^.]+$/,''))}catch(e){if(ticket===generation)msg('Не удалось импортировать. Проверь GLB или приложи текстуры и BIN. '+e.message,true)}finally{urls.forEach(URL.revokeObjectURL);$('files').value=''}}
function download(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
async function exportModel(){if(!model)return;const b=$('export');b.disabled=true;const wasPlaying=isPlaying;isPlaying=false;const exported=model;const name=currentName.replace(/[^\p{L}\p{N}_-]+/gu,'-');try{msg('Собираю GLB…');const result=await new GLTFExporter().parseAsync(exported,{binary:true,animations:clips,onlyVisible:false});download(new Blob([result],{type:'model/gltf-binary'}),name+'.glb');msg('GLB экспортирован · '+(result.byteLength/1024/1024).toFixed(2)+' MB')}catch(e){msg('Ошибка экспорта: '+e.message,true)}finally{isPlaying=wasPlaying;b.disabled=false}}
$('sample').onclick=loadDemo;$('import').onclick=()=>$('files').click();$('files').onchange=e=>importFiles(e.target.files);$('reference').onclick=$('ref-preview').onclick=()=>$('ref-file').click();$('ref-file').onchange=e=>{let f=e.target.files[0];if(!f)return;if(refURL)URL.revokeObjectURL(refURL);refURL=URL.createObjectURL(f);const img=new Image();img.alt='Эскиз персонажа';img.src=refURL;$('ref-preview').replaceChildren(img);msg('Эскиз загружен локально')};
$('export').onclick=exportModel;$('png').onclick=()=>{renderer.render(scene,camera);renderer.domElement.toBlob(b=>{if(b){download(b,'character-preview.png');msg('PNG экспортирован')}},'image/png')};$('fit').onclick=fit;$('grid').onclick=e=>{grid.visible=!grid.visible;e.currentTarget.setAttribute('aria-pressed',grid.visible)};$('spin').onclick=e=>{controls.autoRotate=!controls.autoRotate;e.currentTarget.setAttribute('aria-pressed',controls.autoRotate)};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
$('material').onchange=syncMaterial;$('color').oninput=e=>materials[+$('material').value]?.color?.set(e.target.value);$('rough').oninput=e=>{const m=materials[+$('material').value];if(m)m.roughness=+e.target.value;$('rough-value').textContent=(+e.target.value).toFixed(2)};$('metal').oninput=e=>{const m=materials[+$('material').value];if(m)m.metalness=+e.target.value;$('metal-value').textContent=(+e.target.value).toFixed(2)};$('reset-material').onclick=()=>{const m=materials[+$('material').value],o=originals.get(m);if(!o)return;if(o.color)m.color.copy(o.color);if(o.roughness!==undefined)m.roughness=o.roughness;if(o.metalness!==undefined)m.metalness=o.metalness;syncMaterial()};
$('play').onclick=()=>{isPlaying=!isPlaying;if(action)action.paused=!isPlaying;$('play').textContent=isPlaying?'❚❚':'▶'};$('rewind').onclick=()=>{if(action){action.time=0;mixer.update(0);updateTime()}};$('clip').onchange=e=>selectClip(+e.target.value);$('speed').onchange=e=>{if(action)action.timeScale=+e.target.value};$('timeline').oninput=e=>{if(action){action.time=+e.target.value;mixer.update(0);$('time').textContent=action.time.toFixed(2)+' / '+action.getClip().duration.toFixed(2)+' s'}};
const presets={studio:['#60686c',0xffead5,3.8,0x99dbff,2.4,2.2],warm:['#756357',0xffbe83,4.2,0xfedcb6,1.7,1.7],night:['#293a50',0x86b9ff,2.8,0xf3b568,3.1,.7]};
document.querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>{const p=presets[b.dataset.light];scene.background.set(p[0]);floor.material.color.set(p[0]);$('background').value=p[0];key.color.setHex(p[1]);key.intensity=p[2];rim.color.setHex(p[3]);rim.intensity=p[4];hemi.intensity=p[5];document.querySelectorAll('[data-light]').forEach(x=>x.classList.toggle('active',x===b))});$('exposure').oninput=e=>{renderer.toneMappingExposure=+e.target.value;$('exposure-value').textContent=(+e.target.value).toFixed(2)};$('background').oninput=e=>{scene.background.set(e.target.value);floor.material.color.set(e.target.value)};
view.addEventListener('dragover',e=>{e.preventDefault();view.style.outline='2px solid #d3b985'});view.addEventListener('dragleave',()=>view.style.outline='');view.addEventListener('drop',e=>{e.preventDefault();view.style.outline='';importFiles(e.dataTransfer.files)});
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}).observe(view);
loadDemo();$('loading').hidden=true;
renderer.setAnimationLoop(()=>{let dt=Math.min(.05,clock.getDelta());if(isPlaying&&action){mixer.update(dt);updateTime()}controls.update();renderer.render(scene,camera)});