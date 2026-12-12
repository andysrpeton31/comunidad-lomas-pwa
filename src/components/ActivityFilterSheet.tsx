import {useLayoutEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {AgendaIcon as Icon} from './AgendaIcon'
export function ActivityFilterSheet<K extends string>({label,groups,values,initialExpanded,onClose,onApply,countResults,extra,clearValues}:{label:string;groups:readonly {key:K;label:string;options:readonly string[]}[];values:Record<K,string[]>;initialExpanded:readonly K[];onClose:()=>void;onApply:(f:Record<K,string[]>)=>void;countResults:(f:Record<K,string[]>)=>number;extra?:ReactNode;clearValues?:()=>void}){
 const [draft,setDraft]=useState<Record<K,string[]>>(()=>({...values}))
 const [expanded,setExpanded]=useState<K[]>(()=>[...initialExpanded])
 const dialog=useRef<HTMLDialogElement>(null)
 const drag=useRef<number|null>(null)
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;const prev=document.activeElement as HTMLElement|null;el.showModal();return()=>{if(el.open)el.close();prev?.focus({preventScroll:true})}},[])
 function toggle(key:K,value:string){setDraft(old=>({...old,[key]:old[key].includes(value)?old[key].filter(v=>v!==value):[...old[key],value]}))}
 function pointerDown(e:ReactPointerEvent<HTMLButtonElement>){if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current=e.clientY;e.preventDefault()}
 function pointerUp(e:ReactPointerEvent<HTMLButtonElement>){const y=drag.current;drag.current=null;if(y===null)return;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(e.clientY-y>80||Math.abs(e.clientY-y)<5)onClose()}
 const clear=()=>{setDraft(old=>{const next={...old};for(const g of groups)next[g.key]=[];return next});clearValues?.()}
 return createPortal(<dialog className="kit-sheet agenda-filter-sheet" ref={dialog} aria-label={label}  onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)onClose()}}}>
 <button type="button" className="kit-sheet-grabber" aria-label="Cerrar selector" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={()=>{drag.current=null}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();onClose()}}} onClick={e=>{if(e.detail===0)onClose()}}><span/></button>
 <header className="kit-sheet-header"><h2>{label}</h2><button type="button" className="agenda-filter-close" aria-label="Cerrar filtros" onClick={onClose}><Icon name="close"/></button></header>
 <div className="agenda-filter-scroll">{groups.map(g=><section key={g.key} className="agenda-filter-group">{groups.length>1&&<button type="button" className="agenda-group-heading" aria-expanded={expanded.includes(g.key)} onClick={()=>setExpanded(old=>old.includes(g.key)?old.filter(x=>x!==g.key):[...old,g.key])}><strong>{g.label}{draft[g.key].length?' ('+draft[g.key].length+')':''}</strong><span className={expanded.includes(g.key)?'is-open':''}><Icon name="chevron"/></span></button>}{expanded.includes(g.key)&&<div className="agenda-filter-options">{g.options.map(option=><label key={option}><input type="checkbox" checked={draft[g.key].includes(option)} onChange={()=>toggle(g.key,option)}/><span>{option}</span></label>)}</div>}</section>)}{extra}</div>
 <div className="agenda-filter-actions"><button type="button" className="primary" onClick={()=>onApply(draft)}>Ver resultados ({countResults(draft)})</button><button type="button" className="secondary" onClick={clear}>Limpiar</button></div>
 </dialog>,document.body)
}
