import {MaterialIcon} from './MaterialIcon'
import { useEffect, useRef, useState } from 'react'
import {SheetHandle} from './SheetHandle'
import {releaseNotes} from '../services/releaseNotes'
import { DEMO } from '../services/demoAuth'
import { viewportReport } from '../services/viewport'
import type { useBuild } from '../hooks/useBuild'
import { sendTestNotification } from '../services/testNotification'
import { checkAppIcons, type IconReport } from '../services/iconUpdate'
export function DevTools({open,onClose,buildInfo,onDemo,onFirst,onRegister,onLogin,onReset,onHome}: {open:boolean;onClose:()=>void;buildInfo:ReturnType<typeof useBuild>;onDemo:()=>void;onFirst:()=>void;onRegister:()=>void;onLogin:()=>void;onReset:()=>void;onHome:()=>void}) {
  const {build,status,check,reload} = buildInfo
  const [expanded,setExpanded]=useState(true)
  const [detailsOpen,setDetailsOpen]=useState(false)
  useEffect(()=>{if(open){setExpanded(true);setDetailsOpen(false)}},[open])
  const dialogRef=useRef<HTMLElement>(null)
  const closeRef=useRef(onClose)
  closeRef.current=onClose
  useEffect(()=>{
    if(!open)return
    const dialog=dialogRef.current
    dialog?.focus({preventScroll:true})
    function handle(e:KeyboardEvent){
      if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeRef.current();return}
      if(e.key!=='Tab'||!dialog)return
      const buttons=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]'))
      const first=buttons[0],last=buttons[buttons.length-1]
      if(!first||!last){e.preventDefault();return}
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    window.addEventListener('keydown',handle,true)
    return()=>window.removeEventListener('keydown',handle,true)
  },[open])
  const [layoutReport,setLayoutReport]=useState('')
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
    try{await sendTestNotification();setNotificationStatus('Notificación de prueba generada. Revisá las notificaciones del dispositivo.');onClose()}
    catch(error){setNotificationStatus(error instanceof Error?error.message:'No se pudo generar la notificación.')}
    finally{setNotificationBusy(false)}
  }
  const action = (fn:()=>void) => {onClose();fn()}
  return <>
    {open && <div className="dev-overlay" onClick={()=>onClose()}>
      <section ref={dialogRef} tabIndex={-1} className={'dev-sheet'+(expanded?'':' is-compact')} role="dialog" aria-modal="true" aria-label="Herramientas DEV" onClick={e=>e.stopPropagation()}>
        <SheetHandle onClose={onClose} onExpand={()=>setExpanded(v=>!v)} label="Ajustar altura de herramientas DEV"/>
        <div className="dev-head"><div><strong>Herramientas DEV</strong><small>Entorno de prueba · {build}</small></div><button className="text-button" onClick={()=>onClose()} aria-label="Cerrar"><MaterialIcon name="close"/></button></div>
        <div className="dev-credentials" aria-label="Credenciales de prueba"><span>DNI <b>{DEMO.dni}</b></span><span>Contraseña <b>{DEMO.password}</b></span><span>Código <b>{DEMO.code}</b></span></div>
        <button type="button" className="dev-detail-toggle" aria-expanded={detailsOpen} aria-controls="dev-release-details" onClick={()=>{setDetailsOpen(v=>!v);if(!expanded)setExpanded(true)}}><span>{detailsOpen?'Ocultar detalle':'Mostrar detalle'}</span><MaterialIcon name="expand_more" className={'dev-detail-chevron'+(detailsOpen?' expanded':'')}/></button>
        <div className="dev-scroll">
        {detailsOpen&&<section className="dev-release-details" id="dev-release-details" aria-label="Detalle de implementación"><h3>Detalle de implementación · {build}</h3>{releaseNotes.map(item=><div className="dev-release-item" key={item.title}><strong>{item.title}</strong><p>{item.description}</p></div>)}</section>}
        <div className="dev-actions">
          <button onClick={()=>action(onDemo)}>Ingresar como usuario de prueba <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onFirst)}>Simular primer ingreso <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onRegister)}>Simular nuevo registro <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onLogin)}>Cerrar sesión / Login <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onHome)}>Ir al Home de prueba <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onReset)}>Restablecer aplicación <MaterialIcon name="chevron_right"/></button>
          <button type="button" onClick={()=>setLayoutReport(JSON.stringify(viewportReport(),null,2))}>Diagnóstico de pantalla <MaterialIcon name="chevron_right"/></button>
          <button type="button" disabled={iconBusy} onClick={()=>void checkIcons()}>{iconBusy?'Comprobando iconos…':'Buscar actualización del icono'} <MaterialIcon name="chevron_right"/></button>
          <button type="button" onClick={()=>{try{const key='lomas.demo.reports';const old=JSON.parse(localStorage.getItem(key)||'[]');const next=[...(Array.isArray(old)?old:[]),{id:String(Date.now()),status:'registered'}];localStorage.setItem(key,JSON.stringify(next));onClose();window.dispatchEvent(new Event('lomas:demo-report'))}catch{setNotificationStatus('No se pudo crear el reporte de prueba.')}}}>Simular reporte vecinal <MaterialIcon name="chevron_right"/></button>
          <button type="button" disabled={notificationBusy} onClick={()=>void testNotification()}>{notificationBusy?'Generando notificación…':'Simular notificación push'} <MaterialIcon name="chevron_right"/></button>
        </div>
        {layoutReport&&<section aria-label="Diagnóstico de pantalla"><pre className="dev-layout-report">{layoutReport}</pre><button type="button" className="secondary" onClick={()=>{void navigator.clipboard?.writeText(layoutReport).catch(()=>{})}}>Copiar diagnóstico</button></section>}
        {iconBusy&&<p className="dev-notification-status" role="status">Consultando el manifest y los PNG sin usar la caché habitual…</p>}
        {iconError&&<p className="dev-notification-status" role="alert">{iconError}</p>}
        {iconReport&&<section className="dev-icon-report" aria-label="Diagnóstico del icono">
          <div role="status"><strong>{iconReport.valid?'Iconos publicados y accesibles':'Revisá los recursos del icono'}</strong><p>{iconReport.valid?'Las imágenes publicadas son válidas. Falta que Chrome actualice el icono instalado.':'No se pudieron validar todos los recursos necesarios.'}</p></div>
          <div className="dev-icon-report-list">{iconReport.icons.map((icon,i)=><div className="dev-icon-report-row" key={i}>{icon.ok?<img src={icon.preview} width={40} height={40} alt=""/>:<span className="dev-icon-error"><MaterialIcon name="warning"/></span>}<div><b>{icon.purpose} · {icon.sizes}</b><small>{icon.filename}</small><small>{icon.ok?'PNG válido · '+icon.width+' × '+icon.height+' px':icon.error}</small></div></div>)}</div>
          <p>{iconReport.worker}</p>
          <p>Android controla la actualización del WebAPK. Esta prueba no puede confirmar qué icono usa el launcher ni forzar su reemplazo.</p>
          {iconReport.valid&&<button type="button" className="secondary" onClick={()=>void reload()}>Recargar para detectar el icono</button>}
          <small>Después de recargar, cerrá la app y volvé a abrirla desde el icono. No hace falta borrar datos.</small>
        </section>}
        {notificationStatus&&<p className="dev-notification-status" role="status">{notificationStatus}</p>}
        </div>
        <div className="dev-update-panel">
        <button className="primary" disabled={status==='checking'} onClick={status==='available'?reload:check}>{status==='available'?'Actualizar aplicación':'Buscar actualización'}</button>
        <small role="status">{{idle:'Comprobación automática activa.',checking:'Comprobando…',current:'Estás en la última versión.',available:'Nueva versión disponible.',error:'No se pudo comprobar la versión.',local:'Desarrollo local.'}[status]}</small>
        </div>
      </section>
    </div>}
  </>
}
