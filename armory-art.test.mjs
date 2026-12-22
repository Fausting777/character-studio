import assert from 'node:assert/strict';
import {PROP_PRESETS,buildPropGeometry} from './prop-builder.js';
const arm=Object.values(PROP_PRESETS).filter(p=>p.category.startsWith('arm_'));
assert.equal(arm.length,54);
for(let i=0;i<54;i++)assert.equal(arm[i].type,'arm_ref'+String(i+1).padStart(2,'0'));
assert.equal(new Set(arm.map(p=>[p.main,p.accent,p.trim].join('|'))).size,54);
let min=Infinity,max=0;
for(const p of arm){
 const {root}=buildPropGeometry(p);let meshes=0,tris=0,materials=new Set();
 root.traverse(o=>{if(o.isMesh){meshes++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;materials.add(o.material.name);}});
 assert(meshes>=10,p.type);assert(materials.size>=3,p.type);assert(tris<40000,p.type);
 min=Math.min(min,tris);max=Math.max(max,tris);
 assert.equal(root.userData.propSpec.category,p.category);
}
console.log('ARMORY_ART_OK',arm.length,'distinct palettes; mesh art; triangles',min,max);

