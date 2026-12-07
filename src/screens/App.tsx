import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Brand } from '../components/Brand'
import { Home } from './Home'
import { DevTools } from '../components/DevTools'
import { useBuild } from '../hooks/useBuild'
import { DEMO, isDemoDeleted, restoreDemoAccount, deleteDemoAccount, hasSession, markOnboarding, passwordChecks, readOnboarding, resetDemo, signIn, signOut } from '../services/demoAuth'

type Screen = 'splash'|'onboarding'|'entry'|'login'|'terms'|'register'|'registerEmail'|'code'|'password'|'success'|'recover'|'home'
const slides = [
  {bold:'Realizá tus gestiones',light:'de manera fácil y rápida'},
  {bold:'Reservá turnos',light:'para servicios y trámites'},
  {bold:'Revisá la agenda',light:'y participá de muchos eventos!'},
  {bold:'Conectá con el Municipio',light:'desde tu celular'},
]
function Primary({children,onClick,disabled=false,type='button'}:{children:ReactNode;onClick?:()=>void;disabled?:boolean;type?:'button'|'submit'}) {return <button className="primary" type={type} onClick={onClick} disabled={disabled}>{children}</button>}
function Secondary({children,onClick}:{children:ReactNode;onClick:()=>void}) {return <button className="secondary" type="button" onClick={onClick}>{children}</button>}
function Field({label,children}:{label:string;children:ReactNode}) {return <label className="field"><span>{label}</span>{children}</label>}
function Message({children,error=false}:{children:ReactNode;error?:boolean}) {return <div className={'message'+(error?' error':'')} role={error?'alert':undefined}><span aria-hidden="true">{error?'!':'ⓘ'}</span><div>{children}</div></div>}
function AuthFrame({children,entry=false,back}:{children:ReactNode;entry?:boolean;back?:()=>void}) {return <section className={'auth-frame'+(entry?' entry':'')}>
  <div className="auth-body">
    {back&&<button type="button" className="back text-button" onClick={back}>‹ Volver</button>}
    <Brand className="auth-logo"/>
    {children}
    <Brand municipio className="auth-municipio"/>
  </div>
</section>}
function PasswordField({value,setValue,disabled=false,label='Contraseña'}:{value:string;setValue:(v:string)=>void;disabled?:boolean;label?:string}){
  const [visible,setVisible]=useState(false)
  return <Field label={label}><div className={'password-wrap'+(disabled?' disabled':'')}><input autoComplete="off" type={visible?'text':'password'} placeholder="Ingresar contraseña" value={value} disabled={disabled} onChange={e=>setValue(e.target.value)}/><button type="button" className="visibility text-button" aria-label={visible?'Ocultar contraseña':'Mostrar contraseña'} disabled={disabled} onClick={()=>setVisible(v=>!v)}>{visible?'Ocultar':'Ver'}</button></div></Field>
}
export function App() {
  const [screen,setScreen]=useState<Screen>('splash')
  const buildInfo=useBuild()
  const [devOpen,setDevOpen]=useState(false)
  const devTrigger=useRef<HTMLElement|null>(null)
  function openDev(){devTrigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;setDevOpen(true)}
  function closeDev(){setDevOpen(false);requestAnimationFrame(()=>{if(devTrigger.current?.isConnected)devTrigger.current.focus({preventScroll:true})})}
  const devEntry=<button className="text-button dev-auth-link" type="button" onClick={openDev}>Menú DEV · {buildInfo.build}{buildInfo.status==='available'?' ●':''}</button>
  const [homeRevision,setHomeRevision]=useState(0)
  const [slide,setSlide]=useState(0)
  const [dni,setDni]=useState('')
  const [password,setPassword]=useState('')
  const [remember,setRemember]=useState(false)
  const [accepted,setAccepted]=useState(false)
  const [email,setEmail]=useState('')
  const [code,setCode]=useState('')
  const [confirm,setConfirm]=useState('')
  const [error,setError]=useState('')
  const [purpose,setPurpose]=useState<'register'|'recover'>('register')
  const [sent,setSent]=useState(0)
  const touchX=useRef<number|null>(null)
  function go(next:Screen){setDevOpen(false);setError('');setScreen(next);window.scrollTo(0,0)}
  function clean(){setDni('');setPassword('');setConfirm('');setEmail('');setCode('');setAccepted(false);setRemember(false);setSent(0)}
  function first(){resetDemo();clean();setSlide(0);go('splash')}
  function demo(){restoreDemoAccount();setHomeRevision(v=>v+1);signIn(true);clean();go('home')}
  function logout(){signOut();clean();go('entry')}
  function profileLogout(){signOut();clean();go('login')}
  function profileDelete(){deleteDemoAccount();clean();go('login');setError('Cuenta eliminada correctamente (simulación).')}
  function register(){signOut();clean();setPurpose('register');go('terms')}
  useEffect(()=>{
    if(screen!=='splash')return
    const timer=window.setTimeout(()=>setScreen(hasSession()?'home':readOnboarding()?'entry':'onboarding'),1400)
    return ()=>window.clearTimeout(timer)
  },[screen])
  function nextSlide(){if(slide<slides.length-1)setSlide(s=>s+1);else{markOnboarding();go('entry')}}
  function login(e:FormEvent){e.preventDefault();if(dni!==DEMO.dni||isDemoDeleted()){setError('DNI no registrado. Usá el DNI de prueba.');return}if(password!==DEMO.password){setError('La contraseña ingresada no es correcta.');return}signIn(remember);clean();go('home')}
  function verify(e:FormEvent){e.preventDefault();if(code!==DEMO.code){setError('El código ingresado es incorrecto.');return}setPassword('');setConfirm('');go('password')}
  function finishPassword(e:FormEvent){e.preventDefault();if(!passwordChecks(password).every(Boolean)||password!==confirm){setError('Revisá los requisitos y la confirmación de contraseña.');return}setPassword('');setConfirm('');go('success')}
  let content:ReactNode
  switch(screen){
    case 'splash':content=<section className="splash" data-node-id="1227:15200"><Brand white className="splash-logo"/><Brand white municipio className="splash-municipio"/><div className="loader" role="status" aria-label="Cargando"><img src={import.meta.env.BASE_URL + 'brand/splash-loading.png'} alt="" /></div></section>;break
    case 'onboarding':content=<section className="onboarding" data-node-id={['1227:15205','1227:15215','1227:15225','1227:15235'][slide]} onTouchStart={e=>{touchX.current=e.changedTouches[0].clientX}} onTouchEnd={e=>{if(touchX.current===null)return;const dx=e.changedTouches[0].clientX-touchX.current;touchX.current=null;if(dx < -40)nextSlide();else if(dx>40&&slide>0)setSlide(s=>s-1)}}>
      <div className="onboard-body"><Brand white className="auth-logo"/><button type="button" className="onboard-copy" onClick={nextSlide} aria-label={slide===3?'Finalizar onboarding':'Siguiente pantalla'}>{slides.map((item,i)=><span key={i} className={'onboard-copy-page'+(i===slide?' active':'')} aria-hidden={i!==slide}><strong>{item.bold}</strong><span className="onboard-copy-light">{item.light}</span></span>)}</button>
      <div className="dots" aria-label="Paso del onboarding">{slides.map((_,i)=><button key={i} type="button" className={i===slide?'active':''} onClick={()=>setSlide(i)} aria-label={'Paso '+(i+1)} aria-current={i===slide?'step':undefined}/>)}</div>
      <Brand white municipio className="onboard-municipio"/>
      <button className="onboard-next" onClick={nextSlide}>{slide===3?'Comenzar':'Continuar'} ›</button></div>
    </section>;break
    case 'entry':content=<AuthFrame entry><div className="entry-actions" data-node-id="1227:15750"><Message><strong>¿Ya tenés cuenta en Comunidad Lomas?</strong><br/>Ingresá con tu mismo DNI y contraseña.</Message><Primary onClick={()=>{clean();go('login')}}>Ingresar</Primary><Secondary onClick={register}>Crear cuenta</Secondary>{devEntry}</div></AuthFrame>;break
    case 'login':content=<AuthFrame back={()=>go('entry')}><form className="auth-form" onSubmit={login} data-node-id="1227:15666">
      <Field label="DNI"><input inputMode="numeric" autoComplete="off" placeholder="Ingresar DNI" value={dni} maxLength={8} onChange={e=>{setDni(e.target.value.replace(/\D/g,''));setError('')}}/></Field>
      <PasswordField value={password} setValue={setPassword} disabled={dni.length<8}/>
      <div className="form-row"><label className="check"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>Recordarme</label><button type="button" className="text-button" onClick={()=>{clean();setPurpose('recover');go('recover')}}>Olvidé mi contraseña</button></div>
      {error&&<Message error={!error.startsWith('Cuenta eliminada correctamente')}>{error}</Message>}
      <Primary type="submit" disabled={dni.length!==8||!password}>Ingresar</Primary>
      <button className="text-button demo-fill" type="button" onClick={()=>{setDni(DEMO.dni);setPassword(DEMO.password);setRemember(true);setError('')}}>Completar datos de prueba</button>
      {devEntry}
    </form></AuthFrame>;break
    case 'terms':content=<AuthFrame back={()=>go('entry')}><div className="auth-form"><h1>Términos y condiciones</h1><Message>Texto de prueba. No representa las condiciones legales oficiales del Municipio.</Message><p>Esta es una simulación para validar el flujo de registro. No ingreses datos personales ni contraseñas reales.</p><label className="check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>Acepto los términos de esta simulación.</label><Primary disabled={!accepted} onClick={()=>go('register')}>Continuar</Primary></div></AuthFrame>;break
    case 'register':content=<AuthFrame back={()=>go('terms')}><form className="auth-form" onSubmit={e=>{e.preventDefault();if(dni!==DEMO.dni){setError('Usá el DNI de prueba 00000000.');return}setEmail(DEMO.email);go('registerEmail')}}><span className="step">Paso 1 de 3</span><h1>Datos personales</h1><Field label="DNI"><input inputMode="numeric" maxLength={8} placeholder="Ingresar DNI" value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,''))}/></Field><button type="button" className="text-button" onClick={()=>setDni(DEMO.dni)}>Usar DNI de prueba</button>{dni===DEMO.dni&&<><Message>Identidad verificada (simulación).</Message><Field label="Nombre"><input readOnly value={DEMO.firstName}/></Field><Field label="Apellido"><input readOnly value={DEMO.lastName}/></Field></>}{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={dni.length!==8}>Continuar</Primary></form></AuthFrame>;break
    case 'registerEmail':content=<AuthFrame back={()=>go('register')}><form className="auth-form" onSubmit={e=>{e.preventDefault();if(email!==DEMO.email){setError('Utilizá únicamente el correo de prueba.');return}setCode('');go('code')}}><span className="step">Paso 2 de 3</span><h1>Correo electrónico</h1><Field label="Correo electrónico"><input type="email" autoComplete="off" value={email} onChange={e=>setEmail(e.target.value)}/></Field><Message>Usá {DEMO.email}. No se enviará un correo real.</Message>{error&&<Message error>{error}</Message>}<Primary type="submit">Enviar código</Primary></form></AuthFrame>;break
    case 'recover':content=<AuthFrame back={()=>go('login')}><form className="auth-form" onSubmit={e=>{e.preventDefault();if(dni!==DEMO.dni){setError('Usá el DNI de prueba.');return}setEmail(DEMO.email);setCode('');go('code')}}><h1>Recuperar contraseña</h1><Field label="DNI"><input inputMode="numeric" maxLength={8} value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,''))}/></Field><button type="button" className="text-button" onClick={()=>setDni(DEMO.dni)}>Usar DNI de prueba</button>{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={dni.length!==8}>Enviar código</Primary></form></AuthFrame>;break
    case 'code':content=<AuthFrame back={()=>go(purpose==='register'?'registerEmail':'recover')}><form className="auth-form" onSubmit={verify}><h1>Verificá tu correo</h1><p>Ingresá el código de seis dígitos enviado a {email}.</p><Field label="Código de verificación"><input className="otp" inputMode="numeric" maxLength={6} autoComplete="off" placeholder="000000" value={code} onChange={e=>{setCode(e.target.value.replace(/\D/g,''));setError('')}}/></Field><Message>Correo simulado: el código es <strong>{DEMO.code}</strong>.</Message>{sent>0&&<p role="status">Código de prueba reenviado.</p>}{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={code.length!==6}>Verificar</Primary><button type="button" className="text-button" onClick={()=>{setCode('');setSent(s=>s+1);setError('')}}>Reenviar código</button></form></AuthFrame>;break
    case 'password':content=<AuthFrame back={()=>go('code')}><form className="auth-form" onSubmit={finishPassword}>{purpose==='register'&&<span className="step">Paso 3 de 3</span>}<h1>{purpose==='register'?'Creá tu contraseña':'Nueva contraseña'}</h1><PasswordField value={password} setValue={setPassword}/><ul className="password-rules">{['Al menos 8 caracteres','Una letra mayúscula','Una letra minúscula','Un número'].map((t,i)=><li key={t} className={passwordChecks(password)[i]?'valid':''}>{passwordChecks(password)[i]?'✓':'○'} {t}</li>)}</ul><PasswordField label="Confirmar contraseña" value={confirm} setValue={setConfirm}/><Message>Contraseña simulada. No se guarda. Usá {DEMO.password} para volver a ingresar.</Message>{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={!passwordChecks(password).every(Boolean)||!confirm||confirm!==password}>Confirmar</Primary></form></AuthFrame>;break
    case 'success':content=<AuthFrame><div className="auth-form success"><div className="success-mark" aria-hidden="true">✓</div><h1>{purpose==='register'?'¡Cuenta creada!':'¡Contraseña actualizada!'}</h1><p>La operación de prueba finalizó correctamente.</p><Primary onClick={()=>{if(purpose==='register')demo();else{clean();go('login')}}}>{purpose==='register'?'Ingresar':'Volver al login'}</Primary></div></AuthFrame>;break
    case 'home':content=<Home key={homeRevision} firstName={DEMO.firstName} onLogout={profileLogout} onDelete={profileDelete} onOpenDev={openDev} devBuild={buildInfo.build} devUpdateAvailable={buildInfo.status==='available'} devOpen={devOpen}/>;break
  }
  return <div className={'app-shell'+(screen==='home'?' app-shell-home':'')}><div className="app-screen-content" inert={devOpen}>{content}</div>{screen!=='splash'&&<DevTools open={devOpen} onClose={closeDev} buildInfo={buildInfo} onDemo={demo} onFirst={first} onRegister={register} onLogin={logout} onReset={first} onHome={demo}/>}</div>
}
