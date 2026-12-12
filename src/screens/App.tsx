import {DevAutofill} from '../components/UIControls'
import {ConfirmationDialog} from '../components/ConfirmationDialog'
import {MaterialIcon} from '../components/MaterialIcon'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Brand } from '../components/Brand'
import { ExplorationIcon } from '../components/ExplorationIcon'
import { ProfileTerms } from './ProfileTerms'
import { Home } from './Home'
import {TextField, Field, Dropdown, KitIcon, PasswordField as KitPassword, PasswordStrength, VerificationCode } from '../components/UIControls'
import { DevTools } from '../components/DevTools'
import { useBuild } from '../hooks/useBuild'
import { DEMO, isDemoDeleted, restoreDemoAccount, deleteDemoAccount, hasSession, markOnboarding, passwordChecks, readOnboarding, resetDemo, signIn, signOut } from '../services/demoAuth'

type Screen = 'splash'|'onboarding'|'entry'|'login'|'terms'|'register'|'registerEmail'|'code'|'password'|'success'|'recover'|'home'
const slides = [
  {title:'Realizá tus gestiones de manera fácil y rápida',description:'Accedé a los servicios del Municipio desde un mismo lugar.',visual:'onboard-home'},
  {title:'Reservá turnos cuando los necesites',description:'Consultá la disponibilidad y reservá tu próximo turno desde el celular.',visual:'onboard-reservation'},
  {title:'Disfrutá todo lo que pasa en Lomas',description:'Descubrí actividades, eventos y propuestas de la comunidad.',visual:'onboard-agenda'},
  {title:'Conectá con el Municipio desde tu celular',description:'Tus servicios, gestiones y novedades, en Comunidad Lomas.',visual:'profile'},
]
function ProfilePreview(){
  return <div className="onboard-profile-preview" aria-hidden="true"><div className="preview-header"><div className="preview-status">5:13 PM <span>▮▮▮</span></div><div><ExplorationIcon name="back"/><strong>Cuenta</strong><img src={import.meta.env.BASE_URL+'ui-kit/bell-on.png'} width={18} height={18} alt=""/></div></div><div className="preview-profile-content"><h3>Mi perfil</h3><div className="preview-account"><div><strong>¡Hola, Vecino!</strong><small><ExplorationIcon name="google"/>vecino@example.invalid</small></div><ExplorationIcon name="edit"/></div><div className="preview-shortcuts"><div><ExplorationIcon name="password"/><small>Cambiá tu clave de acceso</small></div><div><ExplorationIcon name="email"/><small>Actualizá el correo</small></div></div><div className="preview-account preview-newsletter"><strong><ExplorationIcon name="newsletter"/> Suscripción al Newsletter</strong><small>Recibí las últimas novedades, actividades y servicios de Comunidad Lomas directamente en tu correo electrónico.</small></div></div></div>
}

