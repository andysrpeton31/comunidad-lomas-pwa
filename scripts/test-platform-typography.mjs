import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'
// Gotham's rasterization preferences: enable grayscale and modern ClearType smoothing.
for(const weight of ['BOOK','MEDIUM','BOLD']){
 const font=readFileSync(new URL('../src/assets/fonts/GOTHAM-'+weight+'.TTF',import.meta.url))
 let gasp
 for(let i=0;i<font.readUInt16BE(4);i++){const p=12+i*16;if(font.toString('ascii',p,p+4)==='gasp')gasp=font.readUInt32BE(p+8)}
 assert.ok(gasp!==undefined,weight+' has a gasp table')
 assert.equal(font.readUInt16BE(gasp),1,weight+' modern rasterizer flags')
 for(const size of [9,12,14,16,18,20,22,24,48]){
  let flags
  for(let i=0;i<font.readUInt16BE(gasp+2);i++){const p=gasp+4+i*4;if(size<=font.readUInt16BE(p)){flags=font.readUInt16BE(p+2);break}}
  assert.equal(flags&0xA,0xA,weight+' grayscale and symmetric smoothing at '+size+'ppem')
 }
 let sum=0
 for(let i=0;i<font.length;i+=4){let word=0;for(let j=0;j<4;j++)word=word*256+(font[i+j]??0);sum=(sum+word)>>>0}
 assert.equal(sum,0xB1B0AFBA,weight+' TrueType checksum')
}
const url='http://127.0.0.1:4282/comunidad-lomas-pwa/'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4282','--strictPort'],{stdio:'ignore',env:{...process.env,VITE_BASE_PATH:'/comunidad-lomas-pwa/'}})
let browser
try{
 for(let i=0;i<100;i++){if(await fetch(url).then(r=>r.ok).catch(()=>false))break;if(i===99)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,60))}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
 const cases=[
  {name:'Android',ua:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36',platform:'Linux armv8l',touch:5,expected:'android'},
  {name:'iPhone',ua:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',platform:'iPhone',touch:5,expected:'ios'},
  {name:'iPad desktop UA',ua:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',platform:'MacIntel',touch:5,expected:'ios'},
  {name:'Mac desktop',ua:'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15',platform:'MacIntel',touch:0,expected:'default'},
  {name:'Windows',ua:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36',platform:'Win32',touch:0,expected:'default'}
 ]
 for(const c of cases){
  const ctx=await browser.newContext({viewport:{width:393,height:835},userAgent:c.ua,isMobile:c.touch>0,hasTouch:c.touch>0,serviceWorkers:'block'})
  await ctx.addInitScript(({platform,touch})=>{Object.defineProperty(navigator,'platform',{configurable:true,value:platform});Object.defineProperty(navigator,'maxTouchPoints',{configurable:true,value:touch});localStorage.setItem('lomas.demo.onboarding','1')},{platform:c.platform,touch:c.touch})
  const page=await ctx.newPage();page.setDefaultTimeout(15000)
  await page.goto(url);await page.getByRole('button',{name:'DEV · Autocompletar',exact:true}).waitFor()
  const fontFaces=await page.evaluate(async()=>{await Promise.all([400,500,700].map(w=>document.fonts.load(w+' 16px Gotham','Categorías')));return [...document.fonts].filter(f=>f.family.replace(/["']/g,'')==='Gotham').map(f=>[f.weight,f.status]).sort((a,b)=>Number(a[0])-Number(b[0]))})
  assert.deepEqual(fontFaces,[['400','loaded'],['500','loaded'],['700','loaded']],c.name+' actual Gotham font files loaded')
  const delta=c.expected==='ios'?2:0
  const control=c.expected==='ios'?48:56
  const height=async selector=>assert.equal(await page.locator(selector).first().evaluate(e=>e.getBoundingClientRect().height),control,c.name+' '+selector+' height')
  const root=await page.evaluate(()=>{const s=getComputedStyle(document.documentElement);return {platform:document.documentElement.dataset.platform,roles:['title','heading','body','compact','small'].map(k=>parseFloat(s.getPropertyValue('--type-'+k))),family:s.fontFamily}})
  assert.equal(root.platform,c.expected,c.name);assert.deepEqual(root.roles,[24,20,18,16,14].map(v=>v-delta),c.name);assert.ok(root.family.startsWith('Gotham'))
  assert.equal(await page.locator('input[placeholder="Ingresar DNI"]').evaluate(e=>getComputedStyle(e).fontSize),'16px','Editable input must not trigger iOS zoom')
  assert.equal(await page.getByRole('button',{name:'Iniciar sesión',exact:true}).evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),18-delta)
  await height('input[placeholder="Ingresar DNI"]');await height('.auth-login-form .primary');await height('.dev-autofill')
  await page.getByRole('button',{name:'DEV · Autocompletar',exact:true}).click();await page.getByRole('button',{name:'Iniciar sesión',exact:true}).click()
  await page.locator('.home-welcome').waitFor();await page.evaluate(()=>document.fonts.ready)
  for(const [sel,n] of [['.home-welcome',24],['.home-welcome-copy p',18],['.home-category-section h2',24],['.home-category-grid button',18],['.home-news-info h3',20],['.home-news-category',18],['.home-news-date',18],['.home-news-link',16]])assert.equal(await page.locator(sel).first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),n-delta,c.name+' '+sel)
  assert.equal(await page.locator('.home-search input').first().evaluate(e=>getComputedStyle(e).fontSize),'16px')
  await height('.home-search');await height('.home-topbar');await height('.home-category-toggle');await height('.home-category-grid button');await height('.home-news-link')
  assert.deepEqual(await page.locator('.home-category-icon').first().evaluate(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height]),[24,24],c.name+' category icon')
  assert.ok(await page.locator('.home-category-grid button:visible').evaluateAll(els=>els.every(el=>{const icon=el.querySelector('.home-category-icon').getBoundingClientRect(),label=el.querySelector('.home-category-label').getBoundingClientRect(),chevron=el.querySelector('.home-category-chevron').getBoundingClientRect();return Math.abs(label.left-icon.right-8)<1&&Math.abs(chevron.left-label.right-4)<1})),c.name+' category icon-label spacing')
  assert.deepEqual(await page.locator('.home-nav-label').evaluateAll(els=>els.map(e=>getComputedStyle(e).fontSize)),['12px','12px','12px','12px'],c.name+' navigation')
  assert.equal(await page.locator('.home-build').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),14-delta,c.name+' version label')
  await page.getByRole('button',{name:'Ver todas las categorías',exact:true}).click();await page.locator('.home-category-grid').evaluate(async el=>{await document.fonts.ready;await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{})))});const multiline=page.locator('.home-category-grid').getByRole('button',{name:'Participación de la Comunidad',exact:true});assert.ok(await multiline.evaluate((el,min)=>{const old=el.style.width;try{el.style.width='200px';const row=el.getBoundingClientRect(),icon=el.querySelector('.home-category-icon').getBoundingClientRect(),label=el.querySelector('.home-category-label').getBoundingClientRect(),chevron=el.querySelector('.home-category-chevron').getBoundingClientRect(),s=getComputedStyle(el);return row.height>min&&Math.abs(row.height-Math.max(parseFloat(s.minHeight),Math.max(icon.height,label.height,chevron.height)+24))<1&&label.top>=row.top+11&&label.bottom<=row.bottom-11&&Math.abs(label.left-icon.right-8)<1&&Math.abs(chevron.left-label.right-4)<1}finally{el.style.width=old}},control),c.name+' multiline category grows with content');await page.getByRole('button',{name:'Ver menos',exact:true}).click()
  await page.locator('.home-footer').getByRole('button',{name:'Trámites',exact:true}).click();await page.locator('.procedure-filter-rail').waitFor();await height('.home-procedures .home-search');assert.ok(await page.locator('.procedure-filter-rail .procedure-category-chip').evaluateAll((els,expected)=>els.length===9&&els.every(e=>e.getBoundingClientRect().height===40&&parseFloat(getComputedStyle(e).fontSize)===expected),16-delta),c.name+' filter chips');assert.deepEqual(await page.locator('.procedure-favorite-chip .favorite-icon').evaluate(e=>[e.getBoundingClientRect().width,e.getBoundingClientRect().height]),[24,24],c.name+' favorite chip icon');await page.getByRole('button',{name:'Inscripciones deportivas anuales',exact:true}).click()
  await page.getByRole('heading',{name:'¡Deportes en Comunidad!',exact:true}).waitFor()
  await height('.sports-flow .primary');await page.getByRole('button',{name:'Ver actividades',exact:true}).click();await page.locator('.sports-catalog-card').first().waitFor()
  for(const [sel,n] of [['.sports-card-title',20],['.sports-card-row',18],['.sports-card-category',16],['.sports-card-tag',14]])assert.equal(await page.locator(sel).first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)),n-delta,c.name+' '+sel)
  assert.ok(await page.locator('.sports-flow').evaluate(e=>e.scrollWidth<=e.clientWidth+1),c.name+' sports catalog fits')
  await ctx.close();console.log(c.name+': '+root.roles.join('/')+' px · '+root.platform)
 }
}finally{await browser?.close();server.kill()}
