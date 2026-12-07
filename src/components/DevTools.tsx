import { useState } from 'react'
import { DEMO } from '../services/demoAuth'
import { useBuild } from '../hooks/useBuild'
import { sendTestNotification } from '../services/testNotification'
import { checkAppIcons, type IconReport } from '../services/iconUpdate'
export function DevTools({onDemo,onFirst,onRegister,onLogin,onReset,onHome}: {onDemo:()=>void;onFirst:()=>void;onRegister:()=>void;onLogin:()=>void;onReset:()=>void;onHome:()=>void}) {
  const [open,setOpen] = useState(false)
  const {build,status,check,reload} = useBuild()
  const [iconBusy,setIconBusy]=useState(false)
  const [iconReport,setIconReport]=useState<IconReport|null>(null)
  const [iconError,setIconError]=useState('')
  async function checkIcons(){
    if(iconBusy)return
    setIconBusy(true);setIconReport(null);setIconError('')
    try{setIconReport(await checkAppIcons())}
    catch(error){setIconError(error instanceof Error?error.message:'No se pudo consultar el icono.')}
    finally{setIconBusy(false)}
  }
  const [notificationBusy,setNotificationBusy]=useState(false)
  const [notificationStatus,setNotificationStatus]=useState('')
  async function testNotification(){
    if(notificationBusy)return
    setNotificationBusy(true);setNotificationStatus('Solicitando notificación…')
    try{await sendTestNotification();setNotificationStatus('Notificación de prueba generada. Revisá las notificaciones del dispositivo.');setOpen(false)}
    catch(error){setNotificationStatus(error instanceof Error?error.message:'No se pudo generar la notificación.')}
    finally{setNotificationBusy(false)}
  }
  const action = (fn:()=>void) => {setOpen(false);fn()}
  return <>
    <button className="dev-chip" type="button" aria-label="Abrir herramientas de desarrollo" onClick={()=>setOpen(v=>!v)}>DEV · {build}{status==='available'?' ●':''}</button>
    {open && <div className="dev-overlay" onClick={()=>setOpen(false)}>
      <section className="dev-sheet" role="dialog" aria-modal="true" aria-label="Herramientas DEV" onClick={e=>e.stopPropagation()}>
        <div className="dev-head"><div><strong>Herramientas DEV</strong><small>Entorno de prueba · {build}</small></div><button className="text-button" onClick={()=>setOpen(false)} aria-label="Cerrar">✕</button></div>
        <p className="dev-notice">Solo datos ficticios. Esta aplicación no valida identidades ni envía correos reales.</p>
        <div className="dev-credentials"><span>DNI <b>{DEMO.dni}</b></span><span>Contraseña <b>{DEMO.password}</b></span><span>Código <b>{DEMO.code}</b></span></div>
        <div className="dev-actions">
          <button onClick={()=>action(onDemo)}>Ingresar como usuario de prueba <span>›</span></button>
          <button onClick={()=>action(onFirst)}>Simular primer ingreso <span>›</span></button>
          <button onClick={()=>action(onRegister)}>Simular nuevo registro <span>›</span></button>
          <button onClick={()=>action(onLogin)}>Cerrar sesión / Login <span>›</span></button>
          <button onClick={()=>action(onHome)}>Ir al Home de prueba <span>›</span></button>
          <button onClick={()=>action(onReset)}>Restablecer aplicación <span>›</span></button>
          <button type="button" disabled={iconBusy} onClick={()=>void checkIcons()}>{iconBusy?'Comprobando iconos…':'Buscar actualización del icono'} <span>›</span></button>
          <button type="button" disabled={notificationBusy} onClick={()=>void testNotification()}>{notificationBusy?'Generando notificación…':'Simular notificación push'} <span>›</span></button>
        </div>
        {iconBusy&&<p className="dev-notification-status" role="status">Consultando el manifest y los PNG sin usar la caché habitual…</p>}
        {iconError&&<p className="dev-notification-status" role="alert">{iconError}</p>}
        {iconReport&&<section className="dev-icon-report" aria-label="Diagnóstico del icono">
          <div role="status"><strong>{iconReport.valid?'Iconos publicados y accesibles':'Revisá los recursos del icono'}</strong><p>{iconReport.valid?'Las imágenes publicadas son válidas. Falta que Chrome actualice el icono instalado.':'No se pudieron validar todos los recursos necesarios.'}</p></div>
          <div className="dev-icon-report-list">{iconReport.icons.map((icon,i)=><div className="dev-icon-report-row" key={i}>{icon.ok?<img src={icon.preview} width={40} height={40} alt=""/>:<span className="dev-icon-error" aria-hidden="true">!</span>}<div><b>{icon.purpose} · {icon.sizes}</b><small>{icon.filename}</small><small>{icon.ok?'PNG válido · '+icon.width+' × '+icon.height+' px':icon.error}</small></div></div>)}</div>
          <p>{iconReport.worker}</p>
          <p>Android controla la actualización del WebAPK. Esta prueba no puede confirmar qué icono usa el launcher ni forzar su reemplazo.</p>
          {iconReport.valid&&<button type="button" className="secondary" onClick={()=>void reload()}>Recargar para detectar el icono</button>}
          <small>Después de recargar, cerrá la app y volvé a abrirla desde el icono. No hace falta borrar datos.</small>
        </section>}
        {notificationStatus&&<p className="dev-notification-status" role="status">{notificationStatus}</p>}
        <button className="primary" onClick={status==='available'?reload:check}>{status==='available'?'Actualizar aplicación':'Buscar actualización'}</button>
        <small role="status">{{idle:'Comprobación automática activa.',checking:'Comprobando…',current:'Estás en la última versión.',available:'Nueva versión disponible.',error:'No se pudo comprobar la versión.',local:'Desarrollo local.'}[status]}</small>
      </section>
    </div>}
  </>
}
