import {TextField} from '../components/UIControls'
import { useEffect,useLayoutEffect,useRef,useState,type PointerEvent as ReactPointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { AgendaIcon as Icon } from '../components/AgendaIcon'
import { DropdownSheet } from '../components/DropdownSheet'
import { activities,filterGroups,emptyFilters,filterActivities,countFilters,type Activity,type AgendaFilters,type FilterKey } from '../services/agendaCatalog'
import '../styles/agenda.css'
export type AgendaPage='landing'|'list'|'detail'
const assets=import.meta.env.BASE_URL+'agenda/'
const intro='Encontrá mes a mes todas las actividades culturales, deportivas y ambientales para disfrutar en tu barrio.'
function Tags({activity}:{activity:Activity}){return activity.tags?.length?<div className="agenda-tags" aria-label="Características de la actividad">{activity.tags.map(tag=><span className={tag==='Requiere inscripción'?'tag-registration':tag==='Destacado'||tag==='Disciplina inclusiva'?'tag-purple':''} key={tag}><Icon name={tag==='Requiere inscripción'?'registration':tag==='Disciplina inclusiva'?'accessible':tag==='Destacado'?'star':'rain'}/>{tag}</span>)}</div>:null}
function Schedule({activity:a}:{activity:Activity}){const [day,period]=a.dateLabel.split('\n');return <><div className="agenda-meta"><Icon name="calendar"/><span><strong>{day}</strong>{period&&<><br/>{period}</>}</span></div><div className="agenda-meta"><Icon name="clock"/><strong>{a.time}</strong></div></>}
function Card({activity:a,onOpen}:{activity:Activity;onOpen:()=>void}){
 return <article className="agenda-card"><button type="button" className="agenda-card-hit" aria-label={'Ver más sobre '+a.title} onClick={onOpen}/><div className="agenda-card-image"><img src={assets+a.image+'.jpg'} alt=""/></div><div className="agenda-card-content"><div className="agenda-card-heading"><small className="agenda-kind">{a.type}</small><h3>{a.title}</h3><Tags activity={a}/></div><Schedule activity={a}/><div className="agenda-meta"><Icon name="pin"/><span><strong>{a.place}</strong><br/>{a.address} · {a.locality}</span></div>{a.extra&&<div className="agenda-meta"><Icon name="artists"/><span>{a.extra}</span></div>}<span className="agenda-link" aria-hidden="true">Ver más <Icon name="chevron"/></span></div></article>
}
function Registration({activity}:{activity:Activity}){if(!activity.registrationMode)return null;return <section className="agenda-registration" aria-label="Inscripción">{activity.registrationMode==='in-person'?<><h2>Inscripción</h2><p>{activity.registrationInformation}</p></>:<button className="primary" type="button" disabled>Inscribirse</button>}</section>}
function FilterSheet({mode,filters,query,onClose,onApply}:{mode:'type'|'more';filters:AgendaFilters;query:string;onClose:()=>void;onApply:(f:AgendaFilters)=>void}){
 const [draft,setDraft]=useState<AgendaFilters>(()=>({...filters}))
 const [expanded,setExpanded]=useState<FilterKey[]>(mode==='type'?['type']:filterGroups.map(g=>g.key))
 const [height,setHeight]=useState(()=>Math.round((window.visualViewport?.height||innerHeight)*(mode==='type'?.86:.92)))
 const dialog=useRef<HTMLDialogElement>(null)
 const drag=useRef<{y:number;height:number}|null>(null)
 const viewport=()=>window.visualViewport?.height||innerHeight
 useLayoutEffect(()=>{const el=dialog.current;if(!el)return;const prev=document.activeElement as HTMLElement|null;el.showModal();return()=>{if(el.open)el.close();prev?.focus({preventScroll:true})}},[])
 useEffect(()=>{const resize=()=>setHeight(h=>Math.min(h,Math.round(viewport()*.92)));window.visualViewport?.addEventListener('resize',resize);window.addEventListener('resize',resize);return()=>{window.visualViewport?.removeEventListener('resize',resize);window.removeEventListener('resize',resize)}},[])
 const groups=filterGroups.filter(g=>mode==='more'||g.key==='type')
 function toggle(key:FilterKey,value:string){setDraft(old=>({...old,[key]:old[key].includes(value)?old[key].filter(v=>v!==value):[...old[key],value]}))}
 function pointerDown(e:ReactPointerEvent<HTMLButtonElement>){if(!e.isPrimary||e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);drag.current={y:e.clientY,height};e.preventDefault()}
 function pointerMove(e:ReactPointerEvent<HTMLButtonElement>){if(drag.current)setHeight(Math.max(180,Math.min(Math.round(viewport()*.92),drag.current.height+drag.current.y-e.clientY)))}
 function pointerUp(e:ReactPointerEvent<HTMLButtonElement>){const d=drag.current;drag.current=null;if(!d)return;if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);if(e.clientY-d.y>120){onClose();return}if(Math.abs(e.clientY-d.y)<5)setHeight(h=>h>viewport()*.7?Math.round(viewport()*.53):Math.round(viewport()*.92))}
 const clear=()=>setDraft(old=>mode==='type'?{...old,type:[]}:emptyFilters())
 return createPortal(<dialog className="kit-sheet agenda-filter-sheet" ref={dialog} aria-label={mode==='type'?'Tipo de actividad':'Filtrar actividades'} style={{height:height+'px'}} onCancel={e=>{e.preventDefault();onClose()}} onClick={e=>{if(e.target===e.currentTarget){const r=e.currentTarget.getBoundingClientRect();if(e.clientY<r.top||e.clientX<r.left||e.clientX>r.right||e.clientY>r.bottom)onClose()}}}>
 <button type="button" className="kit-sheet-grabber" aria-label="Ajustar altura del filtro" onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={()=>{drag.current=null}} onKeyDown={e=>{if(e.key==='ArrowDown'){e.preventDefault();onClose()}else if(e.key==='ArrowUp'){e.preventDefault();setHeight(Math.round(viewport()*.92))}}} onClick={e=>{if(e.detail===0)setHeight(h=>h>viewport()*.7?Math.round(viewport()*.53):Math.round(viewport()*.92))}}><span/></button>
 <header className="kit-sheet-header"><h2>{mode==='type'?'Tipo de actividad':'Filtrar actividades'}</h2><button type="button" className="agenda-filter-close" aria-label="Cerrar filtros" onClick={onClose}><Icon name="close"/></button></header>
 <div className="agenda-filter-scroll">{groups.map(g=><section key={g.key} className="agenda-filter-group">{mode==='more'&&<button type="button" className="agenda-group-heading" aria-expanded={expanded.includes(g.key)} onClick={()=>setExpanded(old=>old.includes(g.key)?old.filter(x=>x!==g.key):[...old,g.key])}><strong>{g.label}{draft[g.key].length?' ('+draft[g.key].length+')':''}</strong><span className={expanded.includes(g.key)?'is-open':''}><Icon name="chevron"/></span></button>}{expanded.includes(g.key)&&<div className="agenda-filter-options">{g.options.map(option=><label key={option}><input type="checkbox" checked={draft[g.key].includes(option)} onChange={()=>toggle(g.key,option)}/><span>{option}</span></label>)}</div>}</section>)}</div>
 <div className="agenda-filter-actions"><button type="button" className="primary" onClick={()=>onApply(draft)}>Ver resultados ({filterActivities(query,draft).length})</button><button type="button" className="secondary" onClick={clear}>Limpiar</button></div>
 </dialog>,document.body)
}
export function Agenda({page,onNavigate,visible}:{page:AgendaPage;onNavigate:(p:AgendaPage)=>void;visible:boolean}){
 const [query,setQuery]=useState('')
 const [filters,setFilters]=useState<AgendaFilters>(emptyFilters)
 const [sheet,setSheet]=useState<'type'|'more'|'sort'|null>(null)
 const [sort,setSort]=useState('default')
 const [selected,setSelected]=useState('football-parque')
 const [notice,setNotice]=useState('')
 const active=activities.find(a=>a.id===selected)??activities[1]
 useEffect(()=>{if(!visible)setSheet(null)},[visible])
 useEffect(()=>{if(!notice)return;const t=setTimeout(()=>setNotice(''),2500);return()=>clearTimeout(t)},[notice])
 const filtered=filterActivities(query,filters)
 const results=sort==='az'?[...filtered].sort((a,b)=>a.title.localeCompare(b.title,'es')):sort==='za'?[...filtered].sort((a,b)=>b.title.localeCompare(a.title,'es')):[...filtered].sort((a,b)=>activities.indexOf(a)-activities.indexOf(b))
 const total=countFilters(filters)
 const advancedCount=total-filters.type.length
 function openActivity(id:string){setSelected(id);onNavigate('detail')}
 function apply(f:AgendaFilters){setFilters(f);setSheet(null)}
 function clear(){setFilters(emptyFilters());setQuery('');setSort('default')}
 async function share(){const text=active.title+' · '+active.dateLabel.replace('\n',' · ')+' · '+active.time+' · '+active.place+' · '+active.address+', '+active.locality;try{if(navigator.share){await navigator.share({title:active.title,text});return}if(navigator.clipboard){await navigator.clipboard.writeText(text);setNotice('Datos de la actividad copiados.');return}}catch(e){if(e instanceof Error&&e.name==='AbortError')return}setNotice('No se pudo compartir desde este dispositivo.')}
 const mapQuery=encodeURIComponent(active.place+', '+active.address+', '+active.locality+', Argentina')
 const mapUrl='https://www.google.com/maps/search/?api=1&query='+mapQuery
 return <main className={'agenda-content agenda-'+page}>
 {page==='landing'&&<><img className="agenda-banner" src={assets+'banner.png'} alt="Agenda de la Comunidad"/><section className="agenda-intro"><h1>¡Agenda de la Comunidad!</h1><p>{intro}</p></section><Card activity={activities.find(a=>a.id==='folklore-21')!} onOpen={()=>openActivity('folklore-21')}/><h2>Próximos eventos</h2><button type="button" className="agenda-all" onClick={()=>onNavigate('list')}><Icon name="list"/><span>Ver todas las actividades</span><Icon name="chevron"/></button>{['football-parque','photo','compost'].map(id=><Card key={id} activity={activities.find(a=>a.id===id)!} onOpen={()=>openActivity(id)}/>)}<section className="agenda-coffee"><img src={assets+'coffee.png'} alt="Recorrido interactivo del Café"/><p>Recorrido del café · Próximamente</p></section><small className="agenda-demo">Actividades de demostración · noviembre y diciembre de 2026.</small></>}
 {page==='list'&&<><section className="agenda-intro"><h1>¡Agenda de la Comunidad!</h1><p>{intro}</p></section><div className="agenda-search-controls"><form className="home-search" onSubmit={e=>e.preventDefault()}><TextField appearance="embedded" type="search" aria-label="Buscar actividades" placeholder="¿Qué estás buscando?" value={query} onChange={e=>{setQuery(e.target.value)}}/>{query?<button type="button" aria-label="Borrar búsqueda" onClick={()=>setQuery('')}><Icon name="close"/></button>:<button type="submit" aria-label="Buscar"><Icon name="search"/></button>}</form><div className="agenda-quick-filters"><button type="button" className="kit-control agenda-filter-trigger" aria-haspopup="dialog" onClick={()=>setSheet('type')}>Tipo de actividad{filters.type.length>0&&<b>{filters.type.length}</b>}<span className="agenda-down"><Icon name="chevron"/></span></button><button type="button" className="kit-control agenda-filter-trigger" aria-haspopup="dialog" onClick={()=>setSheet('more')}>Más filtros{advancedCount>0&&<b>{advancedCount}</b>}<Icon name="filter"/></button></div></div>
 {(total>0||query.trim())&&<div className="agenda-active-filters">{filterGroups.flatMap(g=>filters[g.key].map(value=><button type="button" key={g.key+value} aria-label={'Quitar '+value} onClick={()=>apply({...filters,[g.key]:filters[g.key].filter(v=>v!==value)})}>× {value}</button>))}{query.trim()&&<button type="button" aria-label="Quitar búsqueda" onClick={()=>{setQuery('')}}>× {query}</button>}<button type="button" className="agenda-clear" onClick={clear}>Limpiar</button></div>}
 <div className="agenda-result-row"><span>{results.length?'Mostrando '+results.length+' de '+results.length+' actividades':'Sin resultados'}</span><button type="button" className="agenda-link agenda-sort" onClick={()=>setSheet('sort')}><Icon name="sort"/> Ordenar</button></div>
 {results.length? <>{results.map(a=><Card key={a.id} activity={a} onOpen={()=>openActivity(a.id)}/>)}</>:<div className="agenda-empty"><Icon name="empty"/><h2>No encontramos actividades</h2><p>Probá con otros filtros o cambiá tu búsqueda.</p><button type="button" className="secondary" onClick={clear}>Limpiar filtros</button></div>}
 <small className="agenda-demo">Actividades de demostración · fechas de la maqueta.</small></>}
 {page==='detail'&&<><section className="agenda-intro"><div className="agenda-detail-actions"><small className="agenda-kind">{active.type}</small><button type="button" className="agenda-link" onClick={share}><Icon name="share"/> Compartir</button></div><h1>{active.title}</h1>{active.description.split('\n').filter(Boolean).map((p,i)=><p key={i}>{p}</p>)}</section><img className="agenda-detail-image" src={assets+active.image+'.jpg'} alt=""/><h2>Cuándo y dónde</h2><Tags activity={active}/><section className="agenda-detail-box"><Schedule activity={active}/>{active.extra&&<div className="agenda-meta"><Icon name="artists"/><span>{active.extra}</span></div>}</section><Registration activity={active}/><section className="agenda-location-card" aria-label="Mapa de ubicación"><div className="agenda-location"><h3>{active.place}</h3><p>{active.address}, {active.locality}.</p><a className="agenda-link" href={mapUrl} target="_blank" rel="noopener noreferrer">Ver en Google Maps <Icon name="chevron"/></a></div><iframe title={'Mapa de '+active.place} src={'https://www.google.com/maps?q='+mapQuery+'&output=embed'} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1}/></section><small className="agenda-demo">Actividad de demostración. No representa una convocatoria vigente.</small>{notice&&<div role="status" className="agenda-notice">{notice}</div>}</>}

 {visible&&(sheet==='type'||sheet==='more')&&<FilterSheet mode={sheet} filters={filters} query={query} onClose={()=>setSheet(null)} onApply={apply}/>}
 {visible&&sheet==='sort'&&<DropdownSheet id="agenda-sort" label="Ordenar actividades" value={sort} options={[{value:'default',label:'Orden predeterminado'},{value:'az',label:'Alfabético A-Z'},{value:'za',label:'Alfabético Z-A'}]} onDismiss={()=>setSheet(null)} onPick={v=>{setSort(v);setSheet(null)}}/>}
 </main>
}
