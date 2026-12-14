import {useRef,useEffect,type PointerEvent} from 'react'

/** Content determines sheet height. The grip only moves the sheet, never resizes it. */
export function SheetHandle({onClose,label='Ajustar altura del drawer'}:{onClose:()=>void;label?:string}){
 const grip=useRef<HTMLButtonElement>(null)
 const drag=useRef<{y:number;id:number;height:number}|null>(null)
 const timer=useRef<number|undefined>(undefined)
 const closeRef=useRef(onClose);closeRef.current=onClose
 function sheet(){return grip.current?.closest<HTMLElement>('dialog,.dev-sheet,.home-sheet')??null}
 function overlay(el:HTMLElement){return el.closest<HTMLElement>('.dev-overlay,.home-overlay')}
 function shade(el:HTMLElement,value:number){const opacity=String(Math.max(0,Math.min(.48,value)));el.style.setProperty('--sheet-shade',opacity);overlay(el)?.style.setProperty('--sheet-shade',opacity)}
 function position(el:HTMLElement,offset:number){el.style.transform='translateY('+offset+'px)'}
 function settle(el:HTMLElement){el.classList.remove('shared-sheet-moving');position(el,0);shade(el,.48)}
 function dismiss(el:HTMLElement){
  if(el.classList.contains('shared-sheet-dismiss'))return
  el.classList.add('shared-sheet-interacted','shared-sheet-dismiss')
  el.classList.remove('shared-sheet-moving')
  el.style.transform='translateY(100%)';shade(el,0)
  window.clearTimeout(timer.current)
  timer.current=window.setTimeout(()=>closeRef.current(),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)
 }
 useEffect(()=>()=>window.clearTimeout(timer.current),[])
 function down(e:PointerEvent<HTMLButtonElement>){
  const el=sheet();if(!el||!e.isPrimary||e.button!==0||el.classList.contains('shared-sheet-dismiss'))return
  e.preventDefault()
  drag.current={y:e.clientY,id:e.pointerId,height:el.getBoundingClientRect().height}
  el.classList.add('shared-sheet-interacted','shared-sheet-moving')
  position(el,0)
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:PointerEvent<HTMLButtonElement>){
  const d=drag.current,el=sheet();if(!d||!el||d.id!==e.pointerId)return
  const delta=e.clientY-d.y
  // A tiny elastic displacement upward, with no height change or expanded state.
  const offset=delta<0?-12*(1-Math.exp(delta/48)):Math.min(d.height,delta)
  position(el,offset);shade(el,.48*(1-Math.max(0,offset)/Math.max(1,d.height)))
 }
 function end(e:PointerEvent<HTMLButtonElement>){
  const d=drag.current,el=sheet();if(!d||!el||d.id!==e.pointerId)return
  drag.current=null
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  if(e.clientY-d.y>=Math.min(80,d.height*.32))dismiss(el);else settle(el)
 }
 function cancel(){const d=drag.current,el=sheet();if(!d||!el)return;drag.current=null;settle(el)}
 return <button ref={grip} type="button" className="kit-sheet-grabber" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} onClick={e=>{if(e.detail===0){const el=sheet();if(el)dismiss(el)}}} onKeyDown={e=>{if(['ArrowDown','ArrowUp','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();const el=sheet();if(el&&e.key!=='ArrowUp')dismiss(el)}}}><span aria-hidden="true"/></button>
}
