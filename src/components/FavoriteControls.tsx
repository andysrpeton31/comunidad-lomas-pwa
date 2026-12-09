import {useEffect,useLayoutEffect,useRef,useState,type ButtonHTMLAttributes,type PointerEvent as ReactPointerEvent} from 'react'
export function FavoriteIcon({filled=false}:{filled?:boolean}){
 return <svg className="favorite-icon" width="24" height="24" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3L3 9.6l6.2-.9L12 3z"/></svg>
}

type SwipeProps=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onContextMenu'|'onPointerDown'|'onPointerMove'|'onPointerUp'|'onPointerCancel'|'onKeyDown'>&{saved:boolean;onActivate:()=>void;onFavorite:(saved:boolean)=>void}
const THRESHOLD=48
const MAX_OFFSET=96
type Gesture={id:number;x:number;y:number;axis:'pending'|'x'|'y';offset:number;source:'touch'|'pointer'}
export function FavoriteSwipeButton({saved,onActivate,onFavorite,disabled,children,...props}:SwipeProps){
 const button=useRef<HTMLButtonElement>(null)
 const [offset,setOffset]=useState(0)
 const [dragging,setDragging]=useState(false)
 const gesture=useRef<Gesture|null>(null)
 const suppressClick=useRef(false)
 const latest=useRef({saved,onFavorite,disabled})
 useLayoutEffect(()=>{latest.current={saved,onFavorite,disabled}},[saved,onFavorite,disabled])
 function begin(id:number,x:number,y:number,source:Gesture['source']){
  if(latest.current.disabled)return
  suppressClick.current=false
  gesture.current={id,x,y,axis:'pending',offset:0,source}
 }
 function update(id:number,x:number,y:number,source:Gesture['source']){
  const p=gesture.current;if(!p||p.id!==id||p.source!==source)return false
  const dx=x-p.x,dy=y-p.y
  if(p.axis==='pending'){
   if(Math.max(Math.abs(dx),Math.abs(dy))<7)return false
   // Lock to the dominant direction once; vertical remains native scrolling.
   if(Math.abs(dx)>Math.abs(dy)*1.15){p.axis='x';setDragging(true)}
   else if(Math.abs(dy)>=Math.abs(dx)){p.axis='y'}
   else return false
   suppressClick.current=true
  }
  if(p.axis!=='x')return false
  p.offset=Math.max(-MAX_OFFSET,Math.min(MAX_OFFSET,latest.current.saved?Math.min(0,dx):Math.max(0,dx)))
  setOffset(p.offset)
  return true
 }
 function finish(id:number,source:Gesture['source'],commit:boolean,x?:number,y?:number){
  const p=gesture.current;if(!p||p.id!==id||p.source!==source)return
  if(commit&&x!==undefined&&y!==undefined)update(id,x,y,source)
  gesture.current=null
  if(p.axis!=='pending'||!commit)suppressClick.current=true
  setDragging(false);setOffset(0)
  if(commit&&p.axis==='x'&&Math.abs(p.offset)>=THRESHOLD&&!latest.current.disabled){
   const next=p.offset>0
   if(next!==latest.current.saved)latest.current.onFavorite(next)
  }
 }
 // WebAPK/Android: track the actual touch identifier on the original element.
 // A non-passive listener lets horizontal gestures win without blocking vertical scroll.
 useEffect(()=>{
  const el=button.current;if(!el)return
  const find=(list:TouchList,id:number)=>Array.from(list).find(t=>t.identifier===id)
  function start(e:TouchEvent){
   if(e.touches.length!==1){
    const p=gesture.current;if(p?.source==='touch')finish(p.id,'touch',false)
    return
   }
   const t=e.changedTouches[0];if(t)begin(t.identifier,t.clientX,t.clientY,'touch')
  }
  function move(e:TouchEvent){
   const p=gesture.current;if(!p||p.source!=='touch')return
   if(e.touches.length!==1){finish(p.id,'touch',false);return}
   const t=find(e.changedTouches,p.id)
   if(t&&update(p.id,t.clientX,t.clientY,'touch')&&e.cancelable)e.preventDefault()
  }
  function end(e:TouchEvent){
   const p=gesture.current;if(!p||p.source!=='touch')return
   const t=find(e.changedTouches,p.id);if(!t)return
   if(p.axis==='x'&&e.cancelable)e.preventDefault()
   finish(p.id,'touch',true,t.clientX,t.clientY)
  }
  function cancel(){const p=gesture.current;if(p?.source==='touch')finish(p.id,'touch',false)}
  el.addEventListener('touchstart',start,{passive:true})
  el.addEventListener('touchmove',move,{passive:false})
  el.addEventListener('touchend',end,{passive:false})
  el.addEventListener('touchcancel',cancel,{passive:true})
  return()=>{el.removeEventListener('touchstart',start);el.removeEventListener('touchmove',move);el.removeEventListener('touchend',end);el.removeEventListener('touchcancel',cancel)}
 },[])
 function down(e:ReactPointerEvent<HTMLButtonElement>){
  if(e.pointerType==='touch'||disabled||!e.isPrimary||e.button!==0)return
  begin(e.pointerId,e.clientX,e.clientY,'pointer')
  e.currentTarget.setPointerCapture(e.pointerId)
 }
 function pointerFinish(e:ReactPointerEvent<HTMLButtonElement>,commit:boolean){
  if(e.pointerType==='touch')return
  finish(e.pointerId,'pointer',commit,e.clientX,e.clientY)
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId)
 }
 const filled=offset>0?offset>=THRESHOLD:offset<0?Math.abs(offset)<THRESHOLD:saved
 return <div className={'procedure-swipe'+(dragging?' is-dragging':'')+(Math.abs(offset)>=THRESHOLD?' is-armed':'')} data-saved={saved} data-swipe={offset>0?'right':offset<0?'left':'none'}>
 {!disabled&&<div className="procedure-swipe-reveal" aria-hidden="true"><div className={'procedure-swipe-star'+(offset<0?' at-right':'')} style={{width:Math.abs(offset)+'px'}}><FavoriteIcon filled={filled}/></div></div>}
 <button {...props} ref={button} type="button" className="procedure-swipe-button" disabled={disabled} aria-keyshortcuts={disabled?undefined:'Shift+ArrowRight Shift+ArrowLeft'} style={{transform:'translateX('+offset+'px)'}} onPointerDown={down} onPointerMove={e=>{if(e.pointerType!=='touch')update(e.pointerId,e.clientX,e.clientY,'pointer')}} onPointerUp={e=>pointerFinish(e,true)} onPointerCancel={e=>pointerFinish(e,false)} onLostPointerCapture={e=>{if(e.pointerType!=='touch'&&e.target===e.currentTarget)pointerFinish(e,false)}} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{if(!disabled&&e.shiftKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();onFavorite(e.key==='ArrowRight')}}} onClick={e=>{if(disabled)return;if(suppressClick.current&&e.detail!==0){e.preventDefault();e.stopPropagation();suppressClick.current=false;return}onActivate()}}>{children}</button>
 </div>
}
