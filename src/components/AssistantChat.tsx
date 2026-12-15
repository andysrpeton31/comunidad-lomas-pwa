import {useEffect,useRef,useState,type FormEvent} from 'react'
import {TextField} from './UIControls'
import {MaterialIcon} from './MaterialIcon'
import {procedureItems,procedureFlows,type Procedure} from '../services/procedureCatalog'
import {normalizeSearch,procedureSearchScore} from '../services/procedureSearch'
import miniMuniAvatar from '../assets/mini-muni-avatar.webp'
import micIcon from '@material-symbols/svg-400/outlined/mic.svg?raw'
import sendIcon from '@material-symbols/svg-400/outlined/send.svg?raw'
import restartIcon from '@material-symbols/svg-400/outlined/restart_alt.svg?raw'
type Message={role:'user'|'bot';text:string;results?:Procedure[];choices?:string[]}
const welcome:Message={role:'bot',text:'¡Hola! Soy Mini Muni. Contame qué trámite necesitás hacer y te ayudo a encontrarlo.'}
const suggestions=['Quiero sacar un turno','¿Cómo renuevo mi licencia?','Quiero reportar un bache','¿Cómo habilito un comercio?']
const catalog=Object.values(procedureItems).flat()
const aliases:Record<string,RegExp>={'Hospital de animales':/castr|veterin|mascota|perr|gat[oa]|animal/,'Licencia de conducir':/licen|registro de conducir|registro de manejar|carnet|manejar/,'Reporte Vecinal':/bache|luminaria|basura|reporte vecinal|calle rota|alumbrado/,'Habilitaciones comerciales':/habilit|comercio|negocio/,'Reserva de cancha de pádel':/padel|paddle/,'Cartelera teatral':/teatr|obra|entrada|funcion/,'Agenda de la Comunidad':/agenda|evento|actividad cultural/,'Cursos de oficios':/oficio|curso/,'Turnos de salud':/medic|salud|dentista/,'DNI':/\bdni\b|documento de identidad/,'Tasas':/tasa|impuesto municipal/,'Reporte por cortes de luz':/corte de luz|sin luz/}
function find(query:string){
 const q=normalizeSearch(query)
 const clean=q.replace(/\b(quiero|necesito|como|puedo|hacer|sacar|solicitar|renovar|tramitar|turno|turnos|para|por|favor|me|mi|un|una|el|la|de|del|en|que|hay|tengo|ayuda|con|es|se|donde)\b/g,' ').replace(/ +/g,' ').trim()
 if(!clean)return []
 const matches=catalog.map(item=>({item,score:aliases[item.title]?.test(q)?-10:Math.min(procedureSearchScore(q,item),procedureSearchScore(clean,item))})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>a.score-b.score)
 return matches.filter(x=>matches[0]&&x.score<=matches[0].score+4).slice(0,3).map(x=>x.item)
}
function reply(input:string,last:Procedure[]):Message{
 const q=normalizeSearch(input)
 if(/\b(clave|contrasena|tarjeta de credito|cbu|cvu)\b/.test(q)||/\d{7,}/.test(q))return {role:'bot',text:'No necesito claves, números de documento ni datos de tarjetas. Contame únicamente qué trámite buscás.'}
 if(/^(hola|buenas|buen dia|buenas tardes|buenas noches)$/.test(q))return welcome
 if(/^(gracias|muchas gracias|genial|perfecto|ok)$/.test(q))return {role:'bot',text:'¡De nada! Si necesitás otro trámite, escribime.'}
 if(/\b(cancelar|ver|consultar)\b.*\b(mi|mis)\b.*\b(turno|reserva|entrada|gestion)/.test(q))return {role:'bot',text:'Podés consultar o cancelar tus reservas vigentes desde Mis gestiones.',choices:['Abrir Mis gestiones']}
 if(last.length===1&&/\b(requisitos|cuanto|precio|costo|documentacion|horario|direccion|donde)\b/.test(q)&&!find(input).length)return {role:'bot',text:'No tengo información oficial verificada sobre costos, requisitos o disponibilidad. Podés consultar el trámite desde la aplicación cuando esté habilitado.',results:last}
 if(/^(quiero |necesito )?(sacar |solicitar |reservar )?(un )?(turno|turnos|reserva)$/.test(q))return {role:'bot',text:'¿Para qué trámite necesitás el turno?',choices:['Castración de mascotas','Licencia de conducir','Turnos de salud','Reserva de pádel']}
 const results=find(input)
 if(results.length)return {role:'bot',text:results.length===1?(procedureFlows[results[0].title]?'Encontré este trámite. Podés acceder directamente desde acá.':'Encontré este trámite en el catálogo. Todavía no tiene un flujo disponible en esta versión.'):'Encontré estas opciones relacionadas. Elegí la que necesitás.',results}
 if(/\b(turno|turnos|reserva)\b/.test(q))return {role:'bot',text:'¿Para qué trámite necesitás el turno?',choices:['Castración de mascotas','Licencia de conducir','Turnos de salud','Reserva de pádel']}
 return {role:'bot',text:'No encontré un trámite relacionado. Probá con el nombre del trámite o contame qué necesitás hacer.',choices:['Quiero sacar un turno','Buscar trámites']}
}
type Recognition={lang:string;interimResults:boolean;onresult:((e:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null;onerror:(()=>void)|null;onend:(()=>void)|null;start:()=>void;stop:()=>void;abort:()=>void}
export function AssistantChat({onProcedure,onBrowse,onManagement,searchRequest}:{searchRequest?:{id:number;text:string}|null;onProcedure:(title:string)=>void;onBrowse:()=>void;onManagement:()=>void}){
 const [messages,setMessages]=useState<Message[]>([welcome])
 const [draft,setDraft]=useState('')
 const [listening,setListening]=useState(false)
 const [voiceStatus,setVoiceStatus]=useState('')
 const list=useRef<HTMLDivElement>(null)
 const [scrollEdges,setScrollEdges]=useState({up:false,down:false})
 function updateScrollEdges(){const el=list.current;if(!el)return;const up=el.scrollTop>1,down=el.scrollTop+el.clientHeight<el.scrollHeight-1;setScrollEdges(old=>old.up===up&&old.down===down?old:{up,down})}
 const input=useRef<HTMLInputElement>(null)
 const recognition=useRef<Recognition|null>(null)
 const last=useRef<Procedure[]>([])
 const consumedRequest=useRef(0)
 useEffect(()=>{if(searchRequest&&searchRequest.id!==consumedRequest.current){consumedRequest.current=searchRequest.id;send(searchRequest.text)}},[searchRequest])
 const voiceWindow=window as unknown as {SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition}
 const Voice=voiceWindow.SpeechRecognition??voiceWindow.webkitSpeechRecognition
 useEffect(()=>{const el=list.current;if(el){el.scrollTop=el.scrollHeight;updateScrollEdges()}},[messages])
 useEffect(()=>{const el=list.current;if(!el)return;const observer=new ResizeObserver(updateScrollEdges);observer.observe(el);return()=>observer.disconnect()},[])
 useEffect(()=>()=>{recognition.current?.abort()},[])
 function send(value:string){
  const text=value.trim().slice(0,500);if(!text)return
  const answer=reply(text,last.current)
  if(answer.results)last.current=answer.results
  const safeText=/\d{7,}/.test(text)?'[Dato personal omitido]':text
  setMessages(old=>[...old,{role:'user' as const,text:safeText},answer].slice(-81));setDraft('')
 }
 function reset(){recognition.current?.abort();setMessages([welcome]);last.current=[];setDraft('');setVoiceStatus('')}
 function choose(value:string){if(value==='Buscar trámites')onBrowse();else if(value==='Abrir Mis gestiones')onManagement();else send(value)}
 function voice(){
  if(listening){recognition.current?.stop();return}
  if(!Voice)return
  try{const r=new Voice();recognition.current=r;r.lang='es-AR';r.interimResults=false;r.onresult=e=>{setDraft(old=>(old+' '+e.results[0][0].transcript).trim().slice(0,500));input.current?.focus()};r.onerror=()=>{setVoiceStatus('No pudimos usar el micrófono. Escribí tu consulta.');setListening(false)};r.onend=()=>setListening(false);setVoiceStatus('');r.start();setListening(true)}catch{setVoiceStatus('El micrófono no está disponible.')}
 }
 function submit(e:FormEvent){e.preventDefault();send(draft)}
 return <main className="home-assistance assistant-chat" data-can-scroll-up={scrollEdges.up} data-can-scroll-down={scrollEdges.down}>
  <header className="assistant-identity"><span className="assistant-avatar" aria-hidden="true"><img src={miniMuniAvatar} alt="" width={48} height={48}/></span><div><strong>Mini Muni</strong><span>Asistente virtual del Municipio</span></div><button type="button" aria-label="Empezar de nuevo" title="Empezar de nuevo" onClick={reset} dangerouslySetInnerHTML={{__html:restartIcon}}/></header>
  <div className="assistant-messages" ref={list} onScroll={updateScrollEdges} role="log" aria-label="Conversación con Mini Muni" aria-live="polite">
   {messages.map((m,i)=><div key={i} className={'assistant-message assistant-'+m.role}><div className="assistant-bubble">{m.text}</div>{m.results?.map(item=><div key={item.title} className="assistant-result"><strong>{item.title}</strong><p>{item.description}</p>{procedureFlows[item.title]?<button type="button" className="primary" onClick={()=>onProcedure(item.title)}>Ir al trámite <MaterialIcon name="chevron_right" size={18}/></button>:<span className="assistant-unavailable">No disponible en esta versión</span>}</div>)}{m.choices&&<div className="assistant-suggestions">{m.choices.map(c=><button type="button" key={c} onClick={()=>choose(c)}>{c}</button>)}</div>}</div>)}
   {messages.length===1&&<div className="assistant-suggestions"><strong>Consultas frecuentes</strong>{suggestions.map(c=><button key={c} type="button" onClick={()=>send(c)}>{c}</button>)}</div>}
  </div>
  <footer className="assistant-compose"><form onSubmit={submit}><div className="assistant-input"><TextField appearance="embedded" ref={input} aria-label="Escribí tu consulta" placeholder="Escribí tu consulta…" value={draft} maxLength={500} onChange={e=>setDraft(e.target.value)}/><button type="button" aria-label={listening?'Detener dictado':'Dictar consulta'} aria-pressed={listening} disabled={!Voice} title={Voice?'Dictado por voz':'Dictado no disponible en este navegador'} onClick={voice} dangerouslySetInnerHTML={{__html:micIcon}}/></div><button className="assistant-send" type="submit" aria-label="Enviar consulta" disabled={!draft.trim()} dangerouslySetInnerHTML={{__html:sendIcon}}/></form>{voiceStatus&&<span role="status">{voiceStatus}</span>}<small>No compartas datos personales ni de tarjetas.</small></footer>
 </main>
}
