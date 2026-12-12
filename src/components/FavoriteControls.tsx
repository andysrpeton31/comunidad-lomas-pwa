import {MaterialIcon} from './MaterialIcon'
import {useEffect,useLayoutEffect,useRef,useState,type ButtonHTMLAttributes,type PointerEvent as ReactPointerEvent} from 'react'
export function FavoriteIcon({filled=false}:{filled?:boolean}){
 return <MaterialIcon name={filled?'star-fill':'star'} className="favorite-icon" data-filled={filled}/>
}

type SwipeProps=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onContextMenu'|'onPointerDown'|'onPointerMove'|'onPointerUp'|'onPointerCancel'|'onKeyDown'>&{saved:boolean;onActivate:()=>void;onFavorite:(saved:boolean)=>void}
const THRESHOLD=48
const MAX_OFFSET=96
const CONFIRM_HOLD=140
const CLOSE_DURATION=640
type Gesture={id:number;x:number;y:number;axis:'pending'|'x'|'y';offset:number;source:'touch'|'pointer'}
export function FavoriteSwipeButton({saved,onActivate,onFavorite,disabled,children,...props}:SwipeProps){
 const button=useRef<HTMLButtonElement>(null)
 const [offset,setOffset]=useState(0)
 const [dragging,setDragging]=useState(false)
 const [closing,setClosing]=useState<{offset:number;filled:boolean}|null>(null)
 const closeTimer=useRef<number|null>(null)
 const closingRef=useRef(false)
 function clearCloseTimer(){if(closeTimer.current!==null){window.clearTimeout(closeTimer.current);closeTimer.current=null}}
 useEffect(()=>()=>clearCloseTimer(),[])
 const gesture=useRef<Gesture|null>(null)
 const suppressClick=useRef(false)
 const latest=useRef({saved,onFavorite,disabled})
 useLayoutEffect(()=>{latest.current={saved,onFavorite,disabled}},[saved,onFavorite,disabled])
 function begin(id:number,x:number,y:number,source:Gesture['source']){
  if(latest.current.disabled)return
  // Keep the confirmation legible; a new gesture can start after the short return.
  if(closingRef.current){suppressClick.current=true;return}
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
  setDragging(false)
  if(commit&&p.axis==='x'&&Math.abs(p.offset)>=THRESHOLD&&!latest.current.disabled){
   const next=p.offset>0
   if(next!==latest.current.saved){
    // Preserve the revealed side and final star independently of the saved prop.
    // First hold the confirmed state, then animate the foreground over it.
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if(!reduced){
     clearCloseTimer()
     closingRef.current=true
     setClosing({offset:p.offset,filled:next})
     setOffset(p.offset)
     closeTimer.current=window.setTimeout(()=>{
      setOffset(0)
      closeTimer.current=window.setTimeout(()=>{closingRef.current=false;setClosing(null);closeTimer.current=null},CLOSE_DURATION+30)
     },CONFIRM_HOLD)
    }else setOffset(0)
    latest.current.onFavorite(next)
    return
   }
  }
  setOffset(0)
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
 const revealOffset=closing?.offset??offset
 const starScale=1+.2*Math.min(1,Math.abs(offset)/MAX_OFFSET)
 const filled=closing?.filled??(offset>0?offset>=THRESHOLD:offset<0?Math.abs(offset)<THRESHOLD:saved)
 return <div className={'procedure-swipe'+(dragging?' is-dragging':'')+(Math.abs(revealOffset)>=THRESHOLD?' is-armed':'')+(closing?' is-confirming':'')+(closing&&offset===0?' is-returning':'')} data-saved={saved} data-swipe={revealOffset>0?'right':revealOffset<0?'left':'none'}>
 {!disabled&&<div className={'procedure-swipe-reveal'+(filled?' is-filled':'')} aria-hidden="true"><div className={'procedure-swipe-star'+(revealOffset<0?' at-right':'')} style={{width:Math.abs(revealOffset)+'px','--swipe-star-scale':starScale} as React.CSSProperties}><FavoriteIcon filled={filled}/></div></div>}
 <button {...props} ref={button} type="button" className="procedure-swipe-button" disabled={disabled} aria-keyshortcuts={disabled?undefined:'Shift+ArrowRight Shift+ArrowLeft'} style={{transform:'translateX('+offset+'px)'}} onPointerDown={down} onPointerMove={e=>{if(e.pointerType!=='touch')update(e.pointerId,e.clientX,e.clientY,'pointer')}} onPointerUp={e=>pointerFinish(e,true)} onPointerCancel={e=>pointerFinish(e,false)} onLostPointerCapture={e=>{if(e.pointerType!=='touch'&&e.target===e.currentTarget)pointerFinish(e,false)}} onContextMenu={e=>e.preventDefault()} onKeyDown={e=>{if(!disabled&&e.shiftKey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();onFavorite(e.key==='ArrowRight')}}} onClick={e=>{if(disabled)return;if(closingRef.current||(suppressClick.current&&e.detail!==0)){e.preventDefault();e.stopPropagation();suppressClick.current=false;return}onActivate()}}>{children}</button>
 </div>
}

export const FAVORITE_HELP_TEXT='Deslizá un trámite hacia la derecha para agregarlo a favoritos.'
export function FavoriteHelpDemo(){return <div className="favorite-help-demo" aria-label="Demostración animada: deslizá DNI hacia la derecha"><div className="favorite-help-rear"><span className="favorite-help-outline"><FavoriteIcon/></span><span className="favorite-help-filled"><FavoriteIcon filled/></span></div><div className="favorite-help-card"><strong>DNI</strong><span className="favorite-help-marker"><FavoriteIcon filled/></span></div></div>}
