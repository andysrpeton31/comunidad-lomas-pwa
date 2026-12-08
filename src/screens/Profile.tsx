import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Field, Dropdown, PasswordField, PasswordStrength, VerificationCode } from '../components/UIControls'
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
const topics=['Ambiente','Clubes','Comercio','Culto','Comunidades','Cultura','Deportes','Educación','Formación y Oficios','Géneros y Diversidades','Infraestructura','Participación de la Comunidad','Planificación y Ordenamiento del Territorio','Producción y Trabajo','Salud','Seguridad']
const requirements=['Tener al menos 8 caracteres.','Incluir al menos una letra mayúscula.','Incluir al menos una letra minúscula.','Incluir al menos un número.']
const titles:Record<ProfilePage,string>={main:'Mi perfil',edit:'Editar perfil',password:'Cambiar contraseña',email:'Cambiar correo electrónico',verify:'Cambiar correo electrónico',delete:'Eliminar cuenta','confirm-delete':'Eliminar cuenta',terms:'Términos y condiciones',newsletter:'Newsletter de la comunidad','newsletter-success':'Suscripción confirmada','newsletter-cancel':'Cancelar suscripción',logout:'Mi perfil'}
function Pic({name,size=24}:{name:string;size?:number}){return <img className="profile-icon" src={import.meta.env.BASE_URL+'profile/'+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>}
function Notice({children,error=false,icon='info'}:{children:ReactNode;error?:boolean;icon?:string}){return <div className={'message profile-message'+(error?' error':'')} role={error?'alert':undefined}><Pic name={icon}/><div>{children}</div></div>}
function Password({label,value,onChange,placeholder,error}:{label:string;value:string;onChange:(v:string)=>void;placeholder:string;error?:string}){return <PasswordField label={label} value={value} onChange={onChange} placeholder={placeholder} error={error}/>}
export function Profile({firstName,page,onNavigate,onLogout,onDelete}:{firstName:string;page:ProfilePage;onNavigate:(page:ProfilePage)=>void;onLogout:()=>void;onDelete:()=>void}){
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
  return <main className={'profile-content'+(isMain?' profile-main':'')} data-node-id={page==='edit'?'1694:30905':isMain?'1694:30858':undefined}>
    {page!=='newsletter-success'&&<h1>{titles[page]}</h1>}
    {isMain?<><div className="account-cards">
      <button className="account-card account-identity" type="button" onClick={()=>onNavigate('edit')} aria-label="Editar perfil"><div><strong>¡Hola, {firstName}!</strong><small>{data.email}</small></div><span className="account-card-icon"><Pic name="edit"/></span></button>
      <div className="account-shortcuts"><button className="account-card" type="button" onClick={()=>onNavigate('password')}><span className="account-card-icon"><Pic name="password"/></span><span>Cambiá tu clave de acceso</span></button><button className="account-card" type="button" onClick={()=>onNavigate('email')}><span className="account-card-icon"><Pic name="email"/></span><span>Actualizá el correo electrónico</span></button></div>
      <button className="account-card account-link" type="button" onClick={()=>onNavigate('newsletter')}><div><strong><span className="account-card-icon"><Pic name="newsletter"/></span>{data.newsletter?'Gestionar suscripción al Newsletter':'Suscripción al Newsletter'}</strong><p>Recibí las últimas novedades, actividades y servicios de Comunidad Lomas directamente en tu correo electrónico.</p></div><Pic name="chevron"/></button>
      <div className="account-card account-cgm"><strong>Tu CGM: Lomas</strong><p>Centro de Gestión Municipal correspondiente a tu domicilio.</p></div>
      <button className="account-card account-link" type="button" onClick={()=>onNavigate('logout')}><strong><span className="account-card-icon"><Pic name="logout"/></span>Cerrar sesión</strong><Pic name="chevron"/></button>
      </div><section className="profile-section account-legal"><h2>Información legal</h2><button className="account-card account-link" type="button" onClick={()=>onNavigate('terms')}><div><strong><span className="account-card-icon"><Pic name="terms"/></span>Términos y condiciones</strong><p>Conocé las condiciones de uso y las políticas que se aplican al utilizar los servicios de Comunidad Lomas.</p></div><Pic name="chevron"/></button></section>
      <button className="account-card account-link" type="button" onClick={()=>onNavigate('delete')}><strong><span className="account-card-icon"><Pic name="delete"/></span>Eliminar cuenta</strong><Pic name="chevron"/></button><div className="profile-version">Versión 1.0.0</div>
      {page==='logout'&&<div className="profile-snack profile-confirm" role="dialog" aria-label="Cerrar sesión"><p>Estás a punto de cerrar sesión en este dispositivo. ¿Querés continuar?</p><div><button type="button" onClick={()=>onNavigate('main')}>CANCELAR</button><button type="button" onClick={onLogout}>ACEPTAR</button></div></div>}
    </>:page==='terms'?<div className="profile-terms"><p>Términos de uso para la App del Perfil Digital Único del Municipio de Lomas de Zamora.</p><Notice>Texto reproducido del diseño de Figma. Esta aplicación es un prototipo y no presta servicios reales.</Notice><div className="profile-legal-text"><ProfileTerms/></div><button className="secondary" onClick={()=>onNavigate('main')}>Volver a mi perfil</button></div>:page==='newsletter-success'?<div className="profile-form profile-fill"><div className="newsletter-success"><Pic name="success" size={40}/><h2>Suscripción confirmada</h2><p>Ya estás suscripto al Newsletter de la Comunidad. Vas a recibir novedades sobre los temas que elegiste.</p><small>Suscripción simulada: no se envían correos reales.</small></div><button className="primary profile-bottom" type="button" onClick={()=>onNavigate('main')}>Volver a Mi perfil</button></div>:page==='newsletter-cancel'?<div className="profile-form profile-fill"><div className="profile-copy"><p>Estás por cancelar tu suscripción a Newsletter de la Comunidad.</p></div><Notice><strong>Recordatorio:</strong> Podés volver a suscribirte cuando quieras y recibir las novedades!</Notice><div className="profile-bottom-actions"><button type="button" className="primary" onClick={()=>{update({...data,newsletter:false,topics:[],suggestion:''});success('Cancelaste tu suscripción.')}}>Confirmar</button><button type="button" className="secondary" onClick={()=>onNavigate('newsletter')}>Volver</button></div></div>:page==='confirm-delete'?<div className="profile-form profile-fill"><div className="profile-copy"><p>¿Confirmás que querés eliminar tu cuenta de Comunidad Lomas?</p><p>Esta acción es definitiva. Perderás el acceso a tu cuenta tanto en la app como en la web.</p><p>Si querés continuar, confirmá la eliminación.</p><Notice>En este prototipo solo se eliminan los datos ficticios locales. Podés volver a crear la cuenta o restaurarla desde DEV.</Notice></div><div className="profile-bottom-actions"><button type="button" className="primary" onClick={onDelete}>Eliminar cuenta</button><button className="secondary" type="button" onClick={()=>onNavigate('main')}>Cancelar</button></div></div>:<form className={'profile-form'+(['email','delete','newsletter'].includes(page)?' profile-fill':'')} onSubmit={submit}>
      {page==='edit'&&<>
        <Notice><strong>Esta información se utiliza para autocompletar los trámites y solicitudes que inicies en la aplicación.</strong></Notice>
        <div className="profile-fields">
          <Field label="DNI"><input readOnly value={DEMO.dni}/></Field>
          <Dropdown label="Sexo que figura en el DNI" value="Masculino" options={[{value:"Masculino",label:"Masculino"}]} onChange={()=>{}} disabled/>
          <Field label="Nombre"><div className="profile-validated"><input readOnly value={DEMO.firstName}/><Pic name="check"/></div></Field>
          <Field label="Apellido"><div className="profile-validated"><input readOnly value={DEMO.lastName}/><Pic name="check"/></div></Field>
          <Field label="Fecha de nacimiento"><input readOnly value="01/01/1990"/></Field>
          <Field label="CUIT/CUIL"><div className="profile-cuil"><Dropdown compact label="Prefijo CUIT/CUIL" value={draft.cuilPrefix} options={['20','23','24','27','30','33','34'].map(x=>({value:x,label:x}))} onChange={v=>change('cuilPrefix',v)}/><span>-</span><input aria-label="DNI" readOnly value={DEMO.dni}/><span>-</span><input aria-label="Dígito verificador" inputMode="numeric" maxLength={1} value={draft.cuilEnd} onChange={e=>change('cuilEnd',e.target.value.replace(/\D/g,''))}/></div><span className="profile-help">Si no sabés tu CUIL podés buscarlo <button type="button" className="text-button" onClick={()=>setToast('Consulta de CUIL no conectada en el prototipo.')}>acá</button></span></Field>
        </div>
        <Notice><strong>Ingresá tu domicilio actual,</strong> aunque no coincida con el que figura en tu DNI.</Notice>
        <div className="profile-fields">
          <Field label="Provincia"><input value="Buenos Aires" readOnly/></Field>
          <Dropdown label="Distrito" value={draft.district} options={districts.map(x=>({value:x,label:x}))} onChange={v=>setDraft(d=>({...d,district:v,locality:v==='Lomas de Zamora'?'Lomas de Zamora':''}))}/>
          {draft.district==='Lomas de Zamora'?<Dropdown label="Localidad" value={draft.locality} options={localities.map(x=>({value:x,label:x}))} onChange={v=>change('locality',v)}/>:<Field label="Localidad"><input value={draft.locality} onChange={e=>change('locality',e.target.value)} placeholder="Ingresar localidad de prueba"/></Field>}
          {input('street','Calle')}{input('number','Altura','',true)}{input('floor','Piso (opcional)')}{input('apartment','Departamento (opcional)')}
        </div>
        <h3 className="profile-social-title">Redes Sociales (opcionales)</h3><div className="profile-fields">{input('facebook','Facebook','Completar')}{input('instagram','Instagram','Completar')}</div>
        <button type="submit" className="primary" disabled={!dirty||!required}>Guardar cambios</button><Notice icon="lock">Tus datos de prueba se guardan únicamente en este dispositivo. No ingreses información personal real.</Notice>
      </>}
      {page==='password'&&<>
        <Password label="Contraseña actual" value={current} onChange={setCurrent} placeholder="Ingresar contraseña actual"/>
        <Password label="Nueva contraseña" value={password} onChange={setPassword} placeholder="Ingresar nueva contraseña"/>
        <PasswordStrength checks={checks} requirements={requirements}/>
        <Password label="Confirmar nueva contraseña" value={confirm} onChange={setConfirm} error={confirm&&confirm!==password?'Las contraseñas no coinciden.':undefined} placeholder="Ingresar nuevamente la contraseña"/>
        {confirm&&confirm!==password&&<Notice error>Las contraseñas no coinciden.</Notice>}
        <Notice>Simulación: la contraseña de acceso sigue siendo {DEMO.password}. No se guardan contraseñas nuevas.</Notice>
        {error&&<Notice error>{error}</Notice>}<button type="submit" className="primary" disabled={!current||!checks.every(Boolean)||password!==confirm}>Cambiar contraseña</button>
      </>}
      {page==='email'&&<><div className="profile-copy"><p>Ingresá tu nuevo correo electrónico y confirmá el cambio con el código que te enviaremos.</p><p>La actualización se aplicará tanto en la app como en la web de Comunidad Lomas.</p></div><Field label="Correo electrónico" error={error||undefined}><input aria-invalid={!!error} type="email" autoComplete="off" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Ingresar nuevo correo electrónico"/></Field>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary profile-bottom" disabled={!email.trim()}>Verificar correo</button></>}
      {page==='verify'&&<><Notice><strong>Recordá verificar tu correo electrónico</strong><br/>para activar todas las funcionalidades.</Notice><p>Ingresá el código que te enviamos al correo electrónico.</p><Notice>Código de prueba: <strong>1234</strong>. Correo: {email}</Notice><VerificationCode length={4} label="Código de verificación de cuatro dígitos" value={code} error={!!error} onChange={v=>{setCode(v);setError('')}}/><p className="profile-timer">Podés solicitar un nuevo código en 00:{String(seconds).padStart(2,'0')}</p><button type="button" className="text-button profile-resend" disabled={seconds>0} onClick={()=>{setSeconds(30);setCode('');setError('');setToast('Código de prueba reenviado.')}}>Reenviar código</button>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary" disabled={code.length!==4}>Validar</button></>}
      {page==='delete'&&<><div className="profile-copy"><p>Si eliminás tu cuenta, perderás el acceso a tu perfil, a tu información y a los servicios digitales de Comunidad Lomas (trámites, inscripciones, reservas y programas), tanto desde la aplicación como desde la web.</p><p>Si querés volver a utilizar estos servicios, deberás crear una nueva cuenta.</p><p>Para continuar, ingresá tu contraseña.</p></div><Password label="Contraseña" value={current} onChange={setCurrent} placeholder="Ingresar contraseña"/>{error&&<Notice error>{error}</Notice>}<button type="submit" className="primary profile-bottom" disabled={!current}>Eliminar cuenta</button></>}
      {page==='newsletter'&&<><div className="profile-copy"><p>{data.newsletter?'Elegí los temas sobre los que te gustaría recibir información. Podés seleccionar más de una opción.':'Contanos cuáles son los temas que más te interesan y sobre los que te gustaría recibir información. Podés seleccionar más de una opción.'}</p></div><div className="newsletter-topics">{topics.map(t=><label className="check" key={t}><input type="checkbox" checked={chosen.includes(t)} onChange={e=>setChosen(prev=>e.target.checked?[...prev,t]:prev.filter(x=>x!==t))}/><span>{t}</span></label>)}</div>{!data.newsletter&&<Field label="¿Qué temáticas crees que faltarían tratar?"><input placeholder="Ingresá temáticas" value={suggestion} onChange={e=>setSuggestion(e.target.value)} maxLength={200}/></Field>}<div className="profile-bottom-actions newsletter-actions"><button type="submit" className="primary" disabled={!chosen.length||(data.newsletter&&!newsletterDirty)}>{data.newsletter?'Guardar cambios':'Suscribirme'}</button>{data.newsletter&&<button className="secondary" type="button" onClick={()=>onNavigate('newsletter-cancel')}>Cancelar suscripción</button>}</div></>}
    </form>}
    {!isMain&&page!=='terms'&&page!=='confirm-delete'&&page!=='newsletter-success'&&page!=='newsletter-cancel'&&<button className="text-button profile-back" type="button" onClick={()=>onNavigate('main')}>Volver a mi perfil</button>}
    {toast&&<div className="profile-snack" role="status">{toast}</div>}
  </main>
}
