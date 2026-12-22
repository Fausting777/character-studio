// Gemini and ChatGPT concept workflow. No API key, paid requests, or server uploads.
const markup=`
<dialog id="concept-studio" class="concept-dialog" aria-labelledby="concept-title">
  <header class="concept-head"><div><div class="eyebrow">03 / CONCEPT LAB</div><h2 id="concept-title">Nano Banana / GPT · Эскиз</h2><p>Генерация в твоём Gemini или ChatGPT. Эскизы импортируются локально, без дополнительных API-запросов.</p></div><button id="concept-close" type="button" aria-label="Закрыть лабораторию">✕</button></header>
  <div class="concept-content">
    <section class="concept-form"><h3>01 / Опиши модель</h3>
      <label for="concept-kind">Тип ассета</label><select id="concept-kind"><option value="character">Персонаж</option><option value="creature">Существо</option><option value="robot">Робот</option><option value="building">Здание / база</option><option value="prop">Предмет / окружение</option></select>
      <label for="concept-idea">Описание</label><textarea id="concept-idea" rows="3" placeholder="Например: исследователь Марса в белом скафандре, бирюзовые детали, компактный рюкзак" maxlength="1600"></textarea>
      <div class="concept-two"><label>Стиль<select id="concept-style"><option value="stylized">Реалистичная стилизация</option><option value="realistic">Реализм / PBR</option><option value="cartoon">Мультяшный 3D</option><option value="lowpoly">Low-poly</option></select></label>
      <label>Ракурс<select id="concept-angle"><option value="front">Спереди · 3D-генератор</option><option value="threequarter">3/4 · концепт</option><option value="side">Сбоку · уточнение</option><option value="back">Сзади · уточнение</option><option value="sheet">Лист из 3 ракурсов</option></select></label></div>
      <label for="concept-notes">Детали (необязательно)</label><input id="concept-notes" maxlength="500" placeholder="Материалы, цвет, детали, ограничения">
      <label class="concept-check"><input id="concept-consistent" type="checkbox"> Это новый ракурс уже созданного персонажа</label><p class="concept-tip">Для сохранения внешности прикрепи предыдущее изображение в Gemini или ChatGPT вручную. Для TRELLIS лучше отдельный чистый ракурс, а не лист из трёх картинок.</p>
    </section>
    <section class="concept-prompt"><h3>02 / Промпт для Gemini и ChatGPT</h3><textarea id="concept-output" rows="10" readonly aria-label="Готовый промпт для ИИ"></textarea>
      <div class="concept-actions"><button id="concept-copy" class="gold" type="button">Копировать промпт</button><a id="concept-gemini" class="concept-link" href="https://gemini.google.com/app" target="_blank" rel="noopener noreferrer">Открыть Gemini ↗</a><a id="concept-chatgpt" class="concept-link" href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">Открыть ChatGPT ↗</a></div>
      <p class="concept-tip">В Gemini выбери создание изображений / Nano Banana, либо открой ChatGPT и попроси создать картинку. Вставь промпт и сохрани PNG. Доступные модели и лимиты определяет твоя подписка.</p>
      <p id="concept-copy-status" role="status" class="concept-result"></p>
    </section>
    <section class="concept-import"><h3>03 / Верни эскиз в студию</h3><div id="concept-images" class="concept-images"><div id="concept-empty">Нет эскизов. Импортируй PNG, JPG или WebP из Gemini / ChatGPT или перетащи файл сюда.</div></div>
      <div class="concept-actions"><button id="concept-upload" type="button" class="primary">＋ Импорт эскизов</button><button id="concept-paste" type="button">Вставить изображение</button><input id="concept-files" type="file" accept="image/png,image/jpeg,image/webp" multiple hidden><a class="concept-link" href="https://huggingface.co/spaces/microsoft/TRELLIS.2" target="_blank" rel="noopener noreferrer">TRELLIS.2 ↗</a></div>
      <p class="concept-tip">В ChatGPT скачай изображение или скопируй саму картинку, затем нажми «Вставить изображение». На телефоне при ограничениях браузера скачай файл и выбери «Импорт эскизов». Нажми «В студию» на нужном эскизе. Для генерации настоящей сетки загрузи его в TRELLIS, скачай GLB, затем импортируй GLB в Character Studio. Картинка сама по себе не является 3D-моделью.</p><p id="concept-import-status" role="status" class="concept-result"></p>
    </section></div>
  <footer class="concept-foot"><span>Без API-ключа · без дополнительных API-платежей · файлы только локально</span><button id="concept-done" type="button">Назад в студию</button></footer>
</dialog>`;
const css=`
.concept-dialog{font:inherit;color:var(--text);background:var(--panel);border:1px solid #53605f;border-radius:12px;padding:0;width:min(1040px,calc(100vw - 28px));max-height:92dvh;overflow:auto;box-shadow:0 12px 70px #000b}
.concept-dialog::backdrop{background:#0b0e10cc;backdrop-filter:blur(4px)}
.concept-head{position:sticky;top:0;z-index:2;background:var(--panel);padding:17px 22px;align-items:flex-start;display:flex;justify-content:space-between;border-bottom:1px solid var(--line);min-height:auto}
.concept-head h2{margin:6px 0;font-size:23px}.concept-head p{font-size:12px;line-height:1.45;color:var(--muted);margin:7px 0 0}.concept-head button{font-size:17px;flex:none}
.concept-content{display:grid;grid-template-columns:1fr 1fr;gap:22px;padding:22px}.concept-content section{min-width:0}.concept-content h3{color:var(--accent);font-size:11px;letter-spacing:1.3px;margin:0 0 15px}
.concept-content label{display:block;color:#bbc4c0;font-size:12px;margin:10px 0 5px}
.concept-content select,.concept-content textarea,.concept-content input:not([type=checkbox]):not([type=file]){display:block;width:100%;border:1px solid var(--line);border-radius:6px;background:#111719;color:var(--text);padding:10px 11px;font:inherit;line-height:1.5}
.concept-content textarea{resize:vertical;min-height:80px}.concept-content #concept-output{min-height:220px;color:#dbe4dc;font-family:ui-monospace,Consolas,monospace;font-size:11px}
.concept-two{display:grid;grid-template-columns:1fr 1fr;gap:9px}.concept-two select{margin-top:5px}.concept-check{display:flex!important;align-items:center;gap:7px;line-height:1.4}.concept-check input{accent-color:var(--accent)}
.concept-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px}.concept-link{display:inline-block;text-decoration:none;border:1px solid var(--line);border-radius:6px;padding:9px 12px;color:var(--text);background:#262c2e}.concept-link:hover{border-color:var(--accent)}
.concept-tip{color:var(--muted);font-size:11px;line-height:1.6;margin:11px 0}.concept-result{min-height:16px;color:#adcfae;font-size:11px}.concept-import{grid-column:1/-1;border-top:1px solid var(--line);padding-top:18px}
.concept-images{display:flex;gap:12px;flex-wrap:wrap}.concept-images #concept-empty{width:100%;border:1px dashed #475350;border-radius:6px;padding:25px;text-align:center;color:var(--muted)}
.concept-image{width:min(235px,100%);background:#121719;border:1px solid var(--line);border-radius:8px;overflow:hidden}.concept-image img{width:100%;height:130px;object-fit:contain;display:block;background:repeating-conic-gradient(#1b2223 0% 25%,#20292b 0% 50%) 0 0/18px 18px}.concept-image p{margin:9px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:11px}.concept-image .concept-actions{margin:8px}.concept-image .concept-actions button{font-size:10px;padding:7px}
.concept-foot{display:flex;align-items:center;justify-content:space-between;padding:12px 22px;border-top:1px solid var(--line);background:#151919;gap:12px;color:var(--muted);font-size:11px}
@media(max-width:680px){.concept-dialog{width:calc(100vw - 16px);max-height:94dvh}.concept-head{padding:14px}.concept-content{grid-template-columns:1fr;gap:18px;padding:14px}.concept-import{grid-column:auto}.concept-head h2{font-size:20px}.concept-foot{align-items:flex-start;padding:12px 14px;flex-wrap:wrap}.concept-image{width:calc(50% - 6px)}.concept-image img{height:100px}.concept-image .concept-actions{gap:4px}.concept-image .concept-actions button{padding:6px;font-size:10px}}
`;
document.body.insertAdjacentHTML('beforeend',markup);
const style=document.createElement('style');style.textContent=css;document.head.append(style);
const c=id=>document.getElementById(id);
const dialog=c('concept-studio'),output=c('concept-output');
const labels={character:'a single original humanoid character',creature:'a single original creature',robot:'a single original fictional robot',building:'a single original modular sci-fi building',prop:'a single original environment prop'};
const styles={stylized:'production-quality stylized 3D design, rounded believable forms, refined material breakup, natural proportions',realistic:'high-fidelity realistic game asset, physically plausible surface materials, detailed but coherent construction',cartoon:'polished stylized feature-animation look, appealing silhouette, expressive proportions and smoothly modeled forms',lowpoly:'clean efficient low-poly game asset, readable silhouette, controlled geometric detail, cohesive palette'};
const angles={front:'Show a single straight-on FRONT orthographic view, completely visible, centered, no perspective distortion.',threequarter:'Show a single front three-quarter view at modest orthographic angle, all parts completely visible.',side:'Show a single LEFT SIDE orthographic profile, same model dimensions and scale, no perspective distortion.',back:'Show a single BACK orthographic view, same model dimensions and scale, no perspective distortion.',sheet:'Create one orthographic turnaround sheet: FRONT, LEFT SIDE, BACK, exactly the same identity, colors, proportions, and scale in each equally spaced view. Do not overlap or crop views.'};
function makePrompt(){const kind=c('concept-kind').value,idea=c('concept-idea').value.trim(),note=c('concept-notes').value.trim(),mode=c('concept-angle').value;
 const humanoid=kind==='character',organics=kind==='creature';
 return [
'Create '+labels[kind]+' as a game-ready 3D modeling REFERENCE IMAGE, not a finished rendered scene.',
'Subject: '+(idea||'[describe your original asset here]')+'.',
'Visual direction: '+styles[c('concept-style').value]+'.',
angles[mode],
humanoid?'Use a relaxed symmetrical A-pose with arms separated from the body, natural fully visible hands, feet and face. Avoid crossed limbs.':organics?'Use a relaxed neutral stance, limbs separated enough that the silhouette and anatomy are unambiguous.':kind==='robot'?'Use neutral stance with clearly separate mechanical parts and a readable silhouette; keep the design fictional.':'Show all structural components and unambiguous silhouettes; nothing hidden by props.',
c('concept-consistent').checked?'Use the attached earlier image as the authoritative identity reference. Preserve exact identity, silhouette, geometry, proportions, colors and accessories; change only the requested camera angle.':'Create a coherent original design with consistent details that can be reconstructed from additional viewpoints.',
note?'Additional art direction: '+note+'.':'Keep fine details intentional and practical for reconstructing an actual mesh.',
'Neutral studio lighting, even diffuse illumination, no harsh shadows, no floor reflection, uniform light-gray or transparent background, no text, no labels, no border, no watermark added by the artwork, no exploded parts. Full asset with comfortable margins. Prioritize accurate shape over cinematic effects. Output a single high-resolution PNG image.'
 ].join('\n\n');
}
function refresh(){output.value=makePrompt();c('concept-copy-status').textContent=''}
['concept-kind','concept-idea','concept-style','concept-angle','concept-notes','concept-consistent'].forEach(id=>c(id).addEventListener('input',refresh));
const launcher=c('concept-launch');launcher.addEventListener('click',()=>{refresh();dialog.showModal()});
c('concept-close').onclick=c('concept-done').onclick=()=>dialog.close();
c('concept-copy').onclick=async()=>{if(!c('concept-idea').value.trim()){c('concept-copy-status').textContent='Сначала опиши, какой ассет нужен.';c('concept-idea').focus();return}try{await navigator.clipboard.writeText(output.value);c('concept-copy-status').textContent='Промпт скопирован. Открой Gemini или ChatGPT и вставь его.'}catch{output.focus();output.select();c('concept-copy-status').textContent='Промпт выделен. Скопируй его через меню устройства.'}};
const records=[]; const setStatus=s=>{c('concept-import-status').textContent=s};
function removeRecord(record){const i=records.indexOf(record);if(i>=0)records.splice(i,1);record.card.remove();URL.revokeObjectURL(record.url);c('concept-empty').hidden=records.length>0;setStatus('Эскиз удалён из локальной коллекции.')}
function useRecord(record){const input=c('ref-file');try{const transfer=new DataTransfer();transfer.items.add(record.file);input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));dialog.close();setStatus('Эскиз выбран в рабочей области.')}catch{setStatus('Этот браузер не поддерживает перенос файла. Сохрани эскиз и выбери через кнопку «Эскиз».')}}
function addFile(file){if(!/^(image\/(png|jpeg|webp))$/.test(file.type)||file.size>20*1024*1024){setStatus('Пропущен файл: нужен PNG/JPG/WebP размером до 20 МБ.');return}if(records.length>=12){setStatus('Можно хранить до 12 эскизов за сеанс.');return}
 const record={file,url:URL.createObjectURL(file)};const card=document.createElement('article');record.card=card;card.className='concept-image';const img=new Image();img.src=record.url;img.alt=file.name;const name=document.createElement('p');name.textContent=file.name;name.title=file.name;const actions=document.createElement('div');actions.className='concept-actions';const use=document.createElement('button');use.type='button';use.className='gold';use.textContent='В студию';use.onclick=()=>useRecord(record);const save=document.createElement('button');save.type='button';save.textContent='Скачать';save.onclick=()=>{const a=document.createElement('a');a.href=record.url;a.download=file.name;a.click()};const remove=document.createElement('button');remove.type='button';remove.textContent='×';remove.setAttribute('aria-label','Удалить '+file.name);remove.onclick=()=>removeRecord(record);actions.append(use,save,remove);card.append(img,name,actions);records.push(record);c('concept-images').append(card);c('concept-empty').hidden=true;setStatus('Эскиз добавлен локально. Всего: '+records.length);}
