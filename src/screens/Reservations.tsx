import {DevAutofill} from '../components/UIControls'
import {TextField} from '../components/UIControls'
import {MaterialIcon} from '../components/MaterialIcon'
import {BookingActions,BookingDates,BookingHours} from '../components/BookingControls'
import {ProcedureStepper} from '../components/ProcedureStepper'
// Local UX prototype only. No municipal services or personal data are transmitted.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import '../styles/reservations.css'
import { ExplorationIcon } from '../components/ExplorationIcon'
import {BookingTicket} from '../components/BookingTicket'
import {CastrationFlow,loadCastrations,castrationType,castrationDate,castrationStatus,cancelCastration,type CastrationPage,type Castration} from './CastrationFlow'
import {ManagementLocation,PadelLocation,CastrationLocation,TheaterLocation,CASTRATION_LOCATION} from '../components/ManagementLocation'
import {ReportFlow,type ReportPage} from './ReportFlow'
import {TheaterFlow,TheaterGuestsSummary,loadTheaterBookings,cancelTheaterBooking,cancelTheaterGuest,activeTheaterTickets,type TheaterPage,type TheaterBooking} from './TheaterFlow'
import {loadReports,type LocalReport} from '../services/reportCatalog'
import {TheaterTicketViewer,TheaterGuestCancellation} from '../components/TheaterTickets'
import {ConfirmationDialog} from '../components/ConfirmationDialog'

