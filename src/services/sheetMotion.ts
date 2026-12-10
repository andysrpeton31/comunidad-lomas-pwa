export type SheetSnap='compact'|'expanded'
export function sheetBounds(viewport:number,optionCount:number,contentHeight?:number){
  const limit=Math.max(120,Math.floor(viewport*.92))
  const natural=contentHeight??(104+Math.max(1,optionCount)*56+Math.max(0,optionCount-1)*4)
  const max=Math.min(limit,natural)
  const compact=Math.min(max,Math.max(Math.min(220,max),Math.floor(viewport*.65)))
  return {compact,max}
}
export function resolveSheetDrag(startHeight:number,endHeight:number,compact:number,max:number):SheetSnap|'dismiss'{
  const delta=endHeight-startHeight
  if(endHeight<compact-Math.min(80,compact*.32))return 'dismiss'
  if(delta>40)return 'expanded'
  if(delta< -40)return 'compact'
  return Math.abs(endHeight-max)<Math.abs(endHeight-compact)?'expanded':'compact'
}
