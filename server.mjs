import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes, scryptSync, createCipheriv, createDecipheriv, timingSafeEqual } from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT=path.dirname(fileURLToPath(import.meta.url));
const PROVIDERS=['gemini','openai'];
const TTL=10*60*1000;
const MAX_BODY=20*1024;
const models={gemini:'gemini-nano-banana-3',openai:'gpt-image-2.6-flare'};
const defaultVault=path.join(process.env.LOCALAPPDATA||process.env.XDG_DATA_HOME||path.join(os.homedir(),'.local','share'),'ForgeCharacterStudio','vault');
const aad=p=>Buffer.from('ForgeCharacterStudio-v1:'+p,'utf8');
const b64=b=>b.toString('base64');
const un64=s=>Buffer.from(s,'base64');
function fail(status,msg){return Object.assign(new Error(msg),{status,publicMessage:msg})}
function validateProvider(p){if(!PROVIDERS.includes(p))throw fail(400,'Неизвестный провайдер.');return p}
function validatePass(s){if(typeof s!=='string'||s.length<12||s.length>128)throw fail(400,'Нужна парольная фраза длиной от 12 до 128 символов.');return s}
function validateKey(s){if(typeof s!=='string'||s.length<20||s.length>512||!/^[!-~]+$/.test(s))throw fail(400,'Проверь формат API-ключа.');return s}
function derive(pass,salt){return scryptSync(pass,salt,32,{N:32768,r:8,p:1,maxmem:64*1024*1024})}
export function encryptKey(provider,secret,pass){
 validateProvider(provider);validatePass(pass);validateKey(secret);
 const salt=randomBytes(16),iv=randomBytes(12),derived=derive(pass,salt),plain=Buffer.from(secret,'utf8');
 try{const cipher=createCipheriv('aes-256-gcm',derived,iv);cipher.setAAD(aad(provider));const data=Buffer.concat([cipher.update(plain),cipher.final()]);return {v:1,kdf:'scrypt',cipher:'aes-256-gcm',salt:b64(salt),iv:b64(iv),tag:b64(cipher.getAuthTag()),data:b64(data)}}finally{derived.fill(0);plain.fill(0)}
}
export function decryptKey(provider,record,pass){
 validateProvider(provider);validatePass(pass);
 let derived;
 try{if(!record||record.v!==1||record.kdf!=='scrypt'||record.cipher!=='aes-256-gcm')throw Error('version');const salt=un64(record.salt),iv=un64(record.iv),tag=un64(record.tag),data=un64(record.data);
 if(salt.length!==16||iv.length!==12||tag.length!==16||data.length>512||data.length<20)throw Error('format');
 derived=derive(pass,salt);const decipher=createDecipheriv('aes-256-gcm',derived,iv);decipher.setAAD(aad(provider));decipher.setAuthTag(tag);const secret=Buffer.concat([decipher.update(data),decipher.final()]);try{validateKey(secret.toString('utf8'));return secret}catch(e){secret.fill(0);throw e}
 }catch{throw fail(401,'Неверная парольная фраза или повреждённое хранилище.')}finally{derived?.fill(0)}
}
async function readJson(req){
 if(!String(req.headers['content-type']||'').toLowerCase().startsWith('application/json'))throw fail(415,'Требуется JSON.');
 let bytes=0,parts=[];for await(const chunk of req){bytes+=chunk.length;if(bytes>MAX_BODY)throw fail(413,'Запрос слишком большой.');parts.push(chunk)}
 try{const o=JSON.parse(Buffer.concat(parts).toString('utf8'));if(!o||typeof o!=='object'||Array.isArray(o))throw Error();return o}catch{throw fail(400,'Некорректный JSON.')}
}
function sameToken(got,wanted){if(typeof got!=='string')return false;const a=Buffer.from(got),b=Buffer.from(wanted);return a.length===b.length&&timingSafeEqual(a,b)}
function reply(res,status,data){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))}
function securityHeaders(res){
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' blob: data:; media-src 'self' blob: data:; worker-src 'self' blob:; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; form-action 'self'; base-uri 'none'");
}
async function readLimitedJson(response){
 if(!response.body)return {};
 const reader=response.body.getReader();const chunks=[];let n=0;
 try{for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>28*1024*1024){await reader.cancel();throw fail(502,'Слишком большой ответ API.')}chunks.push(Buffer.from(value))}return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch(e){if(e.status)throw e;throw fail(502,'Некорректный ответ API.')}
}
async function generateImage(fetchImpl,provider,key,prompt,format){
 const isGemini=provider==='gemini',url=isGemini?'https://generativelanguage.googleapis.com/v1beta/interactions':'https://api.openai.com/v1/images/generations';
 const headers={'Content-Type':'application/json'};
 if(isGemini){headers['x-goog-api-key']=key.toString('utf8');headers['Api-Revision']='2026-05-20'}else headers.Authorization='Bearer '+key.toString('utf8');
 const aspect={square:'1:1',portrait:'2:3',landscape:'3:2'}[format],size={square:'1024x1024',portrait:'1024x1536',landscape:'1536x1024'}[format];
 const body=isGemini?{model:models.gemini,input:[{type:'text',text:prompt}],response_format:{type:'image',mime_type:'image/png',image_size:'1K',aspect_ratio:aspect}}:{model:models.openai,prompt,n:1,size,quality:'medium',output_format:'png'};
 let response;
 try{response=await fetchImpl(url,{method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(180000)})}catch{throw fail(502,'Нет ответа от API. Автоматический повтор не выполнялся.')}
 if(!response.ok){const code=response.status;try{await response.body?.cancel()}catch{};if(code===401||code===403)throw fail(502,'Провайдер отклонил API-ключ или доступ к модели ('+code+').');if(code===429)throw fail(502,'Лимит или баланс API исчерпан (429).');throw fail(502,'API вернул ошибку HTTP '+code+'. Повтор автоматически не выполнен.')}
 const json=await readLimitedJson(response);
 let image;if(isGemini){const steps=Array.isArray(json.steps)?json.steps:[];image=steps.filter(s=>s.type==='model_output').flatMap(s=>s.content||[]).find(x=>x.type==='image'&&x.data);if(!image&&json.output_image?.data)image=json.output_image;}else if(json.data?.[0]?.b64_json)image={type:'image',data:json.data[0].b64_json,mime_type:'image/png'};
 if(!image||typeof image.data!=='string')throw fail(502,'Модель не вернула изображение.');
 const bytes=Buffer.from(image.data,'base64');if(bytes.length<8||bytes.length>20*1024*1024||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))throw fail(502,'Полученное изображение не является допустимым PNG.');
 return bytes;
}
export function createForgeServer({vaultDir=defaultVault,fetchImpl=fetch,root=ROOT,now=()=>Date.now()}={}){
 const unlocked=new Map(),session=randomBytes(32).toString('hex');let activeRequest=false,lastGeneration=0,failures=0,lastFailure=0;
 const vaultFile=p=>path.join(vaultDir,p+'.json');
 function lock(p){const v=unlocked.get(p);if(v){v.key.fill(0);unlocked.delete(p)}}
 function prune(){for(const [p,v] of unlocked)if(v.until<=now())lock(p)}
 function unlock(p,key){lock(p);unlocked.set(p,{key,until:now()+TTL})}
 async function saved(p){try{await fs.access(vaultFile(p));return true}catch{return false}}
 async function readRecord(p){try{const data=await fs.readFile(vaultFile(p),'utf8');if(data.length>8192)throw Error();return JSON.parse(data)}catch{throw fail(404,'Ключ не сохранён или хранилище повреждено.')}}
 async function status(){prune();const providers={};for(const p of PROVIDERS)providers[p]={saved:await saved(p),unlocked:unlocked.has(p),until:unlocked.get(p)?.until||0,model:models[p]};return {local:true,csrf:session,providers}}
 async function verify(p,pass){if(now()-lastFailure>60000)failures=0;if(failures>=5)throw fail(429,'Слишком много неверных попыток. Подожди минуту.');try{let key=decryptKey(p,await readRecord(p),pass);failures=0;return key}catch(e){failures++;lastFailure=now();throw e}}
 function origin(){return 'http://127.0.0.1:'+server.address().port}
 async function serve(req,res,pathname){
 const allowed={'/':'index.html','/index.html':'index.html','/studio.css':'studio.css','/studio.js':'studio.js','/character-builder.js':'character-builder.js','/prop-builder.js':'prop-builder.js','/concept.js':'concept.js','/api.js':'api.js','/dictation.js':'dictation.js'};
 let source=allowed[pathname];if(source){let body=await fs.readFile(path.join(root,source));if(source==='index.html'){let html=body.toString('utf8').replace('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js','/vendor/three/build/three.module.js').replace('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/','/vendor/three/examples/jsm/');body=Buffer.from(html)}const type=source.endsWith('.html')?'text/html; charset=utf-8':source.endsWith('.css')?'text/css; charset=utf-8':'text/javascript; charset=utf-8';res.writeHead(200,{'Content-Type':type});res.end(body);return}
 // Only bundled decorative GLB assets from the numbered catalogue (no arbitrary paths).
 if(/^\/assets\/armory\/arm_ref(?:0[1-9]|[1-4][0-9]|5[0-4])\.glb$/.test(pathname)){
 const body=await fs.readFile(path.join(root,pathname.slice(1))).catch(()=>{throw fail(404,'Модель не найдена.')});
 res.writeHead(200,{'Content-Type':'model/gltf-binary'});res.end(body);return}
 // Only serve the locally installed Three.js module subtree, never vault data.
 if(pathname.startsWith('/vendor/three/')&&/^\/vendor\/three\/(?:build|examples\/jsm)\/[a-zA-Z0-9._/-]+\.js$/.test(pathname)){
 const base=path.resolve(root,'node_modules','three');const name=path.resolve(base,pathname.slice('/vendor/three/'.length));if(!name.startsWith(base+path.sep))throw fail(404,'Не найдено.');const bytes=await fs.readFile(name).catch(()=>{throw fail(404,'Локальная библиотека Three.js не установлена. Запусти npm install.')});res.writeHead(200,{'Content-Type':'text/javascript; charset=utf-8'});res.end(bytes);return}
 throw fail(404,'Не найдено.')
 }
 const server=http.createServer(async(req,res)=>{
  securityHeaders(res);
  try{
   if(req.headers.host!=='127.0.0.1:'+server.address().port||req.headers['sec-fetch-site']==='cross-site')throw fail(403,'Только локальный доступ.');
   const pathname=new URL(req.url,origin()).pathname;prune();
   if(req.method==='GET'&&pathname==='/api/status'){reply(res,200,await status());return}
   if(req.method==='GET'){await serve(req,res,pathname);return}
   if(req.method!=='POST'||!pathname.startsWith('/api/'))throw fail(405,'Метод не поддерживается.');
   if(req.headers.origin!==origin()||!sameToken(req.headers['x-forge-session'],session))throw fail(403,'Запрос разрешён только из локальной студии.');
   const data=await readJson(req),p=validateProvider(data.provider);
   if(pathname==='/api/save'){
    const pass=validatePass(data.passphrase),secret=validateKey(data.key);
    if(await saved(p)){const old=await verify(p,pass);old.fill(0)}
    const record=encryptKey(p,secret,pass);
    await fs.mkdir(vaultDir,{recursive:true,mode:0o700});
    const tmp=path.join(vaultDir,p+'-'+randomBytes(8).toString('hex')+'.tmp');
    try{await fs.writeFile(tmp,JSON.stringify(record),{mode:0o600,flag:'wx'});await fs.rename(tmp,vaultFile(p))}finally{await fs.rm(tmp,{force:true}).catch(()=>{})}
    lock(p);reply(res,200,await status());return
   }
   if(pathname==='/api/unlock'){const key=await verify(p,validatePass(data.passphrase));unlock(p,key);reply(res,200,await status());return}
   if(pathname==='/api/lock'){lock(p);reply(res,200,await status());return}
   if(pathname==='/api/delete'){if(data.confirm!==true)throw fail(400,'Подтверди удаление сохранённого ключа.');const key=await verify(p,validatePass(data.passphrase));key.fill(0);lock(p);await fs.rm(vaultFile(p),{force:true});reply(res,200,await status());return}
   if(pathname==='/api/generate'){
    if(data.confirm!==true)throw fail(400,'Подтверди платную генерацию одного изображения.');
    const prompt=typeof data.prompt==='string'?data.prompt.trim():'';if(!prompt||prompt.length>4000)throw fail(400,'Нужен промпт от 1 до 4000 символов.');
    if(!['square','portrait','landscape'].includes(data.format))throw fail(400,'Неизвестный формат.');
    const v=unlocked.get(p);if(!v)throw fail(423,'Ключ заблокирован. Разблокируй его парольной фразой.');
    if(activeRequest||now()-lastGeneration<3000)throw fail(429,'Дождись завершения текущего запроса.');
    activeRequest=true;lastGeneration=now();const requestKey=Buffer.from(v.key);
    try{const png=await generateImage(fetchImpl,p,requestKey,prompt,data.format);res.writeHead(200,{'Content-Type':'image/png','Cache-Control':'no-store'});res.end(png)}finally{requestKey.fill(0);activeRequest=false}return
   }
   throw fail(404,'Не найдено.');
  }catch(e){if(!res.headersSent)reply(res,e.status||500,{error:e.publicMessage||'Локальная ошибка. Ключи и пароли не записываются в журнал.'});else res.end()}
 });
 const timer=setInterval(prune,1000);timer.unref();server.on('close',()=>{clearInterval(timer);PROVIDERS.forEach(lock)});
 return server
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 if(!existsSync(path.join(ROOT,'node_modules','three','build','three.module.js'))){console.error('Run npm install --ignore-scripts --no-audit --no-fund first.');process.exitCode=1}
 else{const server=createForgeServer();server.listen(8787,'127.0.0.1',()=>console.log('Character Studio: http://127.0.0.1:8787/ (local only)'));server.on('error',()=>{console.error('Local port 8787 is unavailable.');process.exitCode=1});for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>server.close(()=>process.exit(0)))}
}
