import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { createForgeServer, encryptKey, decryptKey } from './server.mjs';

const pass='test-only-long-passphrase',key='test-only-placeholder-not-a-real-key-123456';
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf2kAAAAASUVORK5CYII=';
test('AES-GCM vault: randomized, authenticated, provider-bound, correct passphrase',()=>{
 const a=encryptKey('gemini',key,pass),b=encryptKey('gemini',key,pass);
 assert.notEqual(a.salt,b.salt);assert.notEqual(a.iv,b.iv);assert.ok(!JSON.stringify(a).includes(key));assert.equal(decryptKey('gemini',a,pass).toString(),key);
 assert.throws(()=>decryptKey('gemini',a,'wrong-passphrase-000'),/Неверная/);
 assert.throws(()=>decryptKey('openai',a,pass),/Неверная/);
 const tag=Buffer.from(a.tag,'base64');tag[0]^=1;assert.throws(()=>decryptKey('gemini',{...a,tag:tag.toString('base64')},pass),/Неверная/);
});
test('local HTTP API: no secret output, origin/token defense, explicit consent, expiration, two mocked providers, restart lock',async()=>{
 const vaultDir=await fs.mkdtemp(path.join(os.tmpdir(),'forge-test-vault-'));let t=Date.now(),calls=[];
 const fake=async(url,options)=>{calls.push({url,options});if(url.includes('googleapis.com'))return new Response(JSON.stringify({steps:[{type:'model_output',content:[{type:'image',data:png,mime_type:'image/png'}]}]}),{status:200});return new Response(JSON.stringify({data:[{b64_json:png}]}),{status:200})};
 let server=createForgeServer({vaultDir,fetchImpl:fake,now:()=>t});const start=async()=>{server.listen(0,'127.0.0.1');await once(server,'listening');return 'http://127.0.0.1:'+server.address().port};let base=await start();
 const close=async()=>{server.closeAllConnections();await new Promise(r=>server.close(r))};
 try{
 let st=await (await fetch(base+'/api/status')).json();assert.ok(st.local);assert.ok(!st.providers.gemini.saved);
 let csrf=st.csrf;
 const post=(route,data,origin=base,token=csrf)=>fetch(base+'/api/'+route,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Forge-Session':token},body:JSON.stringify(data)});
 const save={provider:'gemini',key,passphrase:pass};
 assert.equal((await post('save',save,'https://evil.example')).status,403);
 assert.equal((await post('save',save,base,'wrong')).status,403);
 assert.equal((await post('save',save)).status,200);
 const stored=await fs.readFile(path.join(vaultDir,'gemini.json'),'utf8');assert.ok(!stored.includes(key)&&!stored.includes(pass));
 st=await (await fetch(base+'/api/status')).json();assert.equal(st.providers.gemini.saved,true);assert.equal(st.providers.gemini.unlocked,false);assert.ok(!JSON.stringify(st).includes(key));
 assert.equal((await fetch(base+'/gemini.json')).status,404);
 assert.equal((await post('generate',{provider:'gemini',prompt:'original fictional space habitat',format:'square',confirm:true})).status,423);
 assert.equal((await post('unlock',{provider:'gemini',passphrase:'not-the-right-passphrase'})).status,401);
 assert.equal((await post('unlock',{provider:'gemini',passphrase:pass})).status,200);
 assert.equal((await post('generate',{provider:'gemini',prompt:'original fictional space habitat',format:'square'})).status,400);
 assert.equal(calls.length,0);
 let img=await post('generate',{provider:'gemini',prompt:'original fictional space habitat',format:'square',confirm:true});assert.equal(img.status,200);assert.equal(img.headers.get('content-type'),'image/png');assert.equal(Buffer.from(await img.arrayBuffer()).toString('base64'),png);
 assert.equal(calls[0].url,'https://generativelanguage.googleapis.com/v1beta/interactions');assert.equal(calls[0].options.headers['x-goog-api-key'],key);assert.equal(JSON.parse(calls[0].options.body).model,'gemini-nano-banana-3');
 assert.equal((await post('save',{provider:'openai',key,passphrase:pass})).status,200);assert.equal((await post('unlock',{provider:'openai',passphrase:pass})).status,200);t+=3100;
 img=await post('generate',{provider:'openai',prompt:'fictional character',format:'portrait',confirm:true});assert.equal(img.status,200);assert.equal(calls[1].url,'https://api.openai.com/v1/images/generations');assert.equal(calls[1].options.headers.Authorization,'Bearer '+key);assert.equal(JSON.parse(calls[1].options.body).model,'gpt-image-2.6-flare');
 t+=600001;st=await (await fetch(base+'/api/status')).json();assert.ok(!st.providers.openai.unlocked&&!st.providers.gemini.unlocked);
 assert.equal((await post('generate',{provider:'openai',prompt:'fictional character',format:'square',confirm:true})).status,423);
 await close();server=createForgeServer({vaultDir,fetchImpl:fake,now:()=>t});base=await start();st=await (await fetch(base+'/api/status')).json();csrf=st.csrf;assert.ok(st.providers.gemini.saved&&!st.providers.gemini.unlocked);
 assert.equal((await post('delete',{provider:'gemini',passphrase:pass,confirm:false})).status,400);assert.equal((await post('delete',{provider:'gemini',passphrase:pass,confirm:true})).status,200);assert.equal((await (await fetch(base+'/api/status')).json()).providers.gemini.saved,false);
 }finally{if(server.listening)await close();await fs.rm(vaultDir,{recursive:true,force:true})}
});