function Primary({children,onClick,disabled=false,type='button'}:{children:ReactNode;onClick?:()=>void;disabled?:boolean;type?:'button'|'submit'}) {return <button className="primary" type={type} onClick={onClick} disabled={disabled}>{children}</button>}
function Secondary({children,onClick}:{children:ReactNode;onClick:()=>void}) {return <button className="secondary" type="button" onClick={onClick}>{children}</button>}
function Message({children,error=false}:{children:ReactNode;error?:boolean}) {return <div className={'message'+(error?' error':'')} role={error?'alert':undefined}>{error?<MaterialIcon name="warning"/>:<KitIcon name="notice-lock"/>}<div>{children}</div></div>}
function AuthFrame({children,entry=false,back,footer=false,loginPage=false}:{children:ReactNode;entry?:boolean;back?:()=>void;footer?:boolean;loginPage?:boolean}) {return <section className={'auth-frame'+(entry?' entry':'')+(loginPage?' auth-login':'')}>
  <div className="auth-body">
    {back&&<button type="button" className="back text-button" onClick={back}>‹ Volver</button>}
    <Brand className="auth-logo"/>
    {children}
    {footer&&<Brand municipio className="auth-municipio"/>}
  </div>
</section>}
function PasswordField({value,setValue,disabled=false,label='Contraseña',error,invalid=false}:{value:string;setValue:(v:string)=>void;disabled?:boolean;label?:string;error?:string;invalid?:boolean}){return <KitPassword label={label} value={value} onChange={setValue} disabled={disabled} error={error} invalid={invalid}/>}
export function App() {
  const [screen,setScreen]=useState<Screen>('splash')
  const buildInfo=useBuild()
  const [devOpen,setDevOpen]=useState(false)
  const [googleConfirm,setGoogleConfirm]=useState(false)
  const devTrigger=useRef<HTMLElement|null>(null)
  function openDev(){devTrigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setDevOpen(true)}
  function closeDev(){setDevOpen(false);requestAnimationFrame(()=>{if(devTrigger.current?.isConnected)devTrigger.current.focus({preventScroll:true})})}
  const devEntry=<button className="text-button dev-auth-link" type="button" onClick={openDev}>Menú DEV · {buildInfo.build}{buildInfo.status==='available'?' ●':''}</button>
  const [homeRevision,setHomeRevision]=useState(0)
  const [slide,setSlide]=useState(0)
  const [dni,setDni]=useState('')
  const [password,setPassword]=useState('')
  const [remember,setRemember]=useState(false)
  const [returningLogin,setReturningLogin]=useState(false)
  const [accepted,setAccepted]=useState(false)
  const [email,setEmail]=useState('')
  const [code,setCode]=useState('')
  const [confirm,setConfirm]=useState('')
  const [error,setError]=useState('')
  const [purpose,setPurpose]=useState<'register'|'recover'>('register')
  const [seconds,setSeconds]=useState(0)
  const [registration,setRegistration]=useState({sex:'',prefix:'',suffix:'',emailConfirm:'',phone:'',facebook:'',instagram:'',district:'',locality:'',street:'',number:'',floor:'',apartment:''})
  function reg<K extends keyof typeof registration>(key:K,value:string){setRegistration(p=>({...p,[key]:value}))}
  useEffect(()=>{if(screen==='code')setSeconds(30)},[screen])
  useEffect(()=>{if(seconds<=0)return;const t=window.setTimeout(()=>setSeconds(v=>v-1),1000);return()=>window.clearTimeout(t)},[seconds])
  const touchX=useRef<number|null>(null)
  const screenScrollRef=useRef<HTMLDivElement>(null)
  useLayoutEffect(()=>{screenScrollRef.current?.scrollTo({top:0,left:0,behavior:'instant'})},[screen])
  function go(next:Screen){setDevOpen(false);setError('');setScreen(next)}
  function clean(){setDni('');setPassword('');setConfirm('');setEmail('');setCode('');setAccepted(false);setRemember(false);setSeconds(0);setRegistration({sex:'',prefix:'',suffix:'',emailConfirm:'',phone:'',facebook:'',instagram:'',district:'',locality:'',street:'',number:'',floor:'',apartment:''})}
  function first(){resetDemo();clean();setReturningLogin(false);setSlide(0);go('splash')}
  function demo(){restoreDemoAccount();setHomeRevision(v=>v+1);signIn(true);clean();go('home')}
  function logout(){signOut();clean();go('login')}
  function profileLogout(){signOut();clean();setReturningLogin(true);go('login')}
  function profileDelete(){deleteDemoAccount();clean();setReturningLogin(true);go('login');setError('Tu cuenta fue eliminada correctamente.')}
  function register(){signOut();clean();setPurpose('register');go('terms')}
  useEffect(()=>{
    if(screen!=='splash')return
    const timer=window.setTimeout(()=>{try{setScreen(hasSession()?'home':readOnboarding()?'login':'onboarding')}catch{setScreen('login')}},1400)
    return ()=>window.clearTimeout(timer)
  },[screen])
  function nextSlide(){if(slide<slides.length-1)setSlide(s=>s+1);else{markOnboarding();go('login')}}
  function login(e:FormEvent){e.preventDefault();if(dni!==DEMO.dni||isDemoDeleted()){setError('Usuario no registrado');return}if(password!==DEMO.password){setError('Contraseña incorrecta');return}signIn(remember);clean();go('home')}
  function verify(e:FormEvent){e.preventDefault();if(code!==DEMO.code){setError('El código ingresado es incorrecto.');return}setPassword('');setConfirm('');if(purpose==='register'){restoreDemoAccount();go('success')}else go('password')}
  function finishPassword(e:FormEvent){e.preventDefault();if(!passwordChecks(password).every(Boolean)||password!==confirm){setError('Revisá los requisitos y la confirmación de contraseña.');return}setPassword('');setConfirm('');if(purpose==='register'){setCode('');go('code')}else go('success')}
  let content:ReactNode
  switch(screen){
    case 'splash':content=<section className="splash" data-node-id="1694:29776"><Brand white className="splash-logo"/><span className="splash-version" aria-label={'Versión '+buildInfo.build}>{buildInfo.build}</span></section>;break
    case 'onboarding':content=<section className="onboarding" data-node-id={['1694:29781','1694:29793','1694:29805','1694:29817'][slide]} onTouchStart={e=>{touchX.current=e.changedTouches[0].clientX}} onTouchEnd={e=>{if(touchX.current===null)return;const dx=e.changedTouches[0].clientX-touchX.current;touchX.current=null;if(dx < -40)nextSlide();else if(dx>40&&slide>0)setSlide(s=>s-1)}}>
      <div className="onboard-body new-onboarding"><Brand className="auth-logo"/><div className="onboard-visual">{slide===3?<ProfilePreview/>:<img src={import.meta.env.BASE_URL+'explorations/'+slides[slide].visual+'.png'} alt="" aria-hidden="true"/>}</div><div className="onboard-title"><h1>{slides[slide].title}</h1></div><div className="onboard-description"><p>{slides[slide].description}</p></div>
      {slide===3?<button className="primary onboard-start" onClick={nextSlide}>Empezar</button>:<div className="onboard-actions"><button type="button" className="text-button" onClick={()=>{markOnboarding();go('login')}}>Omitir</button><div className="dots" aria-label="Paso del onboarding">{slides.map((_,i)=><button key={i} type="button" className={i===slide?'active':''} onClick={()=>setSlide(i)} aria-label={'Paso '+(i+1)} aria-current={i===slide?'step':undefined}/>)}</div><button className="onboard-arrow text-button" type="button" aria-label="Siguiente pantalla" onClick={nextSlide}><ExplorationIcon name="back"/></button></div>}</div>
    </section>;break
    case 'entry':
    case 'login':content=<AuthFrame footer={!dni&&!returningLogin} loginPage><form className="auth-form auth-login-form" onSubmit={login} data-node-id={error==='Usuario no registrado'?'1694:30173':error==='Contraseña incorrecta'?'1694:30198':error==='Tu cuenta fue eliminada correctamente.'?'1694:30777':password?'1694:30185':dni?'1694:30148':returningLogin?'1694:30808':'1792:28679'}>
      <DevAutofill onFill={()=>{setDni(DEMO.dni);setPassword(DEMO.password);setRemember(true);setError('')}}/><Field label="DNI" error={error==='Usuario no registrado'?error:undefined}><TextField aria-invalid={error==='Usuario no registrado'} inputMode="numeric" autoComplete="off" placeholder="Ingresar DNI" value={dni} maxLength={8} onChange={e=>{setDni(e.target.value.replace(/\D/g,''));setError('')}}/></Field>
      <PasswordField value={password} setValue={v=>{setPassword(v);setError('')}} disabled={dni.length<8} error={error==='Contraseña incorrecta'?error:undefined}/>
      <label className="check"><input type="checkbox" checked={remember} disabled={dni.length<8||!password||!!error} onChange={e=>setRemember(e.target.checked)}/>Recordarme</label>
      {error&&error!=='Usuario no registrado'&&error!=='Contraseña incorrecta'&&error!=='Tu cuenta fue eliminada correctamente.'&&<Message error>{error}</Message>}
      <Primary type="submit" disabled={dni.length!==8||!password||!!error}>Iniciar sesión</Primary>
      <button type="button" className="text-button auth-forgot" onClick={()=>{clean();setPurpose('recover');go('recover')}}>¿Olvidaste tu contraseña?</button>
      <div className="auth-separator"><span>o</span></div>
      <Secondary onClick={()=>setGoogleConfirm(true)}>Iniciar con Google</Secondary>{googleConfirm&&<ConfirmationDialog label="Ingreso con Google" title="¿Continuar con Google?" tone="neutral" icon="info" confirmLabel="Continuar" cancelLabel="Cancelar" onClose={()=>setGoogleConfirm(false)} onConfirm={()=>{setGoogleConfirm(false);restoreDemoAccount();signIn(true,'google');clean();go('home')}}><p>El ingreso con Google es simulado. No se conectará ninguna cuenta real.</p></ConfirmationDialog>}
      <div className="auth-register-link">¿No tenés una cuenta? <button type="button" className="text-button" onClick={register}>Registrate</button></div>
      {devEntry}{error==='Tu cuenta fue eliminada correctamente.'&&<div className="auth-snackbar" role="status">{error}</div>}
    </form></AuthFrame>;break
    case 'terms':content=<AuthFrame back={()=>go('entry')}><div className="auth-form"><h1>Términos y condiciones</h1><Message>Prototipo de prueba. No ingreses datos personales reales.</Message><div className="profile-legal-text"><ProfileTerms/></div><label className="check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>Acepto los términos de esta simulación.</label><Primary disabled={!accepted} onClick={()=>go('register')}>Continuar</Primary></div></AuthFrame>;break
    case 'register':content=<AuthFrame back={()=>go('terms')}><form className="auth-form" data-node-id="1694:29937" onSubmit={e=>{e.preventDefault();if(dni!==DEMO.dni||email!==DEMO.email||email!==registration.emailConfirm){setError('Usá los datos ficticios de prueba y confirmá el correo.');return}if(!/^\d$/.test(registration.suffix)||!registration.prefix){setError('El CUIT/CUIL ingresado no es válido.');return}go('registerEmail')}}>
      <div className="auth-intro"><h1>Creá tu perfil digital</h1><p>Completá tus datos y sumate para acceder a todos los servicios digitales del Municipio.</p><span className="step">Paso 1 de 3</span></div>
      <DevAutofill onFill={()=>{setDni(DEMO.dni);setEmail(DEMO.email);setRegistration(r=>({...r,sex:'Masculino',prefix:'20',suffix:'0',emailConfirm:DEMO.email,phone:'0000000000',facebook:'vecino.prueba',instagram:'@vecino.prueba'}));setError('')}}/><Field label="DNI"><TextField inputMode="numeric" maxLength={8} placeholder="Ingresar DNI" value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,''))}/></Field>
      <Dropdown label="Sexo" placeholder="Seleccionar sexo que figura en el DNI" value={registration.sex} options={['Masculino','Femenino','X'].map(v=>({value:v,label:v}))} onChange={v=>reg('sex',v)}/>
      <Field label="Nombre"><div className="profile-validated"><TextField readOnly value={dni===DEMO.dni&&registration.sex?DEMO.firstName:''} placeholder="Completar"/>{dni===DEMO.dni&&registration.sex&&<MaterialIcon name="check" className="auth-validated-mark"/>}</div></Field><Field label="Apellido"><div className="profile-validated"><TextField readOnly value={dni===DEMO.dni&&registration.sex?DEMO.lastName:''} placeholder="Completar"/>{dni===DEMO.dni&&registration.sex&&<MaterialIcon name="check" className="auth-validated-mark"/>}</div></Field><Field label="Fecha de nacimiento"><TextField readOnly value={dni===DEMO.dni&&registration.sex?'01/01/1990':''} placeholder="Completar"/></Field>
      <Field label="CUIT/CUIL" error={error.includes('CUIT/CUIL')?error:undefined}><div className="profile-cuil"><Dropdown compact label="Prefijo CUIT/CUIL" placeholder="-" value={registration.prefix} options={['20','23','24','27','30','33','34'].map(v=>({value:v,label:v}))} onChange={v=>reg('prefix',v)}/><span>-</span><TextField readOnly value={dni} placeholder="Ingresar DNI"/><span>-</span><TextField aria-label="Dígito verificador" inputMode="numeric" maxLength={1} value={registration.suffix} placeholder="--" onChange={e=>reg('suffix',e.target.value.replace(/\D/g,''))}/></div><span className="profile-help">Si no sabés tu CUIL podés buscarlo <button type="button" className="text-button" onClick={()=>setError('Consulta de CUIL no conectada en el prototipo.')}>acá</button></span></Field>
      <Field label="Correo electrónico"><TextField type="email" value={email} placeholder="Ingresar correo electrónico" onChange={e=>setEmail(e.target.value)}/></Field><Field label="Confirmar correo electrónico"><TextField type="email" value={registration.emailConfirm} placeholder="Ingresar correo electrónico nuevamente" onChange={e=>reg('emailConfirm',e.target.value)}/></Field>
      <Field label="Celular"><TextField inputMode="tel" value={registration.phone} placeholder="Ingresar número de celular" onChange={e=>reg('phone',e.target.value.replace(/\D/g,''))}/></Field>
      <h3 className="auth-section-label">Redes Sociales (opcionales)</h3><Field label="Facebook"><TextField value={registration.facebook} placeholder="Completar" onChange={e=>reg('facebook',e.target.value)}/></Field><Field label="Instagram"><TextField value={registration.instagram} placeholder="Completar" onChange={e=>reg('instagram',e.target.value)}/></Field>
      {error&&<Message error>{error}</Message>}<Primary type="submit" disabled={dni.length!==8||!registration.sex||!registration.prefix||!registration.suffix||!email||email!==registration.emailConfirm||!registration.phone}>Continuar</Primary><Message><strong>Su información está segura con nosotros.</strong><br/>Usá exclusivamente datos ficticios en este prototipo.</Message></form></AuthFrame>;break
    case 'registerEmail':content=<AuthFrame back={()=>go('register')}><form className="auth-form" data-node-id="1694:30039" onSubmit={e=>{e.preventDefault();setCode('');go('password')}}><div className="auth-intro"><h1>Creá tu perfil digital</h1><p>Completá tus datos y sumate para acceder a todos los servicios digitales del Municipio.</p><span className="step">Paso 2 de 3</span></div><Message><strong>Ingresá tu domicilio actual,</strong> aunque no coincida con el que figura en tu DNI.</Message>
      <DevAutofill onFill={()=>{setRegistration(r=>({...r,district:'Lomas de Zamora',locality:'Lomas de Zamora',street:'Calle de prueba',number:'100',floor:'1',apartment:'A'}));setError('')}}/><Field label="Provincia"><TextField readOnly value="Buenos Aires"/></Field>
      <Dropdown label="Distrito" value={registration.district} options={['Lomas de Zamora','Almirante Brown','Lanús','Esteban Echeverría','Otro'].map(v=>({value:v,label:v}))} onChange={v=>setRegistration(r=>({...r,district:v,locality:''}))}/>
      {registration.district==='Lomas de Zamora'?<Dropdown label="Localidad" value={registration.locality} options={['Lomas de Zamora','Banfield','Temperley','Turdera','Llavallol','Ingeniero Budge','Villa Fiorito','Villa Centenario','San José'].map(v=>({value:v,label:v}))} onChange={v=>reg('locality',v)}/>:<Field label="Localidad"><TextField value={registration.locality} placeholder="Completar" onChange={e=>reg('locality',e.target.value)}/></Field>}
      {([['street','Calle'],['number','Altura'],['floor','Piso (opcional)'],['apartment','Departamento (opcional)']] as const).map(([key,label])=><Field key={key} label={label}><TextField value={registration[key]} placeholder="Completar" inputMode={key==='number'?'numeric':'text'} onChange={e=>reg(key,e.target.value)}/></Field>)}
      <Primary type="submit" disabled={!registration.district||!registration.locality||!registration.street.trim()||!registration.number.trim()}>Continuar</Primary><Message><strong>Su información está segura con nosotros.</strong><br/>Usá únicamente un domicilio ficticio.</Message></form></AuthFrame>;break
    case 'recover':content=<AuthFrame back={()=>go('login')}><form className="auth-form" data-node-id={error?'1694:29923':email?'1694:29910':'1694:29897'} onSubmit={e=>{e.preventDefault();if(email!==DEMO.email){setError('El correo electrónico no está registrado');return}setCode('');go('code')}}><div className="auth-intro"><h1>Recuperar contraseña</h1><p>Ingresá tu correo electrónico y te enviaremos un código de 4 dígitos para restablecer tu contraseña.</p></div><DevAutofill onFill={()=>{setEmail(DEMO.email);setError('')}}/><Field label="Correo electrónico" error={error||undefined}><TextField type="email" aria-invalid={!!error} placeholder="Ingresar correo electrónico" value={email} onChange={e=>{setEmail(e.target.value);setError('')}}/></Field><Primary type="submit" disabled={!email||!!error}>Enviar código</Primary></form></AuthFrame>;break
    case 'code':content=<AuthFrame back={()=>go(purpose==='register'?'password':'recover')}><form className="auth-form auth-code-form" data-node-id={purpose==='register'?(code.length===4?'1694:30107':seconds===0?'1694:30076':'1694:30060'):(code.length===4?'1694:29880':seconds===0?'1694:29847':'1694:29830')} onSubmit={verify}><div className="auth-intro"><h1>{purpose==='register'?'Verificación de cuenta':'Ingresar código'}</h1><p>Ingresá el código de 4 dígitos que enviamos a:<br/><strong>{email.replace(/(^.{2}).*(@.*$)/,'$1••••$2')}</strong></p></div><DevAutofill onFill={()=>{setCode(DEMO.code);setError('')}}/><VerificationCode length={4} label="Código de verificación" value={code} error={!!error} onChange={v=>{setCode(v);setError('')}}/><small className="demo-inline auth-demo-code">Código de prueba: {DEMO.code}</small>{error&&<Message error>{error}</Message>}<p className="auth-timer">Podés solicitar un nuevo código en 00:{String(seconds).padStart(2,'0')}</p><button type="button" className="text-button auth-resend" disabled={seconds>0} onClick={()=>{setCode('');setSeconds(30);setError('')}}>Reenviar código</button><Primary type="submit" disabled={code.length!==4}>{purpose==='register'?'Crear cuenta':'Recuperar contraseña'}</Primary></form></AuthFrame>;break
    case 'password':content=<AuthFrame back={()=>go(purpose==='register'?'registerEmail':'code')}><form className="auth-form" data-node-id={purpose==='register'?'1694:30243':'1694:30303'} onSubmit={finishPassword}><div className="auth-intro">{purpose==='register'?<><p>Creá una contraseña segura para proteger tu cuenta.</p><span className="step">Paso 3 de 3</span></>:<><h1>Crear nueva contraseña</h1><p>Ingresá tu nueva contraseña para restablecer tu acceso.</p></>}</div><DevAutofill onFill={()=>{setPassword(DEMO.password);setConfirm(DEMO.password);setError('')}}/><PasswordField value={password} setValue={setPassword} invalid={!!password&&!passwordChecks(password).every(Boolean)}/><PasswordStrength checks={passwordChecks(password)} requirements={['Tener al menos 8 caracteres.','Incluir al menos una letra mayúscula.','Incluir al menos una letra minúscula.','Incluir al menos un número.']}/><PasswordField label="Confirmar contraseña" value={confirm} setValue={setConfirm} error={confirm&&confirm!==password?'Las contraseñas no coinciden.':undefined}/><small className="demo-inline">Prueba local · usá {DEMO.password} para volver a ingresar.</small>{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={!passwordChecks(password).every(Boolean)||!confirm||confirm!==password}>{'Crear contraseña'}</Primary></form></AuthFrame>;break
    case 'success':content=purpose==='register'?<section className="account-created" data-node-id="1694:30123"><div className="account-created-hero"><Brand white className="created-logo"/><h1><strong>Cuenta<br/>creada</strong><span>con<br/>éxito</span></h1><img className="created-mascot" src={import.meta.env.BASE_URL+'explorations/mascot.png'} alt="MiniMuni"/><div className="loader" aria-hidden="true"><img src={import.meta.env.BASE_URL+'brand/splash-loading.png'} alt=""/></div></div><div className="created-actions"><Primary onClick={demo}>Continuar</Primary></div></section>:<AuthFrame><div className="auth-form success"><ExplorationIcon name="success"/><h1>¡Contraseña actualizada!</h1><p>La operación de prueba finalizó correctamente.</p><Primary onClick={()=>{clean();go('login')}}>Volver al login</Primary></div></AuthFrame>;break
    case 'home':content=<Home key={homeRevision} firstName={DEMO.firstName} onLogout={profileLogout} onDelete={profileDelete} onOpenDev={openDev} onCloseDev={closeDev} devBuild={buildInfo.build} devUpdateAvailable={buildInfo.status==='available'} onUpdate={buildInfo.reload} devOpen={devOpen}/>;break
  }
  return <div className={'app-shell'+(screen==='home'?' app-shell-home':'')}><div ref={screenScrollRef} className="app-screen-content" inert={devOpen||buildInfo.updating}>{content}</div>{screen!=='splash'&&<DevTools open={devOpen&&!buildInfo.updating} onClose={closeDev} buildInfo={buildInfo} onDemo={demo} onFirst={first} onRegister={register} onLogin={logout} onReset={first} onHome={demo}/>}
  {buildInfo.updating&&<section className="splash update-splash" role="status" aria-label="Actualizando aplicación" style={{position:'absolute',inset:0,zIndex:100}}><Brand white className="splash-logo"/><span className="splash-version">{buildInfo.build}</span></section>}
  {!buildInfo.updating&&buildInfo.updateError&&<div className="auth-snackbar" role="status">{buildInfo.updateError}</div>}</div>
}
