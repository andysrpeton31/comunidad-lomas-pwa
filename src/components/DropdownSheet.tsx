import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type KeyboardEvent as ReactKeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { resolveSheetDrag, sheetBounds, type SheetSnap } from '../services/sheetMotion'

export type DropdownOption={value:string;label:string;disabled?:boolean}
type Props={id:string;label:string;value:string;options:DropdownOption[];onDismiss:()=>void;onPick:(v:string)=>void}
function viewportHeight(){return Math.round(window.visualViewport?.height||window.innerHeight)}
export function DropdownSheet({id,label,value,options,onDismiss,onPick}:Props){
  const dialog=useRef<HTMLDialogElement>(null)
  const list=useRef<HTMLDivElement>(null)
  const [viewport,setViewport]=useState(viewportHeight)
  const [snap,setSnap]=useState<SheetSnap>('compact')
  const [dragHeight,setDragHeight]=useState<number|null>(null)
  const [closing,setClosing]=useState(false)
  const drag=useRef<{pointerId:number;y:number;height:number}|null>(null)
  const result=useRef<{value?:string}|null>(null)
  const callback=useRef({onDismiss,onPick})
  callback.current={onDismiss,onPick}
  const {compact,max}=sheetBounds(viewport,options.length)
  const height=dragHeight??(snap==='expanded'?max:compact)
  useLayoutEffect(()=>{
    const el=dialog.current
    if(!el)return
    const previous=document.activeElement instanceof HTMLElement?document.activeElement:null
    const oldOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    el.showModal()
    const target=list.current?.querySelector<HTMLElement>('[aria-checked="true"]:not([disabled])')??list.current?.querySelector<HTMLElement>('button:not([disabled])')
    if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest'})}
    else el.focus({preventScroll:true})
    return()=>{if(el.open)el.close();document.body.style.overflow=oldOverflow;if(previous?.isConnected)previous.focus({preventScroll:true})}
  },[])
  useEffect(()=>{
    const update=()=>setViewport(viewportHeight())
    window.addEventListener('resize',update)
    window.visualViewport?.addEventListener('resize',update)
    return()=>{window.removeEventListener('resize',update);window.visualViewport?.removeEventListener('resize',update)}
  },[])
  function dismiss(picked?:string){
    if(result.current)return
    result.current=picked===undefined?{}:{value:picked}
    drag.current=null
    setDragHeight(null)
    setClosing(true)
  }
  useEffect(()=>{
    if(!closing)return
    const t=window.setTimeout(()=>{
      const picked=result.current?.value
      if(picked!==undefined)callback.current.onPick(picked)
      else callback.current.onDismiss()
    },window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)
    return()=>window.clearTimeout(t)
  },[closing])
  function pointerDown(e:ReactPointerEvent<HTMLButtonElement>){
    if(closing||!e.isPrimary||e.button!==0)return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current={pointerId:e.pointerId,y:e.clientY,height}
    setDragHeight(height)
  }
  function pointerMove(e:ReactPointerEvent<HTMLButtonElement>){
    const d=drag.current
    if(!d||d.pointerId!==e.pointerId)return
    setDragHeight(Math.max(64,Math.min(max,d.height+d.y-e.clientY)))
  }
  function pointerEnd(e:ReactPointerEvent<HTMLButtonElement>){
    const d=drag.current
    if(!d||d.pointerId!==e.pointerId)return
    const finalHeight=Math.max(64,Math.min(max,d.height+d.y-e.clientY))
    drag.current=null
    if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
    setDragHeight(null)
    if(Math.abs(e.clientY-d.y)<5){setSnap(s=>s==='compact'?'expanded':'compact');return}
    const next=resolveSheetDrag(d.height,finalHeight,compact,max)
    if(next==='dismiss')dismiss();else setSnap(next)
  }
  function pointerCancel(){drag.current=null;setDragHeight(null)}
  function keyDown(e:ReactKeyboardEvent<HTMLDialogElement>){
    e.stopPropagation()
    if(e.key==='Escape'){e.preventDefault();dismiss();return}
    if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return
    if(!(e.target instanceof HTMLElement)||!list.current?.contains(e.target))return
    const buttons=Array.from(list.current.querySelectorAll<HTMLButtonElement>('button:not([disabled])'))
    if(!buttons.length)return
    e.preventDefault()
    const index=buttons.indexOf(document.activeElement as HTMLButtonElement)
    const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,index+(e.key==='ArrowDown'?1:-1)))
    buttons[next].focus({preventScroll:true});buttons[next].scrollIntoView({block:'nearest'})
  }
  return createPortal(<dialog ref={dialog} id={id} className={'kit-sheet'+(closing?' is-closing':'')+(dragHeight!==null?' is-dragging':'')} style={{height:height+'px'}} aria-labelledby={id+'-title'} aria-modal="true" tabIndex={-1} onCancel={e=>{e.preventDefault();dismiss()}} onKeyDown={keyDown} onClick={e=>{
    e.stopPropagation()
    if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss()}
  }}>
    <button type="button" className="kit-sheet-grabber" aria-label={snap==='compact'?'Expandir selector':'Reducir selector'} aria-expanded={snap==='expanded'} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerEnd} onPointerCancel={pointerCancel} onLostPointerCapture={pointerCancel} onClick={e=>{if(e.detail===0&&!closing)setSnap(s=>s==='compact'?'expanded':'compact')}}><span aria-hidden="true"/></button>
    <header className="kit-sheet-header"><h2 id={id+'-title'}>{label}</h2><button className="kit-sheet-close" type="button" aria-label="Cerrar selector" onClick={()=>dismiss()}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header>
    <div className="kit-sheet-options" ref={list} role="radiogroup" aria-label={label}>{options.length?options.map(o=><button key={o.value} type="button" role="radio" aria-checked={o.value===value} disabled={o.disabled||closing} onClick={()=>dismiss(o.value)}><span>{o.label}</span>{o.value===value&&<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>}</button>):<p>No hay opciones disponibles.</p>}</div>
  </dialog>,document.body)
}
