import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {QRCodeSVG} from 'qrcode.react'
import {MaterialIcon} from './MaterialIcon'
import {DEMO} from '../services/demoAuth'
import type {TheaterBooking} from '../screens/TheaterFlow'

function TicketDialog({title,onClose,children,full=false}:{title:string;onClose:()=>void;children:ReactNode;full?:boolean}){
 const ref=useRef<HTMLDialogElement>(null)
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el)return
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
  el.showModal()
  el.querySelector<HTMLElement>('[data-safe-focus]')?.focus({preventScroll:true})
  return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus({preventScroll:true});else document.querySelector<HTMLElement>('.theater-open-tickets')?.focus({preventScroll:true})}
 },[])
 return createPortal(<dialog ref={ref} className={full?'theater-ticket-dialog theater-ticket-full':'theater-ticket-dialog theater-cancel-dialog'} aria-label={title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target!==e.currentTarget||full)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}>
  {children}
 </dialog>,document.body)
}

export function TheaterGuestCancellation({booking,index,onClose,onConfirm}:{booking:TheaterBooking;index:number;onClose:()=>void;onConfirm:()=>void}){
 const guest=booking.guestDetails?.[index]
 const name=guest?[guest.firstName,guest.lastName].join(' '):'Acompañante '+(index+1)
 return <TicketDialog title="Cancelar entrada" onClose={onClose}>
  <div className="theater-cancel-warning"><MaterialIcon name="warning" size={32}/></div>
  <h2>¿Cancelar esta entrada?</h2>
  <p>Estás por cancelar la entrada de <strong>{name}</strong>{guest?<> (DNI {guest.dni})</>:null} para <strong>{booking.title}</strong>.</p>
  <p>Esta acción no se puede deshacer. Su código QR quedará inhabilitado. Tu entrada y las demás entradas vigentes no se modificarán.</p>
  <div className="booking-actions"><button type="button" className="primary booking-danger-primary" onClick={onConfirm}>Confirmar cancelación</button><button type="button" className="secondary" data-safe-focus onClick={onClose}>Conservar entrada</button></div>
 </TicketDialog>
}

export function TheaterTicketViewer({booking,onClose}:{booking:TheaterBooking;onClose:()=>void}){
 const entries=booking.status==='cancelled'?[]:[
  {slot:0,role:'Titular',name:DEMO.firstName+' '+DEMO.lastName,dni:DEMO.dni},
  ...Array.from({length:booking.guests},(_,index)=>({slot:index+1,role:'Acompañante '+(index+1),name:booking.guestDetails?.[index]?[booking.guestDetails[index].firstName,booking.guestDetails[index].lastName].join(' '):'Datos no disponibles',dni:booking.guestDetails?.[index]?.dni??'No disponible'})).filter(e=>!(booking.cancelledGuests??[]).includes(e.slot-1))
 ]
 const rail=useRef<HTMLDivElement>(null)
 const [active,setActive]=useState(0)
 function go(index:number){const el=rail.current;if(!el)return;const next=Math.max(0,Math.min(entries.length-1,index));el.scrollTo({left:next*el.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});setActive(next)}
 function updateIndex(){const el=rail.current;if(el?.clientWidth)setActive(Math.min(entries.length-1,Math.max(0,Math.round(el.scrollLeft/el.clientWidth))))}
 useLayoutEffect(()=>{const el=rail.current;if(!el)return;const observer=new ResizeObserver(()=>{el.scrollTo({left:Math.max(0,Math.round(el.scrollLeft/el.clientWidth))*el.clientWidth,behavior:'instant'})});observer.observe(el);return()=>observer.disconnect()},[])
 return <TicketDialog title="Mis entradas" onClose={onClose} full>
  <header className="theater-ticket-header"><h2>Mis entradas</h2><button type="button" aria-label="Cerrar entradas" data-safe-focus onClick={onClose}><MaterialIcon name="close"/></button></header>
  <div className="theater-ticket-main">
   <div className="theater-ticket-intro"><h3>{booking.title}</h3><p>{booking.date} · {booking.time} h</p><p>Teatro Municipal</p></div>
   <p className="theater-ticket-instruction">Mostrá el código QR de cada entrada al ingresar.</p>
   {entries.length>0?<><div className="theater-ticket-counter" aria-live="polite">Entrada {active+1} de {entries.length}</div>
   <div className="theater-ticket-rail" ref={rail} onScroll={updateIndex} role="region" aria-label="Entradas vigentes" tabIndex={0} onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(active+(e.key==='ArrowRight'?1:-1))}}}>
    {entries.map((entry,index)=><article key={entry.slot} className="theater-qr-slide" data-ticket-slot={entry.slot} aria-label={'Entrada '+(index+1)+' de '+entries.length}>
      <div className="theater-qr-card"><span className="theater-qr-role">{entry.role}</span><h3>{entry.name}</h3><p>DNI {entry.dni}</p><div className="theater-qr-image"><QRCodeSVG value={'LOMAS-DEMO:TEATRO:'+booking.id+':'+entry.slot} level="M" size={320} marginSize={4} bgColor="#FFFFFF" fgColor="#000000" title={'QR de prueba · '+entry.role} data-ticket-qr={entry.slot}/></div><span className="theater-qr-demo">ENTRADA DE PRUEBA · NO VÁLIDA</span></div>
    </article>)}
   </div>
   {entries.length>1&&<div className="theater-ticket-navigation"><button type="button" aria-label="Entrada anterior" disabled={active===0} onClick={()=>go(active-1)}><MaterialIcon name="arrow_back"/></button><div className="theater-ticket-dots">{entries.map((entry,index)=><button type="button" key={entry.slot} aria-label={'Ir a entrada '+(index+1)} aria-current={index===active?'true':undefined} onClick={()=>go(index)}><span/></button>)}</div><button type="button" aria-label="Entrada siguiente" disabled={active===entries.length-1} onClick={()=>go(active+1)}><MaterialIcon name="arrow_forward"/></button></div>}
   {entries.length>1&&<p className="theater-ticket-instruction">Deslizá hacia los costados para ver las demás entradas.</p>}</>:<p>No hay entradas vigentes.</p>}
  </div>
 </TicketDialog>
}
