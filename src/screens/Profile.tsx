import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { DEMO, passwordChecks } from '../services/demoAuth'
import { ProfileTerms } from './ProfileTerms'
import '../styles/profile.css'

export type ProfilePage = 'main'|'edit'|'password'|'email'|'verify'|'delete'|'confirm-delete'|'terms'|'newsletter'|'newsletter-success'|'newsletter-cancel'|'logout'
type ProfileData={cuilPrefix:string;cuilEnd:string;district:string;locality:string;street:string;number:string;floor:string;apartment:string;facebook:string;instagram:string;email:string;newsletter:boolean;topics:string[];suggestion:string}
const KEY='lomas.demo.profile'
const initial:ProfileData={cuilPrefix:'20',cuilEnd:'0',district:'Lomas de Zamora',locality:'Lomas de Zamora',street:'Calle de prueba',number:'100',floor:'',apartment:'',facebook:'',instagram:'',email:DEMO.email,newsletter:false,topics:[],suggestion:''}
function load():ProfileData{try{return {...initial,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return {...initial}}}
function save(data:ProfileData){localStorage.setItem(KEY,JSON.stringify(data))}
const localities=['Lomas de Zamora','Banfield','Temperley','Turdera','Llavallol','Ingeniero Budge','Villa Fiorito','Villa Centenario','San José']
const districts=['Lomas de Zamora','Almirante Brown','Lanús','Esteban Echeverría','Otro']
const menu=[['edit','Editar perfil','edit'],['password','Cambiar contraseña','password'],['email','Cambiar correo electrónico','email'],['newsletter','Suscripción al Newsletter','newsletter'],['logout','Cerrar sesión','logout']] as const
const topics=['Ambiente','Clubes','Comercio','Culto','Comunidades','Cultura','Deportes','Educación','Formación y Oficios','Géneros y Diversidades','Infraestructura','Participación de la Comunidad','Planificación y Ordenamiento del Territorio','Producción y Trabajo','Salud','Seguridad']
const requirements=['Tener al menos 8 caracteres.','Incluir al menos una letra mayúscula.','Incluir al menos una letra minúscula.','Incluir al menos un número.']
const titles:Record<ProfilePage,string>={main:'Mi perfil',edit:'Editar perfil',password:'Cambiar contraseña',email:'Cambiar correo electrónico',verify:'Cambiar correo electrónico',delete:'Eliminar cuenta','confirm-delete':'Eliminar cuenta',terms:'Términos y condiciones',newsletter:'Newsletter de la comunidad','newsletter-success':'Suscripción confirmada','newsletter-cancel':'Cancelar suscripción',logout:'Mi perfil'}
function Field({label,children}:{label:string;children:ReactNode}){return <label className="field profile-field"><span>{label}</span>{children}</label>}
function Pic({name,size=24}:{name:string;size?:number}){return <img className="profile-icon" src={import.meta.env.BASE_URL+'profile/'+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>}
function Notice({children,error=false,icon='info'}:{children:ReactNode;error?:boolean;icon?:string}){return <div className={'message profile-message'+(error?' error':'')} role={error?'alert':undefined}><Pic name={icon}/><div>{children}</div></div>}
function Password({label,value,onChange,placeholder}:{label:string;value:string;onChange:(v:string)=>void;placeholder:string}){const [show,setShow]=useState(false);return <Field label={label}><div className="password-wrap"><input type={show?'text':'password'} autoComplete="off" placeholder={placeholder} value={value} onChange={e=>onChange(e.target.value)}/><button type="button" className="visibility text-button profile-eye" aria-label={show?'Ocultar contraseña':'Mostrar contraseña'} onClick={()=>setShow(x=>!x)}><Pic name={show?'eye-off':'eye'}/></button></div></Field>}
function Row({icon,label,onClick,danger=false}:{icon:string;label:string;onClick:()=>void;danger?:boolean}){return <button type="button" className={'profile-row'+(danger?' danger':'')} onClick={onClick}><Pic name={icon}/><span>{label}</span><Pic name={danger?'chevron-red':'chevron'}/></button>}
export function Profile({page,onNavigate,onLogout,onDelete}:{page:ProfilePage;onNavigate:(page:ProfilePage)=>void;onLogout:()=>void;onDelete:()=>void}){
  const [data,setData]=useState(load)
  const [draft,setDraft]=useState<ProfileData>(load)
  const [current,setCurrent]=useState('')
  const [password,setPassword]=useState('')
  const [confirm,setConfirm]=useState('')
  const [email,setEmail]=useState('')
  const [code,setCode]=useState('')
  const [error,setError]=useState('')
  const [toast,setToast]=useState('')
  const [seconds,setSeconds]=useState(0)
  const [chosen,setChosen]=useState<string[]>(data.topics)
  const [suggestion,setSuggestion]=useState(data.suggestion)
  useEffect(()=>{setError('');if(page==='edit')setDraft({...data});if(page==='password'||page==='delete'){setCurrent('');setPassword('');setConfirm('')}if(page==='email')setEmail('');if(page==='newsletter'){setChosen([...data.topics]);setSuggestion(data.suggestion)}if(page==='verify'){setCode('');setSeconds(30)}},[page])
  useEffect(()=>{if(seconds<=0)return;const id=window.setTimeout(()=>setSeconds(v=>v-1),1000);return()=>window.clearTimeout(id)},[seconds])
  useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(''),3500);return()=>window.clearTimeout(id)},[toast])
  function update(next:ProfileData){setData(next);save(next)}
  function change<K extends keyof ProfileData>(key:K,value:ProfileData[K]){setDraft(d=>({...d,[key]:value}))}
  function success(message:string){setToast(message);onNavigate('main')}
  function submit(e:FormEvent){e.preventDefault();setError('');if(page==='edit'){update(draft);success('Perfil actualizado correctamente.')}
    else if(page==='password'){if(current!==DEMO.password){setError('La contraseña actual es incorrecta.');return}if(!passwordChecks(password).every(Boolean)||password!==confirm){setError('Revisá los requisitos de la contraseña.');return}success('Contraseña actualizada correctamente (simulación).')}
    else if(page==='email'){if(!/^[^\s@]+@example\.invalid$/i.test(email.trim())){setError('Usá un correo ficticio con dominio @example.invalid.');return}if(email.trim().toLowerCase()===data.email.toLowerCase()){setError('Ingresá un correo diferente al actual.');return}onNavigate('verify')}
    else if(page==='verify'){if(code!=='1234'){setError('El código ingresado es incorrecto.');return}update({...data,email:email.trim()});success('Correo actualizado correctamente.')}
    else if(page==='delete'){if(current!==DEMO.password){setError('La contraseña ingresada es incorrecta.');return}onNavigate('confirm-delete')}
    else if(page==='newsletter'){if(!chosen.length)return;const already=data.newsletter;update({...data,newsletter:true,topics:topics.filter(t=>chosen.includes(t)),suggestion:suggestion.trim()});if(already)success('Los cambios se guardaron con éxito.');else onNavigate('newsletter-success')}
  }
  const isMain=page==='main'||page==='logout'
  const checks=passwordChecks(password)
  const dirty=JSON.stringify(draft)!==JSON.stringify(data)
  const newsletterDirty=topics.filter(t=>chosen.includes(t)).join('|')!==topics.filter(t=>data.topics.includes(t)).join('|')
  const required=!!draft.district&&!!draft.locality&&!!draft.street.trim()&&/^\d+$/.test(draft.number)&&/^\d$/.test(draft.cuilEnd)
  const input=(key:keyof Pick<ProfileData,'street'|'number'|'floor'|'apartment'|'facebook'|'instagram'>,label:string,placeholder='',numeric=false)=><Field label={label}><input value={draft[key]} placeholder={placeholder} autoComplete="off" inputMode={numeric?'numeric':'text'} onChange={e=>change(key,numeric?e.target.value.replace(/\D/g,''):e.target.value)}/></Field>
  return <main className={'profile-content'+(isMain?' profile-main':'')} data-node-id={page==='edit'?'1432:31835':isMain?'1432:31757':undefined}>
    {page!=='newsletter-success'&&<h1>{titles[page]}</h1>}
    {isMain?<><section className="profile-section"><h2>Cuenta</h2><div className="profile-group">{menu.map(([key,label,icon])=><Row key={key} icon={icon} label={label} danger={key==='logout'} onClick={()=>onNavigate(key)}/>)}</div></section>
      <section className="profile-section"><h2>Información legal</h2><div className="profile-group"><Row icon="terms" label="Términos y condiciones" onClick={()=>onNavigate('terms')}/></div></section>
      <button className="profile-delete-link" type="button" onClick={()=>onNavigate('delete')}><Pic name="delete"/>Eliminar cuenta</button><div className="profile-version">Versión 1.0.0</div>
      {page==='logout'&&<div className="profile-snack profile-confirm" role="dialog" aria-label="Cerrar sesión"><p>Estás a punto de cerrar sesión en este dispositivo. ¿Querés continuar?</p><div><button type="button" onClick={()=>onNavigate('main')}>CANCELAR</button><button type="button" onClick={onLogout}>ACEPTAR</button></div></div>}
    </>:page==='terms'?<div className="profile-terms"><p>Términos de uso para la App del Perfil Digital Único del Municipio de Lomas de Zamora.</p><Notice>Texto reproducido del diseño de Figma. Esta aplicación es un prototipo y no presta servicios reales.</Notice><div className="profile-legal-text"><ProfileTerms/></div><button className="secondary" onClick={()=>onNavigate('main')}>Volver a mi perfil</button></div>:page==='newsletter-success'?<div className="profile-form profile-fill"><div className="newsletter-success"><Pic name="success" size={40}/><h2>Suscripción confirmada</h2><p>Ya estás suscripto al Newsletter de la Comunidad. Vas a recibir novedades sobre los temas que elegiste.</p><small>Suscripción simulada: no se envían correos reales.</small></div><button className="primary profile-bottom" type="button" onClick={()=>onNavigate('main')}>Volver a Mi perfil</button></div>:page==='newsletter-cancel'?<div className="profile-form profile-fill"><div className="profile-copy"><p>Estás por cancelar tu suscripción a Newsletter de la Comunidad.</p></div><Notice><strong>Recordatorio:</strong> Podés volver a suscribirte cuando quieras y recibir las novedades!</Notice><div className="profile-bottom-actions"><button type="button" className="primary" onClick={()=>{update({...data,newsletter:false,topics:[],suggestion:''});success('Cancelaste tu suscripción.')}}>Confirmar</button><button type="button" className="secondary" onClick={()=>onNavigate('newsletter')}>Volver</button></div></div>:page==='confirm-delete'?<div className="profile-form profile-fill"><div className="profile-copy"><p>¿Confirmás que querés eliminar tu cuenta de Comunidad Lomas?</p><p>Esta acción es definitiva. Perderás el acceso a tu cuenta tanto en la app como en la web.</p><p>Si querés continuar, confirmá la eliminación.</p><Notice>En este prototipo solo se eliminan los datos ficticios locales. Podés volver a crear la cuenta o restaurarla desde DEV.</Notice></div><div className="profile-bottom-actions"><button type="button" className="primary" onClick={onDelete}>Eliminar cuenta</button><button className="secondary" type="button" onClick={()=>onNavigate('main')}>Cancelar</button></div></div>:<form className={'profile-form'+(['email','delete','newsletter'].includes(page)?' profile-fill':'')} onSubmit={submit}>
      {page==='edit'&&<>
        <Notice><strong>Esta información se utiliza para autocompletar los trámites y solicitudes que inicies en la aplicación.</strong></Notice>
        <Notice>Usá exclusivamente datos ficticios. Los cambios se guardan en este dispositivo.</Notice>
        <div className="profile-fields">
          <Field label="DNI"><input readOnly value={DEMO.dni}/></Field>
          <Field label="Sexo que figura en el DNI"><input readOnly value="Masculino"/></Field>
          <Field label="Nombre"><div className="profile-validated"><input readOnly value={DEMO.firstName}/><Pic name="check"/></div></Field>
          <Field label="Apellido"><div className="profile-validated"><input readOnly value={DEMO.lastName}/><Pic name="check"/></div></Field>
          <Field label="Fecha de nacimiento"><input readOnly value="01/01/1990"/></Field>
          <Field label="CUIT/CUIL"><div className="profile-cuil"><select aria-label="Prefijo CUIT/CUIL" value={draft.cuilPrefix} onChange={e=>change('cuilPrefix',e.target.value)}>{['20','23','24','27','30','33','34'].map(x=><option key={x}>{x}</option>)}</select><span>-</span><input aria-label="DNI" readOnly value={DEMO.dni}/><span>-</span><input aria-label="Dígito verificador" inputMode="numeric" maxLength={1} value={draft.cuilEnd} onChange={e=>change('cuilEnd',e.target.value.replace(/\D/g,''))}/></div><span className="profile-help">Si no sabés tu CUIL podés buscarlo <button type="button" className="text-button" onClick={()=>setToast('Consulta de CUIL no conectada en el prototipo.')}>acá</button></span></Field>
        </div>
        <Notice><strong>Ingresá tu domicilio actual,</strong> aunque no coincida con el que figura en tu DNI.</Notice>
        <div className="profile-fields">
          <Field label="Provincia"><input value="Buenos Aires" readOnly/></Field>
          <Field label="Distrito"><select value={draft.district} onChange={e=>{setDraft(d=>({...d,district:e.target.value,locality:e.target.value==='Lomas de Zamora'?'Lomas de Zamora':''}))}}>{districts.map(x=><option key={x}>{x}</option>)}</select></Field>
          <Field label="Localidad">{draft.district==='Lomas de Zamora'?<select value={draft.locality} onChange={e=>change('locality',e.target.value)}>{localities.map(x=><option key={x}>{x}</option>)}</select>:<input value={draft.locality} onChange={e=>change('locality',e.target.value)} placeholder="Ingresar localidad de prueba"/>}</Field>
          {input('street','Calle')}{input('number','Altura','',true)}{input('floor','Piso (opcional)')}{input('apartment','Departamento (opcional)')}
        </div>
        <h3 className="profile-social-title">Redes Sociales (opcionales)</h3><div className="profile-fields">{input('facebook','Facebook','Completar')}{input('instagram','Instagram','Completar')}</div>
        <button type="submit" className="primary" disabled={!dirty||!required}>Guardar cambios</button><Notice icon="lock">Tus datos de prueba se guardan únicamente en este dispositivo. No ingreses información personal real.</Notice>
      </>}
      {page==='password'&&<>
        <Password label="Contraseña actual" value={current} onChange={setCurrent} placeholder="Ingresar contraseña actual"/>
        <Password label="Nueva contraseña" value={password} onChange={setPassword} placeholder="Ingresar nueva contraseña"/>
        <div className="profile-strength"><div className="profile-strength-bars">{checks.map((ok,i)=><span key={i} className={ok?'valid':''}/>)}</div><strong>Requisitos para una contraseña segura</strong><ul className="password-rules">{requirements.map((t,i)=><li key={t} className={checks[i]?'valid':''}><Pic name={checks[i]?'check':'close'}/> <span>{t}</span></li>)}</ul></div>
        <Password label="Confirmar nueva contraseña" value={confirm} onChange={setConfirm} placeholder="Ingresar nuevamente la contraseña"/>
        {confirm&&confirm!==password&&<Notice error>Las contraseñas no coinciden.</Notice>}
        <Notice>Simulación: la contraseña de acceso sigue siendo {DEMO.password}. No se guardan contraseñas nuevas.</Notice>
        {error&&<Notice error>{error}</Notice>}<button type="submit" className="primary" disabled={!current||!checks.every(Boolean)||password!==confirm}>Cambiar contraseña</button>
      </>}
      {page==='email'&&<><div className="profile-copy"><p>Ingresá tu nuevo correo electrónico y confirmá el cambio con el código que te enviaremos.</p><p>La actualización se aplicará tanto en la app como en la web de Comunidad Lomas.</p></div><Field label="Correo electrónico"><input type="email" autoComplete="off" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Ingresar nuevo correo electrónico"/></Field><Notice>Correo actual: {data.email}. Para probar usá, por ejemplo, nuevo@example.invalid. No se envían correos reales.</Notice>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary profile-bottom" disabled={!email.trim()}>Verificar correo</button></>}
      {page==='verify'&&<><Notice><strong>Recordá verificar tu correo electrónico</strong><br/>para activar todas las funcionalidades.</Notice><p>Ingresá el código que te enviamos al correo electrónico.</p><Notice>Código de prueba: <strong>1234</strong>. Correo: {email}</Notice><div className="profile-otp"><input aria-label="Código de verificación de cuatro dígitos" autoComplete="off" inputMode="numeric" maxLength={4} value={code} onChange={e=>{setCode(e.target.value.replace(/\D/g,''));setError('')}}/>{Array.from({length:4},(_,i)=><span key={i}>{code[i]||''}</span>)}</div><p className="profile-timer">Podés solicitar un nuevo código en 00:{String(seconds).padStart(2,'0')}</p><button type="button" className="text-button profile-resend" disabled={seconds>0} onClick={()=>{setSeconds(30);setCode('');setError('');setToast('Código de prueba reenviado.')}}>Reenviar código</button>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary" disabled={code.length!==4}>Validar</button></>}
      {page==='delete'&&<><div className="profile-copy"><p>Si eliminás tu cuenta, perderás el acceso a tu perfil, a tu información y a los servicios digitales de Comunidad Lomas (trámites, inscripciones, reservas y programas), tanto desde la aplicación como desde la web.</p><p>Si querés volver a utilizar estos servicios, deberás crear una nueva cuenta.</p><p>Para continuar, ingresá tu contraseña.</p></div><Password label="Contraseña" value={current} onChange={setCurrent} placeholder="Ingresar contraseña"/>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary profile-bottom" disabled={!current}>Eliminar cuenta</button></>}
      {page==='newsletter'&&<><div className="profile-copy"><p>{data.newsletter?'Elegí los temas sobre los que te gustaría recibir información. Podés seleccionar más de una opción.':'Contanos cuáles son los temas que más te interesan y sobre los que te gustaría recibir información. Podés seleccionar más de una opción.'}</p></div><div className="newsletter-topics">{topics.map(t=><label className="check" key={t}><input type="checkbox" checked={chosen.includes(t)} onChange={e=>setChosen(prev=>e.target.checked?[...prev,t]:prev.filter(x=>x!==t))}/><span>{t}</span></label>)}</div>{!data.newsletter&&<Field label="¿Qué temáticas crees que faltarían tratar?"><input placeholder="Ingresá temáticas" value={suggestion} onChange={e=>setSuggestion(e.target.value)} maxLength={200}/></Field>}<div className="profile-bottom-actions newsletter-actions"><button type="submit" className="primary" disabled={!chosen.length||(data.newsletter&&!newsletterDirty)}>{data.newsletter?'Guardar cambios':'Suscribirme'}</button>{data.newsletter&&<button className="secondary" type="button" onClick={()=>onNavigate('newsletter-cancel')}>Cancelar suscripción</button>}</div></>}
    </form>}
    {!isMain&&page!=='terms'&&page!=='confirm-delete'&&page!=='newsletter-success'&&page!=='newsletter-cancel'&&<button className="text-button profile-back" type="button" onClick={()=>onNavigate('main')}>Volver a mi perfil</button>}
    {toast&&<div className="profile-snack" role="status">{toast}</div>}
  </main>
}
