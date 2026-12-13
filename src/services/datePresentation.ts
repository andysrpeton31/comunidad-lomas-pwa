/** Local date, without a comma between weekday and day. */
export function fullDate(value:string|Date){const d=typeof value==='string'?new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T00:00:00':value):value;if(Number.isNaN(d.getTime()))return typeof value==='string'?value:'';return d.toLocaleDateString('es-AR',{weekday:'long'})+' '+d.toLocaleDateString('es-AR',{day:'numeric',month:'long'})}
