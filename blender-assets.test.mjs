import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
for(let n=1;n<=54;n++){
 const id='arm_ref'+String(n).padStart(2,'0');
 const b=await fs.readFile(new URL('./assets/armory/'+id+'.glb',import.meta.url));
 assert.equal(b.readUInt32LE(0),0x46546c67);assert.equal(b.readUInt32LE(4),2);
 assert.equal(b.readUInt32LE(8),b.length);
 const size=b.readUInt32LE(12);assert.equal(b.readUInt32LE(16),0x4e4f534a);
 const j=JSON.parse(b.subarray(20,20+size).toString('utf8'));
 assert(j.meshes.length>5);assert(j.materials.length>=3);assert(j.images.length>=2);
 assert(j.images.every(i=>i.bufferView!==undefined&&!i.uri));
 assert(!j.animations?.length);assert(!j.skins?.length);
 assert(!j.nodes.some(n=>n.name?.includes('Concept image')));
 console.log('BLENDER_GLB_OK',id,j.meshes.length,j.images.length,b.length);
}

