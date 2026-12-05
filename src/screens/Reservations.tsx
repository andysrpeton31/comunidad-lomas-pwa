// Local UX prototype only. No municipal services or personal data are transmitted.
import { useEffect, useState, type ReactNode } from 'react'
import '../styles/reservations.css'

export type BookingPage='categories'|'sports'|'health'|'rules'|'court'|'schedule'|'game'|'guests'|'review'|'confirmed'|'gestiones'|'detail'|'cancel'|'unavailable'
type Guest={dni:string;firstName:string;lastName:string}
type Booking={id:string;court:string;date:string;hour:number;players:2|4;guests:Guest[];status:'active'|'cancelled'}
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
function Pic({name,profile=false,size=24}:{name:string;profile?:boolean;size?:number}){return <img className="booking-icon" src={import.meta.env.BASE_URL+(profile?'profile/':'reservations/')+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>}
function Notice({children}:{children:ReactNode}){return <div className="message booking-notice"><Pic name="info" profile/><div>{children}</div></div>}
function Actions({primary,onPrimary,secondary,onSecondary,disabled=false}:{primary:string;onPrimary:()=>void;secondary?:string;onSecondary?:()=>void;disabled?:boolean}){return <div className="booking-actions"><button className="primary" type="button" disabled={disabled} onClick={onPrimary}>{primary}</button>{secondary&&<button className="secondary" type="button" onClick={onSecondary}>{secondary}</button>}</div>}
function Choice({label,placeholder,value,options,onChange,disabled=false}:{label:string;placeholder:string;value:string;options:{value:string;label:string;disabled?:boolean}[];onChange:(value:string)=>void;disabled?:boolean}){
  const [open,setOpen]=useState(false)
  useEffect(()=>{setOpen(false)},[value,disabled])
  return <div className="booking-choice"><div className="field"><span>{label}</span><button className={'booking-select'+(value?' chosen':'')} type="button" disabled={disabled} aria-label={label+': '+(value||placeholder)} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span>{options.find(o=>o.value===value)?.label||placeholder}</span><Pic name="expand" profile/></button></div>{open&&<div className="booking-options">{options.map(o=><button type="button" key={o.value} disabled={o.disabled} onClick={()=>{onChange(o.value);setOpen(false)}}>{o.label}</button>)}</div>}</div>
}
function Summary({booking}:{booking:Booking}){
  const items=[['calendar','Fecha',dateText(booking.date)],['time','Horario',hourText(booking.hour)+' a '+hourText(booking.hour+1)+' h'],['location','Lugar','Parque de Lomas'],['court','Cancha',booking.court],['players','Tipo de juego',booking.players+' jugadores']]
  return <div className="booking-summary">{items.map(([icon,label,value])=><div key={icon}><Pic name={icon}/><span>{label}</span><strong>{value}</strong></div>)}</div>
}
const nodeIds:Record<BookingPage,string|undefined>={categories:'1558:43874',sports:'1558:43716',health:undefined,rules:'1558:44018',court:'1500:7282',schedule:'1510:35371',game:'1500:7562',guests:'1510:35853',review:'1531:38665',confirmed:'1514:37943',gestiones:undefined,detail:undefined,cancel:'1540:40315',unavailable:'1501:11656'}
export function Reservations({page,onNavigate,onHome}:{page:BookingPage;onNavigate:(p:BookingPage)=>void;onHome:()=>void}){
  const [bookings,setBookings]=useState(load)
  const [court,setCourt]=useState('')
  const [selected,setSelected]=useState<{date:string;hour:number}|null>(null)
  const [players,setPlayers]=useState<2|4|null>(null)
  const [guests,setGuests]=useState<Guest[]>([emptyGuest(),emptyGuest(),emptyGuest()])
  const [detailId,setDetailId]=useState('')
  const [error,setError]=useState('')
  const [toast,setToast]=useState('')
  const [noAvailability,setNoAvailability]=useState(false)
  const days=dates()
  const active=bookings.find(b=>b.id===detailId)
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
  const courtOptions=courtNames.map(c=>{const disabled=!days.some(d=>hours.some(h=>available(c,d,h)));return {value:c,label:c+(disabled?' (sin disponibilidad horaria)':''),disabled}})
  const gameOptions=[{value:'2',label:'2 jugadores'},{value:'4',label:'4 jugadores'}]
  const allUnavailable=courtOptions.every(o=>o.disabled)
  const invited=guests.slice(0,players===4?3:1)
  const validGuests=!!players&&invited.every(g=>/^\d{7,8}$/.test(g.dni)&&g.firstName.trim()&&g.lastName.trim())&&new Set(invited.map(g=>g.dni)).size===invited.length&&!invited.some(g=>g.dni==='00000000')
  function reset(){setCourt('');setSelected(null);setPlayers(null);setGuests([emptyGuest(),emptyGuest(),emptyGuest()]);setError('')}
  function begin(){reset();onNavigate('rules')}
  function chooseCourt(v:string){setCourt(v);setSelected(null);if(page==='schedule')setError('')}
  function chooseGame(v:string){setPlayers(Number(v) as 2|4)}
  function guestChange(i:number,key:keyof Guest,value:string){setGuests(prev=>prev.map((g,j)=>i===j?{...g,[key]:key==='dni'?value.replace(/\D/g,'').slice(0,8):value}:g));setError('')}
  function fillGuests(){setGuests([1,2,3].map(i=>({dni:'0000000'+i,firstName:'Invitado '+i,lastName:'De prueba'})))}
  const draft:Booking|null=selected&&court&&players?{id:'',court,date:selected.date,hour:selected.hour,players,guests:invited,status:'active'}:null
  function confirm(){
    if(!draft||!validGuests||!available(draft.court,draft.date,draft.hour)){setError('El turno ya no está disponible. Seleccioná otro horario.');return}
    // Keep guest identities out of persisted records; the demo retains only reservation metadata.
    const next:Booking={...draft,id:String(Date.now()),guests:[]};save([...bookings,next]);setDetailId(next.id);onNavigate('confirmed')
  }
  function showDetail(b:Booking){setDetailId(b.id);onNavigate('detail')}
  function cancelBooking(){if(!active||active.status!=='active')return;save(bookings.map(b=>b.id===active.id?{...b,status:'cancelled'}:b));localStorage.setItem(LOCK,String(Date.now()+72*3600000));setToast('Cancelaste tu reserva.');onNavigate('gestiones')}
  const name=page==='categories'?'Turnos y reservas':page==='sports'||page==='rules'?'Deportes':page==='health'?'Salud':page==='gestiones'?'Mis gestiones':page==='detail'?'Detalle de la gestión':page==='cancel'?'Cancelar reserva':title
  return <main className="booking-content" data-node-id={nodeIds[page]}>
    {page!=='confirmed'&&<h1>{name}</h1>}
    {page==='categories'&&<><p>Elegí un rubro para consultar servicios y reservar tu próximo turno.</p><div className="booking-categories">{(['Deportes','Salud'] as const).map(x=><button key={x} type="button" onClick={()=>onNavigate(x==='Deportes'?'sports':'health')}><Pic name={x.toLowerCase()}/><span>{x}</span><Pic name="chevron" profile/></button>)}</div></>}
    {page==='health'&&<><Notice>Los turnos de Salud todavía no están disponibles en este prototipo.</Notice><Actions primary="Volver" onPrimary={()=>onNavigate('categories')}/></>}
    {page==='sports'&&<><section className="profile-section"><h2>Reservas</h2><div className="profile-group">{[['padel','Cancha de pádel'],['futbol','Cancha de fútbol'],['basket','Cancha de basket'],['voley','Cancha de voley']].map(([icon,label],i)=><button type="button" className="profile-row" key={icon} disabled={i!==0} onClick={begin}><Pic name={icon}/><span>{label}</span><Pic name="chevron" profile/></button>)}</div></section><div className="booking-bottom"><Notice><strong>Recordatorio:</strong> Todos los jugadores deben residir en Lomas de Zamora y presentar su DNI al ingresar.</Notice></div></>}
    {page==='rules'&&<><section className="booking-stack"><h2>Antes de reservar</h2><div className="booking-copy"><p>• Las tres canchas del Parque Eva Perón están disponibles de lunes a domingo, de 9 a 21 h. Los turnos duran una hora.</p><p>• Podés reservar con hasta 72 horas de anticipación.</p><p>• La tolerancia de ingreso es de 10 minutos. Superado ese tiempo, el turno podrá ser cancelado.</p></div></section><Notice><strong>Recordatorio:</strong> Deberán traer su propia pelota y paleta de juego.</Notice><Actions primary="Continuar" onPrimary={()=>onNavigate(allUnavailable?'unavailable':'court')} secondary="Cancelar" onSecondary={()=>onNavigate('sports')}/></>}
    {page==='court'&&<><Choice label="Cancha" placeholder="Seleccioná una cancha" value={court} options={courtOptions} onChange={chooseCourt}/><button className="booking-demo-link" type="button" onClick={()=>{setNoAvailability(true);onNavigate('unavailable')}}>DEV · Simular sin disponibilidad</button><Actions primary="Continuar" disabled={!court} onPrimary={()=>onNavigate('schedule')} secondary="Cancelar" onSecondary={()=>{reset();onNavigate('sports')}}/></>}
    {page==='unavailable'&&<><Notice><strong>No hay turnos disponibles.</strong><br/>Ninguna de las canchas tiene turnos disponibles en este momento.</Notice><p>{cooldown?'Cancelaste una reserva. Podrás volver a reservar una vez transcurridas 72 h.':'Volvé a consultar más adelante para conocer la disponibilidad.'}</p><Choice label="Cancha" placeholder="Seleccioná una cancha" value="" options={[]} onChange={()=>{}} disabled/><Actions primary="Volver" onPrimary={()=>{setNoAvailability(false);reset();onNavigate('sports')}}/></>}
    {page==='schedule'&&<><Choice label="Cancha" placeholder="Seleccioná una cancha" value={court} options={courtOptions} onChange={chooseCourt}/><h2>Fecha y horario</h2><div className="booking-calendar"><div className="booking-days">{days.map(d=><div key={d}><strong>{dateObj(d).toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')}</strong><span>{dateObj(d).toLocaleDateString('es-AR',{day:'2-digit',month:'short'}).replace('.','')}</span></div>)}</div><div className="booking-slots">{hours.map(hour=><div className="booking-slot-row" key={hour}>{days.map(d=>{const ok=available(court,d,hour),sel=selected?.date===d&&selected.hour===hour;return <button key={d} type="button" disabled={!ok} aria-pressed={sel} aria-label={dateText(d)+' '+hourText(hour)+(ok?'':' no disponible')} className={sel?'selected':''} onClick={()=>setSelected({date:d,hour})}>{hourText(hour)}</button>})}</div>)}</div></div><div className="booking-legend">{['Disponible','No disponible','Seleccionado'].map((x,i)=><span key={x}><i className={'legend-'+i}/>{x}</span>)}</div><Actions primary="Continuar" disabled={!selected} onPrimary={()=>onNavigate('game')} secondary="Cancelar" onSecondary={()=>{reset();onNavigate('sports')}}/></>}
    {page==='game'&&<><Choice label="Tipo de juego" placeholder="Seleccioná un tipo de juego" value={players?String(players):''} options={gameOptions} onChange={chooseGame}/><Actions primary="Continuar" disabled={!players} onPrimary={()=>onNavigate('guests')} secondary="Volver" onSecondary={()=>onNavigate('schedule')}/></>}
    {page==='guests'&&<><h2>Datos de tus invitados</h2><Choice label="Tipo de juego" placeholder="Seleccioná un tipo de juego" value={players?String(players):''} options={gameOptions} onChange={chooseGame}/><p>{players===4?'Completá los datos de las tres personas que van a jugar con vos.':'Completá los datos de la persona que va a jugar con vos.'}</p><button className="booking-demo-link" type="button" onClick={fillGuests}>DEV · Completar invitados de prueba</button>{invited.map((g,i)=><section key={i} className="booking-guest">{players===4&&<h3>Invitado {i+1}</h3>}{([['dni','DNI','Ingresá el DNI'],['firstName','Nombre','Ingresá nombre'],['lastName','Apellido','Ingresá apellido']] as const).map(([key,label,placeholder])=><label className="field" key={key}><span>{label}</span><input autoComplete="off" placeholder={placeholder} inputMode={key==='dni'?'numeric':'text'} maxLength={key==='dni'?8:60} value={g[key]} onChange={e=>guestChange(i,key,e.target.value)}/></label>)}</section>)}{invited.every(g=>g.dni.length>=7)&&!validGuests&&new Set(invited.map(g=>g.dni)).size<invited.length&&<Notice>Ingresá un DNI diferente para cada invitado.</Notice>}<Actions primary="Continuar" disabled={!validGuests} onPrimary={()=>onNavigate('review')} secondary="Volver" onSecondary={()=>onNavigate('game')}/></>}
    {page==='review'&&draft&&<><h2>Datos de la reserva</h2><Summary booking={draft}/>{error&&<Notice>{error}<button className="text-button" type="button" onClick={()=>{setSelected(null);onNavigate('schedule')}}>Elegir otro horario</button></Notice>}<Actions primary="Confirmar" onPrimary={confirm} secondary="Cancelar" onSecondary={()=>{reset();onNavigate('sports')}}/></>}
    {page==='confirmed'&&active&&<><div className="newsletter-success booking-success"><Pic name="success" profile size={40}/><h2>Reserva confirmada</h2><p>Tu reserva de cancha de pádel fue registrada correctamente. Te enviamos los detalles por correo electrónico.</p><small>Reserva de prueba: no se envía un correo real.</small></div><Summary booking={active}/><Actions primary="ir a la pantalla principal" onPrimary={onHome} secondary="Ver detalle de la gestión" onSecondary={()=>onNavigate('detail')}/></>}
    {page==='gestiones'&&<><p>Consultá tus reservas de prueba.</p>{bookings.length===0?<Notice>No tenés gestiones todavía.</Notice>:<div className="booking-management-list">{[...bookings].reverse().map(b=><button key={b.id} type="button" className="booking-management" onClick={()=>showDetail(b)}><div><strong>Reserva de cancha de pádel</strong><small>{dateText(b.date)} · {hourText(b.hour)} h · {b.court}</small><span className={'booking-status '+b.status}>{b.status==='active'?'Confirmada':'Cancelada'}</span></div><Pic name="chevron" profile/></button>)}</div>}<Actions primary="Turnos y reservas" onPrimary={()=>onNavigate('categories')}/></>}
    {page==='detail'&&active&&<><div className="booking-detail-head"><h2>Reserva de cancha de pádel</h2><span className={'booking-status '+active.status}>{active.status==='active'?'Confirmada':'Cancelada'}</span></div><Summary booking={active}/><Actions primary="Volver a Mis gestiones" onPrimary={()=>onNavigate('gestiones')} secondary={active.status==='active'?'Cancelar reserva':undefined} onSecondary={()=>onNavigate('cancel')}/></>}
    {page==='cancel'&&active&&<><p>Estás por cancelar tu reserva de cancha de pádel.</p><Notice><strong>Recordatorio:</strong> No podés volver a realizar una reserva dentro de las próximas 72 h.</Notice><Actions primary="Confirmar" onPrimary={cancelBooking} secondary="Cancelar" onSecondary={()=>onNavigate('detail')}/></>}
    {toast&&<div className="profile-snack" role="status">{toast}</div>}
  </main>
}
