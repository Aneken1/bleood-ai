const english=document.documentElement.lang==='en'
try{
 document.querySelector('.readingLinks a[hreflang]')?.addEventListener('click',e=>localStorage.setItem('bleoodPreferredLang',e.currentTarget.hreflang))
 if(location.pathname.endsWith('/en.html'))localStorage.setItem('bleoodPreferredLang','en')
}catch{}
const englishData=english?fetch('en-cards.json').then(r=>r.json()).catch(()=>({})):null
function translatedCards(rows,dict){
 return rows.map(c=>{
  if(c.learned&&c.en&&!c.edited)return {...c,...c.en}
  const pair=dict[c.id]
  if(c.edited&&c.id===216&&c.a.trim()==='Самым первым известным треком bleood считается композиция «GET DROPPED», вышедшая 1 сентября 2018 года')return {...c,q:pair[0],a:'“GET DROPPED”, released on September 1, 2018, is considered bleood’s earliest known track.'}
  if(!pair||c.edited)return c
  const [q,a]=pair
  return {...c,q,a,direct:true,subject:c.facet==='gig'||c.facet==='set'?q.split(' · ')[1]:c.subject}
 })
}
async function answerEnglish(q,items){
 await cardsReady
 const t=questionKey(q).replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 const say=a=>({a,mode:'chat',url:''})
 const by=id=>cards.find(c=>c.id===id)
 if(/^(hi|hello|hey|yo|sup|how are you|whats up)( there| bro)?$/.test(t))return say('Hey! What are you listening to today?')
 if(/^(thanks|thank you|ty)$/.test(t))return say('Anytime!')
 if(/(how old is (he|bleood)|bleood age)/.test(t)&&by(21)){
  const date=new Date()
  const age=date.getUTCFullYear()-2005-Number(date.getUTCMonth()<2||(date.getUTCMonth()===2&&date.getUTCDate()<17))
  return {...by(21),a:'He is '+age+' years old. He was born on March 17, 2005.'}
 }
 if(/who (made|built|created) (you|this site)|aneken/.test(t))return say('Aneken created bleood AI. The artist is bleood.')
 if(/who are you|your name|are you bleood/.test(t))return say('I’m bleood AI, a music assistant focused on bleood.')
 if(/your favou?rite colou?r/.test(t))return say('I’d pick dark purple. What about you?')
 if(/your favou?rite (track|song)/.test(t))return say('I’d go with Alucard. What’s your pick?')
 if(/i (love|like) (bleood|him)/.test(t))return say('Which track do you keep coming back to?')
 const exact=cards.find(c=>questionKey(c.q)===questionKey(q))
 if(exact)return exact.learned?{...exact,cached:true}:exact
 const has=(s,x)=>s&&(' '+x+' ').includes(' '+s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()+' ')
 if(/(old names?|aliases|stage names?|nicknames?|used to be called)/.test(t)&&/collective|group/.test(t))return {...by(4),a:by(4).a+' '+by(7).a,links:[by(7).url]}
 const kind=[[/setlist|what did .*play/,'set'],[/concert|show|perform/,'gig'],[/after|next track/,'next'],[/timestamp|start time|what minute/,'offset'],[/isrc/,'isrc'],[/label/,'label'],[/genre/,'genre'],[/explicit/,'explicit'],[/feature/,'guest'],[/copyright|recording credit/,'credit'],[/live/,'stage'],[/rank/,'rank']].find(([re])=>re.test(t))?.[1]
 if(kind){
  const entry=cards.filter(c=>c.facet===kind&&has(c.subject,t)).sort((a,b)=>b.subject.length-a.subject.length)[0]
  if(entry)return entry
 }
 const bio=[[/real name|birth name|full name/,20],[/when .*born|birthday|date of birth/,21],[/where .*from|where .*born|home state/,1],[/old name|alias|nickname|m4ri|deffici1e|used to be called/,4],[/which groups|collective|1c34|who .*back/,7],[/first album|debut album/,19],[/pronounce/,2],[/produc|beats/,6],[/genre|his style|his sound/,5],[/discography|albums/,14],[/fan discussions|fans say/,31],[/what did .*play in london/,212],[/who is bleood|who is he|biography|tell me about bleood$/,0],[/summer smash/,10001],[/rolling loud/,10002],[/when .*alucard/,9],[/how did .*start/,3],[/recommend|start with/,8],[/how old is (he|bleood)/,21],[/death is more important than life/,90003]]
 for(const [re,id] of bio)if(re.test(t)&&by(id))return by(id)
 if(/^(search for |look up |who is |what is )/.test(t)&&!/(my |your |me |https|password|email|[0-9]{7})/.test(t)){
  const topic=t.replace(/^(search for |look up |who is |what is )/,'')
  if(topic&&!topic.includes('bleood')&&topic.length<=75&&!cards.some(c=>(c.song||c.listing)&&has(c.song||c.listing,t))){
   try{const hit=await post('/ask',{q,lang:'en',topic});if(hit?.online)return hit}catch{}
  }
 }
 const target=cards.filter(c=>(c.song||c.listing)&&has(c.listing||c.song,t)).sort((a,b)=>(b.listing||b.song).length-(a.listing||a.song).length)
 if(target.length&&!/write|compose/.test(t)){
  const album=target.find(c=>c.listing)
  if(album&&/tracklist|track list|album|how many/.test(t))return album
  return target[0]
 }
 return converse(q,items,/write|compose|verse|lyrics/.test(t)?'creative':'chat')
}
