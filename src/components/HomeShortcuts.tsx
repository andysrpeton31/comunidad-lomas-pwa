import {ExplorationIcon} from './ExplorationIcon'
import {FavoriteIcon} from './FavoriteControls'
import {favoriteIcon} from '../services/favorites'

type Props={items:string[];editing:boolean;onToggle:()=>void;onOpen:(title:string)=>void;onRemove:(title:string)=>void;onBrowse:()=>void}
export function HomeShortcuts({items,editing,onToggle,onOpen,onRemove,onBrowse}:Props){
 return <section className="home-quick-section">
  <div className="home-section-heading">
   <div className="shortcut-heading"><h2>Accesos directos</h2>{items.length>0&&<button className="shortcut-edit" type="button" aria-label={editing?'Finalizar edición de accesos directos':'Editar accesos directos'} aria-pressed={editing} onClick={onToggle}>{editing?<svg className="shortcut-check-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>:<ExplorationIcon name="edit"/>}</button>}</div>
   <p>{editing?'Tocá la X para quitar un acceso directo.':'Accedé rápido a tus trámites favoritos.'}</p>
  </div>
  {items.length?<div className="home-quick-grid" aria-label="Accesos directos desplazables">{items.map(title=>{
   const Tag=editing?'div':'button'
   return <Tag key={title} className="home-quick-card favorite-card" {...(editing?{}:{type:'button' as const,'aria-label':title,onClick:()=>onOpen(title)})}>
    <ExplorationIcon name={favoriteIcon(title)}/><span className="favorite-card-label">{title}</span>
    {editing?<button type="button" className="favorite-card-marker shortcut-remove" aria-label={'Quitar acceso directo: '+title} onClick={()=>onRemove(title)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button>:<span className="favorite-card-marker" aria-hidden="true"><FavoriteIcon filled/></span>}
   </Tag>
  })}</div>:<button type="button" className="favorite-empty" onClick={onBrowse}><FavoriteIcon/><span><strong>Agregá tus accesos directos</strong><small>Deslizá un trámite hacia la derecha para guardarlo acá.</small></span><ExplorationIcon name="chevron"/></button>}
 </section>
}
