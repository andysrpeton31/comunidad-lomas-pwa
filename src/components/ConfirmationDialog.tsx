import {useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {SheetHandle} from './SheetHandle'
import {MaterialIcon} from './MaterialIcon'
import '../styles/confirmation.css'

/** Shared confirmation. Dismissal never executes the action; safe choice receives initial focus. */
export function ConfirmationDialog({title,label,children,confirmLabel,cancelLabel,onConfirm,onClose,tone='danger',icon='warning'}:{title:string;label?:string;children:ReactNode;confirmLabel:string;cancelLabel:string;onConfirm:()=>void;onClose:()=>void;tone?:'danger'|'neutral';icon?:string}){
 const ref=useRef<HTMLDialogElement>(null)
 const safe=useRef<HTMLButtonElement>(null)
 const [error,setError]=useState('')
 const [expanded,setExpanded]=useState(false)
 const busy=useRef(false)
 useLayoutEffect(()=>{
  const el=ref.current
  if(!el)return
  const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
  el.showModal()
  safe.current?.focus({preventScroll:true})
  return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus({preventScroll:true})}
 },[])
 function confirm(){
  if(busy.current)return
  busy.current=true
  try{onConfirm()}catch{setError('No pudimos completar la acción. Intentá nuevamente.');busy.current=false}
 }
 return createPortal(<dialog className={'confirmation-dialog confirmation-'+tone+(expanded?' is-expanded':'')} ref={ref} aria-label={label??title} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}>
  <SheetHandle onClose={onClose} onExpand={()=>setExpanded(v=>!v)}/>
  <div className="confirmation-heading"><div className="confirmation-icon"><MaterialIcon name={icon} size={32} aria-hidden="true"/></div><h2>{title}</h2></div>
  <div className="confirmation-copy">{children}{error&&<p role="alert" className="confirmation-error">{error}</p>}</div>
  <div className="confirmation-actions"><button className="primary" ref={safe} data-safe-focus type="button" onClick={onClose}>{cancelLabel}</button><button className={'secondary'+(tone==='danger'?' confirmation-danger-button':'')} type="button" onClick={confirm}>{confirmLabel}</button></div>
 </dialog>,document.body)
}

export function DiscardManagementDialog({onClose,onConfirm}:{onClose:()=>void;onConfirm:()=>void}){
 return <ConfirmationDialog title="¿Cancelar esta gestión?" label="Cancelar gestión" confirmLabel="Confirmar cancelación" cancelLabel="Continuar gestión" onClose={onClose} onConfirm={onConfirm}><p>Si cancelás ahora, se perderán los datos que completaste y no se registrará la gestión.</p><p>Podés continuar y revisar los datos antes de enviarla.</p></ConfirmationDialog>
}
