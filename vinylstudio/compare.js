const frames=[...document.querySelectorAll('iframe')], options=[...document.querySelectorAll('.choices button')]
const dialog=document.querySelector('dialog'), reset=document.querySelector('#reset'), screenList=document.querySelector('#screen')
const routes=[
 ['catalog','Главная гипермаркета'],['offers','Лучшие предложения'],['collection?offer=new','Новинки'],['collection?task=wrap','Для ухода за плёнкой'],['collection?task=interior','Для очистки салона'],['collection?task=glass','Для стёкол и зеркал'],['collection?task=wheels','Для дисков и шин'],['collection?brand=Spectroll','Бренд Spectroll'],['category?id=instrumenty','Инструменты и расходники'],['category?id=avtoximiya','Автохимия и автокосметика'],['category?id=antigravijnye-plenki','Антигравийные плёнки'],['category?id=antigravijnye-plenki&specs=1','Плёнки с характеристиками'],['search?q=Spectroll&scope=all','Результаты поиска'],['search?q=Spectroll&scope=all&section=pages','Статьи из поиска · А'],['search?q=SS142&scope=market','Поиск по артикулу'],['search?q=SS000&scope=market','Поиск без результатов'],
 ['spectroll','Плёнка Spectroll'],['spectroll/sp546','Premium 210 и работа студии'],['ss142','Набор ракелей SS142'],['hexis','Ракель HEXIS'],['geely-preface-floor','Шумоизоляция пола'],['belgee-sills','Комплект оклейки'],['category?id=komplekty-antigravijnoj-oklejki&pick=1','Подбор комплекта'],['raptor-pack','Шумоизоляция'],['cherrybomb-5l','Автохимия'],
 ['article-wash','Статья о мойке'],['manual-wash','Блок в статье'],['article-film','Статья о плёнке'],['geely','Страница услуги'],['for-geely','Для Geely'],['for-belgee','Для Belgee'],['partners','Партнёрам · А'],['example-order','Заявка принята · А'],['example-pick','Подбор принят · А'],['heart','Избранное'],['compare','Сравнение'],['delivery','Доставка и оплата'],['','Корзина']
]
for(const [path,name] of routes)screenList.add(new Option(name,path))
const listed=path=>routes.some(([r])=>r===path)
const modelRoute=path=>/^for-(geely|belgee)\?model=[A-Za-z0-9%+._-]{1,80}$/.test(path)
const allowed=path=>listed(path)||modelRoute(path)||/^category\?id=[a-z0-9-]+(?:&[a-z]+=[^&#]*)*$/.test(path)||
 /^(?:spectroll(?:\/sp\d+)?|cherrybomb-(?:750|5l|20l)|raptor-(?:pack|sheet)|(?:geely|belgee)-[a-z0-9-]+|tip-\d+|ss142|hexis|fha027|pol-star-5l|quickdetailer-750|ironoff-750|exterior-black-500|vitwins-grey|oracal-970-070-m|llumar-air-80|black-ceramic-05)(?:\?review=1)?$/.test(path)
const start=location.hash.slice(1)
let side=start==='b'||start.startsWith('b/')?'b':'a'
let current=(!start?'catalog':start.slice(2))
if(!allowed(current))current='catalog'
function note(path){
 current=path
 screenList.value=modelRoute(path)?path.split('?')[0]:listed(path)?path:'other'
 const unavailable=path.startsWith('partners')||path.startsWith('example-')||path.includes('&section=pages')
 options[1].disabled=unavailable
 options[1].title=unavailable?'Этот экран пока доступен только в А':''
 const encoded=allowed(path)?path:'catalog'
 history.replaceState(null,'','#'+side+(encoded?'/'+encoded:''))
 reset.hidden=path!==''
}
// «Лучшие предложения» — секция главной. При сравнении держим обе версии на одной вкладке.
let offerTab=''
function positionOffers(f){
 if(f.hidden||current!=='offers')return
 const doc=f.contentDocument
 const block=doc.querySelector('.shop-offers')
 if(!block)return
 const btn=[...block.querySelectorAll('[data-front=offer]')].find(el=>el.value===offerTab)
 if(btn&&btn.getAttribute('aria-pressed')!=='true')btn.click()
 doc.querySelector('.shop-offers').scrollIntoView({block:'start',behavior:'instant'})
}
function select(id,path){
 if(id==='b')path=path.replace(/\?review=1$/,'')
 const from=document.getElementById(side)
 const block=from.contentDocument?.querySelector('.shop-offers')
 if(block&&side!==id&&['catalog','offers'].includes(path)){
  const bounds=block.getBoundingClientRect(),center=from.clientHeight/2
  path=bounds.top<center&&bounds.bottom>center?'offers':'catalog'
  offerTab=block.querySelector('[data-front=offer][aria-pressed=true]')?.value
 }

 const onlyA=path.startsWith('partners')||path.startsWith('example-')||path.includes('&section=pages')
 if(id==='b'&&onlyA)path='catalog'
 side=id
 for(const f of frames)f.hidden=f.id!==id
 for(const btn of options)btn.setAttribute('aria-pressed',String(btn.getAttribute('aria-controls')===id))
 const f=document.getElementById(id)
 note(path)
 const jump=path==='offers'
 if(jump)path='catalog'
 if(!f.hasAttribute('src')||!f.contentDocument?.querySelector('main'))f.src=id+'.html'+(path?'#'+path:'')
 else{
  const w=f.contentWindow
  if(w.location.hash.slice(1)!==path){
   if(path)w.location.hash=path
   else if(w.document.querySelector('[data-nav=basket]'))w.document.querySelector('[data-nav=basket]').click()
   else w.location.hash=''
  }
  else if(path==='catalog'&&!jump)w.scrollTo(0,0)
  w.dispatchEvent(new Event('resize'))
  if(jump)requestAnimationFrame(()=>positionOffers(f))
 }
}
for(const f of frames)f.onload=()=>{
 if(!f.contentDocument?.querySelector('main'))return
 const reflect=()=>{
  if(f.hidden)return
  const path=f.contentWindow.location.hash.slice(1)
  if(current==='offers'&&path==='catalog'){
   f.contentDocument.fonts.ready.then(()=>requestAnimationFrame(()=>positionOffers(f)))
  }else note(path)
 }
 new MutationObserver(reflect).observe(f.contentDocument.querySelector('main'),{childList:true})
 f.contentWindow.addEventListener('catalog-route',reflect)
 f.contentWindow.addEventListener('hashchange',reflect)
 reflect()
}
for(const btn of options)btn.onclick=()=>select(btn.getAttribute('aria-controls'),current)
screenList.onchange=()=>select(screenList.value==='partners'||screenList.value.startsWith('example-')||screenList.value.includes('&section=pages')?'a':side,screenList.value)
select(side,current)
const other=document.getElementById(side==='a'?'b':'a')
other.src=other.id+'.html'
reset.onclick=()=>{
 if(frames.some(f=>!f.contentDocument?.querySelector('#options')||f.contentDocument.querySelector('dialog[open] #statusCheck,[aria-busy=true]'))){
  alert('Сначала дождитесь загрузки и завершите проверку заявки в обеих корзинах.');return
 }
 dialog.showModal()
}
dialog.onclose=()=>{
 if(dialog.returnValue!=='yes')return
 for(const f of frames)f.contentWindow.dispatchEvent(new Event('resetExample'))
 dialog.returnValue=''
}

