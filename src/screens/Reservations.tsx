// Local UX prototype only. No municipal services or personal data are transmitted.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import '../styles/reservations.css'
import { ExplorationIcon } from '../components/ExplorationIcon'

export type BookingPage='categories'|'sports'|'health'|'rules'|'court'|'schedule'|'game'|'guests'|'review'|'confirmed'|'gestiones'|'detail'|'cancel'|'unavailable'|'reportDetail'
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
type DemoReport={id:string;status:'registered'|'pending'|'resolved'|'cancelled'}
const REPORT_KEY='lomas.demo.reports'
function loadReports():DemoReport[]{try{const v=JSON.parse(localStorage.getItem(REPORT_KEY)||'[]');return Array.isArray(v)?v:[]}catch{return []}}
function bookingStatus(b:Booking,now=Date.now()){return b.status==='cancelled'?'cancelled':b.status==='completed'||slotTime(b.date,b.hour+1)<=now?'completed':'active'}
function MgIcon({name}:{name:string}){return <img className="management-icon" src={import.meta.env.BASE_URL+'management/'+name+'.png'} width={20} height={20} alt="" aria-hidden="true"/>}
const statusNames={active:'Reservado',cancelled:'Cancelado',completed:'Finalizado',registered:'Registrado',pending:'Pendiente',resolved:'Resuelto'} as const
type ManagementStatus=keyof typeof statusNames
function StatusChip({status}:{status:ManagementStatus}){return <span className={'management-status status-'+status}>{statusNames[status]}</span>}
function managementNumber(id:string){return ('2000000000'+id.replace(/\D/g,'')).slice(-10)}
function ManagementSummary({title,id,status,rows}:{title:string;id:string;status:ManagementStatus;rows:{icon:string;label:string;value:string}[]}){return <section className="management-card"><h2>{title}</h2><div className="management-number"><MgIcon name="document"/><div><small>N.º de gestión</small><strong>{managementNumber(id)}</strong></div></div><div className="management-rows"><div><MgIcon name="state"/><span>Estado</span><StatusChip status={status}/></div>{rows.map(row=><div key={row.label}><MgIcon name={row.icon}/><span>{row.label}</span><strong>{row.value}</strong></div>)}</div></section>}
function LocationCard({report=false}:{report?:boolean}){const place=report?'Albarracín 2042':'Parque de Lomas',address=report?'Lomas de Zamora':'Molina Arrotea y Las Lilas, Lomas de Zamora.';return <section className="management-card management-location"><img className="management-map" src={import.meta.env.BASE_URL+'management/map.png'} alt="Mapa de referencia de la ubicación"/><h2><MgIcon name="location"/>{place}</h2><p>{address}</p><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+' '+address+' Argentina')} target="_blank" rel="noopener noreferrer">Ver en Google Maps <MgIcon name="external"/></a></section>}
function Pic({name,profile=false,size=24}:{name:string;profile?:boolean;size?:number}){return <img className="booking-icon" src={import.meta.env.BASE_URL+(profile?'profile/':'reservations/')+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>}
function Notice({children}:{children:ReactNode}){return <div className="message booking-notice"><ExplorationIcon name="info"/><div>{children}</div></div>}
function Actions({primary,onPrimary,secondary,onSecondary,disabled=false}:{primary:string;onPrimary:()=>void;secondary?:string;onSecondary?:()=>void;disabled?:boolean}){return <div className="booking-actions"><button className="primary" type="button" disabled={disabled} onClick={onPrimary}>{primary}</button>{secondary&&<button className="secondary" type="button" onClick={onSecondary}>{secondary}</button>}</div>}
// Figma 1813:23044 / 1813:23077: one continuous outline, 11 complete teeth.
function ticketOutline(width:number,height:number){
  const left=.5,right=width-.5,top=.5,bottom=height-.5,peak=height-16,radius=15.5,k=radius*2/3
  let path=`M ${left+radius} ${top} H ${right-radius} C ${right-radius+k} ${top} ${right} ${top+radius-k} ${right} ${top+radius} V ${bottom}`
  for(let i=21;i>=1;i--)path+=` L ${width*i/22} ${i%2?peak:bottom}`
  return path+` L ${left} ${bottom} V ${top+radius} C ${left} ${top+radius-k} ${left+radius-k} ${top} ${left+radius} ${top} Z`
}
function Summary({booking,confirmed=false}:{booking:Booking;confirmed?:boolean}){
  const ticketRef=useRef<HTMLDivElement>(null)
  const [size,setSize]=useState({width:352,height:347})
  useLayoutEffect(()=>{
    const el=ticketRef.current
    if(!el)return
    const measure=()=>{const {width,height}=el.getBoundingClientRect();if(width>32&&height>32)setSize(old=>old.width===width&&old.height===height?old:{width,height})}
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(el)
    return ()=>observer.disconnect()
  },[])
  const time=hourText(booking.hour)+' a '+hourText(booking.hour+1)+' h'
  const items=[['ticket-date','FECHA',dateText(booking.date)],['ticket-time','HORARIO',time],['ticket-location','LUGAR','Parque de Lomas'],['ticket-court','CANCHA',booking.court],['ticket-players','TIPO DE JUEGO',booking.players+' jugadores']]
  return <div ref={ticketRef} className={'booking-ticket'+(confirmed?' booking-ticket-confirmed':'')}>
    <svg className="booking-ticket-outline" viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={ticketOutline(size.width,size.height)} fill="#fff" stroke="currentColor" strokeWidth="1" strokeLinejoin="miter" vectorEffect="non-scaling-stroke"/></svg>
    <div className="booking-ticket-body"><header className="booking-ticket-title"><span>RESERVA DE PÁDEL</span><strong>{time}</strong></header><div className="booking-ticket-perforation" aria-hidden="true"/><div className="booking-ticket-data">{items.map(([icon,label,value])=><div key={icon}><ExplorationIcon name={icon}/><span>{icon==='ticket-players'?<>TIPO DE<br/>JUEGO</>:label}</span><strong>{value}</strong></div>)}</div></div>
  </div>
}
function GameCards({players,onChoose}:{players:2|4|null;onChoose:(v:2|4)=>void}){
 return <section className="booking-date-section"><h2>Tipo de juego</h2><p>Seleccioná la cantidad de jugadores.</p><div className="booking-game-grid">{([2,4] as const).map(n=><button type="button" key={n} aria-pressed={players===n} onClick={()=>onChoose(n)} className={players===n?'selected':''}><strong>{n}</strong><span>Jugadores</span></button>)}</div></section>
}
const nodeIds:Record<BookingPage,string|undefined>={categories:'1694:27913',sports:'1694:27924',health:undefined,rules:'1694:27943',court:'1694:27960',schedule:'1694:27960',game:'1694:28040',guests:'1694:28056',review:'1694:28148',confirmed:'1694:28184',gestiones:undefined,detail:'1865:55864',cancel:'1694:28221',unavailable:'1694:28025',reportDetail:'1865:55402'}
export function Reservations({page,onNavigate,onHome}:{page:BookingPage;onNavigate:(p:BookingPage)=>void;onHome:()=>void}){
  const [bookings,setBookings]=useState(load)
  const [reports,setReports]=useState(loadReports)
  const [reportId,setReportId]=useState('')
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
  const days=dates()
  const active=bookings.find(b=>b.id===detailId)
  const report=reports.find(r=>r.id===reportId)
  const managementItems=[...bookings.map(b=>({id:b.id,title,status:bookingStatus(b,now) as ManagementStatus,subtitle:dateText(b.date)+' · '+hourText(b.hour)+' h · '+b.court,open:()=>showDetail(b)})),...reports.map(r=>({id:r.id,title:'Reportes Vecinales',status:r.status as ManagementStatus,subtitle:'Alumbrado Público · Luminaria no enciende',open:()=>{setReportId(r.id);onNavigate('reportDetail')}}))].sort((a,b)=>b.id.localeCompare(a.id))
  const isHistory=(status:ManagementStatus)=>['cancelled','completed','resolved'].includes(status)
  const visibleManagement=managementItems.filter(m=>isHistory(m.status)===(managementTab==='history'))
  const cooldown=Number(localStorage.getItem(LOCK)||0)>Date.now()
  useEffect(()=>{setError('')},[page])
  useEffect(()=>{if(!toast)return;const t=window.setTimeout(()=>setToast(''),3500);return()=>window.clearTimeout(t)},[toast])
  function save(next:Booking[]){localStorage.setItem(KEY,JSON.stringify(next));setBookings(next)}
  function available(c:string,date:string,hour:number){
    const t=slotTime(date,hour),now=Date.now()
    if(noAvailability||cooldown||c==='Cancha 2'||t<=now||t>now+72*3600000)return false
    if(bookings.some(b=>b.status==='active'&&b.court===c&&b.date===date&&b.hour===hour))return false
    return (hour+dateObj(date).getDate()+(c==='Cancha 3'?2:0))%4!==0
  }
  const selectedDate=days.includes(date)?date:days[0]
  const dayAvailable=hours.some(hour=>courtNames.some(c=>available(c,selectedDate,hour)))
  const availableCourts=selected?courtNames.filter(c=>available(c,selected.date,selected.hour)):[]
  const invited=guests.slice(0,players===4?3:1)
  const validGuests=!!players&&invited.every(g=>/^\d{7,8}$/.test(g.dni)&&g.firstName.trim()&&g.lastName.trim())&&new Set(invited.map(g=>g.dni)).size===invited.length&&!invited.some(g=>g.dni==='00000000')
  function reset(){setDate(dates()[0]);setCourt('');setSelected(null);setPlayers(null);setGuests([emptyGuest(),emptyGuest(),emptyGuest()]);setError('')}
  function begin(){setNoAvailability(false);reset();onNavigate('rules')}
  function chooseGame(v:2|4){setPlayers(v)}
  function guestChange(i:number,key:keyof Guest,value:string){setGuests(prev=>prev.map((g,j)=>i===j?{...g,[key]:key==='dni'?value.replace(/\D/g,'').slice(0,8):value}:g));setError('')}
  function fillGuests(){setGuests([1,2,3].map(i=>({dni:'0000000'+i,firstName:'Invitado '+i,lastName:'De prueba'})))}
  const draft:Booking|null=selected&&court&&players?{id:'',court,date:selected.date,hour:selected.hour,players,guests:invited,status:'active'}:null
  function confirm(){
    if(!draft||!validGuests||!available(draft.court,draft.date,draft.hour)){setError('El turno ya no está disponible. Seleccioná otro horario.');return}
    // Keep guest identities out of persisted records; the demo retains only reservation metadata.
    const next:Booking={...draft,id:String(Date.now()),guests:[]};save([...bookings,next]);setDetailId(next.id);onNavigate('confirmed')
  }
  function showDetail(b:Booking){setDetailId(b.id);onNavigate('detail')}
  function cancelBooking(){if(!active||bookingStatus(active)!=='active')return;save(bookings.map(b=>b.id===active.id?{...b,status:'cancelled'}:b));localStorage.setItem(LOCK,String(Date.now()+72*3600000));setToast('Cancelaste tu reserva.');setManagementTab('history');onNavigate('gestiones')}
  const name=page==='categories'?'Turnos y reservas':page==='sports'||page==='rules'?'Deportes':page==='health'?'Salud':page==='gestiones'?'Mis gestiones':page==='detail'?'Resumen de gestión':page==='reportDetail'?'Detalle de la gestión':page==='cancel'?'Cancelar reserva':title
  return <main className="booking-content" data-node-id={page==='guests'?(players===4?(validGuests?'1694:28119':'1694:28091'):(validGuests?'1694:28073':'1694:28056')):page==='schedule'?(!dayAvailable?'1694:28025':court?'1694:28006':selected?(availableCourts.length===1?'1694:27988':'1694:27972'):'1694:27960'):nodeIds[page]}>
    {page!=='confirmed'&&<h1>{name}</h1>}
    {page==='categories'&&<><p className="booking-category-intro">Elegí un rubro para consultar servicios y reservar tu próximo turno.</p><div className="booking-categories">{(['Deportes','Salud'] as const).map(x=><button key={x} type="button" onClick={()=>onNavigate(x==='Deportes'?'sports':'health')}><ExplorationIcon name={x.toLowerCase()}/><span>{x}</span></button>)}</div></>}
    {page==='health'&&<><Notice>Los turnos de Salud todavía no están disponibles en este prototipo.</Notice><Actions primary="Volver" onPrimary={()=>onNavigate('categories')}/></>}
    {page==='sports'&&<><section className="booking-date-section"><h2>Reservas</h2><p>Elegí el deporte que querés reservar.</p><div className="booking-categories booking-sport-grid">{[['padel','Cancha de pádel'],['futbol','Cancha de fútbol'],['basket','Cancha de basket'],['voley','Cancha de voley']].map(([icon,label],i)=><button type="button" key={icon} disabled={i!==0} onClick={begin}><ExplorationIcon name={icon}/><span>{label}</span></button>)}</div></section><div className="booking-bottom"><Notice><strong>Recordatorio:</strong> Todos los jugadores deben residir en Lomas de Zamora y presentar su DNI al ingresar.</Notice></div></>}
    {page==='rules'&&<><section className="booking-stack"><div className="booking-rules-intro"><h2>Antes de reservar</h2><p>Tené en cuenta estas condiciones antes de continuar.</p></div><div className="booking-copy"><p>• Las tres canchas del Parque Eva Perón están disponibles de lunes a domingo, de 9 a 21 h. Los turnos duran una hora.</p><p>• Podés reservar con hasta 72 horas de anticipación.</p><p>• La tolerancia de ingreso es de 10 minutos. Superado ese tiempo, el turno podrá ser cancelado.</p></div></section><Notice><strong>Recordatorio:</strong> Deberán traer su propia pelota y paleta de juego.</Notice><Actions primary="Continuar" onPrimary={()=>onNavigate('schedule')} secondary="Cancelar" onSecondary={()=>onNavigate('sports')}/></>}
    {(page==='schedule'||page==='court'||page==='unavailable')&&<><section className="booking-date-section"><h2>Seleccioná una fecha</h2><p>Podés reservar para hoy o los próximos dos días.</p><div className="booking-date-grid">{days.map(d=><button key={d} type="button" aria-pressed={selectedDate===d} className={selectedDate===d?'selected':''} onClick={()=>{setNoAvailability(false);setDate(d);setSelected(null);setCourt('');if(page==='unavailable')onNavigate('schedule')}}><strong>{dateObj(d).toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')}</strong><span>{dateObj(d).toLocaleDateString('es-AR',{day:'2-digit',month:'short'}).replace('.','')}</span></button>)}</div></section>
      <section className="booking-date-section"><h2>Seleccioná un horario</h2><p>Elegí uno de los horarios disponibles.</p><div className="booking-hour-grid">{hours.map(hour=>{const ok=courtNames.some(c=>available(c,selectedDate,hour)),sel=selected?.date===selectedDate&&selected.hour===hour;return <button key={hour} type="button" disabled={!ok} aria-pressed={sel} className={sel?'selected':''} onClick={()=>{setSelected({date:selectedDate,hour});setCourt('')}}>{hourText(hour)}</button>})}</div><div className="booking-legend">{['Disponible','No disponible','Seleccionado'].map((x,i)=><span key={x}><i className={'legend-'+i}/>{x}</span>)}</div></section>
      <section className="booking-date-section"><h2>Canchas disponibles</h2><p>{!dayAvailable?'No hay turnos disponibles para este día. Elegí otra fecha.':selected?'Seleccioná una cancha para continuar.':'Elegí un horario para consultar las canchas disponibles.'}</p>{selected&&<div className="booking-court-list">{availableCourts.length?availableCourts.map(c=><button key={c} type="button" aria-pressed={court===c} className={court===c?'selected':''} onClick={()=>setCourt(c)}><ExplorationIcon name="court"/><span>{c}</span><i aria-hidden="true"/></button>):<Notice>No hay canchas disponibles para este horario.</Notice>}</div>}</section>
      <button className="booking-demo-link" type="button" onClick={()=>{setNoAvailability(true);setSelected(null);setCourt('');onNavigate('unavailable')}}>DEV · Simular sin disponibilidad</button>{!dayAvailable?<Actions primary="Volver" onPrimary={()=>{setNoAvailability(false);reset();onNavigate('sports')}}/>:<Actions primary="Continuar" disabled={!selected||!court||!availableCourts.includes(court)} onPrimary={()=>onNavigate('game')} secondary="Cancelar" onSecondary={()=>{reset();onNavigate('sports')}}/>}</>}
    {page==='game'&&<><GameCards players={players} onChoose={chooseGame}/><Actions primary="Continuar" disabled={!players} onPrimary={()=>onNavigate('guests')} secondary="Volver" onSecondary={()=>onNavigate('schedule')}/></>}
    {page==='guests'&&<><GameCards players={players} onChoose={chooseGame}/><section className="booking-date-section"><h2>Datos de tus invitados</h2><p>{players===4?'Completá los datos de las tres personas que van a jugar con vos.':'Completá los datos de la persona que va a jugar con vos.'}</p></section><button className="booking-demo-link" type="button" onClick={fillGuests}>DEV · Completar invitados de prueba</button>{invited.map((g,i)=><section key={i} className="booking-guest">{players===4&&<h3>Invitado {i+1}</h3>}{([['dni','DNI','Ingresá el DNI'],['firstName','Nombre','Ingresá nombre'],['lastName','Apellido','Ingresá apellido']] as const).map(([key,label,placeholder])=><label className="field" key={key}><span>{label}</span><input autoComplete="off" placeholder={placeholder} inputMode={key==='dni'?'numeric':'text'} maxLength={key==='dni'?8:60} value={g[key]} onChange={e=>guestChange(i,key,e.target.value)}/></label>)}</section>)}{invited.every(g=>g.dni.length>=7)&&!validGuests&&new Set(invited.map(g=>g.dni)).size<invited.length&&<Notice>Ingresá un DNI diferente para cada invitado.</Notice>}<Actions primary="Continuar" disabled={!validGuests} onPrimary={()=>onNavigate('review')} secondary="Volver" onSecondary={()=>onNavigate('game')}/></>}
    {page==='review'&&draft&&<><section className="booking-date-section"><h2>Datos de la reserva</h2><p>Revisá los datos antes de confirmar tu reserva.</p></section><Summary booking={draft}/>{error&&<Notice>{error}<button className="text-button" type="button" onClick={()=>{setSelected(null);onNavigate('schedule')}}>Elegir otro horario</button></Notice>}<Actions primary="Confirmar" onPrimary={confirm} secondary="Cancelar" onSecondary={()=>{reset();onNavigate('sports')}}/></>}
    {page==='confirmed'&&active&&<><div className="newsletter-success booking-success"><ExplorationIcon name="success"/><h2>Reserva confirmada</h2><p>Tu reserva de cancha de pádel fue registrada correctamente. Te enviamos los detalles por correo electrónico.</p><small>Reserva de prueba: no se envía un correo real.</small></div><Summary booking={active} confirmed/><Actions primary="ir a la pantalla principal" onPrimary={onHome} secondary="Ver detalle de la gestión" onSecondary={()=>onNavigate('detail')}/></>}
    {page==='gestiones'&&<><div className="management-tabs" role="group" aria-label="Estado de gestiones"><button type="button" aria-pressed={managementTab==='active'} onClick={()=>setManagementTab('active')}>En trámite</button><button type="button" aria-pressed={managementTab==='history'} onClick={()=>setManagementTab('history')}>Historial</button></div>{visibleManagement.length===0?<div className="management-empty"><p>{managementTab==='active'?'No tenés gestiones en trámite.':'Todavía no tenés gestiones finalizadas.'}</p></div>:<div className="management-list">{visibleManagement.map(m=><button key={m.id} type="button" className="management-card management-list-card" onClick={m.open}><div className="management-list-title"><strong>{m.title}</strong><ExplorationIcon name="chevron"/></div><div className="management-number"><MgIcon name="document"/><div><small>N.º de gestión</small><strong>{managementNumber(m.id)}</strong></div></div><p>{m.subtitle}</p><div className="management-list-status"><span>Estado</span><StatusChip status={m.status}/></div></button>)}</div>}<Actions primary="Turnos y reservas" onPrimary={()=>onNavigate('categories')}/></>}
    {page==='detail'&&active&&<><ManagementSummary title="Reserva de cancha de pádel" id={active.id} status={bookingStatus(active,now)} rows={[{icon:'date',label:'Fecha',value:dateText(active.date)},{icon:'time',label:'Horario',value:hourText(active.hour)+' a '+hourText(active.hour+1)+' h'},{icon:'category',label:'Cancha',value:active.court},{icon:'players',label:'Tipo de juego',value:active.players+' jugadores'}]}/><LocationCard/><Actions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')} secondary={bookingStatus(active,now)==='active'?'Cancelar reserva':undefined} onSecondary={()=>onNavigate('cancel')}/></>}
    {page==='reportDetail'&&report&&<><ManagementSummary title="Reportes Vecinales" id={report.id} status={report.status} rows={[{icon:'category',label:'Categoría',value:'Alumbrado Público'},{icon:'filter',label:'Subtipo',value:'Luminaria no enciende'}]}/><section className="management-card management-report"><h2>Detalle del reporte</h2><p>La luminaria no enciende desde hace varios días. Por la noche, la vereda queda muy oscura y se dificulta el paso de los vecinos.</p></section><LocationCard report/><Actions primary="Volver a Mis Gestiones" onPrimary={()=>onNavigate('gestiones')}/><small className="demo-inline">Reporte de prueba. El envío de nuevos reportes aún no está conectado.</small></>}
    {page==='cancel'&&active&&<><p>Estás por cancelar tu reserva de cancha de pádel.</p><Notice><strong>Recordatorio:</strong> No podés volver a realizar una reserva dentro de las próximas 72 h.</Notice><Actions primary="Confirmar" onPrimary={cancelBooking} secondary="Cancelar" onSecondary={()=>onNavigate('detail')}/></>}
    {toast&&<div className="profile-snack" role="status">{toast}</div>}
  </main>
}
