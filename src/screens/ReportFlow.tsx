import {fullDate} from '../services/datePresentation'
import {ManagementSection} from '../components/ManagementSection'
import {DevAutofill} from '../components/UIControls'
import {DiscardManagementDialog} from '../components/ConfirmationDialog'
import {MaterialIcon} from '../components/MaterialIcon'
import {ProcedureStepper} from '../components/ProcedureStepper'
import {useState,useRef,type PointerEvent} from 'react'
import {TextField,Field,Dropdown} from '../components/UIControls'
import {ExplorationIcon} from '../components/ExplorationIcon'
import {ManagementLocation} from '../components/ManagementLocation'
import {DEMO} from '../services/demoAuth'
import {reportCategories,saveReport,type LocalReport} from '../services/reportCatalog'
export type ReportPage='reportIdentity'|'reportCategory'|'reportLocation'|'reportDetails'|'reportConfirmed'
const pages:ReportPage[]=['reportIdentity','reportCategory','reportLocation','reportDetails','reportConfirmed']
const labels=['Tus datos','El reporte','¿Dónde es?','Detalles']
const options=(values:string[])=>values.map(value=>({value,label:value}))
const demoAddresses=[{street:'Albarracín',number:'2042'},{street:'Las Heras',number:'2299'}]
// Small fixed demo image: no canvas, encoding work or large localStorage payload on mobile.
const demoPhoto='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320"><rect width="480" height="320" fill="#e5f0f9"/><path d="M0 260l130-110 90 80 80-60 180 110v40H0z" fill="#a8c8de"/><text x="240" y="90" fill="#236999" font-family="sans-serif" font-size="24" font-weight="bold" text-anchor="middle">IMAGEN DE PRUEBA DEV</text></svg>')
const normalize=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
export function ReportFlow({page,onNavigate,onHome,onComplete,onDetail}:{page:ReportPage;onNavigate:(p:ReportPage)=>void;onHome:()=>void;onComplete:(r:LocalReport)=>void;onDetail:()=>void}){
 const [identity,setIdentity]=useState({name:'',lastName:'',dni:'',phone:'',email:''})
 const [category,setCategory]=useState(''),[subtype,setSubtype]=useState('')
 const [street,setStreet]=useState(''),[number,setNumber]=useState('')
 const [location,setLocation]=useState<'idle'|'error'|'verified'>('idle')
 const [description,setDescription]=useState(''),[photos,setPhotos]=useState<string[]>([]),[photoError,setPhotoError]=useState('')
 const [completed,setCompleted]=useState<LocalReport|null>(null)
 const [saving,setSaving]=useState(false)
 const [discard,setDiscard]=useState(false)
 const [submitError,setSubmitError]=useState('')
 const photoInput=useRef<HTMLInputElement>(null)
 const [descriptionHeight,setDescriptionHeight]=useState(144)
 const resizeStart=useRef<{y:number;height:number}|null>(null)
 function resizeDown(e:PointerEvent<HTMLButtonElement>){if(e.button!==0)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);resizeStart.current={y:e.clientY,height:descriptionHeight}}
 function resizeMove(e:PointerEvent<HTMLButtonElement>){if(resizeStart.current)setDescriptionHeight(Math.max(144,Math.min(640,resizeStart.current.height+e.clientY-resizeStart.current.y)))}
 function resizeEnd(){resizeStart.current=null}
 const submitted=useRef(false)
 const index=pages.indexOf(page)
 const validIdentity=!!identity.name.trim()&&!!identity.lastName.trim()&&/^\d{7,8}$/.test(identity.dni)&&identity.phone.replace(/\D/g,'').length>=8&&(!identity.email||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email))
 const address=street.trim()+(number.trim()?' '+number.trim():'')
 function changeIdentity(key:keyof typeof identity,value:string){setIdentity(v=>({...v,[key]:key==='dni'?value.replace(/\D/g,'').slice(0,8):value}))}
 function verify(){setLocation(demoAddresses.some(a=>normalize(a.street)===normalize(street)&&a.number===number.trim())?'verified':'error')}
 async function addPhotos(files:FileList|null){if(!files)return;setPhotoError('');const selected=Array.from(files);if(selected.some(f=>!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024)){setPhotoError('Elegí fotos JPG, PNG o WEBP de hasta 5 MB.');return}if(photos.length+selected.length>3){setPhotoError('Podés agregar hasta 3 fotos.');return}try{const images=await Promise.all(selected.map(f=>new Promise<string>((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const canvas=document.createElement('canvas'),scale=Math.min(1,960/Math.max(img.width,img.height));canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);const ctx=canvas.getContext('2d');if(!ctx){reject(Error('canvas'));return}ctx.drawImage(img,0,0,canvas.width,canvas.height);resolve(canvas.toDataURL('image/jpeg',.65))};img.onerror=reject;img.src=String(reader.result)};reader.onerror=reject;reader.readAsDataURL(f)})));setPhotos(old=>[...old,...images].slice(0,3))}catch{setPhotoError('No pudimos cargar una de las fotos.')}} 
 function fillDetails(){setDescription(category==='Alumbrado Público'&&subtype==='Luminaria no enciende'?'Luminaria de prueba no enciende.':'Reporte de prueba: '+category+' · '+subtype+'.');setPhotoError('');setSubmitError('');setPhotos(old=>old.length?old:[demoPhoto])}
 function finish(){
  if(submitted.current||completed)return;
  setSubmitError('');
  if(!validIdentity){setSubmitError('Revisá tus datos personales antes de enviar.');return}
  if(!category||!reportCategories[category]?.includes(subtype)){setSubmitError('Revisá la categoría y el subtipo del reporte.');return}
  if(location!=='verified'){setSubmitError('Volvé al paso anterior y verificá la dirección.');return}
  if(!description.trim()){setSubmitError('Completá la descripción del reporte.');return}
  submitted.current=true;setSaving(true);
  const now=Date.now(),report:LocalReport={id:String(now),status:'registered',category,subtype,address,description:description.trim(),createdAt:now,photos};
  try{saveReport(report)}catch{setSubmitError('No se pudo guardar el reporte en este dispositivo. Quitá alguna foto o liberá espacio y volvé a intentar.');submitted.current=false;setSaving(false);return}
  setCompleted(report);onComplete(report);onNavigate('reportConfirmed');
  setSaving(false);
 }
 const next=()=>onNavigate(pages[index+1])
 const action=(text:string,onClick:()=>void,disabled=false)=><div className="booking-actions"><button type="button" className="primary" disabled={disabled} onClick={onClick}>{text}</button>{page==='reportDetails'&&<button type="button" className="secondary" disabled={saving} onClick={()=>setDiscard(true)}>Cancelar gestión</button>}{page==='reportDetails'&&discard&&<DiscardManagementDialog onClose={()=>setDiscard(false)} onConfirm={()=>{setDiscard(false);onHome()}}/>}</div>
 return <main className="booking-content report-flow" data-report-step={page}>
 {page!=='reportConfirmed'&&<ProcedureStepper step={index+1} total={labels.length} title={labels[index]}/>} 
 {page==='reportIdentity'&&<><p className="report-intro">Para este formulario hace falta que te identifiques.</p><DevAutofill onFill={()=>setIdentity({name:DEMO.firstName,lastName:DEMO.lastName,dni:DEMO.dni,phone:'1100000000',email:DEMO.email})}/><div className="report-fields">{([['name','Nombre *','Ingresá tu nombre','text'],['lastName','Apellido *','Ingresá tu apellido','text'],['dni','DNI *','12.345.678','numeric'],['phone','Teléfono *','(11) 1234-5678','tel'],['email','Correo electrónico','Ingresá tu correo electrónico','email']] as const).map(([key,label,placeholder,mode])=><Field key={key} label={label}><TextField value={identity[key]} placeholder={placeholder} inputMode={mode} type={mode==='email'?'email':mode==='tel'?'tel':'text'} onChange={e=>changeIdentity(key,e.target.value)} autoComplete="off"/></Field>)}</div>{action('Continuar',next,!validIdentity)}</>}
 {page==='reportCategory'&&<><div className="report-fields"><Dropdown label="Qué querés reportar" placeholder="Elegí el tipo" value={category} options={options(Object.keys(reportCategories))} onChange={v=>{setCategory(v);setSubtype('')}}/>{category&&<Dropdown label="Más específicamente" placeholder="Elegí el subtipo" value={subtype} options={options(reportCategories[category]||[])} onChange={setSubtype}/>}</div>{action('Continuar',next,!category||!subtype)}</>}
 {page==='reportLocation'&&<><DevAutofill onFill={()=>{const sample=demoAddresses[0];setStreet(sample.street);setNumber(sample.number);setLocation('verified')}}/><div className="report-fields"><Field label="Calle"><TextField value={street} onChange={e=>{setStreet(e.target.value);setLocation('idle')}} placeholder="Ej.: San Martín"/></Field><Field label="Altura"><TextField value={number} inputMode="numeric" onChange={e=>{setNumber(e.target.value.replace(/\D/g,''));setLocation('idle')}} placeholder="Ej.: 1234"/></Field></div>{location==='verified'?<ManagementLocation place={address} address="Lomas de Zamora" label="Ubicación verificada" onChange={()=>setLocation('idle')}/>:<><button className="secondary" type="button" disabled={!street.trim()} onClick={verify}>Verificar en el mapa</button><div className={'message'+(location==='error'?' error':'')}><ExplorationIcon name="info"/><div>{location==='error'?'No encontramos esa dirección en el mapa. Revisá el nombre de la calle y la altura y verificá de nuevo para poder continuar.':'Verificá la dirección en el mapa para que el reporte llegue al lugar exacto.'}</div></div></>}<small className="demo-inline">Verificación simulada. Probá Albarracín 2042 o Las Heras 2299.</small>{action('Continuar',next,location!=='verified')}</>}
 {page==='reportDetails'&&<><DevAutofill onFill={fillDetails} disabled={saving}/><Field label="¿Qué está pasando? *"><div className="report-textarea-wrap"><textarea className="report-textarea" style={{height:descriptionHeight}} value={description} onChange={e=>setDescription(e.target.value)} placeholder="Contá el problema con el detalle que puedas" maxLength={2000}/><button type="button" className="report-textarea-grip" aria-label="Ajustar altura de la descripción" onPointerDown={resizeDown} onPointerMove={resizeMove} onPointerUp={resizeEnd} onPointerCancel={resizeEnd} onLostPointerCapture={resizeEnd} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setDescriptionHeight(h=>Math.max(144,Math.min(640,h+(e.key==='ArrowDown'?24:-24))))}}}><MaterialIcon name="drag_handle" size={16}/></button></div></Field><section className="report-photos"><h2>Fotos</h2><div className="report-photo-grid">{photos.map((src,i)=><div className="report-photo" key={i}><img src={src} alt={'Foto '+(i+1)}/><button type="button" aria-label={'Quitar foto '+(i+1)} onClick={()=>setPhotos(old=>old.filter((_,j)=>j!==i))}><MaterialIcon name="close" size={16}/></button></div>)}{photos.length<3&&<button className="report-add-photo" type="button" onClick={()=>photoInput.current?.click()}><MaterialIcon name="add"/>Agregar</button>}</div><input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={e=>{void addPhotos(e.target.files);e.target.value=''}}/><p>Hasta 3 fotos de 5 MB.</p>{photoError&&<p role="alert" className="field-feedback">{photoError}</p>}</section>{submitError&&<div className="message error" role="alert"><ExplorationIcon name="info"/><div>{submitError}</div></div>}{action(saving?'Enviando reporte…':'Enviar reporte',finish,!description.trim()||saving)}</>}
 {page==='reportConfirmed'&&completed&&<><div className="newsletter-success booking-success"><ExplorationIcon name="success"/><h2>Reporte realizado</h2><p>Tu reporte se registró correctamente.</p><small>Reporte de prueba. No se envía al Municipio.</small></div><section className="management-card"><div className="management-rows">{[['Fecha',fullDate(completed.createdAt!)],['Hora',new Date(completed.createdAt!).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+' HS'],['Categoría',completed.category],['Subtipo',completed.subtype]].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></section>{completed.description&&<ManagementSection title="Detalle del reporte" className="management-report"><p>{completed.description}</p></ManagementSection>}{completed.address&&<ManagementLocation place={completed.address} address="Lomas de Zamora"/>}<div className="booking-actions"><button className="primary" type="button" onClick={onHome}>Volver al inicio</button><button className="secondary" type="button" onClick={onDetail}>Ver detalle de la gestión</button></div></>}
 </main>
}
