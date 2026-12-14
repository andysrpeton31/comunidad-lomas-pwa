import {theaterDateLabel} from '../screens/TheaterFlow'
import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {QRCodeSVG} from 'qrcode.react'
import {MaterialIcon} from './MaterialIcon'
import {DEMO} from '../services/demoAuth'
import {SheetHandle} from './SheetHandle'
import {ConfirmationDialog} from './ConfirmationDialog'
import type {TheaterBooking} from '../screens/TheaterFlow'

function TicketDialog({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el)return
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
  const oldOverflow=document.body.style.overflow
  document.body.style.overflow="hidden"
  el.showModal()
  el.querySelector<HTMLElement>('[data-safe-focus]')?.focus({preventScroll:true})
  return()=>{if(el.open)el.close();document.body.style.overflow=oldOverflow;if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector<HTMLElement>('.theater-open-tickets')?.focus({preventScroll:true})}
 },[])
 return createPortal(<dialog ref={ref} className="theater-ticket-dialog theater-ticket-sheet" aria-label={title} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)onClose()}}} onCancel={e=>{e.preventDefault();onClose()}}>
  <SheetHandle onClose={onClose}/>
  {children}
 </dialog>,document.body)
}

export function TheaterGuestCancellation({booking,index,onClose,onConfirm}:{booking:TheaterBooking;index:number;onClose:()=>void;onConfirm:()=>void}){
 const guest=booking.guestDetails?.[index]
 const name=guest?[guest.firstName,guest.lastName].join(' '):'Acompañante '+(index+1)
 return <ConfirmationDialog title="¿Cancelar esta entrada?" label="Cancelar entrada" confirmLabel="Sí, quiero cancelar la entrada" cancelLabel="Conservar entrada" onClose={onClose} onConfirm={onConfirm}>
  <p>Estás por cancelar la entrada de <strong>{name}</strong>{guest?<> (DNI {guest.dni})</>:null} para <strong>{booking.title}</strong>.</p>
  <p>Esta acción no se puede deshacer. Su código QR quedará inhabilitado. Tu entrada y las demás entradas vigentes no se modificarán.</p>
 </ConfirmationDialog>
}

export function TheaterTicketViewer({booking,onClose}:{booking:TheaterBooking;onClose:()=>void}){
 const entries=booking.status==='cancelled'?[]:[
  {slot:0,role:'Titular',name:DEMO.firstName+' '+DEMO.lastName,dni:DEMO.dni},
  ...Array.from({length:booking.guests},(_,index)=>({slot:index+1,role:'Acompañante '+(index+1),name:booking.guestDetails?.[index]?[booking.guestDetails[index].firstName,booking.guestDetails[index].lastName].join(' '):'Datos no disponibles',dni:booking.guestDetails?.[index]?.dni??'No disponible'})).filter(e=>!(booking.cancelledGuests??[]).includes(e.slot-1))
 ]
 const rail=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState(0)
 const settled=useRef(0)
 const requested=useRef<number|null>(null)
 const timeout=useRef<number|undefined>(undefined)
 function finishScroll(){
  const el=rail.current
  if(!el?.clientWidth)return
  const index=Math.max(0,Math.min(entries.length-1,Math.round(el.scrollLeft/el.clientWidth)))
  if(Math.abs(el.scrollLeft-index*el.clientWidth)>2)return
  window.clearTimeout(timeout.current)
  requested.current=null
  settled.current=index
  setActive(index)
 }
 function go(index:number){
  const el=rail.current
  if(!el?.clientWidth)return
  const next=Math.max(0,Math.min(entries.length-1,index))
  requested.current=next
  if(Math.abs(el.scrollLeft-next*el.clientWidth)<=1){finishScroll();return}
  el.scrollTo({left:next*el.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 function updateIndex(){
  window.clearTimeout(timeout.current)
  timeout.current=window.setTimeout(finishScroll,140)
 }
 useLayoutEffect(()=>{
  const el=rail.current
  if(!el)return
  const observer=new ResizeObserver(()=>{
   const target=requested.current??settled.current
   if(el.clientWidth&&Math.abs(el.scrollLeft-target*el.clientWidth)>2)el.scrollTo({left:target*el.clientWidth,behavior:'instant'})
  })
  el.addEventListener('scrollend',finishScroll)
  observer.observe(el)
  return()=>{observer.disconnect();el.removeEventListener('scrollend',finishScroll);window.clearTimeout(timeout.current)}
 },[entries.length])
 return <TicketDialog title="Mis entradas" onClose={onClose}>
  <header className="theater-ticket-header"><h2>Mis entradas</h2><button type="button" aria-label="Cerrar entradas" data-safe-focus onClick={onClose}><MaterialIcon name="close"/></button></header>
  <div className="theater-ticket-main">
   <div className="theater-ticket-intro"><h3>{booking.title}</h3><p>{theaterDateLabel(booking)} · {booking.time} h</p><p>Teatro Municipal</p></div>
   <p className="theater-ticket-instruction">Mostrá el código QR de cada entrada al ingresar.</p>
   {entries.length>0?<><div className="theater-ticket-counter" aria-live="polite">Entrada {active+1} de {entries.length}</div>
   <div className="theater-ticket-rail" ref={rail} onScroll={updateIndex} role="region" aria-label="Entradas vigentes" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go((requested.current??settled.current)+(e.key==='ArrowRight'?1:-1))}}}>
    {entries.map((entry,index)=><article key={entry.slot} className="theater-qr-slide" data-ticket-slot={entry.slot} aria-label={'Entrada '+(index+1)+' de '+entries.length}>
      <div className="theater-qr-card"><span className="theater-qr-role">{entry.role}</span><h3>{entry.name}</h3><p>DNI {entry.dni}</p><div className="theater-qr-image"><QRCodeSVG value={'LOMAS-DEMO:TEATRO:'+booking.id+':'+entry.slot} level="M" size={320} marginSize={4} bgColor="#FFFFFF" fgColor="#000000" title={'QR de prueba · '+entry.role} data-ticket-qr={entry.slot}/></div><span className="theater-qr-demo">ENTRADA DE PRUEBA · NO VÁLIDA</span></div>
    </article>)}
   </div>
   {entries.length>1&&<div className="theater-ticket-navigation"><button type="button" aria-label="Entrada anterior" disabled={active===0} onClick={()=>go((requested.current??settled.current)-1)}><MaterialIcon name="arrow_back"/></button><div className="theater-ticket-bars">{entries.map((entry,index)=><button type="button" key={entry.slot} aria-label={'Ir a entrada '+(index+1)} aria-current={index===active?'true':undefined} onClick={()=>go(index)}><span/></button>)}</div><button type="button" aria-label="Entrada siguiente" disabled={active===entries.length-1} onClick={()=>go((requested.current??settled.current)+1)}><MaterialIcon name="arrow_forward"/></button></div>}
   {entries.length>1&&<p className="theater-ticket-instruction">Deslizá hacia los costados para ver las demás entradas.</p>}</>:<p>No hay entradas vigentes.</p>}
  </div>
 </TicketDialog>
}
