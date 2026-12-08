export type SheetSnap='compact'|'expanded'
export function sheetBounds(viewport:number,optionCount:number){
  const max=Math.max(120,Math.floor(viewport*.92))
  const compact=Math.min(max,Math.max(Math.min(220,max),Math.min(Math.floor(viewport*.55),112+Math.max(1,optionCount)*52)))
  return {compact,max}
}
export function resolveSheetDrag(startHeight:number,endHeight:number,compact:number,max:number):SheetSnap|'dismiss'{
  const delta=endHeight-startHeight
  if(endHeight<compact-Math.min(80,compact*.32))return 'dismiss'
  if(delta>40)return 'expanded'
  if(delta< -40)return 'compact'
  return Math.abs(endHeight-max)<Math.abs(endHeight-compact)?'expanded':'compact'
}
