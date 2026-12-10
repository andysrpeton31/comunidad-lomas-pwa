import {useState,useEffect,useLayoutEffect,useRef} from 'react'
import {ExplorationIcon} from './ExplorationIcon'
import {FavoriteIcon} from './FavoriteControls'
import {MaterialIcon} from './MaterialIcon'
import {favoriteIcon} from '../services/favorites'

type Props={items:string[];editing:boolean;onToggle:()=>void;onOpen:(title:string)=>void;onRemove:(titles:string[])=>void;onBrowse:()=>void}
export function HomeShortcuts({items,editing,onToggle,onOpen,onRemove,onBrowse}:Props){
 const [pending,setPending]=useState<string[]>([])
 const gridRef=useRef<HTMLDivElement>(null)
 const [moreRight,setMoreRight]=useState(false)
 useLayoutEffect(()=>{
  const grid=gridRef.current
  if(!grid){setMoreRight(false);return}
  const update=()=>setMoreRight(grid.scrollWidth-grid.clientWidth-grid.scrollLeft>1)
  const observer=new ResizeObserver(update)
  observer.observe(grid)
  Array.from(grid.children).forEach(child=>observer.observe(child))
  grid.addEventListener('scroll',update,{passive:true})
  update()
  return()=>{observer.disconnect();grid.removeEventListener('scroll',update)}
 },[items,editing])
 useEffect(()=>{if(!editing)setPending([])},[editing])
 function toggle(title:string){setPending(old=>old.includes(title)?old.filter(x=>x!==title):[...old,title])}
 function finish(){if(pending.length)onRemove(pending);setPending([]);onToggle()}
 function discard(){setPending([]);onToggle()}
 return <section className="home-quick-section">
  <div className="home-section-heading">
   <div className="shortcut-heading"><h2>Accesos directos</h2>{items.length>0&&(editing?<div className="shortcut-edit-actions">{pending.length>0&&<button className="shortcut-edit shortcut-confirm" type="button" aria-label="Confirmar eliminación de accesos directos" onClick={finish}><MaterialIcon name="check"/></button>}<button className="shortcut-edit shortcut-cancel" type="button" aria-label="Cancelar edición de accesos directos" onClick={discard}><MaterialIcon name="close"/></button></div>:<button className="shortcut-edit" type="button" aria-label="Editar accesos directos" aria-pressed={false} onClick={()=>{setPending([]);onToggle()}}><ExplorationIcon name="profile-edit"/></button>)}</div>
   <p>Accedé rápido a tus trámites favoritos.</p>
  </div>
  {items.length?<div ref={gridRef} className="home-quick-grid" data-more-right={moreRight} aria-label="Accesos directos desplazables">{items.map(title=>{
   const Tag=editing?'div':'button'
   const marked=editing&&pending.includes(title)
   return <Tag key={title} className={'home-quick-card favorite-card'+(marked?' shortcut-marked':'')} {...(editing?{}:{type:'button' as const,'aria-label':title,onClick:()=>onOpen(title)})}>
    <ExplorationIcon name={favoriteIcon(title)}/><span className="favorite-card-label">{title}</span>
    {editing?<button type="button" className="favorite-card-marker shortcut-remove" aria-label={'Quitar acceso directo: '+title} aria-pressed={marked} onClick={()=>toggle(title)}><MaterialIcon name="close" size={16}/></button>:<span className="favorite-card-marker" aria-hidden="true"><FavoriteIcon filled/></span>}
   </Tag>
  })}</div>:<button type="button" className="favorite-empty" onClick={onBrowse}><FavoriteIcon/><span><strong>Agregá tus accesos directos</strong><small>Deslizá un trámite hacia la derecha para guardarlo acá.</small></span><ExplorationIcon name="chevron"/></button>}
 </section>
}
