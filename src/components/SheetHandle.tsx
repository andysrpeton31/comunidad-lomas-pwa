import {useRef,type PointerEvent} from 'react'
export function SheetHandle({onClose,onExpand,label='Ajustar altura del drawer'}:{onClose:()=>void;onExpand:()=>void;label?:string}){
 const start=useRef<{y:number;id:number}|null>(null)
 function down(e:PointerEvent<HTMLButtonElement>){if(!e.isPrimary||e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);start.current={y:e.clientY,id:e.pointerId}}
 function end(e:PointerEvent<HTMLButtonElement>){const s=start.current;if(!s||s.id!==e.pointerId)return;start.current=null;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);const delta=e.clientY-s.y;if(delta>64)onClose();else if(delta< -24||Math.abs(delta)<5)onExpand()}
 return <button type="button" className="kit-sheet-grabber" aria-label={label} onPointerDown={down} onPointerUp={end} onPointerCancel={()=>{start.current=null}} onClick={e=>{if(e.detail===0)onExpand()}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='Escape'){e.preventDefault();e.stopPropagation();onClose()}else if(e.key==='ArrowUp'){e.preventDefault();onExpand()}}}><span aria-hidden="true"/></button>
}
