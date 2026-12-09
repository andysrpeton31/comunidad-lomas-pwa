import {useRef,useState,type ButtonHTMLAttributes,type PointerEvent as ReactPointerEvent} from 'react'
export function FavoriteIcon({filled=false}:{filled?:boolean}){
 return <svg className="favorite-icon" width="24" height="24" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3L3 9.6l6.2-.9L12 3z"/></svg>
}
type SwipeProps=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onContextMenu'|'onPointerDown'|'onPointerMove'|'onPointerUp'|'onPointerCancel'|'onKeyDown'>&{saved:boolean;onActivate:()=>void;onFavorite:(saved:boolean)=>void}
const THRESHOLD=64
const MAX_OFFSET=104
export function FavoriteSwipeButton({saved,onActivate,onFavorite,disabled,children,...props}:SwipeProps){
 const [offset,setOffset]=useState(0)
 const [dragging,setDragging]=useState(false)
 const gesture=useRef<{id:number;x:number;y:number;axis:'none'|'x'|'y';offset:number}|null>(null)
 const suppressClick=useRef(false)
 function down(e:ReactPointerEvent<HTMLButtonElement>){
  if(disabled||!e.isPrimary||e.button!==0)return
  suppressClick.current=false
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,axis:'none',offset:0}
  // Capture on the button from the start. Touch implicitly captures on a nested span;
  // transferring later can bubble a lostpointercapture event from that span.
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function move(e:ReactPointerEvent<HTMLButtonElement>){
  const p=gesture.current;if(!p||p.id!==e.pointerId)return
  const dx=e.clientX-p.x,dy=e.clientY-p.y
  if(p.axis==='none'){
   if(Math.max(Math.abs(dx),Math.abs(dy))<9)return
   p.axis=Math.abs(dx)>Math.abs(dy)*1.2?'x':'y'
   suppressClick.current=true
   if(p.axis==='x'){setDragging(true)}
  }
  if(p.axis!=='x')return
  p.offset=Math.max(-MAX_OFFSET,Math.min(MAX_OFFSET,saved?Math.min(0,dx):Math.max(0,dx)))
  setOffset(p.offset)
 }
 function finish(e:ReactPointerEvent<HTMLButtonElement>,commit:boolean){
  const p=gesture.current;if(!p||p.id!==e.pointerId)return
  gesture.current=null
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
  if(commit&&p.axis==='x'&&Math.abs(p.offset)>=THRESHOLD)onFavorite(p.offset>0)
  if(p.axis!=='none'||!commit)suppressClick.current=true
  setDragging(false);setOffset(0)
 }
 const filled=offset>0?offset>=THRESHOLD:offset<0?Math.abs(offset)<THRESHOLD:saved
 return <div className={'procedure-swipe'+(dragging?' is-dragging':'')+(offset>=THRESHOLD||offset<=-THRESHOLD?' is-armed':'')} data-saved={saved} data-swipe={offset>0?'right':offset<0?'left':'none'}>
 {!disabled&&<div className="procedure-swipe-reveal" aria-hidden="true"><div className={'procedure-swipe-star'+(offset<0?' at-right':'')}><FavoriteIcon filled={filled}/></div></div>}
 <button {...props} type="button" className="procedure-swipe-button" disabled={disabled} aria-keyshortcuts={disabled?undefined:'Shift+ArrowRight Shift+ArrowLeft'} style={{transform:'translateX('+offset+'px)'}} onPointerDown={down} onPointerMove={move} onPointerUp={e=>finish(e,true)} onPointerCancel={e=>finish(e,false)} onLostPointerCapture={e=>{if(e.target===e.currentTarget&&gesture.current?.id===e.pointerId&&!e.currentTarget.hasPointerCapture(e.pointerId))finish(e,false)}} onPointerLeave={e=>{if(e.pointerType==='mouse'&&gesture.current?.axis!=='x')finish(e,false)}} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{if(!disabled&&e.shiftKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();onFavorite(e.key==='ArrowRight')}}} onClick={e=>{if(disabled)return;if(suppressClick.current&&e.detail!==0){e.preventDefault();e.stopPropagation();return}onActivate()}}>{children}</button>
 </div>
}
