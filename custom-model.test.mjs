import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}};
const src=await fs.readFile(new URL('./studio.js',import.meta.url),'utf8');
const lib=new Function('T',src.slice(src.indexOf('const PRIMITIVE_LABELS='),src.indexOf('function updateProfileUI'))+';return {PRIMITIVE_LABELS,validateProfile,makePrimitiveGeometry}')(T);
const points=[[10,10],[100,10],[100,50],[55,50],[55,90],[10,90]];
assert.equal(lib.validateProfile(points),'');
assert.notEqual(lib.validateProfile([[0,0],[20,20],[0,20],[20,0]]),'');
assert.notEqual(lib.validateProfile([[0,0],[0,0],[20,0]]),'');
assert.throws(()=>lib.makePrimitiveGeometry('profile',[],.5));
const root=new T.Group();root.name='Custom model';root.userData.forgeCustom=true;
let i=0;
for(const type of Object.keys(lib.PRIMITIVE_LABELS)){
 const g=lib.makePrimitiveGeometry(type,points,.25);
 assert(g.attributes.position.count>=3,type);assert(g.attributes.position.array.every(Number.isFinite),type);
 assert(g.attributes.normal.array.every(Number.isFinite),type);assert(!g.boundingBox.isEmpty(),type);
 const size=g.boundingBox.getSize(new T.Vector3()),d=type==='profile'?Math.max(size.x,size.y):Math.max(...size.toArray());
 assert(d>0,type);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0x568799,roughness:.65}));m.name=type;m.scale.setScalar(.3/d);m.position.set(i++*.5,-g.boundingBox.min.y*m.scale.y,0);root.add(m);
}
const binary=await new GLTFExporter().parseAsync(root,{binary:true});assert(binary.byteLength>1000);
const {scene}=await new GLTFLoader().parseAsync(binary,'');let meshes=[];scene.traverse(o=>{if(o.isMesh)meshes.push(o)});
assert.equal(meshes.length,Object.keys(lib.PRIMITIVE_LABELS).length);
assert(scene.children.some(n=>n.userData.forgeCustom));
for(const n of meshes){const sz=new T.Box3().setFromObject(n).getSize(new T.Vector3());assert(Math.abs(Math.max(...sz.toArray())-.3)<.0001,n.name)}
console.log('CUSTOM_MODEL_OK',meshes.length,'shapes, concave profile, invalid contours rejected, 30 cm GLB roundtrip');
