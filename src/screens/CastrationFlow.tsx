import {readStoredArray} from '../services/storage'
import {fullDate,localDate} from '../services/datePresentation'
import {MaterialIcon} from '../components/MaterialIcon'
import {TextField,Field} from '../components/UIControls'
import {CastrationLocation,CASTRATION_LOCATION} from '../components/ManagementLocation'
import {BookingActions,BookingDates,BookingHours} from '../components/BookingControls'
import {ProcedureStepper} from '../components/ProcedureStepper'
import {useState,useEffect,useRef} from 'react'
import {ExplorationIcon} from '../components/ExplorationIcon'
import {BookingTicket} from '../components/BookingTicket'
export type CastrationPage='castrationEntry'|'castrationAnimal'|'castrationSex'|'castrationSchedule'|'castrationReview'|'castrationConfirmed'|'castrationDetail'|'castrationCancel'
type Animal='Perro'|'Gato'
type Sex='Hembra'|'Macho'
export type Castration={id:string;animal:Animal;sex:Sex;date:string;time:string;petName?:string;status?:'active'|'cancelled'}
const KEY='lomas.demo.castrations',NOTICE='lomas.demo.castrationNotice'
export function loadCastrations():Castration[]{return readStoredArray<Castration>(KEY)}
export function castrationStatus(b:Castration,now=Date.now()):'active'|'cancelled'|'completed'{return b.status==='cancelled'?'cancelled':new Date(b.date+'T'+b.time+':00').getTime()<=now?'completed':'active'}
export function cancelCastration(id:string){const bookings=loadCastrations();const target=bookings.find(b=>b.id===id);if(!target||castrationStatus(target)!=='active')return false;localStorage.setItem(KEY,JSON.stringify(bookings.map(b=>b.id===id?{...b,status:'cancelled'}:b)));return true}
export const castrationType=(b:Pick<Castration,'animal'|'sex'>)=>(b.animal==='Perro'?'Canino':'Felino')+' '+b.sex
export const petDisplayName=(b:Pick<Castration,'animal'|'sex'|'petName'>)=>b.petName?.trim()||(b.animal==='Perro'?(b.sex==='Hembra'?'Perra':'Perro'):(b.sex==='Hembra'?'Gata':'Gato'))
export const castrationDate=fullDate
function nextDays(){const base=new Date();const until=(8-base.getDay())%7||7;base.setDate(base.getDate()+until);return Array.from({length:3},(_,i)=>{const d=new Date(base);d.setDate(d.getDate()+i);return localDate(d)})}
const times=['09:00','09:30','10:00','10:30','11:00','12:00']
export function CastrationTicket({booking,confirmed=false}:{booking:Castration;confirmed?:boolean}){return <BookingTicket title="TURNO DE CASTRACIÓN" time={booking.time+' HS'} confirmed={confirmed} items={[['ticket-date','FECHA',castrationDate(booking.date)],['ticket-time','HORARIO',booking.time+' HS'],['ticket-location','LUGAR',CASTRATION_LOCATION.place+' · '+CASTRATION_LOCATION.address],['ticket-players','TIPO DE TRÁMITE',castrationType(booking)],...(booking.petName?.trim()?[[booking.animal==='Perro'?'dog':'cat','MASCOTA',booking.petName.trim()]]:[])]}/>}
export function CastrationFlow({page,onNavigate,onHome,onBrowse,onComplete,onDetail}:{page:CastrationPage;onNavigate:(p:CastrationPage)=>void;onHome:()=>void;onBrowse:()=>void;onComplete:(b:Castration)=>void;onDetail:()=>void}){
 const [open,setOpen]=useState(true),[notice,setNotice]=useState(()=>localStorage.getItem(NOTICE)==='1'),[toast,setToast]=useState('')
 const [animal,setAnimal]=useState<Animal|null>(null),[sex,setSex]=useState<Sex|null>(null),[date,setDate]=useState(''),[time,setTime]=useState(''),[petName,setPetName]=useState('')
 const [completed,setCompleted]=useState<Castration|null>(null),[error,setError]=useState('')
 const locked=useRef(false)
 const days=nextDays()
 useEffect(()=>{if(!toast)return;const id=window.setTimeout(()=>setToast(''),3500);return()=>window.clearTimeout(id)},[toast])
 function toggleNotice(){const next=!notice;setNotice(next);localStorage.setItem(NOTICE,next?'1':'0');setToast(next?'Activaste las notificaciones. Te avisaremos cuando se habiliten los turnos.':'Desactivaste las notificaciones de castración.')}
 function start(){if(!open||!demoSlot)return;setAnimal(null);setSex(null);setPetName('');setDate('');setTime('');setCompleted(null);locked.current=false;setError('');onNavigate('castrationAnimal')}
 function actions(label:string,next:()=>void,_back:()=>void,disabled=false){return <BookingActions primary={label} onPrimary={next} secondary={page==='castrationReview'&&label==='Confirmar turno'?'Cancelar gestión':undefined} onSecondary={onBrowse} confirmDiscard disabled={disabled}/>}
 function selectOption<T extends Animal|Sex>(values:T[],selected:T|null,change:(v:T)=>void){return <div className="castration-option-grid">{values.map(v=><button type="button" key={v} aria-pressed={selected===v} className={selected===v?'selected':''} onClick={()=>change(v)}>{v==='Perro'||v==='Gato'?<ExplorationIcon name={v==='Perro'?'dog':'cat'}/>:<MaterialIcon name={v==='Macho'?'male':'female'} size={48}/>}<strong>{v}</strong></button>)}</div>}
 function available(d:string,t:string){return t!=='10:30'&&!loadCastrations().some(b=>b.status!=='cancelled'&&b.date===d&&b.time===t)}
 const demoSlot=days.flatMap(d=>times.filter(t=>available(d,t)).map(t=>({date:d,time:t})))[0]
 const draft: Castration|null=animal&&sex&&date&&time?{id:'',animal,sex,date,time,...(petName.trim()?{petName:petName.trim()}:{})}:null
 function confirm(){if(!draft||locked.current)return;if(!available(date,time)){setError('El horario ya no está disponible. Elegí otro turno.');return}locked.current=true;const b={...draft,id:String(Date.now())};try{localStorage.setItem(KEY,JSON.stringify([...loadCastrations(),b]));setCompleted(b);onComplete(b);onNavigate('castrationConfirmed')}catch{locked.current=false;setError('No pudimos guardar el turno de prueba. Intentá nuevamente.')}}
 const steps:Partial<Record<CastrationPage,{step:number;title:string}>>={castrationAnimal:{step:1,title:'Tipo de animal'},castrationSex:{step:2,title:'Sexo'},castrationSchedule:{step:3,title:'Fecha y horario'},castrationReview:{step:4,title:'Datos del turno'}}
 const progress=steps[page]
 return <main className="booking-content castration-flow" data-castration-page={page}>
 {progress&&<ProcedureStepper step={progress.step} total={4} title={progress.title}/>}
 {page==='castrationEntry'&&<><section className="castration-intro"><h1>Castración de perros y gatos</h1><p>Solicitá un turno para castrar a tu animal en Lomas de Zamora.</p><span className={'castration-status '+(open&&demoSlot?'available':'closed')}>{open&&demoSlot?'Turnos disponibles':open?'Sin disponibilidad':'Turnos cerrados'}</span></section><section className="castration-info"><h2>{open?'Turnos disponibles':'Próxima apertura'}</h2><div className="castration-opening"><ExplorationIcon name="ticket-date"/><div><strong>Todos los viernes</strong><p>12:00 HS</p></div></div></section><CastrationLocation/>{open?<section className="castration-info"><h2>Antes de solicitar</h2><p>Vivís en Lomas de Zamora. Presentate con tu DNI y el animal. El turno se confirma al solicitarlo. Para modificarlo, anulalo y solicitá otro.</p></section>:<div className="castration-notify"><div><strong>Avisame cuando se habiliten</strong><p>Recibí una notificación en tu celular.</p></div><button className="castration-switch" type="button" role="switch" aria-label="Avisame cuando se habiliten" aria-checked={notice} onClick={toggleNotice}><span/></button></div>}<button type="button" className="booking-demo-link" onClick={()=>setOpen(v=>!v)}>DEV · Simular turnos {open?'cerrados':'abiertos'}</button>{open&&!demoSlot&&<div className="message" role="status"><ExplorationIcon name="info"/><div><strong>No hay turnos disponibles.</strong><p>Todos los horarios habilitados están ocupados. Volvé a consultar en la próxima apertura.</p></div></div>}{actions('Sacar turno',start,onBrowse,!open||!demoSlot)}</>}
 {page==='castrationAnimal'&&<><section className="castration-selection"><p>Seleccioná qué animal querés castrar.</p>{selectOption<Animal>(['Perro','Gato'],animal,setAnimal)}</section>{actions('Continuar',()=>onNavigate('castrationSex'),()=>onNavigate('castrationEntry'),!animal)}</>}
 {page==='castrationSex'&&<><section className="castration-selection"><p>Seleccioná el sexo del animal.</p>{selectOption<Sex>(['Hembra','Macho'],sex,setSex)}{sex&&<div className="castration-pet-name"><Field label="¿Cómo se llama tu mascota? (opcional)"><TextField type="text" placeholder="Ingresá su nombre" value={petName} onChange={e=>setPetName(e.target.value)} maxLength={60} autoComplete="off"/></Field></div>}</section>{actions('Continuar',()=>onNavigate('castrationSchedule'),()=>onNavigate('castrationAnimal'),!sex)}</>}
 {page==='castrationSchedule'&&<>{!demoSlot&&<div className="message" role="status"><ExplorationIcon name="info"/><div>No hay turnos disponibles para los días habilitados. Volvé a consultar más adelante.</div></div>}{animal&&sex&&<div className="castration-pet-summary"><span className="castration-pet-icon"><ExplorationIcon name={animal==='Perro'?'dog':'cat'}/></span><div><strong>{petDisplayName({animal,sex,petName})}</strong><p>{castrationType({animal,sex})}</p></div></div>}<BookingDates days={days} selected={date} description="Elegí uno de los días disponibles." onSelect={day=>{setDate(day);setTime('')}}/><BookingHours slots={times} selected={time||null} available={slot=>!!date&&available(date,slot)} onSelect={setTime} format={slot=>slot}/>{actions('Continuar',()=>onNavigate('castrationReview'),()=>onNavigate('castrationSex'),!draft||!available(date,time))}</>}
 {page==='castrationReview'&&!draft&&<><p role="alert">Iniciá un nuevo turno para completar los datos.</p>{actions('Iniciar nuevo turno',()=>onNavigate('castrationEntry'),onBrowse)}</>}{page==='castrationReview'&&draft&&<><CastrationTicket booking={draft}/>{error&&<p role="alert">{error}</p>}{actions('Confirmar turno',confirm,()=>onNavigate('castrationSchedule'))}</>}
 {page==='castrationConfirmed'&&completed&&<><div className="newsletter-success booking-success"><ExplorationIcon name="success"/><h2>Turno confirmado</h2><p>Ya tenés un turno para castrar a tu animal.</p><small>Turno de prueba: no se registra en el Municipio.</small></div><CastrationTicket booking={completed} confirmed/><div className="booking-actions"><button type="button" className="primary" onClick={onHome}>Volver al inicio</button><button type="button" className="secondary" onClick={onDetail}>Ver detalle de la gestión</button></div></>}
 {toast&&<div className="favorite-toast" role="status"><span>{toast}</span></div>}
 </main>
}
