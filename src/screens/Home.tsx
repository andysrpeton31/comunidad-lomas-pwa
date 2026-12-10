import { useEffect, useLayoutEffect, useReducer, useRef, useState, type FormEvent, type AnimationEvent } from 'react'
import {SheetHandle} from '../components/SheetHandle'
import { initialNavigation, navigationReducer, viewRole, type View, type NavIntent, type SidePanel } from '../services/navigationMotion'
import { Brand } from '../components/Brand'
import { Profile, type ProfilePage } from './Profile'
import { Reservations, type BookingPage } from './Reservations'
import { Agenda, type AgendaPage } from './Agenda'
import '../styles/home.css'
import { Dropdown } from '../components/UIControls'
import { ExplorationIcon } from '../components/ExplorationIcon'
import { procedureItems, isProcedureEnabled } from '../services/procedureCatalog'
import { getSuggestions, matchesSearch, normalizeSearch, type SearchSuggestion } from '../services/procedureSearch'
import { FavoriteSwipeButton, FavoriteIcon } from '../components/FavoriteControls'
import { readFavorites, saveFavorites, favoriteIcon } from '../services/favorites'

const assets = import.meta.env.BASE_URL + 'home/'
const categories = [
 ['doc','Documentación'],['health','Salud'],['payments','Pagos'],['sports','Actividades deportivas y recreativas'],['education','Educación y Empleo'],['community','Participación de la Comunidad'],['commerce','Comercios'],['consumer','Defensa al consumidor'],
] as const
const nav = [['inicio','Inicio'],['gestiones','Gestiones'],['tramites','Trámites'],['asistencia','Asistencia']] as const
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
  return <img className={'home-icon '+className} src={assets+name+'.png'} width={size} height={size} alt="" aria-hidden="true"/>
}
// Original Iconly Regular Light Profile, COMPONENTES 281:7048.
function UserIcon(){return <img className="home-user-icon" src={import.meta.env.BASE_URL+'ui-kit/profile-outline.svg'} width={24} height={24} alt="" aria-hidden="true"/>}

