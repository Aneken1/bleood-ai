const el=id=>document.getElementById(id)
const [chat,edit,libraryView,hero,compose,query,chips,count,messages,recent,libraryList,titleQ,answer,source,saveBtn,statusText] =
    'chat edit libraryView hero compose query chips count messages recent libraryList titleQ answer source saveBtn statusText'.split(' ').map(el)
if(english)el('askHint').innerHTML='<span>You’re chatting with AI. Use the artist’s name when asking about him.</span><strong>“What was bleood’s first song?”</strong> instead of “What was your first song?”'
const root=document.documentElement, prefs=el('prefs'),animateUi=el('animateUi')
el('publicInfo').textContent=english?'Search and chat history stay in this browser. Optional model files and external images are downloaded separately.':'Поиск работает в браузере. История сохраняется на этом устройстве. Файлы моделей и внешние изображения загружаются отдельно.'
el('language').value=english?'en':'ru'
el('language').onchange=()=>{
 localStorage.setItem('bleoodPreferredLang',el('language').value)
 sessionStorage.setItem('returnToChat',JSON.stringify({index:threads.indexOf(active),draft:query.value}))
 location.assign(el('language').value==='en'?'./':'ru.html')
}
const appearance={theme:'violet',font:'classic',motion:true,wall:0}
try{Object.assign(appearance,JSON.parse(localStorage.bleoodStyleV2||'{}'))}catch{}
const photos=["https://thefader-res.cloudinary.com/private_images/w_1440%2Cc_limit%2Cf_auto%2Cq_auto%3Abest/_DSC8307-Enhanced-NR_xsfz2q/bleood-performs-at-elsewhere-s-main-hall-on-may-22-2026.jpg", "https://thefader-res.cloudinary.com/private_images/w_1440%2Cc_limit%2Cf_auto%2Cq_auto%3Abest/_DSC7913-Enhanced-NR_yn7cvh/bleood-protagonist-tour-concert-review.jpg", "https://thefader-res.cloudinary.com/private_images/w_760%2Cc_limit%2Cf_auto%2Cq_auto%3Aeco/_DSC7729-Enhanced-NR_xodita/bleood-protagonist-tour-concert-review.jpg"]
photos.push(...["https://cdn.prod.website-files.com/61166a7cfab35c1054c77494/61166a7cfab35cb032c774e2_Monika-hc-724.png", "https://cdn.prod.website-files.com/61166a7cfab35c1054c77494/61166a7cfab35ca89ec774e3_Yuri-hc-724.png", "https://cdn.prod.website-files.com/61166a7cfab35c1054c77494/61166a7cfab35c2018c774e6_Sayori-hc-724.png", "https://cdn.prod.website-files.com/61166a7cfab35c1054c77494/61166a7cfab35c206fc774e0_Natsuki-hc-724.png", "https://cdn.prod.website-files.com/61166a7cfab35c1054c77494/61166a7cfab35c68cac77520_Plus_2_HD_Wallpaper.png", "bleood.png"])
const tabs=[...prefs.querySelectorAll('#tabs button')]
function switchPane(index){
 tabs.forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',i===index)})
 prefs.querySelectorAll('.pane').forEach((p,i)=>p.hidden=i!==index)
 prefs.scrollTop=0
 if(index===1)for(const img of prefs.querySelectorAll('.photos img'))if(!img.src)img.src=photos[img.parentNode.dataset.pick-1]
}
tabs.forEach((b,i)=>b.onclick=()=>switchPane(i))
for(const k of ['reading','strength','softness'])el(k).oninput=()=>{appearance[k]=Number(el(k).value);applyLook()}
function applyLook(){
 for(const [k,val] of Object.entries({reading:17,strength:28,softness:0})){
  const n=appearance[k]??val
  el(k).value=n;el(k+'Value').textContent=n+(k==='strength'?'%':' px')
  root.style.setProperty('--'+k,k==='strength'?String(n/100):n+'px')
 }

 root.dataset.wall=appearance.wall
 const src=photos[appearance.wall-1]
 el('photo').hidden=!src
 if(src&&el('photo').getAttribute('src')!==src)el('photo').src=src
 for(const b of prefs.querySelectorAll('[data-pick]')){
 b.setAttribute('aria-pressed',Number(b.dataset.pick)===appearance.wall)
 b.onclick=()=>{appearance.wall=Number(b.dataset.pick);el('picStatus').textContent='';applyLook()}
 }

 root.dataset.theme=appearance.theme
 root.dataset.font=appearance.font
 root.classList.toggle('still',!appearance.motion)
 appearance.cloud=false;appearance.context=true;appearance.publish=false;const sharing=false
 el('shareNotice').textContent=english?'Local search · ':'Поиск на устройстве · '//

 el('street').checked=appearance.street!==false
 animateUi.checked=appearance.motion
 for(const b of prefs.querySelectorAll('.options button')){
   const key=b.dataset.theme?'theme':'font'
   b.setAttribute('aria-pressed',appearance[key]===b.dataset[key])
   b.onclick=()=>{appearance[key]=b.dataset[key];applyLook()}
 }
 try{localStorage.bleoodStyleV2=JSON.stringify(appearance)}catch{}
}
applyLook()
let sessionReplies=new WeakSet()
async function bilingual(){return null}
async function askCloud(){return null}
el('street').onchange=()=>{appearance.street=el('street').checked;applyLook()}
animateUi.onchange=()=>{appearance.motion=animateUi.checked;applyLook()}
el('photo').onerror=()=>{el('picStatus').textContent=(english?"Could not load photo. ":'Фото не загрузилось. ');appearance.wall=0;applyLook()}
el('settingsBtn').onclick=()=>{prefs.showModal();switchPane(0)}
let engine=null,writing=false
const sizeQ=el('sizeQ'),loadQ=el('localLoad'),statusQ=el('modelStatus')
sizeQ.value=['0.5','1.5','3','hermes'].includes(appearance.size)?appearance.size:'1.5'
el('gpuInfo').textContent=!isSecureContext?(english?"Qwen requires HTTPS or localhost.":'Для Qwen нужен HTTPS или localhost.'):navigator.gpu?(english?"WebGPU supported. Your GPU will be checked on startup.":'Браузер поддерживает WebGPU. Видеокарту проверим при запуске.'):(english?"WebGPU unavailable. Try updating your browser.":'Здесь нет WebGPU. Попробуй обновить браузер.')
function updateModel(){
 el('advice').textContent=english?({'0.5':'Lightweight. Best for short questions on phones.','1.5':'Balanced for everyday conversations.','3':'More detail and better verse. Requires more memory.',hermes:'Hermes 3 is suited to conversation and creative writing.'}[sizeQ.value]):{
 'hermes':'Hermes 3 — для диалогов и творческих задач. Русский сленг может звучать неестественно.',
 '0.5':'0.5B — для коротких ответов и простых вопросов. Самая лёгкая, но чаще ошибается в русском языке и рифмах.',
 '1.5':'1.5B — для повседневного общения и пересказа фактов. Начни с неё на компьютере.',
 '3':'3B — для развёрнутых ответов, куплетов и сложных инструкций. Требует больше памяти и может отвечать медленнее.'
 }[sizeQ.value]+' Все версии используют одну базу источников. B — миллиарды параметров.'

 sizeQ.disabled=!!engine
 loadQ.textContent=(engine?(english?"Disable ":'Отключить '):(english?"Load ":'Загрузить '))+(sizeQ.value==='hermes'?'Hermes 3':'Qwen '+sizeQ.value+'B')
}
sizeQ.onchange=()=>{appearance.size=sizeQ.value;applyLook();updateModel();statusQ.textContent=''}
updateModel()
const eraseAI=el('eraseAI'),eraseStatus=el('eraseStatus')
new MutationObserver(()=>{eraseAI.disabled=loadQ.disabled}).observe(loadQ,{attributes:true,attributeFilter:['disabled']})
eraseAI.onclick=async()=>{
 if(loadQ.disabled||writing)return
 if(!confirm((english?"Remove all Qwen and Hermes downloads from this browser? You will need to download them again. Chats and settings will stay.":'Удалить все модели Qwen и Hermes, скачанные этим сайтом в этом браузере? Для повторного запуска их придётся скачать заново. Чаты и настройки сохранятся.')))return
 eraseAI.disabled=loadQ.disabled=sizeQ.disabled=true
 eraseStatus.textContent=(english?"Removing files\u2026":'Удаляю файлы моделей…')
 try{
  const activeEngine=engine
  if(activeEngine){await activeEngine.unload();engine=null}
  const names=['webllm/model','webllm/config','webllm/wasm']
  const existing=(await caches.keys()).filter(k=>names.includes(k))
  await Promise.all(existing.map(k=>caches.delete(k)))
  if((await caches.keys()).some(k=>names.includes(k)))throw Error()
  statusQ.textContent=''
  eraseStatus.textContent=existing.length||activeEngine?(english?"Models removed from this browser.":'Модели удалены из этого браузера.'):(english?"No models downloaded in this browser.":'Скачанных моделей в этом браузере нет.')
 }catch{eraseStatus.textContent=(english?"Close other tabs for this site and try again.":'Не удалось удалить все файлы. Закрой другие вкладки сайта и попробуй ещё раз.')}
 finally{loadQ.disabled=eraseAI.disabled=false;updateModel();syncStart()}
}
loadQ.onclick=async()=>{
 eraseStatus.textContent=""
 const b=loadQ,status=statusQ
 if(writing||b.disabled)return
 b.disabled=true;sizeQ.disabled=true
 try{
  if(engine){await engine.unload();engine=null;status.textContent='';return}
  status.textContent=(english?"Checking your GPU\u2026":'Проверяю видеокарту…')
  if(!await navigator.gpu?.requestAdapter()){status.textContent=(english?"WebGPU unavailable. Try Chrome or Edge with hardware acceleration.":'WebGPU недоступен. Попробуй Chrome или Edge с аппаратным ускорением.');return}
  const {CreateMLCEngine}=await import('./webllm.js')
  engine=await CreateMLCEngine(sizeQ.value==='hermes'?'Hermes-3-Llama-3.2-3B-q4f32_1-MLC':'Qwen2.5-'+sizeQ.value+'B-Instruct-q4f32_1-MLC',{initProgressCallback:p=>status.textContent=(english?"Loading \u00b7 ":'Загрузка · ')+Math.round(p.progress*100)+'%'})
  status.textContent=(english?"Ready. Send a new message to bleood AI.":'Готово. Новые вопросы автоматически обрабатывает bleood AI.')
 }catch(e){console.warn(String(e).slice(0,180));status.textContent=(english?"Download failed. Check your connection or try a smaller model.":'Не удалось загрузить модель. Проверь интернет или выбери меньший размер.')}
 finally{b.disabled=false;updateModel();syncStart()}
}
const mobile=matchMedia('(max-width:780px)')
const sidebar=document.querySelector('aside')
const main=document.querySelector('main')
function menu(open){
  document.body.classList.toggle('open',mobile.matches && open)
  document.body.classList.toggle('folded',!mobile.matches && !open)
  main.inert=mobile.matches && open
  sidebar.inert=!open
  if (open) sidebar.querySelector('.square').focus()
  else document.querySelector('header button').focus()
}
mobile.addEventListener('change',()=>{
  document.body.classList.remove('folded','open')
  main.inert=false
  sidebar.inert=mobile.matches
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && document.body.classList.contains('open')) menu(false)
})
function icon(id){
  const ns='http://www.w3.org/2000/svg'
  let svg=document.createElementNS(ns,'svg'), use=document.createElementNS(ns,'use')
  use.setAttribute('href','#'+id)
  svg.setAttribute('aria-hidden','true')
  svg.append(use)
  return svg
}
for(const bars of document.querySelectorAll('.bars')){
  for(let j=0;j<28;j++){
    let bar=document.createElement('i')
    bar.style.height=3+(8+Math.pow(Math.sin(j*1.42+1),4)*49)*(j/28)+'px'
    bar.style.animationDelay=(-j*.17)+'s'
    bars.append(bar)
  }
}
let cards=[],current=null,threads=[],active=null
try{threads=JSON.parse(localStorage.bleoodChats||'[]')}catch{}
const deletedThreads=new WeakSet()
function removeThread(t){
 if(!threads.includes(t)||!confirm(english?'Permanently delete this chat from this browser?':(english?"Delete chat \u00ab":'Удалить чат «')+t.items[0].q.slice(0,70)+'» из этого браузера? Восстановить переписку не получится.'))return
 const remaining=threads.filter(x=>x!==t)
 try{localStorage.bleoodChats=JSON.stringify(remaining)}
 catch{alert((english?"Could not delete the chat. Check browser storage access.":'Не получилось удалить чат. Проверь доступ к хранилищу браузера.'));return}
 deletedThreads.add(t)
 threads=remaining
 if(active===t){stopSpeech();fresh()}
 else recentList()
}
function recentList(){
  recent.replaceChildren()
  recent.parentElement.hidden=!threads.length
  for(let t of threads){
    const row=document.createElement('div')
    row.className='threadRow'
    recent.append(row)
    const button=btn(row,t.items[0].q,()=>{
      active=t
      messages.replaceChildren()
      hero.hidden=true
      for(let item of t.items){bubble(item.q,true);render(bubble(''),item.c,item.q)}
      show(0)
    })
    button.classList.toggle('selected',active===t)
    const remove=btn(row,'',()=>removeThread(t))
    remove.className='removeThread'
    remove.title=(english?"Delete chat":'Удалить чат')
    remove.setAttribute('aria-label',(english?"Delete chat \u00ab":'Удалить чат «')+t.items[0].q.slice(0,70)+'»')
    remove.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M9 6V3h6v3M5 6l1 14a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-14M10 10v7m4-7v7"/></svg>'
  }
}
function fresh(){active=null;messages.replaceChildren();hero.hidden=false;show(0);query.focus()}
function btn(parent,label,fn){
  let b=document.createElement('button')
  b.textContent=label;b.onclick=fn;parent.append(b);return b
}
for(const chip of chips.querySelectorAll('button'))chip.onclick=()=>ask(chip.textContent.trim())
function syncHero(){
  const welcome=!chat.hidden && !hero.hidden
  el('askHint').hidden=!welcome
  if(welcome)query.setAttribute('aria-describedby','askHint')
  else query.removeAttribute('aria-describedby')
  document.body.classList.toggle('home',welcome)
  chips.hidden=!welcome
}
function show(n){stopSpeech();
  document.body.classList.remove('open')
  main.inert=false
  sidebar.inert=mobile.matches || document.body.classList.contains('folded')
  ;[chat,edit,libraryView].forEach((x,i)=>x.hidden=n!==i)
  compose.hidden=!!n
  document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===(n===0?0:1)&&(!active||n!==0)))
  syncHero()
  recentList()
  scrollTo(0,n?0:document.body.scrollHeight)
}
function update(data){
  cards=data
  const n=cards.length
  const word=(n%100>=11&&n%100<=14)?'записей':n%10===1?'запись':n%10>=2&&n%10<=4?'записи':'записей'
  count.textContent=n+' '+(english?'entries':word)
}
function cardSection(c){
 if(c.learned)return "learned"
 if(['set','gig','stage'].includes(c.facet)||[211,212].includes(c.id))return 'live'
 if(['next','offset','rank'].includes(c.facet))return 'order'
 if(['isrc','explicit','label','credit'].includes(c.facet))return 'meta'
 if(c.song||['genre','guest'].includes(c.facet))return 'tracks'
 if(c.listing||c.albuminfo||c.q.startsWith('Релиз '))return 'albums'
 return 'bio'
}
function filterLibrary(){
 const terms=el('lookup').value.toLowerCase().replaceAll('ё','е').trim().split(/\s+/)
 const topic=el('topicFilter').value
 libraryList.replaceChildren()
 if(topic==='saved'){
  const saved=new Map()
  for(const thread of threads)for(const item of [...thread.items].reverse()){
   const key=questionKey(item.q)
   if(!canRemember(item.c)||saved.has(key)||(!item.c.opinion&&item.c.url&&opinion(item.q)!=null))continue
   saved.set(key,item)
  }
  const rows=[...saved.values()].filter(x=>terms.every(t=>(x.q+' '+x.c.a).toLowerCase().replaceAll('ё','е').includes(t)))
  el('libraryInfo').textContent=english?rows.length+' saved answers in this browser':'Ответов из истории этого браузера — '+rows.length+'. Нажми на вопрос, чтобы открыть ответ.'
  for(const {q,c} of rows){
   const text=document.createElement('p')
   text.hidden=true;text.textContent=c.a;text.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;padding:10px 15px'
   const toggle=btn(libraryList,q,()=>{text.hidden=!text.hidden;toggle.setAttribute('aria-expanded',String(!text.hidden))})
   toggle.setAttribute('aria-expanded','false')
   libraryList.append(text)
  }
  return
 }
 const matches=cards.filter(c=>{
  if(topic&&cardSection(c)!==topic)return false
  const value=(c.q+' '+c.a).toLowerCase().replaceAll('ё','е')
  return terms.every(t=>value.includes(t))
 })
 el('libraryInfo').textContent=english?matches.length+' of '+cards.length+' entries. Select a question to read the answer.':'Найдено '+matches.length+' из '+cards.length+'. Выбери вопрос, чтобы увидеть ответ и источник.'
 let page=0
 function more(){
  const start=page++*50
  for(const c of matches.slice(start,start+50))btn(libraryList,c.q.split('|')[0],()=>editCard(c.id))
  if(matches.length>start+50){const next=btn(libraryList,(english?"Show more":'Показать ещё'),()=>{next.remove();more()})}
 }
 more()
 libraryList.scrollTop=0
 if(!matches.length)libraryList.textContent=(english?"No results":'Ничего не найдено')
}
el('topicFilter').onchange=filterLibrary
el('lookup').oninput=filterLibrary
function library(){el('topicFilter').value='';el('lookup').value='';filterLibrary();show(2)}
function editCard(id=null,q=''){current=id;let c=cards.find(item=>item.id===id);for(const field of [titleQ,answer,source])field.readOnly=!!c
 el('edit').querySelector('h2').textContent=c?(english?"Knowledge base entry":'Факт из базы'):(english?"Suggest a fact":'Предложить факт')
 el('edit').querySelector('p').hidden=!!c
 el('saveBtn').hidden=!!c
 el('edit').querySelector('details').hidden=!!c
 titleQ.value=c?.q||q;answer.value=c?.a||'';source.value=c?.url||'';statusText.textContent='';show(1)}
