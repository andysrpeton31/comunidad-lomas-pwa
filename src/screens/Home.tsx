import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Brand } from '../components/Brand'
import { Profile, type ProfilePage } from './Profile'
import { Reservations, type BookingPage } from './Reservations'
import '../styles/home.css'

const assets = import.meta.env.BASE_URL + 'home/'
const categories = [
  ['salud','Salud'],['deportes','Deportes'],['cultura','Cultura'],['educacion','Educación'],['ambiente','Ambiente'],['comunidad','Comunidad'],
] as const
const services = [
  {icon:'agenda',bold:'Agenda',light:'de la Comunidad',title:'Agenda de la Comunidad'},
  {icon:'turnos',bold:'Turnos',light:'y reservas',title:'Turnos y reservas'},
  {icon:'cursos',bold:'Cursos',light:'e inscripciones',title:'Cursos e inscripciones'},
  {icon:'consultas',bold:'Consultas',light:'y propuestas',title:'Consultas y propuestas'},
] as const
const nav = [['inicio','Inicio'],['gestiones','Gestiones'],['perfil','Perfil'],['asistencia','Asistencia']] as const
const banners = [
  {file:'banner-1',title:'Lomas corre en comunidad'},
  {file:'banner-2',title:'Espectáculos gratuitos'},
]
const demoNotifications=[
  {id:'reservation',icon:'turnos',title:'Recordatorio de reserva',body:'Recordá presentar tu DNI y llevar tu propia pelota y paleta al ingresar a la cancha de pádel.',time:'Hace 15 min'},
  {id:'newsletter',icon:'newsletter',title:'Novedades de la Comunidad',body:'Conocé las actividades y propuestas que tenemos para vos en el Newsletter de la Comunidad.',time:'Hace 2 h'},
  {id:'profile',icon:'edit',title:'Mantené tu perfil actualizado',body:'Revisá tus datos de contacto para recibir las novedades de tus trámites y servicios.',time:'Ayer'},
] as const
type SidePanel='menu'|'notifications'
const news = {category:'Deportes',title:'Jornada Deportiva y Ambiental en Llavallol: Bicicleteada y Senderismo en el municipio de Lomas de Zamora',date:'Sábado 20 diciembre 2026'}
function Pic({name,size=24,className=''}:{name:string;size?:number;className?:string}) {
  return <img className={'home-icon '+className} src={assets+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>
}
function norm(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
export function Home({firstName,onLogout,onDelete}:{firstName:string;onLogout:()=>void;onDelete:()=>void}){
  const [profilePage,setProfilePage]=useState<ProfilePage|null>(null)
  const [bookingPage,setBookingPage]=useState<BookingPage|null>(null)
  const [query,setQuery]=useState('')
  const [sheet,setSheet]=useState<string|null>(null)
  const [side,setSide]=useState<SidePanel|null>(null)
  const [read,setRead]=useState<string[]>([])
  const [expandedNotification,setExpandedNotification]=useState<string|null>(null)
  const stageRef=useRef<HTMLDivElement>(null)
  const menuRef=useRef<HTMLElement>(null)
  const notificationsRef=useRef<HTMLElement>(null)
  const footerRef=useRef<HTMLElement>(null)
  const sideTriggerRef=useRef<HTMLButtonElement|null>(null)
  const sideKeyboardRef=useRef(false)
  const unread=demoNotifications.length-read.length
  useEffect(()=>{
    if(!side)return
    const stage=stageRef.current
    const panel=side==='menu'?menuRef.current:notificationsRef.current
    const oldOverflow=document.body.style.overflow
    const oldRootOverflow=document.documentElement.style.overflow
    document.body.style.overflow='hidden'
    document.documentElement.style.overflow='hidden'
    function fit(){
      if(stage)stage.style.setProperty('--push-panel-height',Math.max(100,(footerRef.current?.getBoundingClientRect().top??window.innerHeight)-stage.getBoundingClientRect().top)+'px')
    }
    fit()
    window.addEventListener('resize',fit)
    window.visualViewport?.addEventListener('resize',fit)
    if(sideKeyboardRef.current)panel?.focus({preventScroll:true})
    const handle=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();closeSide()}
    }
    window.addEventListener('keydown',handle)
    return()=>{
      document.body.style.overflow=oldOverflow
      document.documentElement.style.overflow=oldRootOverflow
      window.removeEventListener('resize',fit)
      window.visualViewport?.removeEventListener('resize',fit)
      window.removeEventListener('keydown',handle)
    }
  },[side])
  function closeSide(){
    setSide(null)
    if(sideKeyboardRef.current)requestAnimationFrame(()=>sideTriggerRef.current?.focus({preventScroll:true}))
  }
  function toggleSide(panel:SidePanel,trigger:HTMLButtonElement){
    if(side===panel){closeSide();return}
    sideTriggerRef.current=trigger
    sideKeyboardRef.current=trigger.matches(':focus-visible')
    setSheet(null)
    setSide(panel)
  }
  function selectNotification(id:string){
    setRead(prev=>prev.includes(id)?prev:[...prev,id])
    setExpandedNotification(prev=>prev===id?null:id)
  }
  const [selected,setSelected]=useState<string|null>(null)
  const [navActive,setNavActive]=useState('Inicio')
  const sheetRef=useRef<HTMLElement>(null)
  const triggerRef=useRef<HTMLElement|null>(null)
  const keyboardRef=useRef(false)
  useEffect(()=>{
    if(!sheet)return
    const dialog=sheetRef.current
    dialog?.focus({preventScroll:true})
    const listener=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();close();return}
      if(e.key!=='Tab'||!dialog)return
      const buttons=Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),a[href],[tabindex="0"]'))
      const first=buttons[0],last=buttons[buttons.length-1]
      if(!first||!last){e.preventDefault();return}
      if(e.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    window.addEventListener('keydown',listener)
    return()=>window.removeEventListener('keydown',listener)
  },[sheet])
  function open(title:string){
    setSide(null)
    const active=document.activeElement
    triggerRef.current=active instanceof HTMLElement?active:null
    keyboardRef.current=!!active?.matches(':focus-visible')
    setSheet(title)
  }
  function close(){
    setSheet(null);setNavActive(profilePage?'Perfil':bookingPage==='gestiones'||bookingPage==='detail'||bookingPage==='cancel'?'Gestiones':bookingPage?'':'Inicio')
    const trigger=triggerRef.current
    if(keyboardRef.current)requestAnimationFrame(()=>trigger?.focus({preventScroll:true}))
  }
  function showProfile(page:ProfilePage='main'){setSide(null);setBookingPage(null);setSheet(null);setProfilePage(page);setNavActive('Perfil');window.scrollTo({top:0,behavior:'instant'})}
  function showHome(){setSide(null);setBookingPage(null);setProfilePage(null);setSheet(null);setNavActive('Inicio');window.scrollTo({top:0,behavior:'instant'})}
  function showBooking(page:BookingPage='categories'){setSide(null);setProfilePage(null);setSheet(null);setBookingPage(page);setNavActive(['gestiones','detail','cancel'].includes(page)?'Gestiones':'');window.scrollTo({top:0,behavior:'instant'})}
  function search(e:FormEvent){e.preventDefault();if(query.trim())open('Buscar: '+query.trim())}
  const visibleServices=services.filter(s=>!query.trim()||norm(s.title).includes(norm(query.trim())))
  return <section className={'home-screen'+(profilePage==='main'||profilePage==='logout'?' profile-screen-main':'')} data-node-id={profilePage||bookingPage?undefined:"1305:33275"}>
    <header className="home-header" inert={!!sheet}>
      <div className="home-topbar">
        <button className="home-icon-button" type="button" aria-label={side==='menu'?'Cerrar menú':'Abrir menú'} aria-expanded={side==='menu'} aria-controls="home-push-menu" onClick={e=>toggleSide('menu',e.currentTarget)}>{side==='menu'?<span className="home-header-close" aria-hidden="true">×</span>:<Pic name="menu"/>}</button>
        <Brand white className="home-header-logo"/>
        <button className="home-icon-button" type="button" aria-label={side==='notifications'?'Cerrar notificaciones':'Notificaciones'+(unread?' ('+unread+' sin leer)':'')} aria-expanded={side==='notifications'} aria-controls="home-push-notifications" onClick={e=>toggleSide('notifications',e.currentTarget)}>{side==='notifications'?<span className="home-header-close" aria-hidden="true">×</span>:<span className={'home-bell'+(!unread?' home-bell-read':'')}><Pic name="notificaciones"/></span>}</button>
      </div>
      {(!bookingPage&&(!profilePage||profilePage==='main'||profilePage==='logout'))&&<div className="home-greeting"><h1>Hola {firstName}!</h1><button type="button" inert={!!side} className="home-cgm" onClick={()=>open('Mi CGM')}><Pic name="location" size={20}/><span>tu CGM es:<br/><strong>Lomas</strong></span></button></div>}
    </header>
    <div ref={stageRef} className={'home-push-stage'+(side?' push-'+side:'')}>
      <aside ref={menuRef} id="home-push-menu" className="home-push-panel home-push-left" aria-label="Menú principal" aria-hidden={side!=='menu'} inert={side!=='menu'} tabIndex={-1}>
        <div className="home-push-panel-inner">
          <h2>Menú</h2>
          <div className="home-push-account"><img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/edit.png'} width={32} height={32} alt=""/><div><strong>Hola, {firstName}</strong><span>Mi cuenta</span></div></div>
          <nav className="home-push-links" aria-label="Accesos del menú">
            <button type="button" onClick={()=>showProfile()}><Pic name="perfil" size={24}/><span>Mi perfil</span><img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/chevron.png'} width={20} height={20} alt=""/></button>
            <button type="button" onClick={()=>showBooking()}><Pic name="calendar" size={24}/><span>Turnos y reservas</span><img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/chevron.png'} width={20} height={20} alt=""/></button>
            <button type="button" className="home-push-logout" onClick={()=>showProfile('logout')}><img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/logout.png'} width={24} height={24} alt=""/><span>Cerrar sesión</span><img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/chevron-red.png'} width={20} height={20} alt=""/></button>
          </nav>
        </div>
      </aside>
      <aside ref={notificationsRef} id="home-push-notifications" className="home-push-panel home-push-right" aria-label="Notificaciones" aria-hidden={side!=='notifications'} inert={side!=='notifications'} tabIndex={-1}>
        <div className="home-push-panel-inner">
          <div className="home-push-notification-heading"><h2>Notificaciones</h2><span>{unread?unread+' sin leer':'Al día'}</span></div>
          <div className="home-push-notification-list">
            {demoNotifications.map(item=>{const seen=read.includes(item.id),expanded=expandedNotification===item.id;return <article className={'home-push-notification'+(seen?' is-read':'')} key={item.id}>
              <button type="button" aria-expanded={expanded} onClick={()=>selectNotification(item.id)}>
                <span className="home-push-notification-icon">{item.id==='reservation'?<Pic name="calendar" size={24}/>:<img className="home-push-icon" src={import.meta.env.BASE_URL+'profile/'+item.icon+'.png'} width={24} height={24} alt=""/>}</span>
                <span className="home-push-notification-text"><strong>{item.title}</strong><span className={expanded?'':'home-push-notification-preview'}>{item.body}</span><small>{item.time}</small></span>
                {!seen&&<span className="home-push-unread" aria-label="Sin leer"/>}
              </button>
            </article>})}
          </div>
          <button type="button" className="text-button home-push-mark-read" disabled={!unread} onClick={()=>setRead(demoNotifications.map(n=>n.id))}>Marcar todas como leídas</button>
          <small className="home-push-demo-label">Notificaciones de demostración</small>
        </div>
      </aside>
      <div className="home-push-content">
        <div inert={!!side}>
    {bookingPage?<div inert={!!sheet}><Reservations page={bookingPage} onNavigate={showBooking} onHome={showHome}/></div>:profilePage?<div inert={!!sheet}><Profile page={profilePage} onNavigate={showProfile} onLogout={onLogout} onDelete={onDelete}/></div>:<main className="home-content" inert={!!sheet}>
      <form className="home-search" onSubmit={search}>
        <input type="search" placeholder="Buscar" aria-label="Buscar servicios" value={query} onChange={e=>setQuery(e.target.value)}/>
        <button type="submit" aria-label="Buscar"><Pic name="search"/></button>
      </form>
      <div className="home-categories home-scroll" aria-label="Categorías">
        {categories.map(([icon,label])=><button type="button" key={icon} className={'home-category'+(selected===label?' selected':'')} onClick={()=>{setSelected(label);if(label==='Deportes')showBooking('sports');else if(label==='Salud')showBooking('health');else open(label)}}><Pic name={icon} size={18}/>{label}</button>)}
      </div>
      <div className="home-services" aria-label="Servicios principales">
        {visibleServices.map(item=><button key={item.icon} className={'home-service home-service-'+item.icon} type="button" onClick={()=>item.icon==='turnos'?showBooking('categories'):open(item.title)}>
          <Pic name={item.icon} size={40}/>
          <span><strong>{item.bold}</strong>{item.icon==='turnos'||item.icon==='consultas'?<br/>:' '}{item.icon==='agenda'?<>de<br/>la Comunidad</>:item.light}</span>
        </button>)}
        {!visibleServices.length&&<p className="home-empty">No se encontraron accesos para esta búsqueda.</p>}
      </div>
      <div className="home-banners home-scroll" aria-label="Destacados">
        {banners.map(item=><button key={item.file} type="button" className="home-banner" onClick={()=>open(item.title)}><img src={assets+item.file+'.png'} alt={item.title}/></button>)}
      </div>
      <h2 className="home-news-title">Noticias</h2>
      <div className="home-news home-scroll" aria-label="Noticias">
        {Array.from({length:4},(_,i)=><article className="home-news-card" key={i}>
          <img className="home-news-photo" src={assets+'news-1.png'} alt="Participantes de una bicicleteada"/>
          <div className="home-news-info">
            <span className="home-news-category">{news.category}</span>
            <h3>{news.title}</h3>
            <div className="home-news-date"><Pic name="calendar" size={20}/><span>{news.date}</span></div>
            <button type="button" className="home-news-link" onClick={()=>open(news.title)}>Leer más <Pic name="arrow"/></button>
          </div>
        </article>)}
      </div>
    </main>}
        </div>
        {side&&<button className="home-push-dismiss" type="button" tabIndex={-1} aria-label="Cerrar panel lateral" onClick={closeSide}/>}
      </div>
    </div>
    <nav ref={footerRef} className="home-footer" aria-label="Navegación principal" inert={!!sheet||!!side}>
      {nav.map(([icon,label])=><button type="button" key={icon} className={navActive===label?'active':''} aria-current={navActive===label?'page':undefined} onClick={()=>{if(label==='Inicio')showHome();else if(label==='Perfil')showProfile();else if(label==='Gestiones')showBooking('gestiones');else{setNavActive(label);open(label)}}}>{(profilePage&&(icon==='inicio'||icon==='perfil')||bookingPage&&icon==='inicio')?<img className="home-icon" src={import.meta.env.BASE_URL+'profile/'+(icon==='inicio'?'inicio-off':'perfil-on')+'.png'} width={36} height={36} alt="" aria-hidden="true"/>:<Pic name={icon} size={36}/>}<span>{label}</span></button>)}
    </nav>
    {sheet&&<div className="home-overlay" onClick={close}>
      <section ref={sheetRef} tabIndex={-1} className="home-sheet" role="dialog" aria-modal="true" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <div className="home-sheet-heading"><h2>{sheet}</h2><button className="text-button" type="button" onClick={close} aria-label="Cerrar">✕</button></div>
        <p>{sheet.startsWith('Buscar:')?'El buscador completo se incorporará en una próxima etapa.':'Este módulo se encuentra en preparación dentro del prototipo.'}</p><button className="secondary" type="button" onClick={close}>Volver al inicio</button>
      </section>
    </div>}
  </section>
}