export function Home({firstName,onLogout,onDelete,onOpenDev,onCloseDev,devBuild,devUpdateAvailable,onUpdate,devOpen}:{firstName:string;onLogout:()=>void;onDelete:()=>void;onOpenDev:()=>void;onCloseDev:()=>void;devBuild:string;devUpdateAvailable:boolean;onUpdate:()=>void;devOpen:boolean}){
  const [navigation,dispatchNavigation]=useReducer(navigationReducer,initialNavigation)
  const {tab,side,profileOpen,agendaOpen,profilePage,bookingPage,motion,revision,pending}=navigation
  useEffect(()=>{if(tab!==0||side||profileOpen||agendaOpen)setEditingShortcuts(false)},[tab,side,profileOpen,agendaOpen])
  useEffect(()=>{if(!favorites.length)setEditingShortcuts(false)},[favorites.length])
  const [agendaPage,setAgendaPage]=useState<AgendaPage>('landing')
  const [agendaReturn,setAgendaReturn]=useState<AgendaPage>('landing')
  const [agendaSession,setAgendaSession]=useState(0)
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
  const suggestions=getSuggestions(query,categories)
  const showSuggestions=searchFocused&&normalizeSearch(query).replace(/ /g,'').length>=3
  const [homeCategoriesExpanded,setHomeCategoriesExpanded]=useState(false)
  const [favorites,setFavorites]=useState(readFavorites)
  const [editingShortcuts,setEditingShortcuts]=useState(false)
  const [favoriteNotice,setFavoriteNotice]=useState<{title:string;saved:boolean}|null>(null)
  useEffect(()=>saveFavorites(favorites),[favorites])
  useEffect(()=>{if(!favoriteNotice)return;const timer=window.setTimeout(()=>setFavoriteNotice(null),3500);return()=>window.clearTimeout(timer)},[favoriteNotice])
  function changeFavorite(title:string,saved:boolean,notify=true){
    if(!isProcedureEnabled(title)||favorites.includes(title)===saved)return
    setFavorites(old=>saved?[...old.filter(t=>t!==title),title]:old.filter(t=>t!==title))
    setFavoriteNotice(notify?{title,saved}:null)
  }
  const [sheet,setSheet]=useState<string|null>(null)
  const [sheetExpanded,setSheetExpanded]=useState(false)
  useEffect(()=>{if(!sheet)setSheetExpanded(false)},[sheet])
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
  const [categoryFilter,setCategoryFilter]=useState('')
  const [showProcedureTop,setShowProcedureTop]=useState(false)
  const [typeFilter,setTypeFilter]=useState('')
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
  function showHome(){selectTab(0)}
  function showAgenda(){setSheet(null);setAgendaPage('landing');setAgendaReturn('landing');setAgendaSession(n=>n+1);requestNavigation({kind:'agenda'})}
  function navigateAgenda(page:AgendaPage){if(page==='detail')setAgendaReturn(agendaPage);setAgendaPage(page)}
  function backAgenda(){if(agendaPage==='detail')setAgendaPage(agendaReturn);else if(agendaPage==='list')setAgendaPage('landing');else selectTab(tab)}
  useLayoutEffect(()=>{if(agendaOpen)stageRef.current?.querySelector<HTMLElement>('[data-agenda-view]')?.scrollTo({top:0,left:0,behavior:'instant'})},[agendaOpen,agendaPage])
  function showProcedures(category=''){procedureTarget.current=category;setCategoryFilter('');setProcedureQuery('');setTypeFilter('');setExpandedCategories(Object.keys(procedureItems));selectTab(2)}
  function showCategory(category:string){showProcedures(category)}
  function showBooking(page:BookingPage='gestiones'){selectTab(1,{bookingPage:page})}
  function returnToProcedures(){selectTab(2)}
  useEffect(()=>{const handler=()=>showBooking('gestiones');window.addEventListener('lomas:demo-report',handler);return()=>window.removeEventListener('lomas:demo-report',handler)},[])
  function showAssistance(){selectTab(3)}
  useLayoutEffect(()=>{
    const pane=stageRef.current?.querySelector<HTMLElement>('[data-tab-index="'+tab+'"]')
    pane?.scrollTo({top:0,left:0,behavior:'instant'})
    if(tab===2&&procedureTarget.current&&pane){
      const card=pane.querySelector<HTMLElement>('[data-procedure-category="'+procedureTarget.current+'"]')
      if(card)pane.scrollTop=Math.max(0,pane.scrollTop+card.getBoundingClientRect().top-pane.getBoundingClientRect().top-16)
      procedureTarget.current=''
    }
  },[tab,bookingPage])
  useLayoutEffect(()=>{if(profileOpen)stageRef.current?.querySelector<HTMLElement>('[data-profile-view]')?.scrollTo({top:0,left:0,behavior:'instant'})},[profileOpen,profilePage])
  const internalTitle=agendaOpen?'Agenda de la Comunidad':profileOpen?'Perfil':tab===2?'Trámites':tab===3?'Asistencia':tab===1?(['gestiones','detail','reportDetail','castrationDetail','castrationCancel','cancel'].includes(bookingPage)?'Mis gestiones':bookingPage.startsWith('report')?'Reportes vecinales':bookingPage.startsWith('castration')?'Castración animal':'Reserva de pádel'):''
  const headerBack=!!desiredSide||agendaOpen||profileOpen||tab!==0
  const navNeutral=agendaOpen||profileOpen||(tab===1&&!['gestiones','detail','reportDetail','castrationDetail','castrationCancel','cancel'].includes(bookingPage))
  function goBack(){
    if(desiredSide){closeSide();return}
    if(agendaOpen){backAgenda();return}
    if(profileOpen){const previous:Partial<Record<ProfilePage,ProfilePage>>={edit:'account',password:'account',email:'account',verify:'email',delete:'account','confirm-delete':'delete','newsletter-cancel':'newsletter','newsletter-success':'main',logout:'main',cgm:'main'};if(profilePage==='main')selectTab(tab);else showProfile(previous[profilePage]??'main');return}
    if(tab===1&&bookingPage!=='gestiones'){if(bookingPage==='reportIdentity'||bookingPage==='reportConfirmed'){showHome();return}const previous:Partial<Record<BookingPage,BookingPage>>={sports:'categories',health:'categories',rules:'gestiones',court:'rules',schedule:'rules',game:'schedule',guests:'game',review:'guests',confirmed:'gestiones',unavailable:'schedule',detail:'gestiones',reportDetail:'gestiones',reportCategory:'reportIdentity',reportLocation:'reportCategory',reportDetails:'reportLocation',castrationAnimal:'castrationEntry',castrationSex:'castrationAnimal',castrationSchedule:'castrationSex',castrationReview:'castrationSchedule',castrationConfirmed:'gestiones',castrationDetail:'gestiones',castrationCancel:'castrationDetail',cancel:'detail'};if(['rules','categories','sports','health','castrationEntry'].includes(bookingPage))returnToProcedures();else showBooking(previous[bookingPage]??'gestiones');return}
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
    if(tab!==0||profileOpen||agendaOpen||desiredSide){goBack();return true}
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
  function submitSearch(value:string){setSearchFocused(false);setSuggestionIndex(-1);showProcedures();setProcedureQuery(value.trim())}
  function chooseSuggestion(item:SearchSuggestion){setSearchFocused(false);setSuggestionIndex(-1);setQuery(item.title);homeSearchRef.current?.blur();if(item.kind==='category'){showProcedures();setCategoryFilter(item.key)}else if(isProcedureEnabled(item.title))activateProcedure(item.title);else open(item.title)}
  useEffect(()=>{if(showSuggestions&&suggestionIndex>=0)document.getElementById('home-suggestion-'+suggestionIndex)?.scrollIntoView({block:'nearest',inline:'nearest'})},[showSuggestions,suggestionIndex])
  function search(e:{preventDefault:()=>void}){e.preventDefault();if(showSuggestions&&suggestionIndex>=0&&suggestions[suggestionIndex])chooseSuggestion(suggestions[suggestionIndex]);else submitSearch(query)}
  const filtered=!!(categoryFilter||typeFilter||procedureQuery.trim())
  const results=([...categories,['unclassified','Sin clasificar']] as const).map(([key,label])=>({key,label,items:procedureItems[key].filter(item=>(!typeFilter||item.type===typeFilter)&&(!procedureQuery.trim()||(matchesSearch(procedureQuery,item.title)||matchesSearch(procedureQuery,label))))})).filter(group=>group.items.length>0&&(!categoryFilter||group.key===categoryFilter))
  const resultCount=results.reduce((n,g)=>n+g.items.length,0)
  const anyCategoryExpanded=results.some(g=>expandedCategories.includes(g.key))
  const [favoriteHelp,setFavoriteHelp]=useState(false)
  const favoriteHelpRef=useRef<HTMLDivElement>(null)
  const [favoriteHelpPosition,setFavoriteHelpPosition]=useState({left:0,arrow:150})
  useLayoutEffect(()=>{if(!favoriteHelp)return;const update=()=>{const trigger=favoriteHelpRef.current,heading=trigger?.closest<HTMLElement>('.procedure-heading'),popup=trigger?.querySelector<HTMLElement>('.procedure-help-popover');if(!trigger||!heading||!popup)return;const a=trigger.getBoundingClientRect(),b=heading.getBoundingClientRect(),w=popup.getBoundingClientRect().width,center=a.left+a.width/2;const x=Math.max(b.left,Math.min(center-w/2,b.right-w));setFavoriteHelpPosition({left:x-a.left,arrow:center-x})};update();window.addEventListener('resize',update);const ro=new ResizeObserver(update);if(favoriteHelpRef.current?.parentElement)ro.observe(favoriteHelpRef.current.parentElement);return()=>{window.removeEventListener('resize',update);ro.disconnect()}},[favoriteHelp])
  useEffect(()=>{if(!favoriteHelp)return;const dismiss=(e:PointerEvent)=>{if(e.target instanceof Node&&!favoriteHelpRef.current?.contains(e.target))setFavoriteHelp(false)};const escape=(e:KeyboardEvent)=>{if(e.key==='Escape'){setFavoriteHelp(false);favoriteHelpRef.current?.querySelector('button')?.focus()}};document.addEventListener('pointerdown',dismiss);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('keydown',escape)}},[favoriteHelp])
  useEffect(()=>{setFavoriteHelp(false)},[tab,side,profileOpen,agendaOpen,sheet])
  const changeProcedureQuery=(value:string)=>{setProcedureQuery(value);setExpandedCategories(Object.keys(procedureItems))}
  const changeProcedureType=(value:string)=>{setTypeFilter(value);setExpandedCategories(Object.keys(procedureItems))}
  const clearFilters=()=>{setCategoryFilter('');setTypeFilter('');setProcedureQuery('');setExpandedCategories(Object.keys(procedureItems))}

  useEffect(()=>{const pane=stageRef.current?.querySelector<HTMLElement>('[data-tab-index="2"]');const controls=pane?.querySelector<HTMLElement>('.procedure-search-controls');if(!pane||!controls)return;const update=()=>setShowProcedureTop(controls.getBoundingClientRect().bottom<=pane.getBoundingClientRect().top+1);pane.addEventListener('scroll',update,{passive:true});const observer=new ResizeObserver(update);observer.observe(pane);observer.observe(controls);update();return()=>{pane.removeEventListener('scroll',update);observer.disconnect()}},[])
  function activateProcedure(title:string){if(!isProcedureEnabled(title))return;if(title==='Reporte Vecinal'){showBooking('reportIdentity');return}if(title==='Reserva de cancha de pádel')showBooking('rules');else if(title==='Agenda de la Comunidad')showAgenda();else if(title==='Hospital de animales')showBooking('castrationEntry');else open(title)}
  return <section className="home-screen home-tab-shell" data-node-id={!profileOpen&&tab===0?"1966:35735":undefined}>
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
      <div className="home-welcome-module">
      <div className="home-welcome-copy"><h1 className="home-welcome">¡Hola, {firstName}!</h1><p>¿En qué podemos ayudarte?</p></div>
      <div className="home-search-wrapper" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget)){setSearchFocused(false);setSuggestionIndex(-1)}}}>
      <form className={'home-search'+(query.trim()?' is-filled':'')} onSubmit={search}>
        <input ref={homeSearchRef} type="search" role="combobox" enterKeyHint="search" placeholder="Buscar" aria-label="Buscar servicios" aria-autocomplete="list" aria-expanded={showSuggestions} aria-controls={showSuggestions?'home-search-suggestions':undefined} aria-activedescendant={showSuggestions&&suggestionIndex>=0?'home-suggestion-'+suggestionIndex:undefined} value={query} onFocus={()=>setSearchFocused(true)} onChange={e=>{setQuery(e.target.value);setSearchFocused(true);setSuggestionIndex(-1)}} onKeyDown={e=>{if(e.key==='Enter'&&!e.nativeEvent.isComposing){e.preventDefault();search(e)}else if(e.key==='Escape'){setSearchFocused(false);setSuggestionIndex(-1);e.preventDefault()}else if(e.key==='ArrowDown'&&suggestions.length){e.preventDefault();setSearchFocused(true);setSuggestionIndex(i=>Math.min(i+1,suggestions.length-1))}else if(e.key==='ArrowUp'&&showSuggestions){e.preventDefault();setSuggestionIndex(i=>Math.max(-1,i-1))}}}/>
        {query.length>0?<button type="button" className="home-search-clear" aria-label="Borrar búsqueda" onPointerDown={e=>e.preventDefault()} onClick={e=>{e.preventDefault();e.stopPropagation();setQuery('');setSuggestionIndex(-1);setSearchFocused(true);homeSearchRef.current?.focus()}}><svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg></button>:<button type="button" aria-label="Buscar" onClick={()=>submitSearch(query)}><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/search-off.png'} width={24} height={24} alt="" aria-hidden="true"/></button>}
      </form>
      {showSuggestions&&<div className="home-suggestions" id="home-search-suggestions" role="listbox" aria-label="Sugerencias de búsqueda">{suggestions.length?suggestions.map((item,i)=><button type="button" role="option" aria-selected={suggestionIndex===i} id={'home-suggestion-'+i} key={item.kind+item.key+item.title} tabIndex={-1} onPointerDown={e=>{if(e.pointerType==='mouse')e.preventDefault()}} onMouseDown={e=>e.preventDefault()} onClick={()=>chooseSuggestion(item)}>{item.kind==='category'&&<span className="home-suggestion-icon-tile" aria-hidden="true"><ExplorationIcon name={item.key}/></span>}<span className="home-suggestion-copy"><strong>{item.title}</strong><small>{item.kind==='category'?'Categoría':'Trámite'}</small></span><ExplorationIcon name="chevron" className="home-suggestion-chevron"/></button>):<p role="status">No encontramos coincidencias.</p>}</div>}
      </div>
      </div>
      <section className="home-quick-section"><div className="home-section-heading"><div className="shortcut-heading"><h2>Accesos directos</h2>{favorites.length>0&&<button className="shortcut-edit" type="button" aria-label={editingShortcuts?'Finalizar edición de accesos directos':'Editar accesos directos'} aria-pressed={editingShortcuts} onClick={()=>setEditingShortcuts(v=>!v)}>{editingShortcuts?<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>:<ExplorationIcon name="edit"/>}</button>}</div><p>{editingShortcuts?'Tocá la X para quitar un acceso directo.':'Accedé rápido a tus trámites favoritos.'}</p></div>{favorites.length?<div className="home-quick-grid" aria-label="Accesos directos desplazables">{favorites.map(title=>editingShortcuts?<div key={title} className="home-quick-card favorite-card shortcut-editing-card"><ExplorationIcon name={favoriteIcon(title)}/><span className="favorite-card-label">{title}</span><button type="button" className="favorite-card-marker shortcut-remove" aria-label={'Quitar acceso directo: '+title} onClick={()=>changeFavorite(title,false)}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>:<button key={title} type="button" className="home-quick-card favorite-card" aria-label={title} onClick={()=>activateProcedure(title)}><ExplorationIcon name={favoriteIcon(title)}/><span className="favorite-card-label">{title}</span><span className="favorite-card-marker" aria-hidden="true"><FavoriteIcon filled/></span></button>)}</div>:<button type="button" className="favorite-empty" onClick={()=>showProcedures()}><FavoriteIcon/><span><strong>Agregá tus accesos directos</strong><small>Deslizá un trámite hacia la derecha para guardarlo acá.</small></span><ExplorationIcon name="chevron"/></button>}</section>
      <h2 className="home-news-title">Destacados</h2>
      <div className="home-banners home-scroll" aria-label="Destacados">
        {banners.map(item=><button key={item.file} type="button" aria-label={item.title} className={'home-banner home-banner-'+item.file} onClick={()=>item.file==='agenda'?showAgenda():open(item.title)}><span className="home-banner-fallback" aria-hidden="true"><strong>{item.title}</strong><span>{item.file==='agenda'?'Descubrí las actividades':item.file==='coffee'?'Conocé el recorrido':'Descubrí las funciones'}</span></span><img src={(item.file==='agenda'?import.meta.env.BASE_URL+'agenda/banner.png':item.file==='coffee'?import.meta.env.BASE_URL+'agenda/coffee.png':assets+'cartelera-teatral.webp')+'?v='+encodeURIComponent(devBuild)} alt={item.title} decoding="async" onError={e=>{e.currentTarget.hidden=true}}/></button>)}
      </div>
      <section className="home-category-section"><div className="home-section-heading"><h2>Categorías</h2></div><div className="home-category-grid">{categories.slice(0,4).map(([icon,label])=><button type="button" key={icon} onClick={()=>showCategory(icon)}><ExplorationIcon name={icon} className="home-category-icon"/><span className="home-category-label">{label}</span><ExplorationIcon name="chevron" className="home-category-chevron"/></button>)}<div id="home-extra-categories" className={'home-category-expansion'+(homeCategoriesExpanded?' is-expanded':'')} inert={!homeCategoriesExpanded} aria-hidden={!homeCategoriesExpanded}><div className="home-category-extra-list">{categories.slice(4).map(([icon,label])=><button type="button" key={icon} onClick={()=>showCategory(icon)}><ExplorationIcon name={icon} className="home-category-icon"/><span className="home-category-label">{label}</span><ExplorationIcon name="chevron" className="home-category-chevron"/></button>)}</div></div></div><button type="button" className="home-category-toggle" aria-expanded={homeCategoriesExpanded} aria-controls="home-extra-categories" onClick={()=>setHomeCategoriesExpanded(v=>!v)}>{homeCategoriesExpanded?'Ver menos':'Ver todas las categorías'}<ExplorationIcon name="chevron" className={'home-category-toggle-chevron'+(homeCategoriesExpanded?' is-expanded':'')}/></button></section>
      <button type="button" className="home-report-card" onClick={()=>showBooking('reportIdentity')}><span className="home-report-icon"><svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true" data-icon="campaign"><path d="M18 11v2h4v-2h-4zm-2 6.61c.96.71 2.21 1.65 3.2 2.39.4-.53.8-1.07 1.2-1.6-.99-.74-2.24-1.68-3.2-2.4-.4.54-.8 1.08-1.2 1.61zM20.4 5.6c-.4-.53-.8-1.07-1.2-1.6-.99.74-2.24 1.68-3.2 2.4.4.53.8 1.07 1.2 1.6.96-.72 2.21-1.66 3.2-2.4zM4 9c-1.1 0-2 .9-2 2v2c0 1.1.9 2 2 2h1v4h2v-4h1l5 3V6L8 9H4zm7 .53v4.94L8.55 13H4v-2h4.55L11 9.53zM15.5 12c0-1.33-.58-2.53-1.5-3.35v6.69c.92-.81 1.5-2.01 1.5-3.34z"/></svg></span><span className="home-report-copy"><strong>Reporte vecinal</strong><span>Informá problemas en tu barrio.</span></span><ExplorationIcon name="chevron" className="home-report-chevron"/></button>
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
            <Reservations page={bookingPage} onNavigate={showBooking} onHome={showHome} onBrowse={returnToProcedures}/>
          </section>
          <section className="home-tab-pane" data-tab-index="2" aria-label="Trámites" {...viewProps(2)}>
            <main className="home-procedures" data-node-id="1889:33764">
              <div className="procedure-heading"><h1>¿Qué necesitás?</h1><div className="procedure-help" ref={favoriteHelpRef}><button type="button" className="procedure-help-trigger" aria-label="Cómo agregar favoritos" aria-expanded={favoriteHelp} aria-controls={favoriteHelp?'procedure-favorite-help':undefined} onClick={()=>setFavoriteHelp(v=>!v)}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18v-2.5c0-1.5-3.5-3.2-3.5-7a6.5 6.5 0 0 1 13 0c0 3.8-3.5 5.5-3.5 7V18ZM9 21h6M12 1v1M2 8H1M23 8h-1M3.5 2.5 5 4M20.5 2.5 19 4"/></svg></button>{favoriteHelp&&<div className="procedure-help-popover" style={{left:favoriteHelpPosition.left,'--help-arrow-x':favoriteHelpPosition.arrow+'px'} as React.CSSProperties} id="procedure-favorite-help" role="region" aria-label="Ayuda sobre favoritos"><p>Deslizá un trámite hacia la derecha para agregarlo a favoritos.</p><div className="favorite-help-demo" aria-label="Demostración animada: deslizá DNI hacia la derecha"><div className="favorite-help-rear"><span className="favorite-help-outline"><FavoriteIcon/></span><span className="favorite-help-filled"><FavoriteIcon filled/></span></div><div className="favorite-help-card"><strong>DNI</strong><span className="favorite-help-marker"><FavoriteIcon filled/></span></div></div></div>}</div></div>
              <div className="procedure-search-controls">
                <form className="home-search" onSubmit={e=>e.preventDefault()}><input type="search" value={procedureQuery} onChange={e=>changeProcedureQuery(e.target.value)} placeholder="¿Qué estás buscando?" aria-label="Buscar trámites"/><button type="submit" aria-label="Buscar"><img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/search-off.png'} width={24} height={24} alt=""/></button></form>
                <div className="procedure-filters"><Dropdown compact label="Tipo de trámite" placeholder="Tipo de trámite" value={typeFilter} options={['Agenda','Turnos','Cursos'].map(value=>({value,label:value}))} onChange={changeProcedureType}/></div>
              </div>
              {filtered&&<><div className="procedure-active-filters">{categoryFilter&&<button type="button" onClick={()=>setCategoryFilter('')} aria-label="Quitar categoría">× {categories.find(([key])=>key===categoryFilter)?.[1]??'Sin clasificar'}</button>}{typeFilter&&<button type="button" onClick={()=>changeProcedureType('')} aria-label={'Quitar '+typeFilter}>× {typeFilter}</button>}{procedureQuery.trim()&&<button type="button" onClick={()=>changeProcedureQuery('')} aria-label="Quitar búsqueda">× {procedureQuery}</button>}<button type="button" className="procedure-clear" onClick={clearFilters}>Limpiar</button></div></>}
              <div className="procedure-results-heading"><p className="procedure-result-count">Resultados ({resultCount})</p>{results.length>0&&<button type="button" className="procedure-toggle-all" onClick={()=>setExpandedCategories(anyCategoryExpanded?[]:results.map(g=>g.key))}>{anyCategoryExpanded?'Contraer todos':'Ampliar todos'}</button>}</div>
              <div className="procedure-categories">{results.map(({key,label,items})=>{const expanded=expandedCategories.includes(key);return <section className="procedure-category-card" data-procedure-category={key} key={key}><button type="button" className="procedure-category" aria-expanded={expanded} aria-controls={'procedure-items-'+key} onClick={()=>setExpandedCategories(prev=>prev.includes(key)?prev.filter(k=>k!==key):[...prev,key])}><ExplorationIcon name={key==='unclassified'?'info':key} className="procedure-category-icon"/><strong>{label}</strong><ExplorationIcon name="chevron" className={'procedure-chevron'+(expanded?' expanded':'')}/></button>{expanded&&<div className="procedure-items" id={'procedure-items-'+key}>{items.map(({title,description,enabled},index)=><FavoriteSwipeButton key={title} saved={favorites.includes(title)} aria-label={title} aria-describedby={'procedure-description-'+key+'-'+index} disabled={!enabled} onActivate={()=>activateProcedure(title)} onFavorite={saved=>changeFavorite(title,saved)}><span className="procedure-item-title"><span className="procedure-item-title-text">{title}</span><span className="procedure-favorite-slot" aria-hidden="true">{favorites.includes(title)&&<span className="procedure-favorite-mark"><FavoriteIcon filled/></span>}</span></span><span className="procedure-item-description" id={'procedure-description-'+key+'-'+index}>{description}</span></FavoriteSwipeButton>)}</div>}</section>})}{!results.length&&<p>No encontramos trámites para tu búsqueda.</p>}</div>

            </main>
          </section>
          <section className="home-tab-pane" data-agenda-view aria-label="Agenda de la Comunidad" {...viewProps('agenda')}>
            <Agenda key={agendaSession} page={agendaPage} onNavigate={navigateAgenda} visible={agendaOpen&&!side}/>
          </section>
          <section id="home-profile" className="home-tab-pane home-tab-profile" data-profile-view aria-label="Perfil" {...viewProps('profile')}>
            <Profile firstName={firstName} page={profilePage} onNavigate={showProfile} onLogout={onLogout} onDelete={onDelete} onOpenDev={onOpenDev} devBuild={devBuild} devUpdateAvailable={devUpdateAvailable} devOpen={devOpen}/>
          </section>
          <section className="home-tab-pane" data-tab-index="3" aria-label="Asistencia" {...viewProps(3)}>
            <main className="home-assistance">
              <div className="message"><ExplorationIcon name="info"/><div>Este módulo se encuentra en preparación dentro del prototipo.</div></div>
            </main>
          </section>
    </div>
    {tab===2&&!side&&!profileOpen&&!agendaOpen&&!motion&&!sheet&&showProcedureTop&&<button className="procedure-scroll-top" type="button" aria-label="Volver arriba" onClick={()=>stageRef.current?.querySelector<HTMLElement>('[data-tab-index="2"]')?.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-7 7 7-7 7 7"/></svg></button>}
    <nav className="home-footer" aria-label="Navegación principal" inert={!!sheet}>
      <span className="home-nav-indicator" aria-hidden="true" hidden={navNeutral} style={{left:'calc(var(--app-gutter) + (100% - 2 * var(--app-gutter)) * '+((tab+.5)/4)+')'}}/>
      {nav.map(([icon,label],index)=><button type="button" key={icon} className={!navNeutral&&navActive===label?'active':''} aria-current={!navNeutral&&navActive===label?'page':undefined} onClick={()=>{if(index===tab&&side&&!profileOpen&&!agendaOpen){closeSide();return}if(index===0)showHome();else if(index===1)showBooking('gestiones');else if(index===2)showProcedures();else showAssistance()}}>{icon==='tramites'?(!navNeutral&&tab===index?<ExplorationIcon name="tramites-on"/>:<ExplorationIcon name="tramites-off"/>):<img className="home-icon" src={import.meta.env.BASE_URL+'ui-kit/'+icon+(!navNeutral&&tab===index?'-on':'-off')+'.png'} width={28} height={28} alt="" aria-hidden="true"/>}<span className="home-nav-label">{label}</span></button>)}
    </nav>
    {backNotice&&<div className="favorite-toast" role="status"><span>Presioná Atrás otra vez para salir.</span></div>}
    {favoriteNotice&&!backNotice&&<div className="favorite-toast" role="status"><span>{favoriteNotice.saved?'Agregado a favoritos':'Eliminado de favoritos'}</span><button type="button" onClick={()=>changeFavorite(favoriteNotice.title,!favoriteNotice.saved,false)}>Deshacer</button></div>}
    {sheet&&<div className="home-overlay" onClick={close}>
      <section ref={sheetRef} tabIndex={-1} className={'home-sheet'+(sheetExpanded?' is-expanded':'')} role="dialog" aria-modal="true" aria-label={sheet} onClick={e=>e.stopPropagation()}>
        <SheetHandle onClose={close} onExpand={()=>setSheetExpanded(v=>!v)}/><div className="home-sheet-heading"><h2>{sheet}</h2></div>
        <p>{sheet.startsWith('Buscar:')?'El buscador completo se incorporará en una próxima etapa.':'Este módulo se encuentra en preparación dentro del prototipo.'}</p><button className="secondary" type="button" onClick={close}>Volver al inicio</button>
      </section>
    </div>}
  </section>
}
