/** Read persisted demo lists, retaining the previous empty-list fallback for invalid data. */
export function readStoredArray<T>(key:string):T[]{
 try{const value:unknown=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(value)?value:[]}catch{return []}
}
