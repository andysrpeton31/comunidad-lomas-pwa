import {readStoredArray} from './storage'
export const SPORTS_TITLE='Actividades deportivas'
export type SportsPage='sportEntry'|'sportList'|'sportActivity'|'sportSchedule'|'sportRecipient'|'sportForm'|'sportContact'|'sportOtherContact'|'sportHealth'|'sportDocs'|'sportReview'|'sportConfirmed'|'sportDetail'
export type Commission={id:string;day:string;time:string;teacher:string;seats:number;state?:'closed'|'waiting'}
export type SportActivity={id:string;title:string;category:string;age:string;venue:string;address:string;level:string;type:string;description:string;commissions:Commission[]}
const swimming:SportActivity={id:'natacion',title:'Escuela de natación',category:'Deportes acuáticos',age:'Todas las edades',venue:'Natatorio Gregorio «Guyo» Sember',address:'Av. Adolfo Alsina 1865',level:'Medio',type:'Recreativo',description:'Aprendé y practicá natación con una propuesta adaptada a tu nivel.',commissions:[
 {id:'natacion-1',day:'Lunes',time:'16:00 a 18:00 hs',teacher:'Varios profesores',seats:37},
 {id:'natacion-2',day:'Jueves',time:'09:30 a 10:20 hs',teacher:'Varios profesores',seats:0,state:'closed'},
 {id:'natacion-3',day:'Jueves',time:'14:00 a 14:50 hs',teacher:'Varios profesores',seats:0,state:'waiting'}
]}
export const sportActivities:SportActivity[]=[
 swimming,
 {id:'atletismo',title:'Atletismo recreativo',category:'Atletismo',age:'Consultá los requisitos en la sede',venue:'Parque Municipal Eva Perón',address:'Lomas de Zamora',level:'Inicial',type:'Recreativo',description:'Practicá carreras, saltos y ejercicios de coordinación.',commissions:[{id:'atletismo-1',day:'Martes',time:'15:00 a 16:00 hs',teacher:'Equipo de Deportes',seats:12}]},
 {id:'boxeo',title:'Boxeo femenino',category:'Artes marciales y combate',age:'Consultá los requisitos en la sede',venue:'Gimnasio de Deportes de Combate',address:'Lomas de Zamora',level:'Medio',type:'Recreativo',description:'Entrená técnica de boxeo y preparación física en una propuesta recreativa.',commissions:[{id:'boxeo-1',day:'Miércoles',time:'17:00 a 18:00 hs',teacher:'Equipo de Deportes',seats:4}]}
]
export type SportEnrollment={id:string;activityId:string;commissionId:string;status:'pending'|'waiting'|'cancelled';recipient:'self'|'other';year:number}
const key='lomas.demo.sports-enrollments'
export function loadSportsEnrollments(){return readStoredArray<SportEnrollment>(key).filter(e=>sportActivities.some(a=>a.id===e.activityId&&a.commissions.some(c=>c.id===e.commissionId)))}
export const sportFor=(e:SportEnrollment)=>sportActivities.find(a=>a.id===e.activityId)!
export const commissionFor=(e:SportEnrollment)=>sportFor(e).commissions.find(c=>c.id===e.commissionId)!
export const sportStatus=(status:SportEnrollment['status'])=>status==='pending'?'Pendiente de confirmación':status==='waiting'?'En lista de espera':'Cancelada'
export const ownSportLimit=(rows:SportEnrollment[],year=new Date().getFullYear())=>rows.filter(x=>x.recipient==='self'&&x.year===year&&x.status!=='cancelled').length>=2
export function saveSportsEnrollment(activity:SportActivity,commission:Commission,recipient:SportEnrollment['recipient']){
 const current=loadSportsEnrollments(),year=new Date().getFullYear()
 if(commission.state==='closed')throw new Error('Esta comisión no está disponible.')
 if(recipient==='self'&&ownSportLimit(current,year))throw new Error('Alcanzaste el límite de 2 actividades. Podés inscribir a otra persona.')
 if(recipient==='self'&&current.some(x=>x.year===year&&x.activityId===activity.id&&x.recipient==='self'&&x.status!=='cancelled'))throw new Error('Ya tenés una solicitud para esta actividad. Podés verla en Mis gestiones.')
 const row:SportEnrollment={id:String(Date.now()),activityId:activity.id,commissionId:commission.id,recipient,year,status:commission.state==='waiting'?'waiting':'pending'}
 localStorage.setItem(key,JSON.stringify([...current,row]))
 return row
}
export function cancelSportsEnrollment(id:string){
 const rows=loadSportsEnrollments();if(!rows.some(row=>row.id===id&&row.status!=='cancelled'))return false
 localStorage.setItem(key,JSON.stringify(rows.map(row=>row.id===id?{...row,status:'cancelled'}:row)))
 return true
}
