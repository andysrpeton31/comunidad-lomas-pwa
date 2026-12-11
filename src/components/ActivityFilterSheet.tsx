import {useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react'
import {createPortal} from 'react-dom'
import {AgendaIcon as Icon} from './AgendaIcon'
export function ActivityFilterSheet<K extends string>({label,groups,values,initialExpanded,onClose,onApply,countResults,extra,clearValues}:{label:string;groups:readonly {key:K;label:string;options:readonly string[]}[];values:Record<K,string[]>;initialExpanded:readonly K[];onClose:()=>void;onApply:(f:Record<K,string[]>)=>void;countResults:(f:Record<K,string[]>)=>number;extra?:ReactNode;clearValues?:()=>void}){
 const [draft,setDraft]=useState<Record<K,string[]>>(()=>({...values}))
 const [expanded,setExpanded]=useState<K[]>(()=>[...initialExpanded])
 const [height,setHeight]=useState(()=>Math.round((window.visualViewport?.height||innerHeight)*(groups.length===1?.72:.92)))
 const dialog=useRef<HTMLDialogElement>(null)
 const drag=useRef<{y:number;height:number}|null>(null)
 const viewport=()=>window.visualViewport?.height||innerHeight
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;const prev=document.activeElement as HTMLElement|null;el.showModal();return()=>{if(el.open)el.close();prev?.focus({preventScroll:true})}},[])
 useEffect(()=>{const resize=()=>setHeight(h=>Math.min(h,Math.round(viewport()*.92)));window.visualViewport?.addEventListener('resize',resize);window.addEventListener('resize',resize);return()=>{window.visualViewport?.removeEventListener('resize',resize);window.removeEventListener('resize',resize)}},[])
 function toggle(key:K,value:string){setDraft(old=>({...old,[key]:old[key].includes(value)?old[key].filter(v=>v!==value):[...old[key],value]}))}
 function pointerDown(e:ReactPointerEvent<HTMLButtonElement>){if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={y:e.clientY,height};e.preventDefault()}
 function pointerMove(e:ReactPointerEvent<HTMLButtonElement>){if(drag.current)setHeight(Math.max(180,Math.min(Math.round(viewport()*.92),drag.current.height+drag.current.y-e.clientY)))}
 function pointerUp(e:ReactPointerEvent<HTMLButtonElement>){const d=drag.current;drag.current=null;if(!d)return;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(e.clientY-d.y>120){onClose();return}if(Math.abs(e.clientY-d.y)<5)setHeight(h=>h>viewport()*.7?Math.round(viewport()*.53):Math.round(viewport()*.92))}
 const clear=()=>{setDraft(old=>{const next={...old};for(const g of groups)next[g.key]=[];return next});clearValues?.()}
 return createPortal(<dialog className="kit-sheet agenda-filter-sheet" ref={dialog} aria-label={label} style={{height:height+'px'}} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)onClose()}}}>
 <button type="button" className="kit-sheet-grabber" aria-label="Ajustar altura del filtro" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{drag.current=null}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();onClose()}else if(e.key==='ArrowUp'){e.preventDefault();setHeight(Math.round(viewport()*.92))}}} onClick={e=>{if(e.detail===0)setHeight(h=>h>viewport()*.7?Math.round(viewport()*.53):Math.round(viewport()*.92))}}><span/></button>
 <header className="kit-sheet-header"><h2>{label}</h2><button type="button" className="agenda-filter-close" aria-label="Cerrar filtros" onClick={onClose}><Icon name="close"/></button></header>
 <div className="agenda-filter-scroll">{groups.map(g=><section key={g.key} className="agenda-filter-group">{groups.length>1&&<button type="button" className="agenda-group-heading" aria-expanded={expanded.includes(g.key)} onClick={()=>setExpanded(old=>old.includes(g.key)?old.filter(x=>x!==g.key):[...old,g.key])}><strong>{g.label}{draft[g.key].length?' ('+draft[g.key].length+')':''}</strong><span className={expanded.includes(g.key)?'is-open':''}><Icon name="chevron"/></span></button>}{expanded.includes(g.key)&&<div className="agenda-filter-options">{g.options.map(option=><label key={option}><input type="checkbox" checked={draft[g.key].includes(option)} onChange={()=>toggle(g.key,option)}/><span>{option}</span></label>)}</div>}</section>)}{extra}</div>
 <div className="agenda-filter-actions"><button type="button" className="primary" onClick={()=>onApply(draft)}>Ver resultados ({countResults(draft)})</button><button type="button" className="secondary" onClick={clear}>Limpiar</button></div>
 </dialog>,document.body)
}
