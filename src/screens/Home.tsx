import {AssistantChat} from '../components/AssistantChat'
import miniMuniAvatar from '../assets/mini-muni-avatar.webp'
import {MaterialIcon} from '../components/MaterialIcon'
import { useEffect, useLayoutEffect, useReducer, useRef, useState, type FormEvent, type AnimationEvent } from 'react'
import {SheetHandle} from '../components/SheetHandle'
import { TAB, initialNavigation, navigationReducer, viewRole, type View, type NavIntent, type SidePanel } from '../services/navigationMotion'
import { Brand } from '../components/Brand'
import { Profile, type ProfilePage } from './Profile'
import { Reservations, type BookingPage } from './Reservations'
import { Agenda, type AgendaPage } from './Agenda'
import '../styles/home.css'
import {TextField} from '../components/UIControls'
import { ExplorationIcon } from '../components/ExplorationIcon'
import { procedureItems, isProcedureEnabled, procedureFlows } from '../services/procedureCatalog'
import { getSuggestions, matchesSearch, matchesProcedure, procedureSearchScore, normalizeSearch, type SearchSuggestion } from '../services/procedureSearch'
import { FavoriteSwipeButton, FavoriteIcon, FavoriteHelpDemo, FAVORITE_HELP_TEXT } from '../components/FavoriteControls'
import { readFavorites, saveFavorites } from '../services/favorites'

const assets = import.meta.env.BASE_URL + 'home/'
const categories = [
 ['doc','Documentación'],['health','Salud'],['payments','Pagos'],['sports','Actividades deportivas y recreativas'],['education','Educación y Empleo'],['community','Participación de la Comunidad'],['commerce','Comercios'],['consumer','Defensa al consumidor'],
] as const
const nav = [['inicio','Inicio'],['tramites','Trámites'],['gestiones','Mis gestiones'],['asistencia','Asistente']] as const
// New artwork is bundled locally by Vite when the three WebP assets are present.
const featuredArt=import.meta.glob<string>('../assets/featured/*.webp',{eager:true,query:'?url',import:'default'})
const featuredNames:Record<string,string>={agenda:'agenda-comunidad',coffee:'recorrido-cafe',theater:'cartelera-teatral'}
function featuredBanner(file:string){return featuredArt['../assets/featured/'+featuredNames[file]+'.webp']}
const banners = [
  {file:'agenda',title:'Agenda de la Comunidad'},
  {file:'coffee',title:'Recorrido del Café'},
  {file:'theater',title:'Cartelera Teatral'},
]
const demoNotifications=[
  {id:'reservation',icon:'turnos',title:'Recordatorio de reserva',body:'Recordá presentar tu DNI y llevar tu propia pelota y paleta al ingresar a la cancha de pádel.',time:'Hace 15 min'},
  {id:'newsletter',icon:'newsletter',title:'Novedades de la Comunidad',body:'Conocé las actividades y propuestas que tenemos para vos en el Newsletter de la Comunidad.',time:'Hace 2 h'},
  {id:'profile',icon:'edit',title:'Mantené tu perfil actualizado',body:'Revisá tus datos de contacto para recibir las novedades de tus trámites y servicios.',time:'Ayer'},
] as const
const news = {category:'Deportes',title:'Jornada Deportiva y Ambiental en Llavallol: Bicicleteada y Senderismo en el municipio de Lomas de Zamora',date:'Sábado 20 diciembre 2026'}
function Pic({name,size=24,className=''}:{name:string;size?:number;className?:string}) {
  return <MaterialIcon className={'home-icon '+className} name={name} size={size}/>
}
// Original Iconly Regular Light Profile, COMPONENTES 281:7048.
function UserIcon(){return <MaterialIcon name="person" className="home-user-icon"/>}

