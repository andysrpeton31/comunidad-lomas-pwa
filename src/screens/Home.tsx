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
  function showProfile(page:ProfilePage='main'){setBookingPage(null);setSheet(null);setProfilePage(page);setNavActive('Perfil');window.scrollTo({top:0,behavior:'instant'})}
  function showHome(){setBookingPage(null);setProfilePage(null);setSheet(null);setNavActive('Inicio');window.scrollTo({top:0,behavior:'instant'})}
  function showBooking(page:BookingPage='categories'){setProfilePage(null);setSheet(null);setBookingPage(page);setNavActive(['gestiones','detail','cancel'].includes(page)?'Gestiones':'');window.scrollTo({top:0,behavior:'instant'})}
  function search(e:FormEvent){e.preventDefault();if(query.trim())open('Buscar: '+query.trim())}
  const visibleServices=services.filter(s=>!query.trim()||norm(s.title).includes(norm(query.trim())))
  return <section className={'home-screen'+(profilePage==='main'||profilePage==='logout'?' profile-screen-main':'')} data-node-id={profilePage||bookingPage?undefined:"1305:33275"}>
    <header className="home-header" inert={!!sheet}>
      <div className="home-topbar">
        <button className="home-icon-button" type="button" aria-label="Abrir menú" onClick={()=>open('Menú')}><Pic name="menu"/></button>
        <Brand white className="home-header-logo"/>
        <button className="home-icon-button" type="button" aria-label="Notificaciones" onClick={()=>open('Notificaciones')}><Pic name="notificaciones"/></button>
      </div>
      {(!bookingPage&&(!profilePage||profilePage==='main'||profilePage==='logout'))&&<div className="home-greeting"><h1>Hola {firstName}!</h1><button type="button" className="home-cgm" onClick={()=>open('Mi CGM')}><Pic name="location" size={20}/><span>tu CGM es:<br/><strong>Lomas</strong></span></button></div>}
    </header>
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
    <nav className="home-footer" aria-label="Navegación principal" inert={!!sheet}>
      {nav.map(([icon,label])=><button type="button" key={icon} className={navActive===label?'active':''} aria-current={navActive===label?'page':undefined} onClick={()=>{if(label==='Inicio')showHome();else if(label==='Perfil')showProfile();else if(label==='Gestiones')showBooking('gestiones');else{setNavActive(label);open(label)}}}>{(profilePage&&(icon==='inicio'||icon==='perfil')||bookingPage&&icon==='inicio')?<img className="home-icon" src={import.meta.env.BASE_URL+'profile/'+(icon==='inicio'?'inicio-off':'perfil-on')+'.png'} width={36} height={36} alt="" aria-hidden="true"/>:<Pic name={icon} size={36}/>}<span>{label}</span></button>)}
    </nav>
    {sheet&&<div className="home-overlay" onClick={close}>
      <section ref={sheetRef} tabIndex={-1} className="home-sheet" role="dialog" aria-modal="true" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <div className="home-sheet-heading"><h2>{sheet}</h2><button className="text-button" type="button" onClick={close} aria-label="Cerrar">✕</button></div>
        {sheet==='Menú'?<><p>Perfil de prueba · {firstName}</p><button className="secondary" type="button" onClick={()=>showProfile()}>Mi perfil</button><button className="secondary" type="button" onClick={()=>showBooking()}>Turnos y reservas</button><button className="secondary" type="button" onClick={()=>showProfile('logout')}>Cerrar sesión</button></>:<><p>{sheet.startsWith('Buscar:')?'El buscador completo se incorporará en una próxima etapa.': 'Este módulo se encuentra en preparación dentro del prototipo.'}</p><button className="secondary" type="button" onClick={close}>Volver al inicio</button></>}
      </section>
    </div>}
  </section>
}
