import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {chromium} from 'playwright'
const url='http://127.0.0.1:4278/comunidad-lomas-pwa/'
const server=spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4278','--strictPort'],{stdio:'ignore',env:{...process.env,VITE_BASE_PATH:'/comunidad-lomas-pwa/'}})
let browser
try{
 for(let i=0;i<100;i++){if(await fetch(url).then(r=>r.ok).catch(()=>false))break; if(i===99)throw new Error('Preview unavailable');await new Promise(r=>setTimeout(r,60))}
 browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']})
 const ctx=await browser.newContext({viewport:{width:393,height:835},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 await ctx.addInitScript(()=>localStorage.setItem('lomas.demo.onboarding','1'))
 const page=await ctx.newPage();page.setDefaultTimeout(7000)
 const b=name=>page.getByRole('button',{name,exact:true})
 const title=name=>page.getByRole('heading',{name,exact:true}).first().waitFor()
 const fake={name:'apto-demo.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.4 demo')}
 async function details(){await page.getByLabel('Teléfono',{exact:true}).fill('1100000000');await page.getByLabel('Nombre y apellido',{exact:true}).fill('Emergencia de Prueba');await page.getByLabel('Teléfono de emergencia',{exact:true}).fill('1100000001')}
 async function entry(query=''){await page.locator('.home-footer').getByRole('button',{name:'Trámites',exact:true}).click();await b('Inscripciones deportivas anuales').click();await title('Antes de inscribirte');await b('Ver actividades').click();await title('Oferta deportiva');if(query)await page.getByRole('searchbox').fill(query)}
 async function chooseNatation(wait=false){await page.getByRole('button',{name:/Escuela de natación/}).click();await b('Ver horarios').click();await title('Fecha y horario');assert.equal(await page.getByRole('radio',{name:/Cupo completo/}).isDisabled(),true);await page.getByRole('radio',{name:wait?/Lista de espera/:/Lunes/}).check();await b(wait?'Anotarme en lista de espera':'Inscribirme').click();await title('¿A quién vas a inscribir?')}
 async function docs(alt=false){await title('Documentación y autorizaciones');await page.getByLabel(/Apto médico vigente/).setInputFiles(fake);assert.equal(await page.getByLabel(/Frente del DNI/).count(),alt?1:0);if(alt){await page.getByLabel(/Frente del DNI/).setInputFiles(fake);await page.getByLabel(/Dorso del DNI/).setInputFiles(fake)}await page.getByRole('radio',{name:'Sí',exact:true}).first().check();await page.getByRole('radio',{name:'No',exact:true}).last().check();await page.getByRole('checkbox',{name:/Leí y acepto/}).check();await b('Revisar inscripción').click();await title('Resumen de inscripción')}
 await page.goto(url);await b('DEV · Autocompletar').click();await b('Iniciar sesión').click();await page.locator('.home-header').waitFor()
 await entry('inexistente');await page.getByText('No encontramos actividades con esos filtros.').waitFor();await b('Limpiar filtros').click();await chooseNatation()
 await page.getByRole('radio',{name:'Inscribirme',exact:true}).check();await b('Continuar').click();await title('Datos y contacto');await details();await b('Continuar').click();await title('Cuidemos tu salud')
 const switches=page.getByRole('switch');assert.equal(await switches.count(),6)
 const group=page.locator('.sports-health-group').filter({hasText:'Condiciones de salud'});await group.getByRole('switch').check();await group.getByRole('checkbox',{name:'Asma',exact:true}).check();await group.getByRole('checkbox',{name:'Hipertensión',exact:true}).check();await group.getByRole('checkbox',{name:'Diabetes',exact:true}).waitFor();await group.getByRole('checkbox',{name:'Otra condición',exact:true}).check();await group.getByPlaceholder('Especificar').fill('Dato ficticio');
 await group.getByRole('switch').uncheck();assert.equal(await group.getByRole('checkbox',{name:'Asma',exact:true}).count(),0);await b('Continuar').click();await docs()
 await b('Elegí otra opción de horario').click();await title('Fecha y horario');await b('Inscribirme').click();await title('Resumen de inscripción')
 await b('Enviar inscripción').click();await title('Inscripción enviada');const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('lomas.demo.sports-enrollments')));assert.equal(saved.length,1);assert.equal(saved[0].status,'pending');assert.equal(JSON.stringify(saved).includes('Dato ficticio'),false)
 await b('Ver detalle de la gestión').click();await title('Actividades deportivas');await page.getByText('Pendiente de confirmación',{exact:true}).waitFor();await b('Cancelar inscripción').click()
 await b('Sí, quiero cancelar la inscripción').click();await page.locator('[data-management-kind="sport"]').getByText('Cancelada',{exact:true}).waitFor()
 await entry();await chooseNatation(true);await page.getByRole('radio',{name:'Inscribir a otra persona',exact:true}).check();await b('Continuar').click();await title('Datos de la persona a inscribir');
 await page.getByLabel('Vínculo',{exact:true}).selectOption('Familiar');await page.getByLabel('Nombre',{exact:true}).fill('Persona');await page.getByLabel('Apellido',{exact:true}).fill('De Prueba');await page.locator('.sports-form').getByLabel('DNI',{exact:true}).fill('00000002');await page.getByLabel('Fecha de nacimiento',{exact:true}).fill('2000-01-02');await b('Continuar').click()
 await page.getByLabel('Correo electrónico',{exact:true}).fill('demo@example.com');await details();await b('Continuar').click();await title('Cuidemos tu salud');await b('Continuar').click();await docs(true);await b('Enviar inscripción').click();await title('Solicitud de lista de espera enviada')
 assert.ok(await page.locator('.sports-flow').evaluate(e=>e.scrollWidth<=e.clientWidth+1),'sports screen fits the viewport')
 console.log('Deportes: búsqueda, cupos, inscripción propia y de terceros, Salud, resumen, confirmación, gestión, cancelación y espera.')
 await ctx.close()
}finally{await browser?.close();server.kill()}