export type BookingPage='categories'|'sports'|'health'|'rules'|'court'|'schedule'|'game'|'guests'|'review'|'confirmed'|'gestiones'|'detail'|'cancel'|'unavailable'|'reportDetail'|ReportPage|CastrationPage|TheaterPage
type Guest={dni:string;firstName:string;lastName:string}
type Booking={id:string;court:string;date:string;hour:number;players:2|4;guests:Guest[];status:'active'|'cancelled'|'completed'}
const KEY='lomas.demo.bookings', LOCK='lomas.demo.bookingCooldown'
const emptyGuest=():Guest=>({dni:'',firstName:'',lastName:''})
const courtNames=['Cancha 1','Cancha 2','Cancha 3']
const hours=Array.from({length:12},(_,i)=>9+i)
const title='Reserva de cancha de pádel'
function load():Booking[]{try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function localDate(d:Date){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function dateObj(value:string){return new Date(value+'T00:00:00')}
function dates(){const now=new Date();return Array.from({length:3},(_,i)=>{const d=new Date(now);d.setDate(d.getDate()+i);return localDate(d)})}
function dateText(value:string){return dateObj(value).toLocaleDateString('es-AR',{day:'numeric',month:'long'})}
function hourText(h:number){return String(h).padStart(2,'0')+':00'}
function slotTime(date:string,hour:number){const d=dateObj(date);d.setHours(hour,0,0,0);return d.getTime()}

function bookingStatus(b:Booking,now=Date.now()){return b.status==='cancelled'?'cancelled':b.status==='completed'||slotTime(b.date,b.hour+1)<=now?'completed':'active'}
function MgIcon({name}:{name:string}){if(name==='dog'||name==='cat')return <ExplorationIcon className="management-icon" name={name}/>;return <MaterialIcon className="management-icon" name={name} size={20}/>}
const statusNames={active:'Reservado',cancelled:'Cancelado',completed:'Finalizado',registered:'Registrado',pending:'Pendiente',resolved:'Resuelto'} as const
type ManagementStatus=keyof typeof statusNames
function StatusChip({status}:{status:ManagementStatus}){return <span className={'management-status management-state-chip status-'+status}>{statusNames[status]}</span>}
function managementNumber(id:string){return ('2000000000'+id.replace(/\D/g,'')).slice(-10)}
function ManagementSummary({title,id,status,rows}:{title:string;id:string;status:ManagementStatus;rows:{icon:string;label:string;value:string}[]}){return <section className="management-card management-detail-card"><div className="management-detail-heading"><h2>{title}</h2><StatusChip status={status}/></div><div className="management-number"><MgIcon name="document"/><div><small>N.º de gestión</small><strong>{managementNumber(id)}</strong></div></div><div className="management-rows">{rows.map(row=><div key={row.label}><MgIcon name={row.icon}/><span>{row.label}</span><strong>{row.value}</strong></div>)}</div></section>}
function Notice({children}:{children:ReactNode}){return <div className="message booking-notice"><ExplorationIcon name="info"/><div>{children}</div></div>}

// Figma 1813:23044 / 1813:23077: one continuous outline, 11 complete teeth.
function Summary({booking,confirmed=false}:{booking:Booking;confirmed?:boolean}){
 const time=hourText(booking.hour)+' a '+hourText(booking.hour+1)+' h'
 return <BookingTicket title="RESERVA DE PÁDEL" time={time} confirmed={confirmed} items={[['ticket-date','FECHA',dateText(booking.date)],['ticket-time','HORARIO',time],['ticket-court','CANCHA',booking.court],['ticket-players','TIPO DE JUEGO',booking.players+' jugadores']]}/>
}
function GameCards({players,onChoose,showHeading=true}:{players:2|4|null;onChoose:(v:2|4)=>void;showHeading?:boolean}){
 return <section className="booking-date-section">{showHeading&&<h2>Tipo de juego</h2>}<p>Seleccioná la cantidad de jugadores.</p><div className="booking-game-grid">{([2,4] as const).map(n=><button type="button" key={n} aria-pressed={players===n} onClick={()=>onChoose(n)} className={players===n?'selected':''}><strong>{n}</strong><span>Jugadores</span></button>)}</div></section>
}
const nodeIds:Partial<Record<BookingPage,string|undefined>>={categories:'1694:27913',sports:'1694:27924',health:undefined,rules:'2333:60663',court:'2333:60690',schedule:'2333:60690',game:'2333:60940',guests:'2333:60961',review:'2333:61095',confirmed:'2333:61167',gestiones:undefined,detail:'1865:55864',cancel:'1694:28221',unavailable:'1694:28025',reportDetail:'1865:55402',reportIdentity:'2068:51442',reportCategory:'2068:51462',reportLocation:'2068:51570',reportDetails:'2068:51652',reportConfirmed:'2068:51702'}
export function Reservations({page:routePage,flowSession,onNavigate,onHome,onBrowse}:{page:BookingPage;flowSession:number;onNavigate:(p:BookingPage)=>void;onHome:()=>void;onBrowse:()=>void}){
  const legacyCancel=routePage==='cancel'?'padel':routePage==='theaterCancel'?'theater':routePage==='castrationCancel'?'castration':null
  const page:BookingPage=routePage==='cancel'?'detail':routePage==='theaterCancel'?'theaterDetail':routePage==='castrationCancel'?'castrationDetail':routePage
  const [pendingCancel,setPendingCancel]=useState<'padel'|'theater'|'castration'|null>(null)
  const cancelKind=pendingCancel??legacyCancel
  function closeCancellation(){setPendingCancel(null);setError('');if(legacyCancel)onNavigate(page)}
  const [bookings,setBookings]=useState(load)
  const [theaterBookings,setTheaterBookings]=useState(loadTheaterBookings)
  const [theaterId,setTheaterId]=useState('')
  const [pendingGuest,setPendingGuest]=useState<number|null>(null)
  const [showTheaterTickets,setShowTheaterTickets]=useState(false)
  const theaterBooking=theaterBookings.find(b=>b.id===theaterId)
  const [reports,setReports]=useState(loadReports)
  const [castrations,setCastrations]=useState(loadCastrations)
  const [castrationId,setCastrationId]=useState('')
  const castration=castrations.find(x=>x.id===castrationId)
  const [reportId,setReportId]=useState('')
  const reportFlowPages=['reportIdentity','reportCategory','reportLocation','reportDetails','reportConfirmed']
  const inReportFlow=reportFlowPages.includes(page)
  const [managementTab,setManagementTab]=useState<'active'|'history'>('active')
  const [now,setNow]=useState(Date.now)
  useEffect(()=>{const t=window.setInterval(()=>setNow(Date.now()),30000);const refresh=()=>setNow(Date.now());window.addEventListener('focus',refresh);return()=>{window.clearInterval(t);window.removeEventListener('focus',refresh)}},[])
  useEffect(()=>{const handler=()=>{setReports(loadReports());setManagementTab('active')};window.addEventListener('lomas:demo-report',handler);return()=>window.removeEventListener('lomas:demo-report',handler)},[])
  const [court,setCourt]=useState('')
  const [date,setDate]=useState(()=>dates()[0])
  const [selected,setSelected]=useState<{date:string;hour:number}|null>(null)
  const [players,setPlayers]=useState<2|4|null>(null)
  const [guests,setGuests]=useState<Guest[]>([emptyGuest(),emptyGuest(),emptyGuest()])
  const [detailId,setDetailId]=useState('')
  const [error,setError]=useState('')
  const [toast,setToast]=useState('')
  const [noAvailability,setNoAvailability]=useState(false)
  const [padelNotice,setPadelNotice]=useState(()=>localStorage.getItem('lomas.demo.padelNotice')==='1')
  function togglePadelNotice(){const next=!padelNotice;setPadelNotice(next);localStorage.setItem('lomas.demo.padelNotice',next?'1':'0')}
  const days=dates()
  const active=bookings.find(b=>b.id===detailId)
  const report=reports.find(r=>r.id===reportId)
  type ManagementPreview={id:string;kind:string;title:string;status:ManagementStatus;highlight:string;lines:{icon:string;text:string}[];open:()=>void}
  const managementItems:ManagementPreview[]=[
   ...theaterBookings.map(b=>({id:b.id,kind:'theater',title:'Cartelera teatral',status:b.status as ManagementStatus,highlight:b.title,lines:[{icon:'date',text:b.date+' · '+b.time+' h'},{icon:'players',text:(b.status==='cancelled'?b.guests+1:activeTheaterTickets(b))+' '+((b.status==='cancelled'?b.guests+1:activeTheaterTickets(b))===1?'entrada':'entradas')},{icon:'location',text:'Teatro Municipal'}],open:()=>{setTheaterId(b.id);onNavigate('theaterDetail')}})),
   ...castrations.map(b=>({id:b.id,kind:'castration',title:'Turno de castración',status:castrationStatus(b,now),highlight:[b.petName?.trim(),castrationType(b)].filter(Boolean).join(' · '),lines:[{icon:'date',text:castrationDate(b.date)+' · '+b.time+' h'},{icon:'location',text:CASTRATION_LOCATION.place}],open:()=>{setCastrationId(b.id);onNavigate('castrationDetail')}})),
   ...bookings.map(b=>({id:b.id,kind:'padel',title,status:bookingStatus(b,now) as ManagementStatus,highlight:b.court+' · '+b.players+' jugadores',lines:[{icon:'date',text:dateText(b.date)+' · '+hourText(b.hour)+' a '+hourText(b.hour+1)+' h'},{icon:'location',text:'Parque de Lomas'}],open:()=>showDetail(b)})),
   ...reports.map(r=>({id:r.id,kind:'report',title:'Reportes Vecinales',status:r.status as ManagementStatus,highlight:r.subtype||r.category||'Reporte vecinal',lines:[...(r.category&&r.subtype?[{icon:'category',text:r.category}]:[]),...(r.address?[{icon:'location',text:r.address}]:[]),...(r.createdAt?[{icon:'date',text:'Enviado el '+new Date(r.createdAt).toLocaleDateString('es-AR',{day:'numeric',month:'long'})}]:[])],open:()=>{setReportId(r.id);onNavigate('reportDetail')}}))
  ].sort((a,b)=>b.id.localeCompare(a.id))
  const isHistory=(status:ManagementStatus)=>['cancelled','completed','resolved'].includes(status)
  const visibleManagement=managementItems.filter(m=>isHistory(m.status)===(managementTab==='history'))
  // The former post-cancellation lock contradicted cancellation releasing the active reservation.
  useEffect(()=>{localStorage.removeItem(LOCK)},[])
  const blockingBooking=bookings.find(b=>bookingStatus(b,now)==='active')
  useEffect(()=>{setError('');setPendingGuest(null);setPendingCancel(null);setShowTheaterTickets(false)},[routePage,theaterId,detailId,castrationId])
  useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(''),3500);return()=>window.clearTimeout(t)},[toast])
  function save(next:Booking[]){localStorage.setItem(KEY,JSON.stringify(next));setBookings(next)}
  function available(c:string,date:string,hour:number){
    const t=slotTime(date,hour),now=Date.now()
    if(noAvailability||bookings.some(b=>bookingStatus(b,now)==='active')||c==='Cancha 2'||t<=now||t>now+72*3600000)return false
    if(bookings.some(b=>b.status==='active'&&b.court===c&&b.date===date&&b.hour===hour))return false
    return (hour+dateObj(date).getDate()+(c==='Cancha 3'?2:0))%4!==0
  }
  const selectedDate=days.includes(date)?date:days[0]
  const dayAvailable=hours.some(hour=>courtNames.some(c=>available(c,selectedDate,hour)))
  const availableCourts=selected?courtNames.filter(c=>available(c,selected.date,selected.hour)):[]
  const demoSlot=days.flatMap(d=>hours.flatMap(hour=>courtNames.filter(c=>available(c,d,hour)).map(c=>({date:d,hour,court:c}))))[0]
  function restoreAvailability(){setNoAvailability(false);setSelected(null);setCourt('');setError('');if(page==='unavailable')onNavigate('schedule')}
  const invited=guests.slice(0,players===4?3:1)
  const validGuests=!!players&&invited.every(g=>/^\d{7,8}$/.test(g.dni)&&g.firstName.trim()&&g.lastName.trim())&&new Set(invited.map(g=>g.dni)).size===invited.length&&!invited.some(g=>g.dni==='00000000')
  function reset(){setNoAvailability(false);setDate(dates()[0]);setCourt('');setSelected(null);setPlayers(null);setGuests([emptyGuest(),emptyGuest(),emptyGuest()]);setError('')}
  useEffect(()=>{if(page==='rules')reset()},[page,flowSession])
  function chooseGame(v:2|4){setPlayers(v)}
  function guestChange(i:number,key:keyof Guest,value:string){setGuests(prev=>prev.map((g,j)=>i===j?{...g,[key]:key==='dni'?value.replace(/\D/g,'').slice(0,8):value}:g));setError('')}
  function fillGuests(){setGuests([1,2,3].map(i=>({dni:'0000000'+i,firstName:'Invitado '+i,lastName:'De prueba'})))}
  const draft:Booking|null=selected&&court&&players?{id:'',court,date:selected.date,hour:selected.hour,players,guests:invited,status:'active'}:null
  const confirming=useRef(false)
  useEffect(()=>{if(page==='rules')confirming.current=false},[page,flowSession])
  function confirm(){
    if(confirming.current)return;
    if(load().some(b=>bookingStatus(b)==='active')){setBookings(load());setError('Ya tenés una reserva de pádel vigente. Cancelala desde Mis gestiones para realizar otra.');return}
    if(!draft||!validGuests||!available(draft.court,draft.date,draft.hour)){setError('El turno ya no está disponible. Seleccioná otro horario.');return}
    confirming.current=true;
    // Keep guest identities out of persisted records; the demo retains only reservation metadata.
    const next:Booking={...draft,id:String(Date.now()),guests:[]};try{save([...bookings,next])}catch{confirming.current=false;setError('No pudimos guardar la reserva de prueba. Volvé a intentar.');return}setDetailId(next.id);setManagementTab('active');reset();onNavigate('confirmed')
  }
  function showDetail(b:Booking){setDetailId(b.id);onNavigate('detail')}
  function cancelBooking(){if(!active||bookingStatus(active)!=='active')return;save(bookings.map(b=>b.id===active.id?{...b,status:'cancelled'}:b));localStorage.removeItem(LOCK);setToast('Cancelaste tu reserva. Ya podés solicitar otra.');setManagementTab('history');onNavigate('gestiones')}
  function cancelCastrationBooking(){if(!castration)return;try{if(!cancelCastration(castration.id))return;setCastrations(loadCastrations());setToast('Cancelaste tu turno.');setManagementTab('history');onNavigate('gestiones')}catch{setError('No se pudo cancelar el turno. Intentá nuevamente.')}}
  if(page.startsWith('theater')&&page!=='theaterDetail')return <TheaterFlow key={flowSession} page={page as TheaterPage} onNavigate={onNavigate} onHome={onHome} onBrowse={onBrowse} booking={theaterBooking} onComplete={(b:TheaterBooking)=>{setTheaterBookings(loadTheaterBookings());setTheaterId(b.id);setManagementTab('active')}} onDetail={()=>onNavigate('theaterDetail')}/>
  if(page.startsWith('castration')&&page!=='castrationDetail'&&page!=='castrationCancel')return <CastrationFlow key={flowSession} page={page as CastrationPage} onNavigate={onNavigate} onHome={onHome} onBrowse={onBrowse} onComplete={b=>{setCastrations(loadCastrations());setCastrationId(b.id);setManagementTab('active')}} onDetail={()=>onNavigate('castrationDetail')}/>
  if(inReportFlow)return <ReportFlow key={flowSession} page={page as ReportPage} onNavigate={onNavigate} onHome={onHome} onComplete={(report:LocalReport)=>{setReports(loadReports());setReportId(report.id);setManagementTab('active')}} onDetail={()=>onNavigate('reportDetail')}/>
  const padelSteps:Partial<Record<BookingPage,{step:number;title:string}>>={schedule:{step:1,title:'Fecha, horario y cancha'},court:{step:1,title:'Fecha, horario y cancha'},unavailable:{step:1,title:'Fecha, horario y cancha'},game:{step:2,title:'Tipo de juego'},guests:{step:2,title:'Tipo de juego'},review:{step:3,title:'Datos de la reserva'}}
  const progress=padelSteps[page]
  const reservationBlock=blockingBooking?<Notice><strong>Ya tenés una reserva vigente</strong><p>{dateText(blockingBooking.date)} · {hourText(blockingBooking.hour)} h · {blockingBooking.court}.</p><p>Para hacer una nueva reserva, cancelá la actual desde Mis gestiones o esperá a que finalice.</p></Notice>:!demoSlot?<Notice><strong>No hay turnos disponibles</strong><p>No encontramos horarios libres para hoy ni los próximos dos días. Volvé a consultar más adelante.</p></Notice>:null
  const name=page==='gestiones'?'Mis gestiones':page==='detail'?'Resumen de gestión':(page==='reportDetail'||page==='castrationDetail')?'Detalle de la gestión':page==='theaterDetail'?'Detalle de la gestión':title
  return <main className="booking-content" data-node-id={page==='rules'?(blockingBooking?'2333:61222':demoSlot?'2333:60663':'2333:61198'):page==='guests'?(players===4?(validGuests?'2333:61056':'2333:61017'):(validGuests?'2333:60989':'2333:60961')):page==='schedule'?(court?'2333:60871':selected?(availableCourts.length===1?'2333:60810':'2333:60742'):'2333:60690'):nodeIds[page]}>
    {progress?<ProcedureStepper step={progress.step} total={3} title={progress.title}/>:page!=='confirmed'&&page!=='gestiones'&&<h1>{name}</h1>}
    {page==='rules'&&<><p className="booking-entry-subtitle">{blockingBooking||demoSlot?'Elegí un turno para jugar al pádel.':'Por ahora no podés reservar.'}</p><div className="booking-entry-status"><MgIcon name="state"/><span>Estado</span><span className={'management-status '+(blockingBooking?'status-pending':demoSlot?'status-active':'status-cancelled')}>{blockingBooking?'Reserva vigente':demoSlot?'Turnos disponibles':'Turnos agotados'}</span></div>{blockingBooking?<><Notice><strong>Ya tenés una reserva vigente</strong><p>{dateText(blockingBooking.date)} · {hourText(blockingBooking.hour)} h · {blockingBooking.court}</p></Notice><section className="booking-stack"><h2>Antes de reservar</h2><div className="booking-copy"><p>• Las tres canchas del Parque Eva Perón están disponibles de lunes a domingo, de 9 a 21 h. Los turnos duran una hora.</p><p>• Para hacer una nueva reserva, cancelá la actual desde Gestiones o esperá a que finalice.</p></div></section><BookingActions primary="Ver la gestión" onPrimary={()=>showDetail(blockingBooking)}/></>:demoSlot?<><p>Hay turnos disponibles para hoy o los próximos dos días.</p><Notice><strong>Recordatorio:</strong><p>Deberán traer su propia paleta y pelota.</p></Notice><section className="booking-stack"><h2>Antes de reservar</h2><div className="booking-copy"><p>• Las tres canchas del Parque Eva Perón están disponibles de lunes a domingo, de 9 a 21 h. Los turnos duran una hora.</p><p>• Podés reservar con hasta 72 horas de anticipación.</p><p>• La tolerancia de ingreso es de 10 minutos. Superado ese tiempo, el turno podrá ser cancelado.</p></div></section><BookingActions primary="Continuar" onPrimary={()=>onNavigate('schedule')}/></>:<><p>No hay turnos disponibles para hoy ni los próximos dos días.</p><div className="castration-notify"><div><strong>Avisame cuando se habiliten</strong><p>Recibí una notificación en tu celular.</p><small>Preferencia de prueba; no se envían avisos reales.</small></div><button className="castration-switch" type="button" role="switch" aria-label="Avisame cuando se habiliten" aria-checked={padelNotice} onClick={togglePadelNotice}><span/></button></div></>}{!blockingBooking&&<button type="button" className="booking-demo-link" onClick={()=>setNoAvailability(v=>!v)}>DEV · {noAvailability?'Restablecer disponibilidad':'Simular turnos agotados'}</button>}</>}
    {(page==='schedule'||page==='court'||page==='unavailable')&&<>{reservationBlock}<BookingDates days={days} selected={selectedDate} description="Podés reservar para hoy o los próximos dos días." onSelect={day=>{setDate(day);setSelected(null);setCourt('')}}/>
      <BookingHours slots={hours} selected={selected?.date===selectedDate?selected.hour:null} available={hour=>courtNames.some(c=>available(c,selectedDate,hour))} onSelect={hour=>{setSelected({date:selectedDate,hour});setCourt('')}} format={hourText}/>
      <section className="booking-date-section"><h2>Canchas disponibles</h2><p>{blockingBooking?'Ya tenés una reserva vigente.':!dayAvailable?(demoSlot?'No hay turnos disponibles para este día. Elegí otra fecha.':'No hay turnos disponibles en los próximos tres días.'):selected?'Seleccioná una cancha para continuar.':'Elegí un horario para consultar las canchas disponibles.'}</p>{selected&&<div className="booking-court-list">{availableCourts.length?availableCourts.map(c=><button key={c} type="button" aria-pressed={court===c} className={court===c?'selected':''} onClick={()=>setCourt(c)}><ExplorationIcon name="court"/><span>{c}</span><i aria-hidden="true"/></button>):<Notice>No hay canchas disponibles para este horario.</Notice>}</div>}</section>
      <button className="booking-demo-link" type="button" onClick={()=>{if(noAvailability){setNoAvailability(false);onNavigate('schedule')}else{setNoAvailability(true);setSelected(null);setCourt('');onNavigate('unavailable')}}}>{noAvailability?'DEV · Finalizar simulación sin disponibilidad':'DEV · Simular sin disponibilidad'}</button>{noAvailability&&<button className="booking-demo-link" type="button" onClick={restoreAvailability}>DEV · Restablecer disponibilidad</button>}{blockingBooking?<BookingActions primary="Ver mi reserva" onPrimary={()=>showDetail(blockingBooking)} />:!demoSlot?<BookingActions primary="Volver" onPrimary={()=>{reset();onBrowse()}}/>:<BookingActions primary="Continuar" disabled={!dayAvailable||!selected||!court||!availableCourts.includes(court)} onPrimary={()=>onNavigate('game')} />}</>}
    {page==='game'&&<><GameCards players={players} onChoose={chooseGame} showHeading={false}/><BookingActions primary="Continuar" disabled={!players} onPrimary={()=>onNavigate('guests')} /></>}
    {page==='guests'&&<><GameCards players={players} onChoose={chooseGame}/><section className="booking-date-section"><p>{players===4?'Completá los datos de las tres personas que van a jugar con vos.':'Completá los datos de la persona que va a jugar con vos.'}</p></section><DevAutofill onFill={()=>{if(!players)chooseGame(2);fillGuests();setError('')}}/>{invited.map((g,i)=><section key={i} className="booking-guest">{players===4&&<h3>Invitado {i+1}</h3>}{([['dni','DNI','Ingresá el DNI'],['firstName','Nombre','Ingresá nombre'],['lastName','Apellido','Ingresá apellido']] as const).map(([key,label,placeholder])=><label className="field" key={key}><span>{label}</span><TextField autoComplete="off" placeholder={placeholder} inputMode={key==='dni'?'numeric':'text'} maxLength={key==='dni'?8:60} value={g[key]} onChange={e=>guestChange(i,key,e.target.value)}/></label>)}</section>)}{invited.every(g=>g.dni.length>=7)&&!validGuests&&new Set(invited.map(g=>g.dni)).size<invited.length&&<Notice>Ingresá un DNI diferente para cada invitado.</Notice>}<BookingActions primary="Continuar" disabled={!validGuests} onPrimary={()=>onNavigate('review')} /></>}
    {page==='review'&&!draft&&<><Notice>Iniciá una nueva reserva para completar los datos del turno.</Notice><BookingActions primary="Iniciar nueva reserva" onPrimary={()=>onNavigate('rules')}/></>}{page==='review'&&draft&&<><section className="booking-date-section"><p>Revisá los datos antes de confirmar tu reserva.</p></section><Summary booking={draft}/><PadelLocation/>{error&&<Notice>{error}<button className="text-button" type="button" onClick={()=>{setSelected(null);onNavigate('schedule')}}>Elegir otro horario</button></Notice>}<BookingActions primary="Confirmar" onPrimary={confirm} secondary="Cancelar gestión" confirmDiscard onSecondary={()=>{reset();onBrowse()}}/></>}
    {page==='confirmed'&&active&&<><div className="newsletter-success booking-success"><ExplorationIcon name="success"/><h2>Reserva confirmada</h2><p>Tu reserva de cancha de pádel fue registrada correctamente. Te enviamos los detalles por correo electrónico.</p><small>Reserva de prueba: no se envía un correo real.</small></div><Summary booking={active} confirmed/><PadelLocation/><BookingActions primary="ir a la pantalla principal" onPrimary={onHome} secondary="Ver detalle de la gestión" onSecondary={()=>onNavigate('detail')}/></>}
    {page==='gestiones'&&<><div className="management-tabs" role="group" aria-label="Estado de gestiones"><button type="button" aria-pressed={managementTab==='active'} onClick={()=>setManagementTab('active')}>En trámite</button><button type="button" aria-pressed={managementTab==='history'} onClick={()=>setManagementTab('history')}>Historial</button></div>{visibleManagement.length===0?<div className="management-empty"><p>{managementTab==='active'?'No tenés gestiones en trámite.':'Todavía no tenés gestiones finalizadas.'}</p></div>:<div className="management-list">{visibleManagement.map(m=><button key={m.id} type="button" className="management-card management-list-card" data-management-kind={m.kind} onClick={m.open}><div className="management-list-title"><strong>{m.title}</strong><ExplorationIcon name="chevron"/></div><p className="management-preview-highlight">{m.highlight}</p><div className="management-preview-meta">{m.lines.map((line,i)=><div key={i}><MgIcon name={line.icon}/><span>{line.text}</span></div>)}</div><div className="management-list-status"><StatusChip status={m.status}/></div></button>)}</div>}</>}
    {page==='theaterDetail'&&theaterBooking&&<><ManagementSummary title={'Cartelera teatral · '+theaterBooking.title} id={theaterBooking.id} status={theaterBooking.status} rows={[{icon:'date',label:'Fecha',value:theaterBooking.date},{icon:'time',label:'Horario',value:theaterBooking.time+' h'},{icon:'players',label:'Entradas',value:activeTheaterTickets(theaterBooking)+' de '+(theaterBooking.guests+1)+' vigentes'},{icon:'location',label:'Lugar',value:'Teatro Municipal'}]}/>{theaterBooking.status==='active'&&<button className="secondary theater-open-tickets" type="button" onClick={()=>setShowTheaterTickets(true)} aria-haspopup="dialog"><MaterialIcon name="confirmation_number" size={24}/>Ver entradas ({activeTheaterTickets(theaterBooking)})</button>}<TheaterGuestsSummary count={theaterBooking.guests} guests={theaterBooking.guestDetails} cancelled={theaterBooking.cancelledGuests} allCancelled={theaterBooking.status==='cancelled'} onCancel={theaterBooking.status==='active'?setPendingGuest:undefined}/><TheaterLocation/><BookingActions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')} secondary={theaterBooking.status==='active'?'Cancelar reserva':undefined} onSecondary={()=>setPendingCancel('theater')} secondaryDanger/>{showTheaterTickets&&theaterBooking.status==='active'&&<TheaterTicketViewer booking={theaterBooking} onClose={()=>setShowTheaterTickets(false)}/>}{pendingGuest!==null&&theaterBooking.status==='active'&&<TheaterGuestCancellation booking={theaterBooking} index={pendingGuest} onClose={()=>setPendingGuest(null)} onConfirm={()=>{try{const changed=cancelTheaterGuest(theaterBooking.id,pendingGuest);setTheaterBookings(loadTheaterBookings());setToast(changed?'Entrada del acompañante cancelada.':'La entrada ya no está vigente.');setPendingGuest(null)}catch{setToast('No se pudo cancelar la entrada. Intentá nuevamente.');setPendingGuest(null)}}}/>}</>}
    {page==='detail'&&active&&<><ManagementSummary title="Reserva de cancha de pádel" id={active.id} status={bookingStatus(active,now)} rows={[{icon:'date',label:'Fecha',value:dateText(active.date)},{icon:'time',label:'Horario',value:hourText(active.hour)+' a '+hourText(active.hour+1)+' h'},{icon:'category',label:'Cancha',value:active.court},{icon:'players',label:'Tipo de juego',value:active.players+' jugadores'}]}/><PadelLocation/><BookingActions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')} secondary={bookingStatus(active,now)==='active'?'Cancelar reserva':undefined} onSecondary={()=>setPendingCancel('padel')} secondaryDanger/></>}
    {page==='castrationDetail'&&castration&&<><ManagementSummary title="Turno de castración" id={castration.id} status={castrationStatus(castration,now)} rows={[{icon:'date',label:'Fecha',value:castrationDate(castration.date)},{icon:'time',label:'Horario',value:castration.time+' h'},{icon:'category',label:'Tipo de trámite',value:castrationType(castration)},...(castration.petName?.trim()?[{icon:castration.animal==='Perro'?'dog':'cat',label:'Mascota',value:castration.petName.trim()}]:[])]}/><CastrationLocation/><BookingActions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')} secondary={castrationStatus(castration,now)==='active'?'Cancelar turno':undefined} secondaryDanger onSecondary={()=>setPendingCancel('castration')}/></>}
    {page==='reportDetail'&&report&&<><ManagementSummary title="Reportes Vecinales" id={report.id} status={report.status} rows={[{icon:'category',label:'Categoría',value:report.category||'Alumbrado Público'},{icon:'filter',label:'Subtipo',value:report.subtype||'Luminaria no enciende'}]}/><section className="management-card management-report"><h2>Detalle del reporte</h2><p>{report.description||'La luminaria no enciende desde hace varios días. Por la noche, la vereda queda muy oscura y se dificulta el paso de los vecinos.'}</p>{!!report.photos?.length&&<div className="report-photo-grid">{report.photos.map((src,i)=><img className="report-detail-photo" src={src} key={i} alt={'Foto del reporte '+(i+1)}/>)}</div>}</section><ManagementLocation place={report.address||'Albarracín 2042'} address="Lomas de Zamora"/><BookingActions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')}/><small className="demo-inline">Reporte de prueba. No se envía al Municipio.</small></>}
    {cancelKind==='padel'&&active&&<ConfirmationDialog label="Cancelar reserva" title="¿Cancelar esta reserva?" confirmLabel="Confirmar cancelación" cancelLabel="Conservar reserva" onClose={closeCancellation} onConfirm={()=>{cancelBooking();setPendingCancel(null)}}><p>Estás por cancelar tu reserva de <strong>{active.court}</strong> para el {dateText(active.date)} a las {hourText(active.hour)} h.</p><p>El horario quedará disponible para otras personas. Podés solicitar una nueva reserva si hay turnos disponibles.</p></ConfirmationDialog>}
    {cancelKind==='castration'&&castration&&<ConfirmationDialog label="Cancelar turno" title="¿Cancelar este turno?" confirmLabel="Confirmar cancelación" cancelLabel="Conservar turno" onClose={closeCancellation} onConfirm={()=>{if(!cancelCastration(castration.id))throw Error('Turno no vigente');setCastrations(loadCastrations());setToast('Cancelaste tu turno.');setManagementTab('history');setPendingCancel(null);onNavigate('gestiones')}}><p>Estás por cancelar tu turno de castración{castration.petName?.trim()?<> de <strong>{castration.petName}</strong></>:null} del {castrationDate(castration.date)} a las {castration.time} h.</p><p>Se liberará el horario seleccionado. Esta acción no se puede deshacer.</p></ConfirmationDialog>}
    {cancelKind==='theater'&&theaterBooking&&<ConfirmationDialog label="Cancelar reserva" title="¿Cancelar todas las entradas?" confirmLabel="Confirmar cancelación" cancelLabel="Conservar reserva" onClose={closeCancellation} onConfirm={()=>{cancelTheaterBooking(theaterBooking.id);setTheaterBookings(loadTheaterBookings());setToast('Cancelaste todas las entradas de la reserva.');setManagementTab('history');setPendingCancel(null);onNavigate('gestiones')}}><p>Estás por cancelar las <strong>{activeTheaterTickets(theaterBooking)} entradas vigentes</strong> de tu reserva para <strong>{theaterBooking.title}</strong>, incluida la tuya.</p><p>Todos los códigos QR de la reserva quedarán inhabilitados. Esta acción no se puede deshacer.</p></ConfirmationDialog>}
    {toast&&<div className="profile-snack" role="status">{toast}</div>}
  </main>
}
