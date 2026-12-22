import * as T from 'three';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { CHARACTER_PRESETS, BUILDING_PRESETS,buildCharacterGeometry,buildBuildingGeometry,normalizeBuilding } from './character-builder.js';
globalThis.FileReader=class{readAsArrayBuffer(blob){blob.arrayBuffer().then(v=>{this.result=v;this.onloadend?.()})}};
const src=fs.readFileSync(new URL('./studio.js',import.meta.url),'utf8');
const lib=new Function('T',src.slice(src.indexOf('const mat='),src.indexOf('function dispose'))+';return {mat,ell,group,capsule,bend,buildMotionClips,DemoRagdoll,makeRig,rigValidation}') (T);
function validate(root){let n=0;root.traverse(o=>{if(o.isMesh){assert(o.geometry.attributes.position.array.every(Number.isFinite));if(o.geometry.attributes.normal)assert(o.geometry.attributes.normal.array.every(Number.isFinite));n+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3}});const bounds=new T.Box3().setFromObject(root);assert(!bounds.isEmpty());assert(bounds.min.toArray().concat(bounds.max.toArray()).every(Number.isFinite));assert(n>300&&n<180000);return n;}
async function roundtrip(root, clips){const data=await new GLTFExporter().parseAsync(root,{binary:true,animations:clips});assert(data.byteLength>1000);let gltf=await new GLTFLoader().parseAsync(data,'');assert.equal(gltf.animations.length,clips.length);validate(gltf.scene);return data.byteLength;}
for(const [type,p] of Object.entries(CHARACTER_PRESETS)){
 const {root}=buildCharacterGeometry(p,lib),n=validate(root),clips=lib.buildMotionClips(root);assert.equal(clips.length,10);
 for(const clip of clips)assert(clip.tracks.every(t=>t.values.every(Number.isFinite)));
 const rig=lib.makeRig(root,true,1);assert.equal(lib.rigValidation(rig),'');
 const size=await roundtrip(root,clips);console.log('CHARACTER',type,n,size);
 const extreme=buildCharacterGeometry({...p,height:1.35,body:.75,head:1.35,arms:.75,legs:1.35},lib);validate(extreme.root);
}
for(const [type,p] of Object.entries(BUILDING_PRESETS)){
 const {root}=buildBuildingGeometry({...p,type});const n=validate(root);const size=await roundtrip(root,[]);validate(buildBuildingGeometry({...p,type,width:4,depth:4,levels:12}).root);console.log('BUILDING',type,n,size);
}
assert.equal(normalizeBuilding({type:'garbage',width:999}).width,24);console.log('ALL_ASSETS_OK');

