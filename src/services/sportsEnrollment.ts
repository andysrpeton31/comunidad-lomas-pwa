import {readStoredArray} from './storage'
export const SPORTS_TITLE='Actividades deportivas'
export type SportsPage='sportEntry'|'sportList'|'sportActivity'|'sportSchedule'|'sportRecipient'|'sportForm'|'sportContact'|'sportOtherContact'|'sportHealth'|'sportDocs'|'sportReview'|'sportConfirmed'|'sportDetail'
export type Commission={id:string;day:string;time:string;teacher:string;seats:number;state?:'closed'|'waiting'}
export type SportActivity={id:string;title:string;category:string;age:string;venue:string;address:string;level:string;type:string;description:string;listTitle?:string;order?:number;tags?:string[];commissions:Commission[]}
const swimming:SportActivity={id:'natacion',title:'Escuela de natación',category:'Deportes acuáticos',age:'Todas las edades',venue:'Natatorio Gregorio «Guyo» Sember',address:'Av. Adolfo Alsina 1865',level:'Medio',type:'Recreativo',description:'La natación es una actividad que favorece la coordinación, la resistencia y la confianza en el agua. Las clases se organizan según el nivel y las edades de cada grupo.',listTitle:'Equipo de natación',order:2,tags:['Prueba previa','Disciplina inclusiva'],commissions:[
 {id:'natacion-1',day:'Lunes',time:'16:00 a 18:00 hs',teacher:'Varios profesores',seats:37},
 {id:'natacion-4',day:'Jueves',time:'16:00 a 18:00 hs',teacher:'Juan Carlos',seats:40},
 {id:'natacion-2',day:'Sábados',time:'16:00 a 18:00 hs',teacher:'Roberto Cediño',seats:40,state:'closed'},
 {id:'natacion-3',day:'Jueves',time:'14:00 a 14:50 hs',teacher:'Varios profesores',seats:0,state:'waiting'}
]}
// Oferta de ejemplo del Figma 3040:78492; las comisiones adicionales son simuladas.
const park='Parque Municipal Eva Perón', combat='Gimnasio de Deportes de Combate', arrotea='Molina Arrotea 2295'
function demoSport(id:string,title:string,category:string,order:number,venue:string,age='Todas las edades',type='Recreativo',tags:string[]=[]):SportActivity{
 return {id,title,category,order,venue,age,type,tags,address:arrotea,level:'Medio',description:'Conocé la propuesta y consultá las comisiones disponibles para esta actividad.',commissions:[{id:id+'-1',day:'Martes',time:'15:00 a 16:00 hs',teacher:'Equipo de Deportes',seats:12}]}
}
export const sportActivities:SportActivity[]=[
 swimming,
 demoSport('atletismo','Entrenamiento para Lomas corre en comunidad','Atletismo y actividades aeróbicas',1,park),
 demoSport('equipo-natacion-rossi','Equipo de natación','Deportes acuáticos',3,'Natatorio Jorge Omar Rossi','De 6 a 13 años','Recreativo',['Prueba previa','Disciplina inclusiva']),
 demoSport('boccia','Boccia · Adaptado','Deportes adaptados',4,park,'Todas las edades','Recreativo',['Disciplina inclusiva']),
 demoSport('boxeo-adaptado','Boxeo','Artes marciales y combate',5,combat,'Todas las edades','Recreativo',['Disciplina inclusiva']),
 demoSport('boxeo-general','Boxeo','Artes marciales y combate',6,combat),
 demoSport('boxeo-sin-contacto','Boxeo sin contacto','Artes marciales y combate',7,combat,'De 6 a 14 años'),
 demoSport('boxeo','Boxeo femenino','Artes marciales y combate',8,combat,'Todas las edades','Recreativo - Competitivo'),
 demoSport('funcional','Entrenamiento funcional','Gimnasia y preparación física',9,park)
]
export type SportParticipant={firstName:string;lastName:string;dni:string}
export type SportEnrollment={id:string;activityId:string;commissionId:string;status:'pending'|'waiting'|'cancelled';recipient:'self'|'other';year:number;participation?:string;participant?:SportParticipant}
const key='lomas.demo.sports-enrollments'
export function loadSportsEnrollments(){return readStoredArray<SportEnrollment>(key).filter(e=>sportActivities.some(a=>a.id===e.activityId&&a.commissions.some(c=>c.id===e.commissionId)))}
export const sportFor=(e:SportEnrollment)=>sportActivities.find(a=>a.id===e.activityId)!
export const commissionFor=(e:SportEnrollment)=>sportFor(e).commissions.find(c=>c.id===e.commissionId)!
export const sportStatus=(status:SportEnrollment['status'])=>status==='pending'?'Pendiente de confirmación':status==='waiting'?'En lista de espera':'Cancelada'
export const ownSportLimit=(rows:SportEnrollment[],year=new Date().getFullYear())=>rows.filter(x=>x.recipient==='self'&&x.year===year&&x.status!=='cancelled').length>=2
export function saveSportsEnrollment(activity:SportActivity,commission:Commission,recipient:SportEnrollment['recipient'],participation=activity.type,participant?:SportParticipant){
 const current=loadSportsEnrollments(),year=new Date().getFullYear()
 if(commission.state==='closed')throw new Error('Esta comisión no está disponible.')
 if(recipient==='self'&&ownSportLimit(current,year))throw new Error('Alcanzaste el límite de 2 actividades. Podés inscribir a otra persona.')
 if(recipient==='self'&&current.some(x=>x.year===year&&x.activityId===activity.id&&x.recipient==='self'&&x.status!=='cancelled'))throw new Error('Ya tenés una solicitud para esta actividad. Podés verla en Mis gestiones.')
 const row:SportEnrollment={id:String(Date.now()),activityId:activity.id,commissionId:commission.id,recipient,year,participation,...(recipient==='other'&&participant?{participant}:{}),status:commission.state==='waiting'?'waiting':'pending'}
 localStorage.setItem(key,JSON.stringify([...current,row]))
 return row
}
export function cancelSportsEnrollment(id:string){
 const rows=loadSportsEnrollments();if(!rows.some(row=>row.id===id&&row.status!=='cancelled'))return false
 localStorage.setItem(key,JSON.stringify(rows.map(row=>row.id===id?{...row,status:'cancelled'}:row)))
 return true
}
