// Fictional activity catalogue transcribed from Figma Agenda V2 (November–December 2026).
export const filterGroups=[
 {key:'type',label:'Tipo de actividad',options:['Aeróbica','Artes del movimiento','Charla','Cine','Circo','Conversatorio','Cuerpo–mente','Danza','Danza/baile','Encuentro literario','Entrenamiento','Evento','Exposición','Función','Humor','Infantil','Jornada','Literatura','Magia','Muestra','Música','Pileta','Postural','Presentación','Taller','Taller ambiental','Taller artístico','Taller de danza','Taller musical','Teatro','Torneo','Títeres','Varieté','Visita guiada']},
 {key:'category',label:'Categoría',options:['Ambiental','Cultural','Deportiva y recreativa']},
 {key:'locality',label:'Localidad',options:['Albertina','Banfield','Budge','Centenario','Fiorito','Lamadrid','Llavallol','Lomas de Zamora','Parque Barón','San José','Santa Catalina','Temperley','Turdera']},
 {key:'date',label:'Fecha',options:['Esta semana','Este fin de semana','Hoy']},
] as const
export type FilterKey=typeof filterGroups[number]['key']
export type AgendaFilters=Record<FilterKey,string[]>
export const emptyFilters=():AgendaFilters=>({type:[],category:[],locality:[],date:[]})
export type Activity={id:string;title:string;type:string;filterTypes:string[];category:string;locality:string;place:string;address:string;dateLabel:string;start:string;end:string;weekday?:number;time:string;image:string;description:string;tags?:string[];extra?:string;registrationMode?:'in-person'|'online';registrationInformation?:string}
const parque={place:'Parque de Lomas',address:'Frías y Portela',locality:'Lomas de Zamora'}
const plaza={place:'Plaza Grigera',address:'Av. Hipólito Yrigoyen 8700',locality:'Lomas de Zamora'}
const football={title:'Fútbol en Comunidad',type:'Entrenamiento',filterTypes:['Entrenamiento'],category:'Deportiva y recreativa',time:'16:00 a 18:00 HS',image:'sport',description:'Entrenamientos gratuitos de fútbol abiertos a la comunidad en distintos espacios de Lomas de Zamora. Cada día se desarrolla en una sede diferente.\nLas actividades comparten una misma propuesta y se organizan en distintas programaciones para facilitar la asistencia en cada barrio.',tags:['Se suspende por lluvia']}
const yoga={title:'Yoga en Comunidad',type:'Cuerpo–mente',filterTypes:['Cuerpo–mente'],category:'Deportiva y recreativa',image:'yoga',description:'Clases de yoga abiertas a la comunidad para trabajar la movilidad, la respiración y la relajación. La propuesta es la misma en ambas sedes y está pensada para personas con distintos niveles de experiencia.\nElegí el día y lugar que te resulte más cómodo.'}
const music={title:'Folklore en Comunidad',type:'Música',filterTypes:['Música'],category:'Cultural',time:'17:00 HS',image:'music',description:'Encuentros abiertos de música y danza folklórica en Plaza Grigera, con la participación de diferentes artistas de nuestra comunidad.\nUna propuesta gratuita para disfrutar la música en vivo. La programación artística puede variar en cada encuentro.',tags:['Se suspende por lluvia']}
export const activities:Activity[]=[
 {...yoga,id:'yoga-evita',place:'Polideportivo Evita',address:'Atenas 2002',locality:'Albertina',dateLabel:'Todos los jueves\nDel 12 de noviembre al 17 de diciembre',start:'2026-11-12',end:'2026-12-17',weekday:4,time:'18:00 a 19:00 HS'},
 {...football,...parque,id:'football-parque',dateLabel:'Todos los jueves\nDel 12 al 26 de noviembre',start:'2026-11-12',end:'2026-11-26',weekday:4},
 {...parque,id:'recycle',title:'Jornada de reciclaje',type:'Jornada',filterTypes:['Jornada','Taller ambiental'],category:'Ambiental',dateLabel:'Sábado 14 de noviembre',start:'2026-11-14',end:'2026-11-14',time:'10:00 a 14:00 HS',image:'recycle',description:'Encuentro abierto para promover la separación de residuos y recibir materiales reciclables. Una propuesta gratuita para compartir buenas prácticas ambientales en comunidad.\nTraé tus materiales reciclables limpios y secos. Durante la jornada se compartirá información sobre separación y reutilización de residuos.'},
 {...music,...plaza,id:'folklore-14',dateLabel:'Sábado 14 de noviembre',start:'2026-11-14',end:'2026-11-14',extra:'Andrea Gauna y Lautaro Rotela'},
 {...music,...plaza,id:'folklore-21',dateLabel:'Sábado 21 de noviembre',start:'2026-11-21',end:'2026-11-21',tags:['Se suspende por lluvia'],extra:'Brian Albornoz y Luz Pedrosa'},
 {...parque,id:'garden',title:'Taller de huerta comunitaria',type:'Taller',filterTypes:['Taller','Taller ambiental'],category:'Ambiental',dateLabel:'Todos los miércoles\nDel 11 al 25 de noviembre',start:'2026-11-11',end:'2026-11-25',weekday:3,time:'15:00 a 17:00 HS',image:'garden',description:'Encuentros gratuitos para aprender técnicas básicas de cultivo y cuidado de huertas comunitarias.\nNo hace falta tener experiencia previa. Se comparten herramientas y prácticas sencillas para comenzar a cultivar.',registrationMode:'in-person',registrationInformation:'La inscripción se realiza de manera presencial en la sede de la actividad. Consultá allí los días y horarios disponibles.',tags:['Disciplina inclusiva','Requiere inscripción']},
 {...yoga,...plaza,id:'yoga-plaza',dateLabel:'Todos los martes\nDel 10 de noviembre al 15 de diciembre',start:'2026-11-10',end:'2026-12-15',weekday:2,time:'09:00 a 10:00 HS',tags:['Se suspende por lluvia']},
 {...parque,id:'photo',title:'Muestra fotográfica barrial',type:'Muestra',filterTypes:['Muestra'],category:'Cultural',dateLabel:'Todos los días\nDel 10 al 17 de noviembre',start:'2026-11-10',end:'2026-11-17',time:'11:00 a 19:00 HS',image:'art',description:'Exposición abierta con producciones fotográficas de vecinos y vecinas de distintos barrios de Lomas de Zamora. La muestra puede recorrerse durante varios días.\nLa propuesta invita a conocer miradas de nuestra comunidad a través de fotografías y relatos visuales.'},
 {...parque,id:'compost',title:'Taller de compostaje',type:'Taller',filterTypes:['Taller','Taller ambiental'],category:'Ambiental',dateLabel:'Todos los sábados\nDel 7 al 28 de noviembre',start:'2026-11-07',end:'2026-11-28',weekday:6,time:'10:00 a 12:00 HS',image:'garden',description:'Taller gratuito para aprender prácticas de compostaje domiciliario y separación de residuos orgánicos mediante encuentros semanales.\nCada encuentro combina una explicación sencilla y una actividad práctica. No se requieren conocimientos previos.',registrationMode:'online',tags:['Disciplina inclusiva','Requiere inscripción']},
 {...football,...plaza,id:'football-plaza',dateLabel:'Todos los martes\nDel 10 al 30 de noviembre',start:'2026-11-10',end:'2026-11-30',weekday:2},
]
export function normalized(text:string){return text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function dayKey(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function occurrence(a:Activity,d:Date){const key=dayKey(d);return key>=a.start&&key<=a.end&&(a.weekday===undefined||a.weekday===d.getDay())}
function dateMatch(a:Activity,option:string,now:Date){
 if(option==='Hoy')return occurrence(a,now)
 const monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7)
 const first=option==='Este fin de semana'?5:0
 for(let i=first;i<7;i++){const d=new Date(monday);d.setDate(d.getDate()+i);if(occurrence(a,d))return true}
 return false
}
export function filterActivities(query:string,filters:AgendaFilters,now=new Date()){
 const q=normalized(query.trim())
 const order=['folklore-21','recycle','folklore-14','yoga-evita','football-parque','garden','yoga-plaza','photo','football-plaza','compost']
 return [...activities].sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id)).filter(a=>(!q||normalized([a.title,a.type,a.category,a.locality,a.place,a.address,a.description,a.extra].join(' ')).includes(q))&&(!filters.type.length||filters.type.some(t=>normalized(a.type)===normalized(t)))&&(!filters.category.length||filters.category.includes(a.category))&&(!filters.locality.length||filters.locality.includes(a.locality))&&(!filters.date.length||filters.date.some(d=>dateMatch(a,d,now))))
}
export function countFilters(filters:AgendaFilters){return Object.values(filters).reduce((n,a)=>n+a.length,0)}
