import {procedureItems,isProcedureEnabled} from './procedureCatalog'
export const FAVORITES_KEY='lomas.demo.favorites'
export function readFavorites():string[]{try{const v:unknown=JSON.parse(localStorage.getItem(FAVORITES_KEY)||'[]');return Array.isArray(v)?[...new Set(v.filter((x):x is string=>typeof x==='string'&&isProcedureEnabled(x)))]:[]}catch{return []}}
export function saveFavorites(titles:string[]){try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(titles))}catch{/* Current session still retains the selection. */}}
const specialIcons:Record<string,string>={'Hospital de animales':'quick-vet','Turnos de salud':'quick-health','Licencia de conducir':'quick-license','Tasas':'quick-payments'}
export function favoriteIcon(title:string){return specialIcons[title]??Object.entries(procedureItems).find(([,items])=>items.some(item=>item.title===title))?.[0]??'info'}
