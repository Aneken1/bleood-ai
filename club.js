(()=>{
 const dialog=el('club'),content=el('clubContent')
 function add(parent,tag,text,cls){
  const n=document.createElement(tag);n.textContent=text
  if(cls)n.className=cls
  parent.append(n);return n
 }
 let install,library,view
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;if(view===3)open(3)})
 window.addEventListener('appinstalled',()=>{install=null;if(view===3)content.textContent=(english?"App installed.":'Приложение установлено.')})
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
 function artwork(x,parent){
  const link=add(parent,'a','','release')
  link.href=x.url;link.rel='noopener noreferrer';link.target='_blank'
  const cover=add(link,'img','')
  cover.alt='';cover.loading='lazy';cover.referrerPolicy='no-referrer'
  cover.onerror=()=>{cover.onerror=null;cover.src='icon192.png'}
  cover.src=x.art
  add(link,'b',x.name)
  add(link,'small',x.date.split('-').reverse().join('.')+' ↗')
 }
 const questions=[
 [(english?"Which state is bleood from?":'Из какого штата bleood?'),[(english?"Florida":'Флорида'),(english?"Texas":'Техас'),(english?"Nevada":'Невада')]],
 [(english?"Which alias came before deffici1e?":'Какой ник был раньше deffici1e?'),['m4ri','Yuke','yrsci']],
 [(english?"Who founded #back with bleood?":'С кем bleood основал #back?'),['Yuke','Xaviersobased','Playboi Carti']],
 [(english?"Which collective did deffici1e join?":'В каком коллективе состоял deffici1e?'),['1c34','Drain Gang','Odd Future']],
 [(english?"How many tracks are on pain on Apple Music?":'Сколько треков на pain по каталогу Apple Music?'),['15','9','17']],
 [(english?"How do you pronounce bleood?":'Как читается bleood?'),[(english?"Blood":'Блад'),(english?"Blewed":'Блиуд'),(english?"Blay-odd":'Блеод')]],
 [(english?"Which song is on Death Is More Important Than Life?":'Какой трек есть на «Смерть важнее жизни»?'),['Death Note','Alucard','gygjfacb']]
 ]
 function quiz(i=0,score=0){
  content.replaceChildren()
  if(i===questions.length){
   add(content,'h2',(english?"Your score — ":'Твой результат — ')+score+(english?" of ":' из ')+i)
   btn(content,(english?"Try again":'Пройти ещё раз'),()=>quiz());return
  }
  const [q,answers]=questions[i]
  add(content,'small',(english?"Question ":'Вопрос ')+(i+1)+(english?" of ":' из ')+questions.length+(english?" · Correct ":' · Верно ')+score)
  add(content,'h2',q)
  const choices=add(content,'div','','choices')
  const options=[...answers]
  for(let n=options.length-1;n>0;n--){const j=Math.floor(Math.random()*(n+1));[options[n],options[j]]=[options[j],options[n]]}
  for(const option of options)btn(choices,option,()=>{
   for(const b of choices.children){b.disabled=true;if(b.textContent===answers[0])b.classList.add('correct')}
   const right=option===answers[0]
   add(content,'p',right?(english?"Correct!":'Верно!'):(english?"Correct answer — ":'Правильный ответ — ')+answers[0])
   btn(content,i+1===questions.length?(english?"Results":'Результат'):(english?"Next question":'Следующий вопрос'),()=>quiz(i+1,score+Number(right)))
  })
 }
 const tabs=[]
 async function open(i){
  view=i
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
  content.replaceChildren()
  if(i===2)return quiz()
  if(i===3){
   if(matchMedia('(display-mode: standalone)').matches||navigator.standalone){content.textContent=(english?"You are already using the app.":'Ты уже в приложении.');return}
   if(install)btn(content,(english?"Install bleood AI":'Установить bleood AI'),async()=>{const prompt=install;install=null;await prompt.prompt();await prompt.userChoice;open(3)})
   add(content,'h3',(english?"iPhone and iPad":'iPhone и iPad'))
   add(content,'p',(english?"Open Safari, tap Share, Add to Home Screen, then Add.":'Открой сайт в Safari, нажми «Поделиться», затем «На экран Домой» и «Добавить».'))
   add(content,'h3','Android')
   add(content,'p',(english?"In Chrome, tap ⋮ and choose Install app or Add to Home screen.":'Открой меню Chrome ⋮ и выбери «Установить приложение» или «Добавить на главный экран».'))
   add(content,'small',(english?"Chat requires internet. Use an HTTPS address on your phone. 127.0.0.1 works only on this computer.":'Для чата нужен интернет. На телефоне понадобится адрес сайта с HTTPS. Адрес 127.0.0.1 работает только на этом компьютере.'))
   return
  }
  content.textContent=(english?"Loading catalog…":'Загружаю каталог…')
  try{
   library??=await fetch('music.json').then(r=>r.json())
   if(i!==view)return
   content.replaceChildren()
   if(i===1){
    const day=Math.floor(Date.now()/86400000)
    const song=library.songs[(day*37+11)%library.songs.length]
    const box=add(content,'div','','daily')
    artwork(song,box)
    add(box,'p',(english?"Open in Apple Music ↗":'Открыть в Apple Music ↗'))
    add(box,'small',(english?"A new song every day at 00:00 UTC":'Новый трек каждый день в 00:00 UTC'))
    return
   }
   add(content,'small',(english?"Apple Music releases · tap the artwork to listen":'Релизы по каталогу Apple Music · нажми на обложку, чтобы послушать'))
   const filter=add(content,'div','','filters'),grid=add(content,'div','','records')
   for(const [label,test] of [[(english?"All":'Все'),()=>true],[(english?"Albums & EPs":'Альбомы и EP'),x=>!x.name.endsWith(' - Single')],[(english?"Singles":'Синглы'),x=>x.name.endsWith(' - Single')]]){
    const b=btn(filter,label,()=>{
     for(const x of filter.children)x.setAttribute('aria-pressed',String(x===b))
     grid.replaceChildren()
     library.albums.filter(test).forEach(x=>artwork(x,grid))
    })
   }
   filter.firstChild.click()
  }catch{content.textContent=(english?"Could not load the catalog. Reopen this section to try again.":'Не удалось загрузить каталог. Открой раздел ещё раз.')}
 }
 ;[(english?"Discography":'Дискография'),(english?"Song of the day":'Трек дня'),(english?"Quiz":'Викторина'),(english?"Install":'Установить')].forEach((name,i)=>tabs.push(btn(el('clubTabs'),name,()=>open(i))))
 el('openClub').onclick=()=>open(0)
 el('closeClub').onclick=()=>dialog.close()
})()
