import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { chromium } from 'playwright'
const base='/comunidad-lomas-pwa/'
const root=resolve('dist')
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2','.webmanifest':'application/manifest+json'}
const server=createServer(async(req,res)=>{
 try{
  const path=new URL(req.url,'http://localhost').pathname
  let file=resolve(root,decodeURIComponent(path.startsWith(base)?path.slice(base.length):path.slice(1))||'index.html')
  if(file!==root&&!file.startsWith(root+'/')){res.writeHead(403).end();return}
  if((await stat(file)).isDirectory())file=resolve(file,'index.html')
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream'});res.end(await readFile(file))
 }catch{res.writeHead(404).end()}
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
const url='http://127.0.0.1:'+server.address().port+base
let checks=0
try{
 for(const [width,height] of [[320,640],[360,780],[393,835],[411,873],[480,780]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'block'})
  await context.addInitScript(()=>{
   localStorage.setItem('lomas.demo.onboarding','1')
   const date=new Date();date.setDate(date.getDate()+1)
   const future=[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
   const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1)
   const past=[yesterday.getFullYear(),String(yesterday.getMonth()+1).padStart(2,'0'),String(yesterday.getDate()).padStart(2,'0')].join('-')
   localStorage.setItem('lomas.demo.bookings',JSON.stringify([{id:'2000025468',court:'Cancha 2',date:future,hour:16,players:2,guests:[],status:'active'},{id:'2000025469',court:'Cancha 1',date:future,hour:12,players:4,guests:[],status:'cancelled'},{id:'2000025470',court:'Cancha 3',date:past,hour:9,players:2,guests:[],status:'active'}]))
  })
  const page=await context.newPage()
  const cdp=await context.newCDPSession(page)
  async function check(label){
   await page.waitForTimeout(360)
   const result=await page.evaluate(()=>{
    const els=[document.documentElement,document.body,document.querySelector('#root'),document.querySelector('.app-shell'),document.querySelector('.app-screen-content'),document.querySelector('.home-push-stage'),document.querySelector('[data-motion-role="current"]')].filter(Boolean)
    const bad=els.filter(el=>el.scrollWidth>el.clientWidth+1).map(el=>({name:el.className||el.tagName,scroll:el.scrollWidth,client:el.clientWidth}))
    const gutters=Array.from(document.querySelectorAll('.auth-frame,.home-header,.home-footer,.home-content>.home-scroll,.home-procedures,.home-assistance,.profile-content,.booking-content,.home-push-panel-inner,.kit-sheet[open],.dev-sheet')).filter(el=>el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility==='visible').map(el=>({name:el.className,left:parseFloat(getComputedStyle(el).paddingLeft),right:parseFloat(getComputedStyle(el).paddingRight)}))
    const shell=document.querySelector('.app-shell').getBoundingClientRect()
    const vv=window.visualViewport
    const edges=[]
    const menu=document.querySelector('#home-push-menu[data-motion-role="current"] .home-push-links-main button')
    const dev=document.querySelector('.dev-sheet')
    if(menu){const r=menu.getBoundingClientRect();edges.push({name:'menu row',left:r.left-shell.left,right:shell.right-r.right})}
    if(dev){const r=dev.querySelector('.dev-actions').getBoundingClientRect(),d=dev.getBoundingClientRect();edges.push({name:'DEV actions',left:r.left-d.left,right:d.right-r.right})}
    const fieldSelector='.field input:not([type=checkbox]):not([type=radio]),.profile-field input:not([type=checkbox]):not([type=radio]),.kit-control,.booking-select,.home-search,.kit-otp>span'
    const fields=Array.from(document.querySelectorAll(fieldSelector)).filter(el=>el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility==='visible').map(el=>({name:el.className||el.getAttribute('placeholder')||el.tagName,height:el.getBoundingClientRect().height,font:parseFloat(getComputedStyle(el.matches('.home-search')?el.querySelector('input'):el).fontSize)}))
    const fieldIcons=Array.from(document.querySelectorAll('.home-search button img,.kit-select .kit-icon,.password-wrap .visibility .kit-icon,.profile-validated>.profile-icon,.profile-validated>.auth-validated-mark')).filter(el=>el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility==='visible').map(el=>({name:el.className,width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}))
    const footer=document.querySelector('.home-footer');const labels=footer?Array.from(footer.querySelectorAll('.home-nav-label')).map(el=>{const r=el.getBoundingClientRect(),f=footer.getBoundingClientRect(),s=getComputedStyle(el);return {text:el.textContent,visible:r.height>=14&&r.bottom<=f.bottom&&r.bottom<=(vv?.height??innerHeight)+1&&s.visibility==='visible'&&s.display!=='none'}}):[];return {viewport:document.documentElement.clientWidth,window:innerWidth,bad,scroll:scrollX,gutters,labels,edges,fields,fieldIcons,shellBottom:shell.bottom,visibleBottom:vv?.height??innerHeight}
   })
   assert.equal(result.viewport,width,label+': viewport')
   assert.equal(result.window,width,label+': window')
   assert.deepEqual(result.bad,[],label+': overflow '+JSON.stringify(result.bad))
   assert.equal(result.scroll,0,label+': page scroll')
   assert.deepEqual(result.fields.filter(f=>Math.abs(f.height-56)>1||f.font!==16),[],label+': field size '+JSON.stringify(result.fields))
   assert.deepEqual(result.fieldIcons.filter(f=>Math.abs(f.width-24)>1||Math.abs(f.height-24)>1),[],label+': field icon size '+JSON.stringify(result.fieldIcons))
   assert.ok(result.shellBottom<=result.visibleBottom+1,label+': shell fits visible viewport')
   assert.deepEqual(result.edges.filter(e=>Math.abs(e.left-16)>1||Math.abs(e.right-16)>1),[],label+': measured edge distances '+JSON.stringify(result.edges))
   if(result.labels.length){assert.equal(result.labels.length,4,label+': all navbar labels');assert.ok(result.labels.every(l=>l.visible),label+': labels visible '+JSON.stringify(result.labels))}
   assert.deepEqual(result.gutters.filter(g=>(g.name.includes('home-push-panel-inner')&&g.left===0&&g.right===0)?false:g.left!==16||g.right!==16),[],label+': 16px screen gutters')
   // Simulate a horizontal touch outside intentional carousels.
   const y=await page.evaluate(()=>{
    const region=document.querySelector('dialog[open]')||document.querySelector('[data-motion-role="current"]')||document.querySelector('.app-screen-content')
    const r=region.getBoundingClientRect()
    // Choose a content row that is not in a carousel or the drawer drag handle.
    const start=Math.max(0,r.top)+Math.min(104,r.height/3)
    for(let y=start;y<Math.min(r.bottom-20,innerHeight-20);y+=20){
     const el=document.elementFromPoint(innerWidth/2,y)
     if(el&&!el.closest('.home-scroll,.kit-sheet-grabber'))return y
    }
    return Math.max(20,Math.min(innerHeight-20,start))
   })
   const x=width-24
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
   for(let step=1;step<=5;step++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-(width-48)*step/5,y}]})
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   await page.waitForTimeout(50)
   const after=await page.evaluate(()=>[scrollX,document.documentElement.scrollLeft,document.body.scrollLeft,document.querySelector('#root').scrollLeft,document.querySelector('.app-screen-content').scrollLeft,document.querySelector('[data-motion-role="current"]')?.scrollLeft||0])
   assert.ok(after.every(v=>v===0),label+': horizontal gesture '+after)
   checks++
  }
  await page.goto(url)
  await page.getByRole('button',{name:'Completar datos de prueba',exact:true}).waitFor({timeout:15000})
  await check(width+' Login')
  await page.getByRole('button',{name:'Completar datos de prueba',exact:true}).click()
  await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click()
  await page.locator('.home-header').waitFor()
  await check(width+' Inicio')
  // Only the two intentional rails may scroll horizontally.
  const rail=page.locator('.home-banners')
  await rail.evaluate(el=>{el.scrollLeft=el.scrollWidth})
  await page.waitForTimeout(100)
  const railResult=await rail.evaluate(el=>({scroll:el.scrollLeft,max:el.scrollWidth-el.clientWidth}))
  assert.ok(railResult.max>0&&railResult.scroll>0,'Carousel must still scroll')
  await check(width+' Inicio después de carrusel')
  await page.getByRole('button',{name:'Abrir menú',exact:true}).click()
  await page.locator('#home-push-menu[data-motion-role="current"]').waitFor()
  await check(width+' Menú')
  const menuCards=page.locator('#home-push-menu .home-push-links button')
  assert.equal(await menuCards.count(),3)
  const menuStyle=await menuCards.evaluateAll(els=>els.map(el=>{const s=getComputedStyle(el);return [s.backgroundColor,s.borderTopWidth,s.borderBottomWidth,s.borderRadius,s.paddingLeft,s.paddingRight]}))
  assert.ok(menuStyle.every(s=>JSON.stringify(s)===JSON.stringify(['rgb(255, 255, 255)','1px','1px','16px','16px','16px'])),JSON.stringify(menuStyle))
  assert.equal(await page.locator('#home-push-menu .home-menu-dev>.home-menu-icon').count(),0)
  await page.setViewportSize({width,height:height-70})
  await check(width+' Menú con viewport reducido')
  await page.setViewportSize({width,height})
  await page.getByRole('button',{name:/Menú DEV/}).click()
  await page.getByRole('dialog',{name:'Herramientas DEV'}).waitFor()
  await check(width+' DEV')
  await page.getByRole('dialog',{name:'Herramientas DEV'}).getByRole('button',{name:'Cerrar',exact:true}).click()
  await page.getByRole('button',{name:'Perfil',exact:true}).click()
  await page.locator('[data-profile-view][data-motion-role="current"]').waitFor()
  await check(width+' Perfil')
  await page.getByRole('button',{name:/Gestioná tu cuenta/}).click()
  await check(width+' Cuenta')
  await page.getByRole('button',{name:/Datos Personales/}).click()
  await check(width+' Datos personales')
  await page.locator('.home-footer').getByRole('button',{name:'Trámites',exact:true}).click()
  await page.locator('[data-tab-index="2"][data-motion-role="current"]').waitFor()
  await check(width+' Trámites')
  const procedures=page.locator('.home-procedures:visible')
  const metrics=await procedures.evaluate(el=>{
   const title=el.querySelector('h1'),search=el.querySelector('.home-search'),filter=el.querySelector('.procedure-filters'),card=el.querySelector('.procedure-category-card'),header=card.querySelector('.procedure-category'),icon=header.querySelector('.procedure-category-icon'),cs=getComputedStyle(card)
   return {title:getComputedStyle(title).fontSize,category:getComputedStyle(header.querySelector('strong')).fontSize,icon:[icon.getBoundingClientRect().width,icon.getBoundingClientRect().height],padding:[cs.paddingTop,cs.paddingRight,cs.paddingBottom,cs.paddingLeft],gap:Math.round(filter.getBoundingClientRect().top-search.getBoundingClientRect().bottom),filters:filter.querySelectorAll('.kit-control').length,closedHeight:Math.round(card.getBoundingClientRect().height-header.getBoundingClientRect().height)}
  })
  assert.deepEqual(metrics,{title:'24px',category:'18px',icon:[24,24],padding:['16px','16px','16px','16px'],gap:8,filters:1,closedHeight:34})
  assert.equal(await procedures.getByRole('button',{name:'Más filtros',exact:true}).count(),0)
  assert.equal(await procedures.getByRole('button',{name:/Categorías:/}).count(),0)
  await page.getByRole('button',{name:'Tipo de trámite: Tipo de trámite',exact:true}).click()
  const filterDialog=page.getByRole('dialog',{name:'Tipo de trámite'})
  await filterDialog.waitFor()
  assert.deepEqual(await filterDialog.getByRole('radio').allTextContents(),['Agenda','Turnos','Cursos'])
  await page.getByRole('radio',{name:'Cursos',exact:true}).click()
  await page.locator('dialog[open]').waitFor({state:'detached'})
  await page.getByText('Resultados (6)',{exact:true}).waitFor()
  assert.equal(await page.getByRole('button',{name:'Cursos de oficios',exact:true}).isEnabled(),true)
  assert.equal(await page.getByRole('button',{name:'Inscripciones deportivas anuales',exact:true}).isEnabled(),true)
  assert.equal(await page.getByRole('button',{name:'Empleo Lomas',exact:true}).isDisabled(),true)
  await page.getByRole('button',{name:'Educación y Empleo',exact:true}).click()
  assert.equal(await page.getByRole('button',{name:'Empleo Lomas',exact:true}).count(),0)
  await page.getByRole('button',{name:'Educación y Empleo',exact:true}).click()
  assert.equal(await page.getByRole('button',{name:'Empleo Lomas',exact:true}).isDisabled(),true)
  await page.getByRole('button',{name:'Limpiar',exact:true}).click()
  await page.getByRole('button',{name:'Documentación',exact:true}).click()
  assert.equal(await page.getByRole('button',{name:'DNI',exact:true}).isDisabled(),true)
  await page.getByRole('button',{name:'Actividades deportivas y recreativas',exact:true}).click()
  await page.getByRole('button',{name:'Reserva de cancha de pádel',exact:true}).click()
  await page.getByText('Antes de reservar',{exact:true}).waitFor()
  await check(width+' Reserva directa de pádel')
  await page.getByRole('button',{name:'Cancelar',exact:true}).click()
  await page.locator('[data-tab-index="2"][data-motion-role="current"]').waitFor()
  await page.getByRole('button',{name:/Tipo de trámite:/}).click()
  await page.locator('dialog[open]').waitFor()
  await check(width+' Drawer')
  await page.getByRole('button',{name:'Cerrar selector'}).click()
  await page.locator('dialog[open]').waitFor({state:'detached'})
  await page.locator('.home-footer').getByRole('button',{name:'Gestiones',exact:true}).click()
  await page.locator('[data-tab-index="1"][data-motion-role="current"]').waitFor()
  await check(width+' Gestiones')
  assert.equal(await page.locator('.management-list-card:visible').count(),1)
  await page.getByRole('button',{name:'Historial',exact:true}).click()
  assert.equal(await page.locator('.management-list-card:visible').count(),2)
  await page.getByRole('button',{name:'En trámite',exact:true}).click()
  await page.locator('.management-list-card:visible').click()
  await page.getByText('Resumen de gestión',{exact:true}).waitFor()
  await check(width+' Resumen de gestión')
  await page.getByRole('button',{name:'Cancelar reserva',exact:true}).click()
  await page.getByRole('button',{name:'Confirmar',exact:true}).click()
  await page.getByRole('button',{name:'Historial',exact:true}).waitFor()
  assert.equal(await page.locator('.management-list-card:visible').count(),3)
  await page.locator('.home-footer').getByRole('button',{name:'Asistencia',exact:true}).click()
  await page.locator('[data-tab-index="3"][data-motion-role="current"]').waitFor()
  await check(width+' Asistencia')
  await context.close()
 }
 console.log('Viewport: '+checks+' mobile screen/gesture checks passed; carousel scrolling preserved.')
}finally{await browser.close();await new Promise(r=>server.close(r))}