export function Home({firstName,onLogout,onDelete,onOpenDev,onCloseDev,devBuild,devUpdateAvailable,onUpdate,devOpen}:{firstName:string;onLogout:()=>void;onDelete:()=>void;onOpenDev:()=>void;onCloseDev:()=>void;devBuild:string;devUpdateAvailable:boolean;onUpdate:()=>void;devOpen:boolean}){
  const [navigation,dispatchNavigation]=useReducer(navigationReducer,initialNavigation)
  const {tab,side,profileOpen,agendaOpen,profilePage,bookingPage,motion,revision,pending}=navigation
  const [agendaPage,setAgendaPage]=useState<AgendaPage>('landing')
  const [agendaReturn,setAgendaReturn]=useState<AgendaPage>('landing')
  const [agendaSession,setAgendaSession]=useState(0)
  const [flowSession,setFlowSession]=useState(0)
  const desiredSide=pending?.kind==='side'?pending.side:pending?.kind==='tab'||pending?.kind==='profile'||pending?.kind==='agenda'?null:side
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
  const homeSearchRef=useRef<HTMLInputElement>(null)
  const [searchFocused,setSearchFocused]=useState(false)
  const [suggestionIndex,setSuggestionIndex]=useState(-1)
  const homeVisible=tab===TAB.inicio&&!side&&!profileOpen&&!agendaOpen
  useLayoutEffect(()=>{if(homeVisible)setQuery('');setSearchFocused(false);setSuggestionIndex(-1)},[homeVisible])
  const suggestions=getSuggestions(query,categories)
  const [assistantRequest,setAssistantRequest]=useState<{id:number;text:string}|null>(null)
  function hasCatalogMatch(value:string){return !!normalizeSearch(value)&&([...categories,['unclassified','Sin clasificar']] as const).some(([key,label])=>procedureItems[key].length>0&&(matchesSearch(value,label)||procedureItems[key].some(item=>matchesProcedure(value,item))))}
  function askAssistant(value:string){const text=value.trim();if(!text)return;setSearchFocused(false);setSuggestionIndex(-1);setAssistantRequest(old=>({id:(old?.id??0)+1,text}));showAssistance()}
  function noResults(value:string){return <div className="search-no-results"><img className="search-empty-avatar" src={miniMuniAvatar} width={60} height={60} alt="" aria-hidden="true"/><p className="search-empty-title" role="status">No encontramos coincidencias</p><p className="search-empty-description">Probá con otras palabras o consultá a Mini Muni para encontrar lo que necesitás.</p><button type="button" className="text-button search-assistant-link" onPointerDown={e=>e.preventDefault()} onClick={()=>askAssistant(value)}>Preguntarle a Mini Muni</button></div>}
  const showSuggestions=searchFocused&&normalizeSearch(query).replace(/ /g,'').length>=3
  const [homeCategoriesExpanded,setHomeCategoriesExpanded]=useState(false)
  const [favorites,setFavorites]=useState(readFavorites)
  const [favoriteNotice,setFavoriteNotice]=useState<{title:string;saved:boolean}|null>(null)
  useEffect(()=>saveFavorites(favorites),[favorites])
  useEffect(()=>{if(!favoriteNotice)return;const timer=window.setTimeout(()=>setFavoriteNotice(null),3500);return()=>window.clearTimeout(timer)},[favoriteNotice])
  function changeFavorite(title:string,saved:boolean,notify=true){
    if(!isProcedureEnabled(title)||favorites.includes(title)===saved)return
    setFavorites(old=>saved?[...old.filter(t=>t!==title),title]:old.filter(t=>t!==title))
    setFavoriteNotice(notify?{title,saved}:null)
  }
  function undoFavorite(){if(favoriteNotice)changeFavorite(favoriteNotice.title,!favoriteNotice.saved,false)}
  const [sheet,setSheet]=useState<string|null>(null)
  const [read,setRead]=useState<string[]>([])
  const [expandedNotification,setExpandedNotification]=useState<string|null>(null)
  const stageRef=useRef<HTMLDivElement>(null)
  const notificationsRef=useRef<HTMLElement>(null)
  const sideTriggerRef=useRef<HTMLButtonElement|null>(null)
  const sideKeyboardRef=useRef(false)
  const unread=demoNotifications.length-read.length
  useEffect(()=>{
    if(!side)return
    const panel=notificationsRef.current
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
  const [expandedCategories,setExpandedCategories]=useState<string[]>(()=>Object.keys(procedureItems))
  const procedureTarget=useRef<string>('')
  const [procedureQuery,setProcedureQuery]=useState('')
  const procedureSearchRef=useRef<HTMLInputElement>(null)
  const [showProcedureTop,setShowProcedureTop]=useState(false)
  const [procedureFilter,setProcedureFilter]=useState<string>('')
  const favoritesOnly=procedureFilter==='favorites'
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
  function showProfile(page:ProfilePage='main'){const active=document.activeElement;if(active instanceof HTMLElement&&stageRef.current?.contains(active))active.blur();setSheet(null);requestNavigation({kind:'profile',page})}
  function showHome(){selectTab(TAB.inicio)}
  function showAgenda(){setSheet(null);setAgendaPage('list');setAgendaReturn('list');setAgendaSession(n=>n+1);requestNavigation({kind:'agenda'})}
  function navigateAgenda(page:AgendaPage){if(page==='detail')setAgendaReturn(agendaPage);setAgendaPage(page)}
  function backAgenda(){if(agendaPage==='detail')setAgendaPage(agendaReturn);else selectTab(tab)}
  useLayoutEffect(()=>{if(agendaOpen)stageRef.current?.querySelector<HTMLElement>('[data-agenda-view]')?.scrollTo({top:0,left:0,behavior:'instant'})},[agendaOpen,agendaPage])
  function showProcedures(category=''){procedureTarget.current=category;setProcedureQuery('');setProcedureFilter('');setExpandedCategories(Object.keys(procedureItems));selectTab(TAB.tramites)}
  function showCategory(category:string){showProcedures(category)}
  const sportsOther=useRef(false)
  function showBooking(page:BookingPage='gestiones'){if(page==='sportForm'||page==='sportOtherContact')sportsOther.current=true;else if(page==='sportContact'||page==='sportEntry')sportsOther.current=false;selectTab(TAB.gestiones,{bookingPage:page})}
  function startProcedure(page:BookingPage){setFlowSession(n=>n+1);showBooking(page)}
  function returnToProcedures(){selectTab(TAB.tramites)}
  useEffect(()=>{const handler=()=>showBooking('gestiones');window.addEventListener('lomas:demo-report',handler);return()=>window.removeEventListener('lomas:demo-report',handler)},[])
  function showAssistance(){selectTab(TAB.asistencia)}
  useLayoutEffect(()=>{
    const pane=stageRef.current?.querySelector<HTMLElement>('[data-tab-index="'+tab+'"]')
    pane?.scrollTo({top:0,left:0,behavior:'instant'})
    if(tab===TAB.tramites&&procedureTarget.current&&pane){
      const card=pane.querySelector<HTMLElement>('[data-procedure-category="'+procedureTarget.current+'"]')
      if(card)pane.scrollTop=Math.max(0,pane.scrollTop+card.getBoundingClientRect().top-pane.getBoundingClientRect().top-16)
      procedureTarget.current=''
    }
  },[tab,bookingPage])
  useLayoutEffect(()=>{if(profileOpen)stageRef.current?.querySelector<HTMLElement>('[data-profile-view]')?.scrollTo({top:0,left:0,behavior:'instant'})},[profileOpen,profilePage])
  const internalTitle=agendaOpen?'Agenda de la Comunidad':profileOpen?'Perfil':tab===TAB.tramites?'Trámites':tab===TAB.asistencia?'Asistente':tab===TAB.gestiones?(['gestiones','detail','reportDetail','castrationDetail','castrationCancel','theaterDetail','theaterCancel','sportDetail','cancel'].includes(bookingPage)?'Mis gestiones':bookingPage.startsWith('report')?'Reportes vecinales':bookingPage.startsWith('castration')?'Castración animal':bookingPage.startsWith('theater')?'Cartelera teatral':bookingPage.startsWith('sport')&&bookingPage!=='sports'?'Actividades deportivas':'Reserva de pádel'):''
  const headerBack=!!desiredSide||agendaOpen||profileOpen||tab!==TAB.inicio
  const navNeutral=agendaOpen||profileOpen||(tab===TAB.gestiones&&!['gestiones','detail','reportDetail','castrationDetail','castrationCancel','theaterDetail','theaterCancel','sportDetail','cancel'].includes(bookingPage))
  function goBack(){
    if(desiredSide){closeSide();return}
    if(agendaOpen){backAgenda();return}
    if(profileOpen){const previous:Partial<Record<ProfilePage,ProfilePage>>={edit:'account',password:'account',email:'account',verify:'email',delete:'account','confirm-delete':'delete','newsletter-cancel':'newsletter','newsletter-success':'main',logout:'main',cgm:'main'};if(profilePage==='main')selectTab(tab);else showProfile(previous[profilePage]??'main');return}
    if(tab===TAB.gestiones&&bookingPage!=='gestiones'){if(bookingPage==='reportIdentity'||bookingPage==='reportConfirmed'||bookingPage==='sportConfirmed'){showHome();return}const previous:Partial<Record<BookingPage,BookingPage>>={sports:'categories',health:'categories',rules:'gestiones',court:'rules',schedule:'rules',game:'schedule',guests:'game',review:'guests',confirmed:'gestiones',unavailable:'schedule',detail:'gestiones',reportDetail:'gestiones',reportCategory:'reportIdentity',reportLocation:'reportCategory',reportDetails:'reportLocation',castrationAnimal:'castrationEntry',castrationSex:'castrationAnimal',castrationSchedule:'castrationSex',castrationReview:'castrationSchedule',castrationConfirmed:'gestiones',castrationDetail:'gestiones',castrationCancel:'castrationDetail',cancel:'detail',theaterList:'theaterEntry',theaterWork:'theaterList',theaterSchedule:'theaterWork',theaterGuests:'theaterSchedule',theaterReview:'theaterGuests',theaterConfirmed:'gestiones',theaterDetail:'gestiones',theaterCancel:'theaterDetail',sportList:'sportEntry',sportActivity:'sportList',sportSchedule:'sportActivity',sportRecipient:'sportSchedule',sportForm:'sportRecipient',sportContact:'sportRecipient',sportOtherContact:'sportForm',sportHealth:sportsOther.current?'sportOtherContact':'sportContact',sportDocs:'sportHealth',sportReview:'sportDocs',sportDetail:'gestiones'};if(['rules','categories','sports','health','castrationEntry','theaterEntry','sportEntry'].includes(bookingPage))returnToProcedures();else showBooking(previous[bookingPage]??'gestiones');return}
    showHome()
  }
  const [backNotice,setBackNotice]=useState(false)
  const backAction=useRef<()=>boolean>(()=>false)
  const lastRootBack=useRef(0)
  backAction.current=()=>{
    const dialog=document.querySelector<HTMLDialogElement>('dialog[open]')
    if(dialog){dialog.dispatchEvent(new Event('cancel',{cancelable:true}));return true}
    if(devOpen){onCloseDev();return true}
    if(sheet){close();return true}
    if(showSuggestions){setSearchFocused(false);setSuggestionIndex(-1);homeSearchRef.current?.blur();return true}
    if(tab!==TAB.inicio||profileOpen||agendaOpen||desiredSide){goBack();return true}
    return false
  }
  useEffect(()=>{
    const marker='lomasBackGuard'
    const base={...history.state,[marker]:'base'}
    if(history.state?.[marker]!=='guard'){history.replaceState(base,'');history.pushState({...base,[marker]:'guard'},'')}
    function onPop(){
      if(history.state?.[marker]!=='base')return
      const handled=backAction.current()
      if(!handled&&Date.now()-lastRootBack.current<2000&&lastRootBack.current>0){lastRootBack.current=0;setBackNotice(false);history.back();return}
      history.pushState({...history.state,[marker]:'guard'},'')
      if(handled){lastRootBack.current=0;setBackNotice(false)}else{lastRootBack.current=Date.now();setBackNotice(true)}
    }
    window.addEventListener('popstate',onPop)
    return()=>window.removeEventListener('popstate',onPop)
  },[])
  useEffect(()=>{if(!backNotice)return;const timeout=window.setTimeout(()=>setBackNotice(false),2000);return()=>window.clearTimeout(timeout)},[backNotice])
  function submitSearch(value:string){setSearchFocused(false);setSuggestionIndex(-1);const q=value.trim();if(q&&!hasCatalogMatch(q)){askAssistant(q);return}showProcedures();setProcedureQuery(q)}
  function chooseSuggestion(item:SearchSuggestion){setSearchFocused(false);setSuggestionIndex(-1);homeSearchRef.current?.blur();if(item.kind==='category'){showProcedures();setProcedureQuery(query.trim()||item.title)}else if(isProcedureEnabled(item.title))activateProcedure(item.title);else open(item.title)}
  useEffect(()=>{if(showSuggestions&&suggestionIndex>=0)document.getElementById('home-suggestion-'+suggestionIndex)?.scrollIntoView({block:'nearest',inline:'nearest'})},[showSuggestions,suggestionIndex])
  function search(e:{preventDefault:()=>void}){e.preventDefault();if(showSuggestions&&suggestionIndex>=0&&suggestions[suggestionIndex])chooseSuggestion(suggestions[suggestionIndex]);else submitSearch(query)}
  const categoryResults=([...categories,['unclassified','Sin clasificar']] as const).map(([key,label])=>({key,label,items:procedureItems[key].filter(item=>(!favoritesOnly||favorites.includes(item.title))&&(!procedureQuery.trim()||(matchesProcedure(procedureQuery,item)||matchesSearch(procedureQuery,label)))).sort((a,b)=>procedureQuery.trim()?procedureSearchScore(procedureQuery,a)-procedureSearchScore(procedureQuery,b):0)})).filter(group=>group.items.length>0&&(!procedureFilter||favoritesOnly||group.key===procedureFilter)).sort((a,b)=>procedureQuery.trim()?Math.min(...a.items.map(item=>procedureSearchScore(procedureQuery,item)))-Math.min(...b.items.map(item=>procedureSearchScore(procedureQuery,item))):0)
  const favoriteResults=categoryResults.flatMap(group=>group.items).sort((a,b)=>procedureQuery.trim()?procedureSearchScore(procedureQuery,a)-procedureSearchScore(procedureQuery,b):favorites.indexOf(a.title)-favorites.indexOf(b.title))
  const results=favoritesOnly?[{key:'favorites',label:'Favoritos',items:favoriteResults}]:categoryResults
  const resultCount=results.reduce((n,g)=>n+g.items.length,0)
  const anyCategoryExpanded=results.some(g=>expandedCategories.includes(g.key))
  const [favoriteHelp,setFavoriteHelp]=useState(false)
  const favoriteHelpRef=useRef<HTMLDivElement>(null)
  const [favoriteHelpPosition,setFavoriteHelpPosition]=useState({left:0,arrow:150})
  useLayoutEffect(()=>{if(!favoriteHelp)return;const update=()=>{const trigger=favoriteHelpRef.current,heading=trigger?.closest<HTMLElement>('.procedure-heading'),popup=trigger?.querySelector<HTMLElement>('.procedure-help-popover');if(!trigger||!heading||!popup)return;const a=trigger.getBoundingClientRect(),b=heading.getBoundingClientRect(),w=popup.getBoundingClientRect().width,center=a.left+a.width/2;const x=Math.max(b.left,Math.min(center-w/2,b.right-w));setFavoriteHelpPosition({left:x-a.left,arrow:center-x})};update();window.addEventListener('resize',update);const ro=new ResizeObserver(update);if(favoriteHelpRef.current?.parentElement)ro.observe(favoriteHelpRef.current.parentElement);return()=>{window.removeEventListener('resize',update);ro.disconnect()}},[favoriteHelp])
  useEffect(()=>{if(!favoriteHelp)return;const dismiss=(e:PointerEvent)=>{if(e.target instanceof Node&&!favoriteHelpRef.current?.contains(e.target))setFavoriteHelp(false)};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setFavoriteHelp(false);favoriteHelpRef.current?.querySelector('button')?.focus()}};document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape)}},[favoriteHelp])
  useEffect(()=>{setFavoriteHelp(false)},[tab,side,profileOpen,agendaOpen,sheet])
  const changeProcedureQuery=(value:string)=>{setProcedureQuery(value);setExpandedCategories([...Object.keys(procedureItems),'favorites'])}
  const toggleProcedureFilter=(key:string)=>{setProcedureFilter(old=>old===key?'':key);setExpandedCategories([...Object.keys(procedureItems),'favorites'])}

  useEffect(()=>{const pane=stageRef.current?.querySelector<HTMLElement>(`[data-tab-index="${TAB.tramites}"]`);const controls=pane?.querySelector<HTMLElement>('.procedure-search-controls');if(!pane||!controls)return;const update=()=>setShowProcedureTop(controls.getBoundingClientRect().bottom<=pane.getBoundingClientRect().top+1);pane.addEventListener('scroll',update,{passive:true});const observer=new ResizeObserver(update);observer.observe(pane);observer.observe(controls);update();return()=>{pane.removeEventListener('scroll',update);observer.disconnect()}},[])
  function activateProcedure(title:string){if(!isProcedureEnabled(title))return;const flow=procedureFlows[title];if(flow==='agenda')showAgenda();else if(flow)startProcedure(flow);else open(title)}
  return <section className="home-screen home-tab-shell" data-node-id={!profileOpen&&tab===TAB.inicio?"1966:35735":undefined}>
    <header className="home-header" inert={!!sheet}>
      <div className={'home-topbar'+(!internalTitle?' home-topbar-root':'')}>
        <button className="home-icon-button" type="button" aria-label={headerBack?'Volver':'Perfil'} aria-controls={headerBack?undefined:'home-profile'} onClick={()=>headerBack?goBack():showProfile()}>{headerBack?<ExplorationIcon name="back"/>:<UserIcon/>}</button>
        {internalTitle?<strong className="home-internal-title" title={internalTitle}>{internalTitle}</strong>:<><Brand white className="home-header-logo"/>{devUpdateAvailable?<button type="button" className="home-build home-build-update" aria-label={'Versión '+devBuild+'. Actualizar aplicación'} onClick={onUpdate}>{devBuild}</button>:<span className="home-build" aria-label={'Versión '+devBuild}>{devBuild}</span>}</>}
        <button className="home-icon-button" type="button" aria-label={desiredSide==='notifications'?'Cerrar notificaciones':'Notificaciones'+(unread?' ('+unread+' sin leer)':'')} aria-expanded={side==='notifications'} aria-controls="home-push-notifications" onClick={e=>openSide('notifications',e.currentTarget)}><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/bell-'+(unread?'on':'off')+'.png'} width={24} height={24} alt="" aria-hidden="true"/></button>
      </div>
    </header>
    <div ref={stageRef} className="home-push-stage" data-motion-direction={motion?.direction??'left'}>
      <aside ref={notificationsRef} id="home-push-notifications" className="home-push-panel home-push-right" aria-label="Notificaciones" {...viewProps('notifications')} tabIndex={-1}>
        <div className="home-push-panel-inner">
          <div className="home-push-notification-heading"><h2>Notificaciones</h2><span>{unread?unread+' sin leer':'Al día'}</span></div>
          <div className="home-push-notification-list">
            {demoNotifications.map(item=>{const seen=read.includes(item.id),expanded=expandedNotification===item.id;return <article className={'home-push-notification'+(seen?' is-read':'')} key={item.id}>
              <button type="button" aria-expanded={expanded} onClick={()=>selectNotification(item.id)}>
                <span className="home-push-notification-icon">{item.id==='reservation'?<Pic name="calendar" size={24}/>:<MaterialIcon name={item.icon} className="home-push-icon"/>}</span>
                <span className="home-push-notification-text"><strong>{item.title}</strong><span className={expanded?'':'home-push-notification-preview'}>{item.body}</span><small>{item.time}</small></span>
                {!seen&&<span className="home-push-unread" aria-label="Sin leer"/>}
              </button>
            </article>})}
          </div>
          <button type="button" className="text-button home-push-mark-read" disabled={!unread} onClick={()=>setRead(demoNotifications.map(n=>n.id))}>Marcar todas como leídas</button>
          <small className="home-push-demo-label">Notificaciones de demostración</small>
        </div>
      </aside>

          <section className="home-tab-pane" data-tab-index={TAB.inicio} aria-label="Inicio" {...viewProps(TAB.inicio)}>
            <main className="home-content">
      <div className="home-welcome-module">
      <div className="home-welcome-copy"><h1 className="home-welcome">¡Hola, {firstName}!</h1><p>¿En qué podemos ayudarte?</p></div>
      <div className="home-search-wrapper" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setSearchFocused(false);setSuggestionIndex(-1)}}}>
      <form className={'home-search'+(query.trim()?' is-filled':'')} onSubmit={search}>
        <TextField appearance="embedded" ref={homeSearchRef} type="search" role="combobox" enterKeyHint="search" placeholder="Buscar" aria-label="Buscar servicios" aria-autocomplete="list" aria-expanded={showSuggestions} aria-controls={showSuggestions?'home-search-suggestions':undefined} aria-activedescendant={showSuggestions&&suggestionIndex>=0?'home-suggestion-'+suggestionIndex:undefined} value={query} onFocus={()=>setSearchFocused(true)} onChange={e=>{setQuery(e.target.value);setSearchFocused(true);setSuggestionIndex(-1)}} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();search(e)}else if(e.key==='Escape'){setSearchFocused(false);setSuggestionIndex(-1);e.preventDefault()}else if(e.key==='ArrowDown'&&suggestions.length){e.preventDefault();setSearchFocused(true);setSuggestionIndex(i=>Math.min(i+1,suggestions.length-1))}else if(e.key==='ArrowUp'&&showSuggestions){e.preventDefault();setSuggestionIndex(i=>Math.max(-1,i-1))}}}/>
        {query.length>0?<button type="button" className="home-search-clear" aria-label="Borrar búsqueda" onPointerDown={e=>e.preventDefault()} onClick={e=>{e.preventDefault();e.stopPropagation();setQuery('');setSuggestionIndex(-1);setSearchFocused(true);homeSearchRef.current?.focus()}}><MaterialIcon name="close"/></button>:<button type="button" aria-label="Buscar" onClick={()=>submitSearch(query)}><MaterialIcon className="home-icon" name="search"/></button>}
      </form>
      {showSuggestions&&<div className="home-suggestions" id="home-search-suggestions" role={suggestions.length?"listbox":undefined} aria-label="Sugerencias de búsqueda">{suggestions.length?suggestions.map((item,i)=><button type="button" role="option" aria-selected={suggestionIndex===i} id={'home-suggestion-'+i} key={item.kind+item.key+item.title} tabIndex={-1} onPointerDown={e=>{if(e.pointerType==='mouse')e.preventDefault()}} onMouseDown={e=>e.preventDefault()} onClick={()=>chooseSuggestion(item)}>{item.kind==='category'&&<span className="home-suggestion-icon-tile" aria-hidden="true"><ExplorationIcon name={item.key}/></span>}<span className="home-suggestion-copy"><strong>{item.title}</strong><small>{item.kind==='category'?'Categoría':'Trámite'}</small></span><ExplorationIcon name="chevron" className="home-suggestion-chevron"/></button>):noResults(query)}</div>}
      </div>
      </div>
      <h2 className="home-news-title">Destacados</h2>
      <div className="home-banners home-scroll" aria-label="Destacados">
        {banners.map(item=><button key={item.file} type="button" aria-label={item.title} className={'home-banner home-banner-'+item.file+(featuredBanner(item.file)?' home-banner-full':'')} onClick={()=>item.file==='agenda'?showAgenda():item.file==='theater'?startProcedure('theaterEntry'):open(item.title)}><span className="home-banner-fallback" aria-hidden="true"><strong>{item.title}</strong><span>{item.file==='agenda'?'Descubrí las actividades':item.file==='coffee'?'Conocé el recorrido':'Descubrí las funciones'}</span></span><img src={(featuredBanner(item.file)??(item.file==='agenda'?import.meta.env.BASE_URL+'agenda/banner.png':item.file==='coffee'?import.meta.env.BASE_URL+'agenda/coffee.png':assets+'cartelera-teatral.webp'))+'?v='+encodeURIComponent(devBuild)} alt={item.title} decoding="async" onError={e=>{e.currentTarget.hidden=true}}/></button>)}
      </div>
      <section className="home-category-section"><div className="home-section-heading"><h2>Categorías</h2></div><div className="home-category-grid">{categories.slice(0,4).map(([icon,label])=><button type="button" key={icon} onClick={()=>showCategory(icon)}><ExplorationIcon name={icon} className="home-category-icon"/><span className="home-category-label">{label}</span><ExplorationIcon name="chevron" className="home-category-chevron"/></button>)}<div id="home-extra-categories" className={'home-category-expansion'+(homeCategoriesExpanded?' is-expanded':'')} inert={!homeCategoriesExpanded} aria-hidden={!homeCategoriesExpanded}><div className="home-category-extra-list">{categories.slice(4).map(([icon,label])=><button type="button" key={icon} onClick={()=>showCategory(icon)}><ExplorationIcon name={icon} className="home-category-icon"/><span className="home-category-label">{label}</span><ExplorationIcon name="chevron" className="home-category-chevron"/></button>)}</div></div></div><button type="button" className="home-category-toggle" aria-expanded={homeCategoriesExpanded} aria-controls="home-extra-categories" onClick={()=>setHomeCategoriesExpanded(v=>!v)}>{homeCategoriesExpanded?'Ver menos':'Ver todas las categorías'}<ExplorationIcon name="chevron" className={'home-category-toggle-chevron'+(homeCategoriesExpanded?' is-expanded':'')}/></button></section>
      <button type="button" className="home-report-card" onClick={()=>startProcedure('reportIdentity')}><span className="home-report-icon"><MaterialIcon name="campaign" size={32} data-icon="campaign"/></span><span className="home-report-copy"><strong>Reporte vecinal</strong><span>Informá problemas en tu barrio.</span></span><ExplorationIcon name="chevron" className="home-report-chevron"/></button>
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
          <section className="home-tab-pane" data-tab-index={TAB.tramites} aria-label="Trámites" {...viewProps(TAB.tramites)}>
            <main className="home-procedures" data-node-id="1889:33764">
              <div className="procedure-heading"><h1>¿Qué necesitás?</h1><div className="procedure-help" ref={favoriteHelpRef}><button type="button" className="procedure-help-trigger" aria-label="Cómo agregar favoritos" aria-expanded={favoriteHelp} aria-controls={favoriteHelp?'procedure-favorite-help':undefined} onClick={()=>setFavoriteHelp(v=>!v)}><span className="procedure-help-circle"><MaterialIcon name="lightbulb_2" size={16}/></span></button>{favoriteHelp&&<div className="procedure-help-popover" style={{left:favoriteHelpPosition.left,'--help-arrow-x':favoriteHelpPosition.arrow+'px'} as React.CSSProperties} id="procedure-favorite-help" role="region" aria-label="Ayuda sobre favoritos"><p>{FAVORITE_HELP_TEXT}</p><FavoriteHelpDemo/></div>}</div></div>
              <div className="procedure-search-controls">
                <form className={'home-search'+(procedureQuery.trim()?' is-filled':'')} onSubmit={e=>{e.preventDefault();if(procedureQuery.trim()&&!hasCatalogMatch(procedureQuery))askAssistant(procedureQuery);else if(procedureQuery.trim()&&!resultCount){setProcedureFilter('');setExpandedCategories(Object.keys(procedureItems))}else procedureSearchRef.current?.blur()}}><TextField appearance="embedded" ref={procedureSearchRef} type="search" enterKeyHint="search" value={procedureQuery} onChange={e=>changeProcedureQuery(e.target.value)} placeholder="¿Qué estás buscando?" aria-label="Buscar trámites"/>{procedureQuery.length>0?<button type="button" className="home-search-clear" aria-label="Borrar búsqueda" onPointerDown={e=>e.preventDefault()} onClick={()=>{changeProcedureQuery('');procedureSearchRef.current?.focus()}}><MaterialIcon name="close"/></button>:<button type="button" aria-label="Buscar" onClick={()=>procedureSearchRef.current?.focus()}><MaterialIcon className="home-icon" name="search"/></button>}</form>
                <div className="procedure-filter-rail" role="group" aria-label="Filtros de trámites"><button type="button" className="procedure-favorite-chip procedure-category-chip" aria-pressed={favoritesOnly} onClick={()=>toggleProcedureFilter('favorites')}><FavoriteIcon filled={favoritesOnly}/><span>Favoritos</span></button>{categories.map(([key,label])=><button type="button" key={key} className="procedure-category-chip" aria-pressed={procedureFilter===key} onClick={()=>toggleProcedureFilter(key)}>{label}</button>)}</div>
              </div>
              <div className="procedure-results-heading"><p className="procedure-result-count">Resultados ({resultCount})</p>{results.length>0&&<button type="button" className="procedure-toggle-all" onClick={()=>setExpandedCategories(anyCategoryExpanded?[]:results.map(g=>g.key))}>{anyCategoryExpanded?'Contraer todos':'Ampliar todos'}</button>}</div>
              <div className="procedure-categories">{results.map(({key,label,items})=>{const expanded=expandedCategories.includes(key);return <section className="procedure-category-card" data-procedure-category={key} key={key}><button type="button" className="procedure-category" aria-expanded={expanded} aria-controls={'procedure-items-'+key} onClick={()=>setExpandedCategories(prev=>prev.includes(key)?prev.filter(k=>k!==key):[...prev,key])}>{key==='favorites'?<span className="procedure-category-icon"><FavoriteIcon filled/></span>:<ExplorationIcon name={key==='unclassified'?'info':key} className="procedure-category-icon"/>}<strong>{label}</strong><ExplorationIcon name="chevron" className={'procedure-chevron'+(expanded?' expanded':'')}/></button>{expanded&&<div className="procedure-items" id={'procedure-items-'+key}>{key==='favorites'&&!items.length&&<div className="procedure-favorites-empty"><p role="status">{favorites.length?'No encontramos favoritos para tu búsqueda.':'Todavía no tenés trámites favoritos.'}</p>{!favorites.length&&<><p>{FAVORITE_HELP_TEXT}</p><FavoriteHelpDemo/></>}</div>}{items.map(({title,description,enabled},index)=><FavoriteSwipeButton key={title} data-flow={procedureFlows[title]?'implemented':'pending'} saved={favorites.includes(title)} aria-label={title} aria-describedby={'procedure-description-'+key+'-'+index} disabled={!enabled} onActivate={()=>activateProcedure(title)} onFavorite={saved=>changeFavorite(title,saved)}><span className="procedure-item-title"><span className="procedure-item-title-text">{title}</span><span className="procedure-favorite-slot" aria-hidden="true">{favorites.includes(title)&&<span className="procedure-favorite-mark"><FavoriteIcon filled/></span>}</span></span><span className="procedure-item-description" id={'procedure-description-'+key+'-'+index}>{description}</span></FavoriteSwipeButton>)}</div>}</section>})}{procedureQuery.trim()&&!hasCatalogMatch(procedureQuery)?noResults(procedureQuery):!results.length&&<p role="status">No encontramos trámites con los filtros seleccionados.</p>}</div>

            </main>
          </section>
          <section className="home-tab-pane" data-tab-index={TAB.gestiones} aria-label="Mis gestiones" {...viewProps(TAB.gestiones)}>
            <Reservations page={bookingPage} flowSession={flowSession} onNavigate={showBooking} onHome={showHome} onBrowse={returnToProcedures}/>
          </section>
          <section className="home-tab-pane" data-agenda-view aria-label="Agenda de la Comunidad" {...viewProps('agenda')}>
            <Agenda key={agendaSession} page={agendaPage} onNavigate={navigateAgenda} visible={agendaOpen&&!side}/>
          </section>
          <section id="home-profile" className="home-tab-pane home-tab-profile" data-profile-view aria-label="Perfil" {...viewProps('profile')}>
            <Profile firstName={firstName} page={profilePage} onNavigate={showProfile} onLogout={onLogout} onDelete={onDelete} onOpenDev={onOpenDev} devBuild={devBuild} devUpdateAvailable={devUpdateAvailable} devOpen={devOpen}/>
          </section>
          <section className="home-tab-pane" data-tab-index={TAB.asistencia} aria-label="Asistente" {...viewProps(TAB.asistencia)}>
            <AssistantChat searchRequest={assistantRequest} onProcedure={activateProcedure} onBrowse={()=>showProcedures()} onManagement={()=>showBooking('gestiones')}/>
          </section>
    </div>
    {tab===TAB.tramites&&!side&&!profileOpen&&!agendaOpen&&!motion&&!sheet&&showProcedureTop&&<button className="procedure-scroll-top" type="button" aria-label="Volver arriba" onClick={()=>stageRef.current?.querySelector<HTMLElement>(`[data-tab-index="${TAB.tramites}"]`)?.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><MaterialIcon name="arrow_upward"/></button>}
    <nav className="home-footer" aria-label="Navegación principal" inert={!!sheet}>
      <span className="home-nav-indicator" aria-hidden="true" hidden={navNeutral} style={{left:'calc(var(--app-gutter) + (100% - 2 * var(--app-gutter)) * '+((tab+.5)/4)+')'}}/>
      {nav.map(([icon,label],index)=><button type="button" key={icon} className={!navNeutral&&navActive===label?'active':''} aria-current={!navNeutral&&navActive===label?'page':undefined} onClick={()=>{if(index===tab&&side&&!profileOpen&&!agendaOpen){closeSide();return}if(index===TAB.inicio)showHome();else if(index===TAB.tramites)showProcedures();else if(index===TAB.gestiones)showBooking('gestiones');else showAssistance()}}>{icon==='asistencia'?<img className="home-icon home-nav-assistant-avatar" src={miniMuniAvatar} width={28} height={28} alt="" aria-hidden="true"/>:icon==='tramites'?(!navNeutral&&tab===index?<ExplorationIcon name="tramites-on"/>:<ExplorationIcon name="tramites-off"/>):<img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/'+icon+(!navNeutral&&tab===index?'-on':'-off')+'.png'} width={28} height={28} alt="" aria-hidden="true"/>}<span className="home-nav-label">{label}</span></button>)}
    </nav>
    {backNotice&&<div className="favorite-toast" role="status"><span>Presioná Atrás otra vez para salir.</span></div>}
    {favoriteNotice&&!backNotice&&<div className="favorite-toast" role="status"><span>{favoriteNotice.saved?'Agregado a favoritos':'Eliminado de favoritos'}</span><button type="button" onClick={undoFavorite}>Deshacer</button></div>}
    {sheet&&<div className="home-overlay" onClick={close}>
      <section ref={sheetRef} tabIndex={-1} className={'home-sheet'} role="dialog" aria-modal="true" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <SheetHandle onClose={close}/><div className="home-sheet-heading"><h2>{sheet}</h2></div>
        <p>{sheet.startsWith('Buscar:')?'El buscador completo se incorporará en una próxima etapa.':'Este módulo se encuentra en preparación dentro del prototipo.'}</p><button className="secondary" type="button" onClick={close}>Volver al inicio</button>
      </section>
    </div>}
  </section>
}
