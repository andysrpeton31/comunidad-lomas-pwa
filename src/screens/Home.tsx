import { useEffect, useLayoutEffect, useReducer, useRef, useState, type FormEvent, type AnimationEvent } from 'react'
import { initialNavigation, navigationReducer, viewRole, type View, type NavIntent, type SidePanel } from '../services/navigationMotion'
import { Brand } from '../components/Brand'
import { Profile, type ProfilePage } from './Profile'
import { Reservations, type BookingPage } from './Reservations'
import '../styles/home.css'
import { ExplorationIcon } from '../components/ExplorationIcon'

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
const news = {category:'Deportes',title:'Jornada Deportiva y Ambiental en Llavallol: Bicicleteada y Senderismo en el municipio de Lomas de Zamora',date:'Sábado 20 diciembre 2026'}
function Pic({name,size=24,className=''}:{name:string;size?:number;className?:string}) {
  return <img className={'home-icon '+className} src={assets+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>
}
function MenuIcon({name}:{name:'profile'|'calendar'|'logout'|'chevron'}){
  const mask='url("'+import.meta.env.BASE_URL+'menu/'+name+'.png")'
  return <span className="home-menu-icon" style={{maskImage:mask,WebkitMaskImage:mask}} aria-hidden="true"/>
}
function norm(s:string){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
export function Home({firstName,onLogout,onDelete,onOpenDev,devBuild,devUpdateAvailable,devOpen}:{firstName:string;onLogout:()=>void;onDelete:()=>void;onOpenDev:()=>void;devBuild:string;devUpdateAvailable:boolean;devOpen:boolean}){
  const [navigation,dispatchNavigation]=useReducer(navigationReducer,initialNavigation)
  const {tab,side,profilePage,bookingPage,motion,revision,pending}=navigation
  const desiredSide=pending?.kind==='side'?pending.side:pending?.kind==='tab'?null:side
  function requestNavigation(intent:NavIntent){dispatchNavigation({type:'request',intent})}
  function viewProps(view:View){
    const role=viewRole(navigation,view)
    return {
      'data-motion-role':role,
      'aria-hidden':role!=='current',
      inert:role!=='current'||!!sheet,
      onAnimationEnd:(e:AnimationEvent<HTMLElement>)=>{
        if(e.target===e.currentTarget&&role==='enter'&&(e.animationName==='home-view-enter-left'||e.animationName==='home-view-enter-right'))dispatchNavigation({type:'finish',revision})
      }
    }
  }
  useEffect(()=>{
    if(!motion)return
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer=window.setTimeout(()=>dispatchNavigation({type:'finish',revision}),reduced?0:340)
    return()=>window.clearTimeout(timer)
  },[motion,revision])
  const navActive=nav[tab][1]
  const [query,setQuery]=useState('')
  const [sheet,setSheet]=useState<string|null>(null)
  const [read,setRead]=useState<string[]>([])
  const [expandedNotification,setExpandedNotification]=useState<string|null>(null)
  const stageRef=useRef<HTMLDivElement>(null)
  const menuRef=useRef<HTMLElement>(null)
  const notificationsRef=useRef<HTMLElement>(null)
  const sideTriggerRef=useRef<HTMLButtonElement|null>(null)
  const sideKeyboardRef=useRef(false)
  const unread=demoNotifications.length-read.length
  useEffect(()=>{
    if(!side)return
    const panel=side==='menu'?menuRef.current:notificationsRef.current
    if(!motion&&sideKeyboardRef.current)panel?.focus({preventScroll:true})
    const handle=(e:KeyboardEvent)=>{
      if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();closeSide()}
    }
    window.addEventListener('keydown',handle)
    return()=>{
      window.removeEventListener('keydown',handle)
    }
  },[side,motion])
  function closeSide(){
    requestNavigation({kind:'side',side:null})
    if(sideKeyboardRef.current)requestAnimationFrame(()=>sideTriggerRef.current?.focus({preventScroll:true}))
  }
  function openSide(panel:SidePanel,trigger:HTMLButtonElement){
    if(desiredSide===panel){closeSide();return}
    sideTriggerRef.current=trigger
    sideKeyboardRef.current=trigger.matches(':focus-visible')
    setSheet(null)
    const active=document.activeElement
    if(active instanceof HTMLElement&&stageRef.current?.contains(active))active.blur()
    requestNavigation({kind:'side',side:panel})
  }
  function selectNotification(id:string){
    setRead(prev=>prev.includes(id)?prev:[...prev,id])
    setExpandedNotification(prev=>prev===id?null:id)
  }
  const [selected,setSelected]=useState<string|null>(null)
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
    requestNavigation({kind:'side',side:null})
    const active=document.activeElement
    triggerRef.current=active instanceof HTMLElement?active:null
    keyboardRef.current=!!active?.matches(':focus-visible')
    setSheet(title)
  }
  function close(){
    setSheet(null)
    const trigger=triggerRef.current
    if(keyboardRef.current)requestAnimationFrame(()=>trigger?.focus({preventScroll:true}))
  }
  function selectTab(index:number,route:{profilePage?:ProfilePage;bookingPage?:BookingPage}={}){
    const active=document.activeElement
    if(active instanceof HTMLElement&&stageRef.current?.contains(active))active.blur()
    setSheet(null)
    requestNavigation({kind:'tab',tab:index,...route})
  }
  function showProfile(page:ProfilePage='main'){selectTab(2,{profilePage:page})}
  function showHome(){selectTab(0)}
  function showBooking(page:BookingPage='categories'){selectTab(1,{bookingPage:page})}
  function showAssistance(){selectTab(3)}
  useLayoutEffect(()=>{
    stageRef.current?.querySelector<HTMLElement>('[data-tab-index="'+tab+'"]')?.scrollTo({top:0,left:0,behavior:'instant'})
  },[tab,profilePage,bookingPage])
  const rootProfile=profilePage==='main'||profilePage==='logout'
  const internalTitle=tab===2?'Cuenta':tab===1&&bookingPage!=='gestiones'?(['detail','cancel'].includes(bookingPage)?'Mis gestiones':'Turnos y reservas'):''
  const navNeutral=tab===1&&!['gestiones','detail'].includes(bookingPage)
  function goBack(){
    if(desiredSide){closeSide();return}
    if(tab===2){const previous:Partial<Record<ProfilePage,ProfilePage>>={verify:'email','confirm-delete':'delete','newsletter-cancel':'newsletter','newsletter-success':'main',logout:'main'};if(profilePage==='main')showHome();else showProfile(previous[profilePage]??'main');return}
    if(tab===1&&bookingPage!=='gestiones'){const previous:Partial<Record<BookingPage,BookingPage>>={sports:'categories',health:'categories',rules:'sports',court:'rules',schedule:'rules',game:'schedule',guests:'game',review:'guests',confirmed:'gestiones',unavailable:'schedule',detail:'gestiones',cancel:'detail'};if(bookingPage==='categories')showHome();else showBooking(previous[bookingPage]??'gestiones');return}
    showHome()
  }
  function search(e:FormEvent){e.preventDefault();if(query.trim())open('Buscar: '+query.trim())}
  const visibleServices=services.filter(s=>!query.trim()||norm(s.title).includes(norm(query.trim())))
  return <section className="home-screen home-tab-shell" data-node-id={tab===0?"1694:30381":undefined}>
    <header className="home-header" inert={!!sheet}>
      <div className="home-topbar">
        <button className="home-icon-button" type="button" aria-label={desiredSide||internalTitle?'Volver':'Abrir menú'} aria-expanded={!!side} aria-controls={side==='notifications'?'home-push-notifications':'home-push-menu'} onClick={e=>desiredSide||internalTitle?goBack():openSide('menu',e.currentTarget)}>{side||internalTitle?<ExplorationIcon name="back"/>:<ExplorationIcon name="menu"/>}</button>
        {internalTitle&&!side?<strong className="home-internal-title">{internalTitle}</strong>:<Brand white className="home-header-logo"/>}
        <button className="home-icon-button" type="button" aria-label={desiredSide==='notifications'?'Cerrar notificaciones':'Notificaciones'+(unread?' ('+unread+' sin leer)':'')} aria-expanded={side==='notifications'} aria-controls="home-push-notifications" onClick={e=>openSide('notifications',e.currentTarget)}><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/bell-'+(unread?'on':'off')+'.png'} width={24} height={24} alt="" aria-hidden="true"/></button>
      </div>
    </header>
    <div ref={stageRef} className="home-push-stage" data-motion-direction={motion?.direction??'left'}>
      <aside ref={menuRef} id="home-push-menu" className="home-push-panel home-push-left" aria-label="Menú principal" {...viewProps('menu')} tabIndex={-1}>
        <div className="home-push-panel-inner">
          <nav className="home-push-links" aria-label="Accesos del menú">
            <div className="home-push-links-main">
              <button type="button" onClick={()=>showProfile()}><MenuIcon name="profile"/><span className="home-menu-label">Mi perfil</span><MenuIcon name="chevron"/></button>
              <button type="button" onClick={()=>showBooking()}><MenuIcon name="calendar"/><span className="home-menu-label">Turnos y reservas</span><MenuIcon name="chevron"/></button>
              <button type="button" className="home-menu-dev" aria-haspopup="dialog" aria-expanded={devOpen} onClick={onOpenDev}><svg className="home-menu-dev-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/></svg><span className="home-menu-label">Menú DEV</span><span className="home-menu-build">{devBuild}{devUpdateAvailable&&<i aria-label="Nueva versión disponible"/>}</span><MenuIcon name="chevron"/></button>
            </div>
            <button type="button" className="home-push-logout" onClick={()=>showProfile('logout')}><MenuIcon name="logout"/><span className="home-menu-label">Cerrar sesión</span><MenuIcon name="chevron"/></button>
          </nav>
        </div>
      </aside>
      <aside ref={notificationsRef} id="home-push-notifications" className="home-push-panel home-push-right" aria-label="Notificaciones" {...viewProps('notifications')} tabIndex={-1}>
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

          <section className="home-tab-pane" data-tab-index="0" aria-label="Inicio" {...viewProps(0)}>
            <main className="home-content">
      <h1 className="home-welcome">¡Hola, {firstName}!</h1>
      <form className={'home-search'+(query.trim()?' is-filled':'')} onSubmit={search}>
        <input type="search" placeholder="Buscar" aria-label="Buscar servicios" value={query} onChange={e=>setQuery(e.target.value)}/>
        <button type="submit" aria-label="Buscar"><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/search-off.png'} width={24} height={24} alt="" aria-hidden="true"/></button>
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
            </main>
          </section>
          <section className="home-tab-pane" data-tab-index="1" aria-label="Gestiones" {...viewProps(1)}>
            <Reservations page={bookingPage} onNavigate={showBooking} onHome={showHome}/>
          </section>
          <section className={'home-tab-pane'+(rootProfile?' home-tab-profile':'')} data-tab-index="2" aria-label="Perfil" {...viewProps(2)}>
            <Profile firstName={firstName} page={profilePage} onNavigate={showProfile} onLogout={onLogout} onDelete={onDelete}/>
          </section>
          <section className="home-tab-pane" data-tab-index="3" aria-label="Asistencia" {...viewProps(3)}>
            <main className="home-assistance">
              <h1>Asistencia</h1>
              <div className="message"><img className="home-icon" src={import.meta.env.BASE_URL+'profile/info.png'} width={24} height={24} alt=""/><div>Este módulo se encuentra en preparación dentro del prototipo.</div></div>
              <button className="secondary" type="button" onClick={showHome}>Volver al inicio</button>
            </main>
          </section>
    </div>
    <nav className="home-footer" aria-label="Navegación principal" inert={!!sheet}>
      <span className="home-nav-indicator" aria-hidden="true" hidden={navNeutral} style={{left:'calc(10px + (100% - 20px) * '+((tab+.5)/4)+')'}}/>
      {nav.map(([icon,label],index)=><button type="button" key={icon} className={!navNeutral&&navActive===label?'active':''} aria-current={navActive===label?'page':undefined} onClick={()=>{if(index===tab&&side){closeSide();return}if(index===0)showHome();else if(index===1)showBooking('gestiones');else if(index===2)showProfile();else showAssistance()}}><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/'+icon+(!navNeutral&&tab===index?'-on':'-off')+'.png'} width={36} height={36} alt="" aria-hidden="true"/><span>{label}</span></button>)}
    </nav>
    {sheet&&<div className="home-overlay" onClick={close}>
      <section ref={sheetRef} tabIndex={-1} className="home-sheet" role="dialog" aria-modal="true" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <div className="home-sheet-heading"><h2>{sheet}</h2><button className="text-button" type="button" onClick={close} aria-label="Cerrar">✕</button></div>
        <p>{sheet.startsWith('Buscar:')?'El buscador completo se incorporará en una próxima etapa.':'Este módulo se encuentra en preparación dentro del prototipo.'}</p><button className="secondary" type="button" onClick={close}>Volver al inicio</button>
      </section>
    </div>}
  </section>
}
