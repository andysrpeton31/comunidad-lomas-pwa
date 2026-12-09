import {useEffect,useLayoutEffect,useRef,type ButtonHTMLAttributes,type PointerEvent as ReactPointerEvent} from 'react'
import {createPortal} from 'react-dom'

export function FavoriteIcon({kind='star',filled=false}:{kind?:'star'|'clip';filled?:boolean}){
 return <svg className="favorite-icon" width="24" height="24" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{kind==='clip'?<path d="m21 11-9.3 9.3a5 5 0 0 1-7.1-7.1L14.8 3a3.5 3.5 0 0 1 5 5l-10 10a2 2 0 0 1-2.8-2.8l9-9"/>:<path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3L3 9.6l6.2-.9L12 3z"/>}</svg>
}
type HoldProps=Omit<ButtonHTMLAttributes<HTMLButtonElement>,'onClick'|'onContextMenu'|'onPointerDown'|'onPointerMove'|'onPointerUp'|'onPointerCancel'|'onPointerLeave'|'onKeyDown'>&{onActivate:()=>void;onHold:()=>void}
export function FavoriteHoldButton({onActivate,onHold,disabled,children,...props}:HoldProps){
 const timer=useRef<number|null>(null)
 const gesture=useRef<{id:number;x:number;y:number}|null>(null)
 const suppressed=useRef(false)
 const opened=useRef(false)
 const clear=()=>{if(timer.current!==null){window.clearTimeout(timer.current);timer.current=null}}
 useEffect(()=>()=>{if(timer.current!==null)window.clearTimeout(timer.current)},[])
 const show=()=>{clear();if(disabled||opened.current)return;opened.current=true;suppressed.current=true;onHold()}
 function down(e:ReactPointerEvent<HTMLButtonElement>){
  if(disabled||!e.isPrimary||e.button!==0)return
  clear();suppressed.current=false;opened.current=false
  gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY}
  timer.current=window.setTimeout(show,500)
 }
 function move(e:ReactPointerEvent<HTMLButtonElement>){const p=gesture.current;if(p&&p.id===e.pointerId&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10){clear();suppressed.current=true}}
 function finish(){clear();gesture.current=null}
 return <button {...props} type="button" disabled={disabled} aria-keyshortcuts={disabled?undefined:'Shift+F10'} onPointerDown={down} onPointerMove={move} onPointerUp={finish} onPointerCancel={()=>{suppressed.current=true;finish()}} onPointerLeave={finish} onContextMenu={e=>{e.preventDefault();if(!disabled&&!opened.current&&!suppressed.current){show()}}} onKeyDown={e=>{if(!disabled&&(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){e.preventDefault();opened.current=false;suppressed.current=false;show()}}} onClick={e=>{if(disabled)return;if(suppressed.current&&e.detail!==0){e.preventDefault();e.stopPropagation();return}onActivate()}}>{children}</button>
}
export function FavoriteDialog({title,saved,onClose,onConfirm}:{title:string;saved:boolean;onClose:()=>void;onConfirm:()=>void}){
 const ref=useRef<HTMLDialogElement>(null)
 const closeRef=useRef<HTMLButtonElement>(null)
 useLayoutEffect(()=>{const el=ref.current;if(!el)return;const previous=document.activeElement as HTMLElement|null;el.showModal();closeRef.current?.focus({preventScroll:true});return()=>{if(el.open)el.close();if(previous?.isConnected)previous.focus({preventScroll:true})}},[])
 return createPortal(<dialog ref={ref} className="favorite-dialog" aria-labelledby="favorite-dialog-title" aria-describedby="favorite-dialog-copy" onCancel={e=>{e.preventDefault();onClose()}} onPointerDown={e=>{if(e.target!==e.currentTarget)return;const r=e.currentTarget.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)onClose()}}>
 <div className="favorite-dialog-symbol"><FavoriteIcon kind="clip"/></div>
 <h2 id="favorite-dialog-title">{saved?'Quitar de favoritos':'Incluir en favoritos'}</h2>
 <p id="favorite-dialog-copy">{saved?'Dejá de mostrar «'+title+'» en tus favoritos de Inicio.':'Agregá «'+title+'» a tus favoritos para acceder desde Inicio.'}</p>
 <div className="favorite-dialog-actions"><button className="primary" type="button" onClick={onConfirm}><FavoriteIcon filled={!saved}/>{saved?'Quitar de favoritos':'Agregar a favoritos'}</button><button ref={closeRef} className="secondary" type="button" onClick={onClose}>Cancelar</button></div>
 </dialog>,document.body)
}
