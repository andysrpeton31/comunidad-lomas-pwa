import { useEffect, useRef, useState, type ReactNode, type FormEvent } from 'react'
import { Brand } from '../components/Brand'
import { Home } from './Home'
import { Field, Dropdown, KitIcon, PasswordField as KitPassword, PasswordStrength, VerificationCode } from '../components/UIControls'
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
function Message({children,error=false}:{children:ReactNode;error?:boolean}) {return <div className={'message'+(error?' error':'')} role={error?'alert':undefined}>{error?<span aria-hidden="true">!</span>:<KitIcon name="notice-lock"/>}<div>{children}</div></div>}
function AuthFrame({children,entry=false,back,footer=false,loginPage=false}:{children:ReactNode;entry?:boolean;back?:()=>void;footer?:boolean;loginPage?:boolean}) {return <section className={'auth-frame'+(entry?' entry':'')+(loginPage?' auth-login':'')}>
  <div className="auth-body">
    {back&&<button type="button" className="back text-button" onClick={back}>‹ Volver</button>}
    <Brand className="auth-logo"/>
    {children}
    {footer&&<Brand municipio className="auth-municipio"/>}
  </div>
</section>}
function PasswordField({value,setValue,disabled=false,label='Contraseña',error}:{value:string;setValue:(v:string)=>void;disabled?:boolean;label?:string;error?:string}){return <KitPassword label={label} value={value} onChange={setValue} disabled={disabled} error={error}/>}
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
  const [seconds,setSeconds]=useState(0)
  const [registration,setRegistration]=useState({sex:'',prefix:'',suffix:'',emailConfirm:'',phone:'',facebook:'',instagram:'',district:'',locality:'',street:'',number:'',floor:'',apartment:''})
  function reg<K extends keyof typeof registration>(key:K,value:string){setRegistration(p=>({...p,[key]:value}))}
  useEffect(()=>{if(screen==='code')setSeconds(30)},[screen])
  useEffect(()=>{if(seconds<=0)return;const t=window.setTimeout(()=>setSeconds(v=>v-1),1000);return()=>window.clearTimeout(t)},[seconds])
  const touchX=useRef<number|null>(null)
  function go(next:Screen){setDevOpen(false);setError('');setScreen(next);window.scrollTo(0,0)}
  function clean(){setDni('');setPassword('');setConfirm('');setEmail('');setCode('');setAccepted(false);setRemember(false);setSeconds(0);setRegistration({sex:'',prefix:'',suffix:'',emailConfirm:'',phone:'',facebook:'',instagram:'',district:'',locality:'',street:'',number:'',floor:'',apartment:''})}
  function first(){resetDemo();clean();setSlide(0);go('splash')}
  function demo(){restoreDemoAccount();setHomeRevision(v=>v+1);signIn(true);clean();go('home')}
  function logout(){signOut();clean();go('login')}
  function profileLogout(){signOut();clean();go('login')}
  function profileDelete(){deleteDemoAccount();clean();go('login');setError('Cuenta eliminada correctamente (simulación).')}
  function register(){signOut();clean();setPurpose('register');go('terms')}
  useEffect(()=>{
    if(screen!=='splash')return
    const timer=window.setTimeout(()=>setScreen(hasSession()?'home':readOnboarding()?'login':'onboarding'),1400)
    return ()=>window.clearTimeout(timer)
  },[screen])
  function nextSlide(){if(slide<slides.length-1)setSlide(s=>s+1);else{markOnboarding();go('login')}}
  function login(e:FormEvent){e.preventDefault();if(dni!==DEMO.dni||isDemoDeleted()){setError('DNI no registrado. Usá el DNI de prueba.');return}if(password!==DEMO.password){setError('La contraseña ingresada no es correcta.');return}signIn(remember);clean();go('home')}
  function verify(e:FormEvent){e.preventDefault();if(code!==DEMO.code){setError('El código ingresado es incorrecto.');return}setPassword('');setConfirm('');go('password')}
  function finishPassword(e:FormEvent){e.preventDefault();if(!passwordChecks(password).every(Boolean)||password!==confirm){setError('Revisá los requisitos y la confirmación de contraseña.');return}setPassword('');setConfirm('');go('success')}
  let content:ReactNode
  switch(screen){
    case 'splash':content=<section className="splash" data-node-id="1694:29776"><Brand white className="splash-logo"/><Brand white municipio className="splash-municipio"/><div className="loader" role="status" aria-label="Cargando"><img src={import.meta.env.BASE_URL + 'brand/splash-loading.png'} alt="" /></div></section>;break
    case 'onboarding':content=<section className="onboarding" data-node-id={['1694:29781','1694:29793','1694:29805','1694:29817'][slide]} onTouchStart={e=>{touchX.current=e.changedTouches[0].clientX}} onTouchEnd={e=>{if(touchX.current===null)return;const dx=e.changedTouches[0].clientX-touchX.current;touchX.current=null;if(dx < -40)nextSlide();else if(dx>40&&slide>0)setSlide(s=>s-1)}}>
      <div className="onboard-body"><Brand white className="auth-logo"/><button type="button" className="onboard-copy" onClick={nextSlide} aria-label={slide===3?'Finalizar onboarding':'Siguiente pantalla'}>{slides.map((item,i)=><span key={i} className={'onboard-copy-page'+(i===slide?' active':'')} aria-hidden={i!==slide}><strong>{item.bold}</strong><span className="onboard-copy-light">{item.light}</span></span>)}</button>
      <div className="dots" aria-label="Paso del onboarding">{slides.map((_,i)=><button key={i} type="button" className={i===slide?'active':''} onClick={()=>setSlide(i)} aria-label={'Paso '+(i+1)} aria-current={i===slide?'step':undefined}/>)}</div>
      <Brand white municipio className="onboard-municipio"/>
      <button className="onboard-next" onClick={nextSlide}>{slide===3?'Comenzar':'Continuar'} ›</button></div>
    </section>;break
    case 'entry':
    case 'login':content=<AuthFrame footer loginPage><form className="auth-form auth-login-form" onSubmit={login} data-node-id="1792:28679">
      <Field label="DNI" error={error.includes('DNI no registrado')?error:undefined}><input aria-invalid={error.includes('DNI no registrado')} inputMode="numeric" autoComplete="off" placeholder="Ingresar DNI" value={dni} maxLength={8} onChange={e=>{setDni(e.target.value.replace(/\D/g,''));setError('')}}/></Field>
      <PasswordField value={password} setValue={setPassword} disabled={dni.length<8} error={error.includes('contraseña ingresada')?error:undefined}/>
      <label className="check"><input type="checkbox" checked={remember} disabled={dni.length<8} onChange={e=>setRemember(e.target.checked)}/>Recordarme</label>
      {error&&<Message error={!error.startsWith('Cuenta eliminada correctamente')}>{error}</Message>}
      <Primary type="submit" disabled={dni.length!==8||!password}>Iniciar sesión</Primary>
      <button type="button" className="text-button auth-forgot" onClick={()=>{clean();setPurpose('recover');go('recover')}}>¿Olvidaste tu contraseña?</button>
      <div className="auth-separator"><span>o</span></div>
      <Secondary onClick={()=>{if(window.confirm('Ingreso con Google simulado. No se conectará ninguna cuenta real. ¿Continuar?')){restoreDemoAccount();signIn(true,'google');clean();go('home')}}}>Iniciar con Google</Secondary>
      <div className="auth-register-link">¿No tenés una cuenta? <button type="button" className="text-button" onClick={register}>Registrate</button></div>
      <button className="text-button demo-fill" type="button" onClick={()=>{setDni(DEMO.dni);setPassword(DEMO.password);setRemember(true);setError('')}}>Completar datos de prueba</button>{devEntry}
    </form></AuthFrame>;break
    case 'terms':content=<AuthFrame back={()=>go('entry')}><div className="auth-form"><h1>Términos y condiciones</h1><Message>Texto de prueba. No representa las condiciones legales oficiales del Municipio.</Message><p>Esta es una simulación para validar el flujo de registro. No ingreses datos personales ni contraseñas reales.</p><label className="check"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>Acepto los términos de esta simulación.</label><Primary disabled={!accepted} onClick={()=>go('register')}>Continuar</Primary></div></AuthFrame>;break
    case 'register':content=<AuthFrame back={()=>go('terms')}><form className="auth-form" data-node-id="1694:29937" onSubmit={e=>{e.preventDefault();if(dni!==DEMO.dni||email!==DEMO.email||email!==registration.emailConfirm){setError('Usá los datos ficticios de prueba y confirmá el correo.');return}go('registerEmail')}}>
      <div className="auth-intro"><h1>Creá tu perfil digital</h1><p>Completá tus datos y sumate para acceder a todos los servicios digitales del Municipio.</p><span className="step">Paso 1 de 3</span></div>
      <Field label="DNI"><input inputMode="numeric" maxLength={8} placeholder="Ingresar DNI" value={dni} onChange={e=>setDni(e.target.value.replace(/\D/g,''))}/></Field>
      <Dropdown label="Sexo" placeholder="Seleccionar sexo que figura en el DNI" value={registration.sex} options={['Masculino','Femenino','X'].map(v=>({value:v,label:v}))} onChange={v=>reg('sex',v)}/>
      <Field label="Nombre"><input readOnly value={dni===DEMO.dni&&registration.sex?DEMO.firstName:''} placeholder="Completar"/></Field><Field label="Apellido"><input readOnly value={dni===DEMO.dni&&registration.sex?DEMO.lastName:''} placeholder="Completar"/></Field><Field label="Fecha de nacimiento"><input readOnly value={dni===DEMO.dni&&registration.sex?'01/01/1990':''} placeholder="Completar"/></Field>
      <Field label="CUIT/CUIL"><div className="profile-cuil"><Dropdown compact label="Prefijo CUIT/CUIL" placeholder="-" value={registration.prefix} options={['20','23','24','27','30','33','34'].map(v=>({value:v,label:v}))} onChange={v=>reg('prefix',v)}/><span>-</span><input readOnly value={dni} placeholder="Ingresar DNI"/><span>-</span><input aria-label="Dígito verificador" inputMode="numeric" maxLength={1} value={registration.suffix} placeholder="--" onChange={e=>reg('suffix',e.target.value.replace(/\D/g,''))}/></div></Field>
      <Field label="Correo electrónico"><input type="email" value={email} placeholder="Ingresar correo electrónico" onChange={e=>setEmail(e.target.value)}/></Field><Field label="Confirmar correo electrónico"><input type="email" value={registration.emailConfirm} placeholder="Ingresar correo electrónico nuevamente" onChange={e=>reg('emailConfirm',e.target.value)}/></Field>
      <Field label="Celular"><input inputMode="tel" value={registration.phone} placeholder="Ingresar número de celular" onChange={e=>reg('phone',e.target.value.replace(/\D/g,''))}/></Field>
      <h3 className="auth-section-label">Redes Sociales (opcionales)</h3><Field label="Facebook"><input value={registration.facebook} placeholder="Completar" onChange={e=>reg('facebook',e.target.value)}/></Field><Field label="Instagram"><input value={registration.instagram} placeholder="Completar" onChange={e=>reg('instagram',e.target.value)}/></Field>
      <button className="text-button demo-fill" type="button" onClick={()=>{setDni(DEMO.dni);setEmail(DEMO.email);setRegistration(r=>({...r,sex:'Masculino',prefix:'20',suffix:'0',emailConfirm:DEMO.email,phone:'0000000000'}))}}>Completar datos de prueba</button>{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={dni.length!==8||!registration.sex||!registration.prefix||!registration.suffix||!email||email!==registration.emailConfirm||!registration.phone}>Continuar</Primary><Message><strong>Su información está segura con nosotros.</strong><br/>Usá exclusivamente datos ficticios en este prototipo.</Message></form></AuthFrame>;break
    case 'registerEmail':content=<AuthFrame back={()=>go('register')}><form className="auth-form" data-node-id="1694:30039" onSubmit={e=>{e.preventDefault();setCode('');go('code')}}><div className="auth-intro"><h1>Creá tu perfil digital</h1><p>Completá tus datos y sumate para acceder a todos los servicios digitales del Municipio.</p><span className="step">Paso 2 de 3</span></div><Message><strong>Ingresá tu domicilio actual,</strong> aunque no coincida con el que figura en tu DNI.</Message>
      <Field label="Provincia"><input readOnly value="Buenos Aires"/></Field>
      <Dropdown label="Distrito" value={registration.district} options={['Lomas de Zamora','Almirante Brown','Lanús','Esteban Echeverría','Otro'].map(v=>({value:v,label:v}))} onChange={v=>setRegistration(r=>({...r,district:v,locality:''}))}/>
      {registration.district==='Lomas de Zamora'?<Dropdown label="Localidad" value={registration.locality} options={['Lomas de Zamora','Banfield','Temperley','Turdera','Llavallol','Ingeniero Budge','Villa Fiorito','Villa Centenario','San José'].map(v=>({value:v,label:v}))} onChange={v=>reg('locality',v)}/>:<Field label="Localidad"><input value={registration.locality} placeholder="Completar" onChange={e=>reg('locality',e.target.value)}/></Field>}
      {([['street','Calle'],['number','Altura'],['floor','Piso (opcional)'],['apartment','Departamento (opcional)']] as const).map(([key,label])=><Field key={key} label={label}><input value={registration[key]} placeholder="Completar" inputMode={key==='number'?'numeric':'text'} onChange={e=>reg(key,e.target.value)}/></Field>)}
      <button className="text-button demo-fill" type="button" onClick={()=>setRegistration(r=>({...r,district:'Lomas de Zamora',locality:'Lomas de Zamora',street:'Calle de prueba',number:'100'}))}>Completar domicilio de prueba</button><Primary type="submit" disabled={!registration.district||!registration.locality||!registration.street.trim()||!registration.number.trim()}>Continuar</Primary><Message><strong>Su información está segura con nosotros.</strong><br/>Usá únicamente un domicilio ficticio.</Message></form></AuthFrame>;break
    case 'recover':content=<AuthFrame back={()=>go('login')}><form className="auth-form" data-node-id="1694:29897" onSubmit={e=>{e.preventDefault();if(email!==DEMO.email){setError('Usá el correo de prueba '+DEMO.email);return}setCode('');go('code')}}><div className="auth-intro"><h1>Recuperar contraseña</h1><p>Ingresá tu correo electrónico y te enviaremos un código de 4 dígitos para restablecer tu contraseña.</p></div><Field label="Correo electrónico" error={error||undefined}><input type="email" placeholder="Ingresar correo electrónico" value={email} onChange={e=>{setEmail(e.target.value);setError('')}}/></Field><button type="button" className="text-button demo-fill" onClick={()=>setEmail(DEMO.email)}>Usar correo de prueba</button><Primary type="submit" disabled={!email}>Enviar código</Primary></form></AuthFrame>;break
    case 'code':content=<AuthFrame back={()=>go(purpose==='register'?'registerEmail':'recover')}><form className="auth-form auth-code-form" data-node-id={purpose==='register'?'1694:30060':'1694:29830'} onSubmit={verify}><div className="auth-intro"><h1>Ingresar código</h1><p>Ingresá el código de 4 dígitos que enviamos a:<br/><strong>{email.replace(/(^.{2}).*(@.*$)/,'$1••••$2')}</strong></p></div><VerificationCode length={4} label="Código de verificación" value={code} error={!!error} onChange={v=>{setCode(v);setError('')}}/><Message>Código de prueba: <strong>{DEMO.code}</strong>.</Message>{error&&<Message error>{error}</Message>}<p className="auth-timer">Podés solicitar un nuevo código en 00:{String(seconds).padStart(2,'0')}</p><button type="button" className="text-button auth-resend" disabled={seconds>0} onClick={()=>{setCode('');setSeconds(30);setError('')}}>Reenviar código</button><Primary type="submit" disabled={code.length!==4}>{purpose==='register'?'Verificar correo':'Recuperar contraseña'}</Primary></form></AuthFrame>;break
    case 'password':content=<AuthFrame back={()=>go('code')}><form className="auth-form" data-node-id={purpose==='register'?'1694:30243':'1694:30303'} onSubmit={finishPassword}><div className="auth-intro">{purpose==='register'?<><p>Creá una contraseña segura para proteger tu cuenta.</p><span className="step">Paso 3 de 3</span></>:<h1>Nueva contraseña</h1>}</div><PasswordField value={password} setValue={setPassword}/><PasswordStrength checks={passwordChecks(password)} requirements={['Al menos 8 caracteres','Una letra mayúscula','Una letra minúscula','Un número']}/><PasswordField label="Confirmar contraseña" value={confirm} setValue={setConfirm} error={confirm&&confirm!==password?'Las contraseñas no coinciden.':undefined}/><small className="demo-inline">Prueba local · usá {DEMO.password} para volver a ingresar.</small>{error&&<Message error>{error}</Message>}<Primary type="submit" disabled={!passwordChecks(password).every(Boolean)||!confirm||confirm!==password}>{purpose==='register'?'Crear contraseña':'Cambiar contraseña'}</Primary></form></AuthFrame>;break
    case 'success':content=<AuthFrame><div className="auth-form success" data-node-id="1694:30123"><div className="success-mark" aria-hidden="true">✓</div><h1>{purpose==='register'?'¡Cuenta creada!':'¡Contraseña actualizada!'}</h1><p>La operación de prueba finalizó correctamente.</p><Primary onClick={()=>{if(purpose==='register')demo();else{clean();go('login')}}}>{purpose==='register'?'Ingresar':'Volver al login'}</Primary></div></AuthFrame>;break
    case 'home':content=<Home key={homeRevision} firstName={DEMO.firstName} onLogout={profileLogout} onDelete={profileDelete} onOpenDev={openDev} devBuild={buildInfo.build} devUpdateAvailable={buildInfo.status==='available'} devOpen={devOpen}/>;break
  }
  return <div className={'app-shell'+(screen==='home'?' app-shell-home':'')}><div className="app-screen-content" inert={devOpen}>{content}</div>{screen!=='splash'&&<DevTools open={devOpen} onClose={closeDev} buildInfo={buildInfo} onDemo={demo} onFirst={first} onRegister={register} onLogin={logout} onReset={first} onHome={demo}/>}</div>
}
