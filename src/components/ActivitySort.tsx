import {DropdownSheet} from './DropdownSheet'
import {AgendaIcon as Icon} from './AgendaIcon'
export type ActivityOrder='default'|'az'|'za'
const options=[{value:'default',label:'Orden predeterminado'},{value:'az',label:'Alfabético A-Z'},{value:'za',label:'Alfabético Z-A'}]
export function sortActivities<T extends {title:string}>(items:T[],order:ActivityOrder):T[]{return order==='default'?items:[...items].sort((a,b)=>order==='az'?a.title.localeCompare(b.title,'es'):b.title.localeCompare(a.title,'es'))}
export function ActivitySortTrigger({onOpen}:{onOpen:()=>void}){return <button type="button" className="agenda-link agenda-sort" aria-haspopup="dialog" onClick={onOpen}><Icon name="sort"/> Ordenar</button>}
export function ActivitySortSheet({id,label,value,onDismiss,onPick}:{id:string;label:string;value:ActivityOrder;onDismiss:()=>void;onPick:(v:ActivityOrder)=>void}){return <DropdownSheet id={id} label={label} value={value} options={options} onDismiss={onDismiss} onPick={v=>onPick(v as ActivityOrder)}/>}
