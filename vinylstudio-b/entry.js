const shop=document.querySelector('iframe')
const sections={offers:'.shop-offers',categories:'#shop-categories',quick:'.shop-tasks',benefits:'.shop-benefits',brands:'.shop-brands'}
const path=()=>location.hash.slice(1)||(location.hash?'cart':'catalog')
function openShop(){
 const route=path()
 const hash=route==='cart'?'':'#'+(Object.hasOwn(sections,route)?'catalog':route)
 if(!shop.hasAttribute('src')){
  shop.src='store.html?v=showcase-1'+hash
  return
 }
 const win=shop.contentWindow
 if(win.location.hash!==hash)win.location.hash=hash
 else reflect()
}
function reflect(){
 const win=shop.contentWindow,doc=shop.contentDocument
 const route=win.location.hash.slice(1)||'cart'
 if(route==='catalog'&&Object.hasOwn(sections,path())){
  doc.fonts.ready.then(()=>requestAnimationFrame(()=>doc.querySelector(sections[path()])?.scrollIntoView({block:'start',behavior:'instant'})))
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