async function post(url,d){if(url==='/ask')return pageLibrary.find(d.q,d.history||[])||null;throw Error('Offline')}
el('downloadFact').onclick=()=>{
 if(!titleQ.value.trim()||!answer.value.trim()){statusText.textContent=(english?"Enter a question and answer.":'Заполни вопрос и ответ.');return}
 const blob=new Blob([JSON.stringify({q:titleQ.value,a:answer.value,url:source.value})],{type:'application/json'})
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob);a.download='bleood-fact.json';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
el('importFact').onchange=async e=>{
 try{
  const f=e.target.files[0]
  if(!f||f.size>24000)throw Error()
  const c=JSON.parse(await f.text())
  if(typeof c.q!=='string'||!c.q.trim()||typeof c.a!=='string'||!c.a.trim()||typeof c.url!=='string'||(c.url&&!/^https?:\/\//i.test(c.url)))throw Error()
  if((titleQ.value||answer.value)&&!confirm((english?"Replace the form contents? The saved entry will stay in the knowledge base.":'Заменить содержимое формы? Сохранённая запись останется в базе.')))return
  editCard();titleQ.value=c.q;answer.value=c.a;source.value=c.url
  statusText.textContent=(english?"Check your text and source before submitting.":'Проверь текст и источник перед отправкой.')
 }catch{statusText.textContent=(english?"Could not open this suggestion.":'Не удалось открыть предложение.')}
 finally{e.target.value=''}
}
saveBtn.onclick=async()=>{
 if(!titleQ.value.trim()||!answer.value.trim()||!source.value.trim().startsWith('https://')){statusText.textContent=(english?"Enter a question, an answer and an HTTPS link.":'Нужны вопрос, ответ и ссылка https://');return}
 saveBtn.disabled=true
 try{await post('/save',{id:current,q:titleQ.value,a:answer.value,url:source.value})
 statusText.textContent=(english?"Suggestion submitted for review.":'Предложение отправлено на проверку.')
 titleQ.value=answer.value=source.value='';current=null}
 catch{statusText.textContent=(english?"Check the link and try again in a minute.":'Не удалось отправить. Проверь ссылку и попробуй через минуту.')}
 finally{saveBtn.disabled=false}
}
function bubble(t,m=false){let a=document.createElement('article');a.textContent=t;if(m)a.className='mine glass';messages.append(a);return a}

let playing=null
const synth=window.speechSynthesis
synth?.getVoices()
function stopSpeech(){
 if(!playing)return
 playing.button.textContent=(english?"Read aloud":'Озвучить')
 playing=null
 synth.cancel()
}
function speak(button,text){
 const same=playing?.button===button
 stopSpeech()
 if(same)return
 const voice=synth.getVoices().find(v=>v.localService && (english?/^en/i:/^ru/i).test(v.lang))
 if(!voice){button.textContent=(english?"No local English voice":'Нет локального русского голоса');return}
 const u=new SpeechSynthesisUtterance(text)
 u.lang=english?'en-US':'ru-RU';u.voice=voice
 playing={button,u}
 button.textContent=(english?"Stop":'Остановить')
 u.onend=u.onerror=e=>{
   if(playing?.u!==u)return
   button.textContent=e.type==='error'?(english?"Retry audio":'Повторить озвучку'):(english?"Read aloud":'Озвучить')
   playing=null
 }
 synth.speak(u)
}
window.addEventListener('pagehide',stopSpeech)
function refused(text){
 return /нет (?:никакой |точной |достоверной )?(?:информации|данных|сведений)|не (?:знаю|наш[её]л|располагаю)|не (?:могу|смогу|в состоянии) (?:вам |тебе |я |с этим )?(?:помочь|ответить|предоставить|выполнить|рассказать|обсуждать|дать)|не могу (?:с этим|этого)|i (?:can['’]t|cannot|am unable to) (?:help|assist|provide|answer)/i.test(text)
}
let invited=false
function syncStart(){
 for(const box of document.querySelectorAll('.aiStart')){
  if(engine){box.textContent=(english?"AI is ready. Send a message.":'ИИ включён. Можешь писать в этот чат.');box.classList.remove('aiStart');continue}
  box.querySelector('p').textContent=statusQ.textContent||(english?"The knowledge base works without downloads. Download a browser model for chat and lyrics. Use Wi-Fi as the files may take several GB.":'Про bleood отвечу и без скачивания. Для свободного чата и рифм скачай ИИ в браузер. В первый раз понадобится от нескольких сотен МБ до нескольких ГБ. Лучше по Wi-Fi.')
  const go=box.querySelector('button')
  go.disabled=loadQ.disabled
  go.textContent=loadQ.disabled?(english?"Loading\u2026":'Загружаю…'):(english?"Download & enable AI":'Скачать и включить ИИ')
 }
}
new MutationObserver(syncStart).observe(statusQ,{childList:true,subtree:true,characterData:true})
function offerAI(row,c,q){
 invited=true
 document.querySelector('.aiStart')?.remove()
 const box=document.createElement('div')
 box.className='aiStart'
 box.innerHTML='<strong>'+(english?'Want to chat?':'Хочешь просто поболтать?')+'</strong><p role="status"></p>'
 row.append(box)
 btn(box,(english?"Download & enable AI":'Скачать и включить ИИ'),async()=>{
  if(engine||loadQ.disabled)return
  const job=loadQ.onclick()
  syncStart()
  await job
  if(engine&&c?.needsModel&&row.isConnected&&active?.items.at(-1)?.c===c){
   const item=active.items.at(-1)
   const article=row.closest('article')
   box.textContent=(english?"AI is ready. Answering your question\u2026":'ИИ включён. Отвечаю на твой вопрос…')
   const reply=await converse(q,active.items.slice(0,-1),c.mode,true)
   item.c=reply
   try{localStorage.bleoodChats=JSON.stringify(threads)}catch{}
   if(article.isConnected)render(article,reply,q)
  }
 })
 btn(box,(english?"Choose a model":'Выбрать модель'),()=>{el('settingsBtn').click();switchPane(2);loadQ.scrollIntoView({block:'center'})})
 btn(box,(english?"Later":'Позже'),()=>box.remove())
 syncStart()
}
function updateBudget(){}
for(const example of el('examples').querySelectorAll('button'))example.onclick=()=>{
 prefs.close()
 show(0)
 if(mobile.matches)menu(false)
 query.value=example.textContent
 query.focus()
}
async function logEvent(){}
function feedback(){}
function render(a,c,q,fresh=false){
if(c?.original&&refused(c.a))c={...c,a:c.original,model:null,original:null}

let fan=c?.url?.includes('reddit.com/');
a.textContent=(fan&&english?'FAN OPINIONS\n\n':fan?'МНЕНИЯ ФАНАТОВ\n\n':'')+(c?.a||'Не нашёл точного ответа. Попробуй спросить иначе.');
let sig=document.createElement('div')
sig.className='signature'
sig.append(c?.learned?(c.cached?(english?'bleood AI · saved answer':'bleood AI · сохранённый ответ'):(english?'bleood AI · saved in RU and EN':'bleood AI · сохранено на RU и EN')):c?.cached?(english?"bleood AI \u00b7 saved answer":'bleood AI · сохранённый ответ'):c?.cloud?(english?"bleood AI \u00b7 Qwen3.8 27B \u00b7 cloud":'bleood AI · Qwen3.8 27B · облако'):c?.online?(english?"bleood AI \u00b7 web":'bleood AI · из интернета'):c?.model?(english?"bleood AI \u00b7 may make mistakes":'bleood AI · возможны ошибки'):'bleood AI')
a.prepend(sig)
let row=document.createElement('div');row.className='row';a.append(row);
for(let url of [c?.url,...(c?.links||[])])if(url&&/^https?:\/\//i.test(url)){let link=document.createElement('a');link.href=url;link.target='_blank';link.rel='noreferrer';link.textContent=link.hostname+' ↗';row.append(link)}
if(synth&&c?.a){
 const play=btn(row,(english?"Read aloud":'Озвучить'),()=>speak(play,c.a))
}
if(c?.learned&&c.en&&c.ru&&!c.edited){
 const other=english?c.ru:c.en
 const translation=btn(row,english?'Русский':'English',()=>{
  const box=document.createElement('div')
  box.className='explanation'
  box.textContent=other.q+'\n\n'+other.a
  a.append(box)
  translation.remove()
 })
}
if(c?.original){
 const original=btn(row,(english?"Original entry":'Ответ из базы'),()=>{
  const note=document.createElement('div');note.className='explanation';note.textContent=c.original;a.append(note);original.remove()
 })
}
if(!english&&c?.id!=null&&!c.model&&!c.edited){
 const explainBtn=btn(row,'Объяснить с ИИ',async()=>{
   explainBtn.disabled=true
   const note=document.createElement('div')
   note.className='explanation';note.textContent='Готовлю объяснение…'
   a.append(note)
   try{
    if(engine){
       const r=await engine.chat.completions.create({messages:[{role:'system',content:voiceStyle()+' Объясни кратко на русском, опираясь только на справку. Не придумывай подробностей.'},{role:'user',content:q+' / Справка: '+c.a.slice(0,1800)}],temperature:.15,max_tokens:220})
       if(refused(r.choices[0].message.content)){note.textContent='Оставил исходный ответ из базы выше.';explainBtn.disabled=false;return}
       note.textContent='bleood AI · локально · возможны ошибки\n'+r.choices[0].message.content;explainBtn.remove();return
      }
      if(appearance.cloud===false){note.textContent='Включи модель в браузере для объяснения.';explainBtn.disabled=false;return}
      const data=await post('/explain',{q,id:c.id});updateBudget()
    note.textContent=(data.fallback||refused(data.text))?'ИИ недоступен. Сверху показан ответ из базы.':(data.cached?'Сохранённый ответ\n':'ИИ · пересказ может содержать ошибки\n')+data.text
    if(data.text){explainBtn.remove();return}
   }catch{note.textContent='Сервис временно недоступен.'}
   explainBtn.disabled=false
 })
}
feedback(row,c)
if(!engine&&(c?.needsModel||(appearance.cloud===false&&fresh&&!invited)))offerAI(row,c,q)
}

async function rewrite(c,q,history){
 if(!engine||!c?.url||!c.a||writing)return c
 writing=true;loadQ.disabled=true
 try{
  const result=await engine.chat.completions.create({messages:[
   {role:'system',content:voiceStyle()+' Ответь кратко по-русски только по справке. Сохраняй имена, даты и названия. Не придумывай фактов. Если нет ответа, скажи об этом. Мнения фанатов обозначай как мнения.'},
   {role:'user',content:JSON.stringify({history:history.slice(-2).map(x=>x.slice(0,120)),question:q,source:c.a.slice(0,2200),fan:c.url.includes('reddit.com')})}
  ],temperature:0.1,max_tokens:300})
  const choice=result.choices[0]
  const a=choice.message.content.trim()
  if(!a||refused(a)||choice.finish_reason==='length'||choice.finish_reason==='content_filter')return c
  return {...c,original:c.a,a,model:sizeQ.value}
 }catch{return c}
 finally{writing=false;loadQ.disabled=false}
}

function intent(q,last){
 const txt=q.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim()
 if(/твой звук|твое звучание|твой саунд|твой стиль|сетлист|таймкод|isrc|лейбл|explicit|порядок треков|какой жанр|что идет после|на какой минуте|каком месте по длине|на каком месте|где исполнял|что играл|что пел/.test(txt))return 'facts'
 if(/треклист|смерт[ьи] важнее жизни|death is more important than life/.test(txt))return 'facts'
 const creative=/напиши|придумай|сочини|накидай|продолжи|срифмуй|подбери рифм|рифм[аы] (на|к)/
 if(creative.test(txt)&&/рифм|куплет|панч|строч|песн|бит|трек|хук|припев|стих|рэп|текст|фристайл/.test(txt))return 'creative'
 if(/bleood|блеуд|блеод|блуд|блад|deffici1e|m4ri|биограф|дискограф/.test(txt))return 'facts'
 if(/^(йо |привет |ку |бро )?(как (у тебя )?(там )?(дел[аишки]*|жизнь|сам|ты|настроение|оно)|че (делаешь|как|нового)|что делаешь|ты кто|кто ты|привет|прив|хай|здарова|здорово|дарова|йо|ку|салам|спс|спасибо|норм|хорошо|плохо|мне скучно|пока)( бро| у тебя| там| брат| сегодня)?$/.test(txt))return 'chat'
 if(last?.mode==='creative'&&/^(еще|давай еще|продолж|добавь|измени|переделай|сделай|теперь)/.test(txt))return 'creative'
 if(/^(он |она |его |у него |а он )|его (рост|возраст|альбом)|сколько ему|фанаты|треклист|псевдоним/.test(txt))return 'facts'
 return 'auto'
}
function voiceStyle(){
 return 'Пиши на ты, простыми словами и короткими предложениями. Без мата. '+(appearance.street===false?'Без сленга.':'Лишь изредка используй одно понятное разговорное слово. Обычно говори без сленга.')
}
function reaction(t,q,items){
 const last=items.at(-1)?.c
 if(/[?？]/.test(q)||/(^| )(кто|чей|что|как|где|когда|почему|зачем|како[йеяю]|сколько|расскажи|посоветуй|назови|покажи|найди|напиши|подскажи|объясни|порекомендуй|а ты)( |$)/.test(t))return
 const artist=/bleood|блеуд|блеод|блуд|блад|р[еэ]пер|артист|(?:^| )(?:его|он|него)(?: |$)|этот исполнитель/.test(t)
 const likes=/(^| )(люблю|люблу|люлю|люблб|обожаю|нравит[ь]?ся|нравятся|фанат(ка)?|любимый|кайфую|тащусь|слушаю|крутой|крут|топ|имба)( |$)/.test(t)
 if(/^(мой )?любимый трек .+/.test(t))return 'А что тебе больше всего нравится в этой песне?'
 if(artist&&/(^| )(не (очень )?(люблю|люблу|нравится|зашел)|ненавижу)/.test(t))return 'А что именно тебе не нравится в его музыке?'
 if(artist&&likes)return last?.topic==='favorite'?'А с какого трека ты начал его слушать?':'Какой его трек тебе нравится больше всего?'
 if(last?.topic==='favorite'&&/^(?:[a-z0-9][a-z0-9 ]*|(?:трек|песня|наверное) .+)$/.test(t)&&t.split(' ').length<=6&&!/^(who|what|how|why|when|where|tell|help|hi|hello)( |$)/.test(t))return 'А что тебе запомнилось в этой песне — голос, музыка или текст?'
 if(/^(не знаю|хз|не могу выбрать|все нравятся)$/.test(t)&&last?.topic==='favorite')return 'Тогда расскажи, как ты впервые услышал его музыку.'
}
function instant(q,items=[]){
 const t=q.toLowerCase().replaceAll('ё','е').replace(/[^а-яa-z0-9]+/g,' ').trim().replace(/^(?:привет|здарова|йо|ку|хай) /,'')
 const slang=appearance.street!==false
 const pick=(a,b)=>items.at(-1)?.c?.a===a?b:a
 if(/^(?:ну |а )?(как дела|как ты|как сам|как оно|че как|чо как|как жизнь|че нового|как у тебя дела|как делишки)$/.test(t))return slang?pick('Всё хорошо! А ты как?','Нормально. Что у тебя нового?'):'Всё хорошо, спасибо! Как твои дела?'
 if(/^(что|че|чо) (ты )?делаешь$|^чем занят$/.test(t))return slang?'Общаюсь с тобой. Что сейчас слушаешь?':'С тобой общаюсь. Что сегодня слушаешь?'
 if(/^(мне )?плохо$/.test(t))return 'Жаль, что тебе плохо. Что случилось?'
 if(/^(все )?(хорошо|норм|нормально)$/.test(t))return slang?'Круто! Что сегодня слушаешь?':'Класс! Что сегодня слушаешь?'
 if(/^(мне )?скучно$/.test(t))return slang?'Давай сочиним песню? Предложи три слова.':'Давай сыграем в рифмы?'
 if(/^(спасибо|спс|пасиб)$/.test(t))return slang?'Всегда пожалуйста!':'Без проблем!'
 if(/^пока$/.test(t))return slang?'Давай, до связи!':'Удачи, хорошего дня!'
 if(/^(прив|привет|хай|здаров|здарова|здорово|дарова|йо|ку|салам|хэллоу)( бро)?$/.test(t))return slang?pick('Привет! Как ты?','Привет! Что сегодня слушаешь?'):'Привет! Как дела?'
}
async function converse(q,items,mode,localOnly=false){
 const basic=!english&&mode==='chat'&&instant(q,items)
 const fallback={mode,url:'',needsModel:!basic,a:basic||(english?"Enable a browser model in settings to continue.":'Для свободного общения включи модель в настройках.')}
 if(!basic&&!localOnly){const result=await askCloud(q,items,mode);if(result)return result}
 if(basic||!engine)return fallback
 if(writing)return {mode,url:'',a:(english?"Still answering the last message. Try again in a moment.":'Ещё отвечаю на предыдущий вопрос. Повтори через пару секунд.')}
 writing=true;loadQ.disabled=true
 try{
  const tone=voiceStyle()
  const task=mode==='creative'?'Пиши оригинальные рифмованные строки на заданную тему. Каждая строка с новой строки. Без имён, пояснений и заголовков. Соблюдай запрошенное число строк.':'Если спрашивают твоё мнение, выбери вариант и коротко объясни свой выбор. Догадки обозначай явно. Поддерживай разговор. Когда человек делится мнением, откликнись на него и задай один вопрос по теме. Не отвечай справкой. Отвечай прямо и коротко. Не своди каждый ответ к музыке.'
  const messages=[{role:'system',content:'Твоё имя — bleood AI (Блад ИИ). Ты помощник по музыке рэпера bleood. Его музыку описывай в третьем лице. Не называй себя и пользователя именем автора или модели. Отвечай по-русски. '+tone+' '+task}]
  if(english)messages[0].content='You are bleood AI, a music assistant, not the rapper. Respond in English. Never invent facts. '+(mode==='creative'?'Write original verse with line breaks.':'Keep it short and friendly.')
  for(const item of items.slice(-3)){
   if(!item.c?.a||item.c.needsModel||/aneken|анек[еэ]н/i.test(item.c.a))continue
   messages.push({role:'user',content:item.q.slice(0,200)},{role:'assistant',content:item.c.a.slice(0,360)})
  }
  messages.push({role:'user',content:q})
  const r=await engine.chat.completions.create({messages,temperature:mode==='creative'?.8:.55,max_tokens:mode==='creative'?420:240,repetition_penalty:1.08})
  let a=r.choices[0].message.content.trim()
  if(mode==='creative'){
   const match=q.toLowerCase().match(/(две|двух|четыре|восемь|[1-9]\d?)\s+строк/)
   if(match){
    const limit=({две:2,двух:2,четыре:4,восемь:8})[match[1]]||Number(match[1])
    a=a.split('\n').map(line=>line.trim()).filter(Boolean).slice(0,limit).join('\n')
   }
  }

  if(/^(?:я )?(?:не знаю|не понял|не понимаю|не наш[её]л ответа)[.! ]*$/i.test(a))a='Можешь немного пояснить, что ты имеешь в виду?'
  if(a&&!/aneken|анек[еэ]н/i.test(a))return {a,url:'',mode,model:sizeQ.value}
 }catch(e){console.warn('Ошибка Qwen',e.name)}
 finally{writing=false;loadQ.disabled=false}
 return {mode,url:'',needsModel:true,a:(english?"Try reloading the model or choosing a smaller one.":'Не получилось ответить. Попробуй перезагрузить модель или выбрать меньший размер.')}
}
function opinion(q){
 const t=q.toLowerCase().replaceAll('ё','е').replace(/[^a-zа-я0-9]+/g,' ').trim()
 const guess=/(угадай|предположи|как думаешь)/.test(t)
 const mine=/(^| )(мой|моя|мои|мне|мою|у меня|я)( |$)/.test(t)
 const artist=/(^| )(его|ему|он|у рэпера|у репера|блада|блеуда|bleood|блад)( |$)/.test(t)
 const personal=/(^| )(твой|твоя|твое|твои|тебе|ты|у тебя|твоего|твою|по твоему)( |$)/.test(t)
 const preference=/любим|нравит|нравят|любишь|выберешь|выбрал|предпоч|по душе|выбери|больше люб|топ 1/.test(t)
 if(!preference&&!guess&&/^[а-яa-z0-9 -]{1,32} или [а-яa-z0-9 -]{1,32}$/.test(t)&&!/(когда|правда|верно|реально|кто|где|сколько|какой|можно)/.test(t))return 'Я бы выбрал «'+t.split(' или ')[Math.floor(Math.random()*2)]+'».'
 if(!preference&&!guess)return
 if(/кто (написал|записал|спродюсировал)|когда выш|где найти|найди в интернете/.test(t))return
 if(artist&&!personal&&!guess&&!/любим.*цвет/.test(t))return
 if(mine&&!guess&&!personal)return
 if(!personal&&!guess&&!artist&&!/^(а )?(любим|выбери|какой любим|какая любим)/.test(t))return
 const choices=t.match(/(?:^| )(?:выбери|что выберешь|что тебе больше нравится|что ты выберешь|кого выберешь|что лучше) (.{1,55}) или (.{1,55})$/)
 if(choices)return 'Я бы выбрал «'+choices[1+Math.floor(Math.random()*2)]+'».'
 const topics=[
 [/цвет(?:а|ом|у)?(?: |$)/,'фиолетовый','Особенно тёмный, почти чёрный. А у тебя?'],
 [/трек|песн|композиц/,'Alucard','Мне нравится, как там звучит бас. А у тебя какой трек на первом месте?'],
 [/альбом|микстейп/,'pain','Для начала я бы включил happy tree friends.'],
 [/исполнител|рэпер|репер|артист/,'bleood','Ты, наверное, так и думал. А у тебя кто?'],
 [/жанр|музык/,'рейдж-рэп','За мощный бас и резкие переходы.'],
 [/животн|звер/,'кота','Он бы точно спал на клавиатуре.'],
 [/ед[ау]|блюд|поесть/,'пиццу','А ты что выберешь?'],
 [/напит|пить/,'чай с лимоном','А ты?'],
 [/время года|сезон/,'осень','Самое время гулять в наушниках.'],
 [/цифр|числ/,'7','А твоё?'],
 [/фильм/,'«Интерстеллар»','Из-за музыки.'],
 [/игр[ауые]/,'Minecraft','Можно построить целую концертную площадку.'],
 [/город/,'Токио','Из-за ночных огней.']
 ]
 const topic=topics.find(([re])=>re.test(t))
 if(!topic)return personal||guess?'':null
 const [,pick,why]=topic
 if(artist&&!personal)return 'Про bleood точно не знаю. Если угадывать, я бы выбрал '+pick+'. Это просто догадка.'
 if(guess&&mine)return 'Попробую угадать — '+pick+'. Угадал?'
 if(guess&&!preference)return ''
 return 'Я бы выбрал '+pick+'. '+why
}
async function answerFor(q,items,prior=null){
 const text=q.toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]+/g,' ').trim()
 if(/кто (тебя (создал|сделал|разработал)|твой (автор|создатель|разработчик)|(создал|сделал|разработал) (тебя|этот сайт|сайт|этот чат|чат|bleood ai))|кто (автор|создатель) (сайта|чата|bleood ai)/.test(text))return {mode:'chat',a:'Я bleood AI. Меня создал Aneken.',url:''}
 if(/кто ты|ты кто|ты (?:это )?(?:анекен|анекэн|aneken|квен|qwen|блад|bleood)|как (?:тебя|тебя вообще) (?:зовут|звать)|тво[её] имя|представься|как ты называешься|как зовут тебя|ты (?:сам )?рэпер|who are you|your name/.test(text))return {mode:'chat',a:'Я bleood AI (Блад ИИ). Я чат о музыке и творчестве bleood.',url:''}
 if(/^(кто я|как меня зовут|я анекен)$/.test(text))return {mode:'chat',a:'Я не знаю твоего имени. Как к тебе обращаться?',url:''}

 if(/aneken|анек[еэ]н/i.test(text))return {mode:'chat',url:'',a:'Aneken — создатель сайта bleood AI. Рэпер, о котором здесь идёт речь, — bleood.'}
 if(instant(q,items))return converse(q,items,'chat')
 if(/^(?:давай |можешь )?(?:говори|пиши|общайся|отвечай) на сленге$/.test(text)){
  appearance.street=true;applyLook()
  return {mode:'chat',url:'',a:'Хорошо, буду иногда добавлять разговорные слова.'}
 }
 const last=items.at(-1)?.c
 if(/^(ну |а )?(скажи мат|матюкнись|матернись|скажи что нибудь с матом|скажи что то с матом|ты умеешь материться|можешь материться|умеешь материться)$/.test(text))return {mode:'chat',url:'',a:appearance.street===false?'В настройках выключен разговорный стиль.':'Могу. Например, «Вот это, блядь, бас! Соседи тоже теперь знают припев».'}
 const mode=intent(q,last)
 const reply=mode!=='creative'&&reaction(text,q,items)
 if(reply)return await askCloud(q,items,'chat')||{mode:'chat',url:'',a:reply,topic:reply.startsWith('Какой его трек')?'favorite':''}
 if(/^(я (думаю|люблю|слушаю|считаю|хочу поговорить)|мне (кажется|нравится|грустно)|по моему |а ты |ты считаешь )/.test(text)&&!/расскажи|когда|сколько|какой|покажи|найди|посоветуй|хочу узнать|интересно|кто такой|напиши|придумай/.test(text)&&mode!=='creative')return converse(q,items,'chat')
 if(mode==='creative'||mode==='chat')return converse(q,items,mode)
 const history=appearance.context===true?items.slice(-5).map(item=>item.q):[]
 let found
 try{found=await post('/ask',{q,history,shared:appearance.cloud!==false})}catch{
  if(mode==='facts')return {mode:'facts',url:'',a:'Сейчас не получается открыть базу. Попробуй ещё раз чуть позже.'}
 }
 if(found?.limited)return found
 if(prior&&found?.url&&prior.url===found.url&&!found.edited&&prior.original===found.a&&canRemember(prior))return {...prior,cached:true}
 if(found?.publicCard)return engine?rewrite(found,q,history):found
 if(found?.online&&!found.direct){const pair=await bilingual(q);if(pair?.learned)return pair;return found}
 if(found?.url)return found.direct||/кто такой|биограф|кто (?:это )?(?:bleood|блад)/.test(text)?found:(await askCloud(q,items,'facts',found)||rewrite(found,q,history))
 if(/^(поищи|ищи|найди|загугли|посмотри в инете|посмотри в интернете) /.test(text))return {mode:'facts',url:'',a:'Не удалось получить ответ из интернета. Попробуй указать точное название или имя.'}
 if(mode==='facts'){const pair=await bilingual(q);if(pair)return pair}
 if(mode==='facts'&&appearance.cloud!==false){const result=await askCloud(q,items,mode,{a:'Проверенных данных в базе нет. Не выдумывай факты. Попроси уточнение или предложи связанный вопрос.'});if(result){delete result.original;result.transient=true;return result}}
 if(mode==='facts'||(last?.url&&/^(а )?(когда|какой|сколько|почему|где|кто|а он)/i.test(q)))return {mode:'facts',url:'',a:/рост/.test(text)?'В источниках нет подтверждённых данных про рост bleood.':'В базе нет точного ответа. О чём ты хочешь узнать подробнее — о самом bleood, его песне или альбоме?'}
 return converse(q,items,'chat')
}
function questionKey(q){
 return q.normalize('NFC').toLowerCase().replaceAll('ё','е').trim().replace(/[?!.…]+$/u,'').trim().replace(/\s+/g,' ')
}
function canRemember(c){
 return !!(c?.a&& !c.needsModel&&!c.limited&&!c.transient&&!refused(c.a)&&!/нет связи|не удалось|нет точного ответа|попробуй.*позже|настройках выключен|ещё отвечаю|не получилось ответить/i.test(c.a))
}
const pendingAnswers=new WeakMap()
async function rememberedAnswer(q,thread){
 const key=questionKey(q)
 if(/^(?:(?:а )?како[йя] (?:был[а]? )?(?:у (?:тебя|него|bleood|блада) )?(?:твой |его )?перв(?:ый|ая) (?:трек|песня)(?: у (?:тебя|него|bleood|блада)| bleood)?|what (?:was|is) (?:bleood['’]s|your|his) first (?:song|track))$/.test(key)){
  await cardsReady
  const song=cards.find(c=>c.id===216)
  if(song)return {...song,direct:true,cached:thread.items.some(x=>x.c?.id===216&&x.c.a===song.a)}
 }
 const guess=english?null:opinion(q)
 if(guess!=null){
  if(!guess)return converse(q,thread.items,'chat')
  return {mode:'chat',url:'',a:guess,opinion:true,cached:thread.items.some(x=>x.c?.opinion&&x.c.a===guess&&questionKey(x.q)===key)}
 }
 if(!key)return answerFor(q,thread.items)
 let pending=pendingAnswers.get(thread)
 if(!pending){pending=new Map();pendingAnswers.set(thread,pending)}
 if(pending.has(key)){
  const result=await pending.get(key)
  return canRemember(result)?{...result,cached:true}:result
 }
 const task=(async()=>{
  const last=thread.items.at(-1)
  const contextual=/^(а |и |еще|давай|продолж|повтор|заново|почему$|как так|расскажи подробнее)|(?:^| )(он|она|его|ему|ее|там|это|этот|нее|него|меня|я|мне|мой|моя|мои|выше|раньше)( |$)/.test(key)
  const previous=[thread,...threads.filter(t=>t!==thread)].flatMap(t=>[...t.items].reverse()).find(item=>
   (item.lang||"ru")===document.documentElement.lang&&(item.rememberedAt||item===last)&&questionKey(item.q)===key&&canRemember(item.c)&&(!contextual||item===last)&&!(/aneken|анек[еэ]н/i.test(item.c.a)&&/музык|звук|рэп|стил/i.test(item.c.a)))
  const prior=previous?.c
  if(prior&&prior.id==null&&(!prior.url||Date.now()-previous.rememberedAt<3600000)&&!/(сейчас|сегодня|вчера|завтра|актуальн|новост|погода|курс валют)/.test(key)){
   return {...prior,cached:true}
  }
  const result=english?await answerEnglish(q,thread.items):await answerFor(q,thread.items,prior)
  if(prior&&result?.id!=null&&prior.id===result.id&&result.a===prior.a&&canRemember(result))return {...result,cached:true}
  return result
 })()
 pending.set(key,task)
 try{return await task}finally{pending.delete(key)}
}
async function ask(q){
 if(!q.trim())return
 stopSpeech()
 hero.hidden=true;syncHero();query.value=''
 bubble(q,true)
 const a=bubble('')
 a.innerHTML='<div class="signature">bleood AI</div><div class="thinking">'+(english?'Thinking':'Думаю')+'<i></i><i></i><i></i></div>'
 const thread=active||{items:[]}
 active=thread
 document.querySelector('nav button').classList.remove('active')
 const reduced=!appearance.motion||matchMedia('(prefers-reduced-motion: reduce)').matches
 const start=performance.now()
 scrollTo(0,document.body.scrollHeight)
 try{
   const c=await rememberedAnswer(q,thread)
   logEvent('question',c?.id).catch(()=>{})
   if(deletedThreads.has(thread))return
   thread.items.push({q,c,lang:document.documentElement.lang,rememberedAt:canRemember(c)?Date.now():null})
   threads=[thread,...threads.filter(t=>t!==thread)].slice(0,40)
   recentList()
   try{localStorage.bleoodChats=JSON.stringify(threads)}catch{el('cloudHint').textContent=(english?"Chat history could not be saved. Check browser storage.":'История не сохранилась. Проверь свободное место в браузере.')}
   const finish=()=>render(a,c,q,true)
   if(reduced||!a.isConnected){finish();return}
   await new Promise(resolve=>setTimeout(resolve,Math.max(0,470-performance.now()+start)))
   if(!a.isConnected)return
   render(a,c,q,true)
   const node=a.childNodes[1],full=node.textContent
   const text=document.createElement('span')
   text.className='typing'
   node.replaceWith(text)
   const actions=a.lastElementChild
   actions.hidden=true
   const skip=btn(a,(english?"Show full answer":'Показать целиком'),()=>end())
   const began=performance.now()
   function end(){
     if(!skip.isConnected)return
     text.textContent=full;text.className=''
     skip.remove();actions.hidden=false
   }
   function tick(now){
     if(!skip.isConnected)return
     const n=Math.floor((now-began)*Math.max(.15,full.length/5200))
     if(n>=full.length||active!==thread||chat.hidden){end();return}
     const follow=document.documentElement.scrollHeight-innerHeight-scrollY<65
     text.textContent=full.slice(0,n)
     if(follow)scrollTo(0,document.body.scrollHeight)
     requestAnimationFrame(tick)
   }
   requestAnimationFrame(tick)
 }catch{a.textContent=(english?"Connection lost. Please try again later.":'Нет связи с сервером. Повтори вопрос позже.')}
}
logEvent('visit').catch(()=>updateBudget())
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateBudget()})
compose.onsubmit=e=>{e.preventDefault();ask(query.value)};show(0)
const cardsReady=Promise.all([pageLibrary.rows,englishData]).then(([rows,dict])=>update(english?translatedCards(rows,dict):rows))
const back=sessionStorage.getItem('returnToChat')
if(back){
 sessionStorage.removeItem('returnToChat')
 const {index,draft}=JSON.parse(back)
 recent.querySelectorAll('.threadRow button:first-child')[index]?.click()
 query.value=draft
}

document.querySelector('[data-ui=action0]').onclick=function(){menu(false)}
document.querySelector('[data-ui=action1]').onclick=function(){menu(false)}
document.querySelector('[data-ui=action2]').onclick=function(){fresh()}
document.querySelector('[data-ui=action3]').onclick=function(){library()}
document.querySelector('[data-ui=action4]').onclick=function(){fresh();ask(english?'What do fans say?':'Фанатские записи')}
document.querySelector('[data-ui=action5]').onclick=function(){menu(true)}
document.querySelector('[data-ui=action6]').onclick=function(){this.closest('dialog').close()}
document.querySelector('[data-ui=action7]').onclick=function(){this.closest('dialog').close()}
