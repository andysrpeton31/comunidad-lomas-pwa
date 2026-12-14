import {useRef,useEffect,type PointerEvent} from 'react'
import {resolveSheetDrag} from '../services/sheetMotion'

/** One interactive grip for every bottom sheet. Only the grip captures vertical gestures. */
export function SheetHandle({onClose,label='Ajustar altura del drawer'}:{onClose:()=>void;label?:string}){
 const grip=useRef<HTMLButtonElement>(null)
 const drag=useRef<{y:number;id:number;height:number;compact:number;max:number}|null>(null)
 const baseline=useRef<number|null>(null)
 const timer=useRef<number|undefined>(undefined)
 const closeRef=useRef(onClose);closeRef.current=onClose
 function sheet(){return grip.current?.closest<HTMLElement>('dialog,.dev-sheet,.home-sheet')??null}
 function overlay(el:HTMLElement){return el.closest<HTMLElement>('.dev-overlay,.home-overlay')}
 function maxHeight(){return Math.floor((window.visualViewport?.height||window.innerHeight)*.92)}
 function shade(el:HTMLElement,value:number){const opacity=String(Math.max(0,Math.min(.48,value)));el.style.setProperty('--sheet-shade',opacity);overlay(el)?.style.setProperty('--sheet-shade',opacity)}
 function clear(el:HTMLElement){el.classList.remove('shared-sheet-moving');el.style.removeProperty('transform');el.style.removeProperty('--sheet-shade');overlay(el)?.style.removeProperty('--sheet-shade')}
 function natural(el:HTMLElement){if(baseline.current===null)baseline.current=el.getBoundingClientRect().height;return Math.min(baseline.current,maxHeight())}
 function settle(el:HTMLElement,height:number){el.classList.remove('shared-sheet-moving');el.style.height=height+'px';el.style.transform='translateY(0px)';shade(el,.48)}
 function toggle(direction?:'up'|'down'){const el=sheet();if(!el)return;const compact=natural(el),max=maxHeight(),h=el.getBoundingClientRect().height;if(direction==='down'&&h<=compact+3){dismiss(el);return}settle(el,direction==='up'?max:direction==='down'?compact:h>compact+3?compact:max)}
 function dismiss(el:HTMLElement){el.classList.remove('shared-sheet-moving');el.classList.add('shared-sheet-dismiss');el.style.transform='translateY(100%)';shade(el,0);window.clearTimeout(timer.current);timer.current=window.setTimeout(()=>closeRef.current(),window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:180)}
 useEffect(()=>()=>window.clearTimeout(timer.current),[])
 function down(e:PointerEvent<HTMLButtonElement>){const el=sheet();if(!el||!e.isPrimary||e.button!==0||el.classList.contains('shared-sheet-dismiss'))return;e.preventDefault();const h=el.getBoundingClientRect().height;drag.current={y:e.clientY,id:e.pointerId,height:h,compact:natural(el),max:maxHeight()};el.classList.add('shared-sheet-moving');e.currentTarget.setPointerCapture(e.pointerId)}
 function move(e:PointerEvent<HTMLButtonElement>){const d=drag.current,el=sheet();if(!d||!el||d.id!==e.pointerId)return;const target=Math.min(d.max,d.height+d.y-e.clientY),visible=Math.max(0,target),height=Math.max(d.compact,visible),offset=Math.max(0,d.compact-visible);el.style.height=height+'px';el.style.transform='translateY('+offset+'px)';shade(el,.48*Math.min(1,visible/Math.max(1,d.compact)))}
 function end(e:PointerEvent<HTMLButtonElement>){const d=drag.current,el=sheet();if(!d||!el||d.id!==e.pointerId)return;drag.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(Math.abs(e.clientY-d.y)<5){clear(el);toggle();return}const target=Math.max(0,Math.min(d.max,d.height+d.y-e.clientY));const next=resolveSheetDrag(d.height,target,d.compact,d.max);if(next==='dismiss')dismiss(el);else settle(el,next==='expanded'?d.max:d.compact)}
 function cancel(){const d=drag.current,el=sheet();if(!d||!el)return;drag.current=null;settle(el,d.height)}
 return <button ref={grip} type="button" className="kit-sheet-grabber" aria-label={label} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} onClick={e=>{if(e.detail===0)toggle()}} onKeyDown={e=>{if(['ArrowDown','ArrowUp','Escape'].includes(e.key)){e.preventDefault();e.stopPropagation();const el=sheet();if(e.key==='Escape'&&el)dismiss(el);else toggle(e.key==='ArrowUp'?'up':'down')}}}><span aria-hidden="true"/></button>
}
