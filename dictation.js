// Optional browser/OS speech recognition for text fields only. No API key, audio uploads, or recording storage by this app.
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const fields=[['concept-idea','описания'],['concept-notes','деталей'],['api-prompt','промпта']];
const controls=[];
let active=null,preferredLanguage='ru-RU';
const style=document.createElement('style');style.textContent='.dictation-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:7px 0 10px}.dictation-tools button{border:1px solid #536a5b;background:#2c4035;padding:7px 10px;border-radius:6px;color:#d9e8dd;font-size:12px;min-height:36px}.dictation-tools button[aria-pressed=true]{border-color:#d68173;background:#442b2b;color:#ffd2c9}.dictation-tools button:disabled{opacity:.5}.dictation-tools select{width:auto!important;display:inline-block!important;padding:7px 9px!important;min-height:36px;font-size:11px!important}.dictation-state{flex:1;min-width:110px;font-size:11px;line-height:1.4;color:#a8c9a8}.dictation-hint{width:100%;margin:0;color:#9daaa6;font-size:10px;line-height:1.45}.dictation-live{color:#d8b787}.dictation-tools .dictation-muted{color:#a7b2af}.dictation-tools .dictation-alert{color:#ffb1a2}@media(max-width:680px){.dictation-tools button,.dictation-tools select{min-height:40px}.dictation-state{flex-basis:100%}}';document.head.append(style);
function setState(item,text,kind=''){item.state.textContent=text;item.state.className='dictation-state '+kind;}
function setButtons(){for(const item of controls){const recording=active?.item===item;item.button.setAttribute('aria-pressed',recording?'true':'false');item.button.textContent=recording?'■ Стоп':Recognition?'🎙 Диктовать':'🎙 Диктовка клавиатуры';item.button.disabled=Boolean(active&&!recording);item.lang.disabled=recording;}}
function appendText(field,phrase){
 const text=String(phrase||'').trim();if(!text)return false;
 const prefix=field.value&& !/\s$/.test(field.value)?' ':'';
 let next=field.value+prefix+text;
 const limit=field.maxLength>0?field.maxLength:Infinity;if(next.length>limit){next=next.slice(0,limit);if(next===field.value)return false}
 if(next===field.value)return false;field.value=next;field.dispatchEvent(new Event('input',{bubbles:true}));return true;
}
function finish(session,message){if(active!==session)return;clearTimeout(session.timer);active=null;setButtons();setState(session.item,message||session.error||(session.count?'Диктовка завершена. Текст можно исправить вручную.':'Не распозналось ни одного слова. Попробуй ещё раз или используй микрофон клавиатуры.'))}
function stopDictation({abort=false,reason=''}={}){
 const session=active;if(!session)return;
 if(reason)session.error=reason;
 if(session.stopping&&!abort)return;
 session.stopping=true;setState(session.item,reason||'Завершаю распознавание…');
 try{abort?session.rec.abort():session.rec.stop()}catch{finish(session,reason||'Диктовка остановлена.');return}
 clearTimeout(session.timer);session.timer=setTimeout(()=>{if(active===session){try{session.rec.abort()}catch{}finish(session,reason||'Диктовка остановлена.')}},1500)
}
const errors={'not-allowed':'Нет разрешения на микрофон. Разреши его в браузере или используй диктовку клавиатуры.','service-not-allowed':'В этом браузере служба распознавания недоступна. На iPhone открой Safari или используй микрофон клавиатуры.','audio-capture':'Микрофон недоступен. Проверь разрешения устройства.','no-speech':'Речь не распознана. Попробуй ещё раз.','network':'Служба распознавания недоступна по сети. Используй диктовку клавиатуры.','language-not-supported':'Этот язык недоступен в службе распознавания. Выбери другой язык или диктовку клавиатуры.','aborted':'Диктовка остановлена.'};
function begin(item){
 if(active?.item===item){stopDictation();return}
 if(active)return;
 if(!Recognition){item.field.focus();setState(item,'Коснись микрофона системной клавиатуры (iPhone/Android) либо Win+H на Windows.','dictation-alert');return}
 let rec;try{rec=new Recognition()}catch{setState(item,'Распознавание недоступно. Используй микрофон клавиатуры.','dictation-alert');item.field.focus();return}
 const session={item,rec,done:new Set(),count:0,error:'',stopping:false,timer:null};active=session;rec.lang=item.lang.value;preferredLanguage=rec.lang;rec.continuous=true;rec.interimResults=true;rec.maxAlternatives=1;setButtons();setState(item,'Подключаю микрофон…');
 rec.onstart=()=>{if(active===session&&!session.stopping)setState(item,'Слушаю… нажми «Стоп», когда закончишь.','dictation-live')};
 rec.onresult=e=>{
  if(active!==session||session.error)return;
  const interim=[];
  for(let i=Number(e.resultIndex)||0;i<e.results.length;i++){const result=e.results[i],transcript=result?.[0]?.transcript||'';
   if(result?.isFinal){if(session.done.has(i))continue;session.done.add(i);if(appendText(item.field,transcript))session.count++;else if(item.field.maxLength>0&&item.field.value.length>=item.field.maxLength){session.error='Достигнут лимит символов.';stopDictation({reason:session.error});break}}
   else if(transcript)interim.push(transcript)
  }
  if(!session.stopping)setState(item,interim.length?'Слышу: '+interim.join(' '):'Слушаю… текст добавляется в поле.','dictation-live');
 };
 rec.onerror=e=>{if(active!==session)return;session.error=errors[e.error]||'Диктовка недоступна. Используй микрофон клавиатуры.';setState(item,session.error,'dictation-alert');clearTimeout(session.timer);session.timer=setTimeout(()=>finish(session,session.error),800)};
 rec.onend=()=>finish(session);
 try{rec.start()}catch{finish(session,'Не удалось запустить микрофон. Используй диктовку клавиатуры.')}
}
for(const [id,label] of fields){
 const field=document.getElementById(id);if(!field||field.readOnly||field.type==='password')continue;
 const row=document.createElement('div');row.className='dictation-tools';
 const button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Диктовка '+label);button.setAttribute('aria-pressed','false');
 const lang=document.createElement('select');lang.setAttribute('aria-label','Язык диктовки '+label);
 for(const [code,name] of [['ru-RU','RU · Русский'],['uk-UA','UA · Українська'],['de-DE','DE · Deutsch'],['en-US','EN · English']])lang.add(new Option(name,code));lang.value=preferredLanguage;
 const status=document.createElement('span');status.className='dictation-state';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const hint=document.createElement('p');hint.className='dictation-hint';hint.textContent=Recognition?'Нажатие на микрофон включает распознавание в браузере; аудио может обрабатываться его службой. Приложение не сохраняет аудио.':'Если встроенная диктовка недоступна, используй микрофон клавиатуры.';
 const item={field,button,lang,state:status};controls.push(item);
 lang.onchange=()=>{preferredLanguage=lang.value;for(const x of controls)if(!active||x!==active.item)x.lang.value=preferredLanguage};
 button.onclick=()=>begin(item);row.append(button,lang,status,hint);field.insertAdjacentElement('afterend',row);
 field.closest('dialog')?.addEventListener('close',()=>{if(active?.item===item)stopDictation({abort:true,reason:'Диктовка остановлена.'})});
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stopDictation({abort:true,reason:'Диктовка остановлена при сворачивании страницы.'})});
window.addEventListener('pagehide',()=>{if(active)stopDictation({abort:true,reason:'Диктовка остановлена.'})});
setButtons();
