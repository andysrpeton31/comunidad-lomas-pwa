import {useState,useEffect} from 'react'
import {ExplorationIcon} from './ExplorationIcon'
import {FavoriteIcon} from './FavoriteControls'
import {MaterialIcon} from './MaterialIcon'
import {favoriteIcon} from '../services/favorites'

type Props={items:string[];editing:boolean;onToggle:()=>void;onOpen:(title:string)=>void;onRemove:(titles:string[])=>void;onBrowse:()=>void}
export function HomeShortcuts({items,editing,onToggle,onOpen,onRemove,onBrowse}:Props){
 const [pending,setPending]=useState<string[]>([])
 useEffect(()=>{if(!editing)setPending([])},[editing])
 function toggle(title:string){setPending(old=>old.includes(title)?old.filter(x=>x!==title):[...old,title])}
 function finish(){if(pending.length)onRemove(pending);setPending([]);onToggle()}
 return <section className="home-quick-section">
  <div className="home-section-heading">
   <div className="shortcut-heading"><h2>Accesos directos</h2>{items.length>0&&<button className={'shortcut-edit'+(editing?' shortcut-delete-confirm':'')} type="button" aria-label={editing?'Confirmar eliminación de accesos directos':'Editar accesos directos'} aria-pressed={editing} onClick={editing?finish:()=>{setPending([]);onToggle()}}><MaterialIcon name={editing?'delete':'edit'}/></button>}</div>
   <p>{editing?'Marcá los accesos que querés quitar y confirmá con el tachito.':'Accedé rápido a tus trámites favoritos.'}</p>
  </div>
  {items.length?<div className="home-quick-grid" aria-label="Accesos directos desplazables">{items.map(title=>{
   const Tag=editing?'div':'button'
   const marked=editing&&pending.includes(title)
   return <Tag key={title} className={'home-quick-card favorite-card'+(marked?' shortcut-marked':'')} {...(editing?{}:{type:'button' as const,'aria-label':title,onClick:()=>onOpen(title)})}>
    <ExplorationIcon name={favoriteIcon(title)}/><span className="favorite-card-label">{title}</span>
    {editing?<button type="button" className="favorite-card-marker shortcut-remove" aria-label={'Quitar acceso directo: '+title} aria-pressed={marked} onClick={()=>toggle(title)}><MaterialIcon name="close" size={16}/></button>:<span className="favorite-card-marker" aria-hidden="true"><FavoriteIcon filled/></span>}
   </Tag>
  })}</div>:<button type="button" className="favorite-empty" onClick={onBrowse}><FavoriteIcon/><span><strong>Agregá tus accesos directos</strong><small>Deslizá un trámite hacia la derecha para guardarlo acá.</small></span><ExplorationIcon name="chevron"/></button>}
 </section>
}
