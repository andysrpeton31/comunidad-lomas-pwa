import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'
const url='http://localhost:4281/comunidad-lomas-pwa/'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','localhost','--port','4281','--strictPort'],{stdio:'ignore',env:{...process.env,VITE_BASE_PATH:'/comunidad-lomas-pwa/'}})
let browser
try{
 for(let i=0;i<100;i++){if(await fetch(url).then(r=>r.ok).catch(()=>false))break;if(i===99)throw Error('Preview unavailable');await new Promise(r=>setTimeout(r,60))}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
 const context=await browser.newContext({viewport:{width:393,height:835},serviceWorkers:'block'})
 await context.addInitScript(()=>localStorage.setItem('lomas.demo.onboarding','1'))
 const page=await context.newPage();page.setDefaultTimeout(20000);page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log('Browser:',m.text())});page.on('pageerror',e=>console.log('Page error:',e.message))
 const cdp=await context.newCDPSession(page);await cdp.send('WebAuthn.enable');const {authenticatorId}=await cdp.send('WebAuthn.addVirtualAuthenticator',{options:{protocol:'ctap2',transport:'internal',hasResidentKey:true,hasUserVerification:true,isUserVerified:true,automaticPresenceSimulation:true}})
 const b=name=>page.getByRole('button',{name,exact:true})
 const home=async()=>{await Promise.race([page.locator('.home-header').waitFor(),page.locator('.device-access-panel [role=alert]').waitFor().then(async()=>{throw Error(await page.locator('.device-access-panel [role=alert]').innerText())})])}
 await page.goto(url);await b('DEV · Autocompletar').click();await b('Iniciar sesión').click();await b('Activar acceso biométrico').click();await home()
 assert.ok(await page.evaluate(()=>!!localStorage.getItem('lomas.demo.device-access.v1')))
 assert.equal(await page.evaluate(()=>localStorage.getItem('lomas.demo.session')),null)
 await page.reload();await b('Ingresar').waitFor();assert.equal(await page.locator('.home-header').count(),0);await b('Ingresar').click();await home()
 await page.reload();await b('Ingresar con contraseña').click();await b('DEV · Autocompletar').click();await b('Iniciar sesión').click();await home()
 await page.reload();await b('Usar otra cuenta').click();await b('Iniciar sesión').waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem('lomas.demo.device-access.v1')),null)
 await b('DEV · Autocompletar').click();await b('Iniciar sesión').click();await b('Ahora no').click();await home()
 await cdp.send('WebAuthn.removeVirtualAuthenticator',{authenticatorId});await context.close()
 const unsupported=await browser.newContext({viewport:{width:393,height:835},serviceWorkers:'block'})
 await unsupported.addInitScript(()=>{localStorage.setItem('lomas.demo.onboarding','1');Object.defineProperty(PublicKeyCredential,'isUserVerifyingPlatformAuthenticatorAvailable',{configurable:true,value:async()=>false})})
 const p=await unsupported.newPage();await p.goto(url);await p.getByRole('button',{name:'DEV · Autocompletar',exact:true}).click();await p.getByText('Acceso biométrico no disponible en este navegador. Podés ingresar con tu contraseña.',{exact:true}).waitFor();await p.getByRole('button',{name:'Iniciar sesión',exact:true}).click();await p.locator('.home-header').getByRole('button',{name:'Perfil',exact:true}).click();await p.locator('.account-identity').click();const settings=p.getByRole('region',{name:'Acceso biométrico',exact:true});await settings.waitFor();await settings.getByText(/No disponible: este navegador/).waitFor();assert.equal(await settings.getByRole('button',{name:'Activar acceso biométrico'}).isDisabled(),true);await unsupported.close()
 console.log('WebAuthn local: consentimiento, alta real con autenticador virtual, desafío firmado, recarga, contraseña, otra cuenta y omitir.')
}finally{await browser?.close();server.kill()}
