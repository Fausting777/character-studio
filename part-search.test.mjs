import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import * as T from 'three';
import {PROP_PRESETS,buildPropGeometry} from './prop-builder.js';
const source=await fs.readFile(new URL('./studio.js',import.meta.url),'utf8');
const start=source.indexOf('let partRows=[],partGroups=[];'),end=source.indexOf('function partSyncMaterial(){',start);
assert(start>=0&&end>start,'catalogue functions exist');
const fields=new Map();
class Option{constructor(text,value){this.text=String(text);this.label=this.text;this.value=String(value)}}
const $=id=>{if(!fields.has(id))fields.set(id,{value:'',hidden:false,disabled:false,textContent:'',options:[],replaceChildren(...args){this.options=args;this.value=''}});return fields.get(id)};
const ctx=vm.createContext({model:null,part:null,partList:[],partRest:new WeakMap(),getTransform:()=>({}),customEmptyState:()=>{},$,Option});
vm.runInContext(source.slice(start,end),ctx);
const run=s=>vm.runInContext(s,ctx);
function init(root){ctx.model=root;ctx.part=null;$('part-search').value='';$('part-group').value='';run('partPopulate()')}
function search(q){$('part-search').value=q;run('partRenderList()');return $('part-select').options}
for(const preset of Object.values(PROP_PRESETS)){
 const {root}=buildPropGeometry(preset);init(root);
 let expected=0;root.traverse(o=>{if(o.isMesh&&o.geometry?.attributes.position)expected++});
 assert.equal($('part-select').options.length,expected,preset.type);
 assert.equal($('part-suggestions').options.length,expected,preset.type);
 assert.equal(new Set($('part-select').options.map(o=>o.value)).size,expected);
 assert.equal(search('НЕСУЩЕСТВУЮЩАЯ_ДЕТАЛЬ_XYZ').length,0);
 assert.equal($('part-no-results').hidden,false);
 assert.equal(search('').length,expected);
}
const root=new T.Group(),head=new T.Group(),body=new T.Group();head.name='Head';body.name='Torso';root.add(head,body);
for(const [parent,name] of [[head,'HeadShell'],[head,'Eyeball-1'],[head,'Eyeball1'],[body,'Body']]){const n=new T.Mesh(new T.BoxGeometry());n.name=name;parent.add(n)}
init(root);
assert.equal(search('голова').length,3);assert.equal(search('eyeball').length,2);
assert.equal(search('Радужка').length,0); // nonexistent components are not invented
search('');$('part-group').value=$('part-group').options.find(o=>o.text==='Голова').value;run('partRenderList()');
assert.equal($('part-select').options.length,3);assert.equal($('part-suggestions').options.length,3);
assert.equal(search('Корпус').length,0);
$('part-group').value='';search('');root.children[0].remove(head.children[1]);run('partPopulate()');assert.equal(search('Eyeball').length,1);
console.log('PART_CATALOGUE_OK: all 126 props; exact mesh list, unique IDs, groups, aliases, empty searches and mutations');
