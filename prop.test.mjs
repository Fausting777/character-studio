import * as T from 'three';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {PROP_CATEGORIES,PROP_PRESETS,normalizeProp,buildPropGeometry} from './prop-builder.js';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}};
const target=process.argv[2]||null,manifest=[],signatures=new Set();
function inspect(root){
 let triangles=0,meshes=0;const hash=createHash('sha256');root.updateMatrixWorld(true);
 root.traverse(o=>{if(!o.isMesh)return;meshes++;const p=o.geometry.attributes.position,n=o.geometry.attributes.normal,idx=o.geometry.index;
 assert(p?.array.every(Number.isFinite),o.name);if(n)assert(n.array.every(Number.isFinite),o.name);
 triangles+=(idx?.count||p.count)/3;hash.update(Buffer.from(p.array.buffer,p.array.byteOffset,p.array.byteLength));hash.update(JSON.stringify(o.matrixWorld.elements));
 for(const m of (Array.isArray(o.material)?o.material:[o.material]))assert(m.color.toArray().every(Number.isFinite));
 });
 assert(triangles>=12&&triangles<100000);assert(meshes>1);const b=new T.Box3().setFromObject(root);const v=b.getSize(new T.Vector3());assert(v.toArray().every(x=>Number.isFinite(x)&&x>0&&x<20));assert(Math.abs(b.min.y)<.0001,'not grounded');return{triangles,meshes,dimensions:v.toArray(),signature:hash.digest('hex')};
}
assert.equal(Object.keys(PROP_PRESETS).length,126);assert.equal(Object.keys(PROP_CATEGORIES).length,16);
assert.equal(normalizeProp({type:'oops',scale:99}).scale,3);
for(const [type,p] of Object.entries(PROP_PRESETS)){
 const {root}=buildPropGeometry(p),a=inspect(root);
 assert(!signatures.has(a.signature),'duplicate geometry '+type);signatures.add(a.signature);
 const bytes=await new GLTFExporter().parseAsync(root,{binary:true,animations:[]});
 assert(bytes.byteLength>1500);const back=await new GLTFLoader().parseAsync(bytes,'');const b=inspect(back.scene);
 assert.equal(back.animations.length,0);assert.equal(a.triangles,b.triangles);
 for(let i=0;i<3;i++)assert(Math.abs(a.dimensions[i]-b.dimensions[i])<.0002);
 const scaled=inspect(buildPropGeometry({...p,scale:2}).root);for(let i=0;i<3;i++)assert(Math.abs(scaled.dimensions[i]-a.dimensions[i]*2)<.0002);
 inspect(buildPropGeometry({...p,detail:false,scale:.25,main:'#223344',accent:'#7799bb',trim:'#ccbbaa'}).root);
 const entry={id:type,category:p.category,name:p.label,description:p.description,path:p.category+'/'+type+'.glb',dimensionsMeters:a.dimensions.map(x=>+x.toFixed(5)),triangles:a.triangles,meshes:a.meshes,bytes:bytes.byteLength};manifest.push(entry);
 if(target){const dir=path.join(target,p.category);await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(target,entry.path),Buffer.from(bytes));}
 console.log('PROP_OK',type,a.triangles,a.meshes,bytes.byteLength);
}
if(target){await fs.mkdir(target,{recursive:true});await fs.writeFile(path.join(target,'catalog.json'),JSON.stringify({version:'0.14.0',units:'metres',categories:PROP_CATEGORIES,models:manifest},null,2));await fs.writeFile(path.join(target,'README.txt'),'FORGE Character Studio 0.14 — 126 оригинальных процедурных GLB\nМасштаб: метры; основание установлено на Y=0, материалы PBR. Импортируйте в Godot, Blender, Unity или Unreal. Статичные стилизованные ассеты, физику и коллайдеры добавляйте в движке. catalog.json содержит размеры, треугольники и путь каждого файла.\n');}
console.log('ALL_126_PROPS_OK',signatures.size,manifest.reduce((a,m)=>a+m.bytes,0));
