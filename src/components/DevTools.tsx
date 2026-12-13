import {MaterialIcon} from './MaterialIcon'
import { useEffect, useRef, useState } from 'react'
import {SheetHandle} from './SheetHandle'
import {releaseNotes} from '../services/releaseNotes'
import { DEMO } from '../services/demoAuth'
import type { useBuild } from '../hooks/useBuild'
import { sendTestNotification } from '../services/testNotification'
export function DevTools({open,onClose,buildInfo,onFirst,onHome}: {open:boolean;onClose:()=>void;buildInfo:ReturnType<typeof useBuild>;onFirst:()=>void;onHome:()=>void}) {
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
          <button onClick={()=>action(onFirst)}>Simular primer ingreso <MaterialIcon name="chevron_right"/></button>
          <button onClick={()=>action(onHome)}>Ir al Home de prueba <MaterialIcon name="chevron_right"/></button>
          <button type="button" disabled={notificationBusy} onClick={()=>void testNotification()}>{notificationBusy?'Generando notificación…':'Simular notificación push'} <MaterialIcon name="chevron_right"/></button>
        </div>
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