c('concept-upload').onclick=()=>c('concept-files').click();
c('concept-files').onchange=e=>{Array.from(e.target.files).forEach(addFile);e.target.value=''};

async function pasteImages(){
 if(!navigator.clipboard?.read){setStatus('Браузер не предоставляет доступ к изображениям в буфере. Скачай картинку или вставь через Ctrl+V.');return}
 try{const items=await navigator.clipboard.read();let added=0;
 for(const item of items){const type=item.types.find(t=>['image/png','image/jpeg','image/webp'].includes(t));if(!type)continue;const blob=await item.getType(type);const ext=type==='image/jpeg'?'jpg':type.split('/')[1];addFile(new File([blob],'copied-sketch-'+Date.now()+'-'+added+'.'+ext,{type}));added++}
 if(!added)setStatus('В буфере нет картинки. Скопируй именно изображение или скачай файл.')}
 catch{setStatus('Вставка недоступна или разрешение отклонено. Скачай изображение и выбери «Импорт эскизов».')}
}
c('concept-paste').onclick=pasteImages;
document.addEventListener('paste',e=>{if(!dialog.open)return;const images=Array.from(e.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'));if(images.length){e.preventDefault();images.forEach(addFile)}});
const dropZone=c('concept-images');dropZone.addEventListener('dragover',e=>{e.preventDefault();dropZone.style.outline='2px dashed #d3b985'});dropZone.addEventListener('dragleave',()=>dropZone.style.outline='');dropZone.addEventListener('drop',e=>{e.preventDefault();dropZone.style.outline='';Array.from(e.dataTransfer.files).forEach(addFile)});

refresh();
