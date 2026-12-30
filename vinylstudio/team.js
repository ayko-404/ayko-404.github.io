// Открываем только один магазин. Сохраняем переходы по прежним ссылкам из отчётов.
const shop=document.querySelector('iframe')
const path=()=>location.hash.slice(1).replace(/^a(?:\/|$)/, '')||(location.hash?'cart':'catalog')
function openShop(){
 const route=path()
 if(route==='b'||route.startsWith('b/')){
  location.replace('b.html#'+(route.slice(2)||'catalog'))
  return
 }
 const hash=route==='cart'?'':'#'+(route==='offers'?'catalog':route)
 if(!shop.hasAttribute('src')){
  shop.src='a.html?v=wide-a1'+hash
  return
 }
 const win=shop.contentWindow
 if(win.location.hash!==hash)win.location.hash=hash
 else reflect()
}
function reflect(){
 const win=shop.contentWindow,doc=shop.contentDocument
 const route=win.location.hash.slice(1)||'cart'
 if(route==='catalog'&&path()==='offers'){
  doc.fonts.ready.then(()=>requestAnimationFrame(()=>doc.querySelector('.shop-offers')?.scrollIntoView({block:'start',behavior:'instant'})))
  return
 }
 const url=location.pathname+location.search+(route==='catalog'?'':'#'+route)
 if(location.pathname+location.search+location.hash!==url)history.replaceState(null,'',url)
}
shop.addEventListener('load',()=>{
 const doc=shop.contentDocument
 if(!doc?.querySelector('main'))return
 document.querySelector('link[rel=icon]').href=doc.querySelector('link[rel=icon]').href
 new MutationObserver(reflect).observe(doc.querySelector('main'),{childList:true})
 shop.contentWindow.addEventListener('hashchange',reflect)
 shop.contentWindow.addEventListener('catalog-route',reflect)
 reflect()
})
window.addEventListener('hashchange',openShop)
openShop()
