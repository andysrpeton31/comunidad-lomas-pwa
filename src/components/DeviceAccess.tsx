import {useEffect,useRef,useState} from 'react'
import {MaterialIcon} from './MaterialIcon'
import {activateDeviceAccess,verifyDeviceAccess,deviceAccessError,hasDeviceAccess,forgetDeviceAccess,deviceAccessAvailable} from '../services/deviceAccess'
export function DeviceAccessPanel({mode,onSuccess,onFallback,onOther}:{mode:'activate'|'unlock';onSuccess:()=>void;onFallback:()=>void;onOther?:()=>void}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 const operation=useRef<AbortController|null>(null)
 useEffect(()=>()=>operation.current?.abort(),[])
 async function run(){if(operation.current)return;const controller=new AbortController();operation.current=controller;setBusy(true);setError('')
 try{await (mode==='activate'?activateDeviceAccess(controller.signal):verifyDeviceAccess(controller.signal));if(!controller.signal.aborted)onSuccess()}catch(e){if(!controller.signal.aborted){console.warn('WebAuthn demo:',e instanceof Error?e.name+': '+e.message:String(e));setError(deviceAccessError(e))}}finally{if(!controller.signal.aborted)setBusy(false);if(operation.current===controller)operation.current=null}}
 function fallback(other=false){operation.current?.abort();operation.current=null;other?onOther?.():onFallback()}
 return <div className="auth-form device-access-panel"><div className="device-access-icon"><MaterialIcon name="fingerprint" size={64}/></div><h1>{mode==='activate'?'Ingresá de forma más rápida y segura':'¡Hola, vecino!'}</h1><p>{mode==='activate'?'Activá el acceso biométrico para ingresar sin escribir tu contraseña cada vez.':'Verificá tu identidad para ingresar a tu cuenta.'}</p>{error&&<div className="message error" role="alert">{error}</div>}<button type="button" className="primary" disabled={busy} onClick={()=>void run()}>{busy?'Verificando…':mode==='activate'?'Activar acceso biométrico':'Ingresar'}</button><button type="button" className="secondary" onClick={()=>fallback()}>{mode==='activate'?'Ahora no':'Ingresar con contraseña'}</button>{mode==='unlock'&&onOther&&<button type="button" className="text-button" onClick={()=>fallback(true)}>Usar otra cuenta</button>}<small className="demo-inline">Prueba local. El dispositivo puede solicitar huella, rostro o PIN. No se guardan datos biométricos.</small></div>
}
export function DeviceAccessSettings(){
 const [available,setAvailable]=useState(false),[enabled,setEnabled]=useState(hasDeviceAccess),[open,setOpen]=useState(false)
 useEffect(()=>{let live=true;void deviceAccessAvailable().then(ok=>{if(live)setAvailable(ok)});return()=>{live=false}},[])
 if(!available&&!enabled)return null
 return <section className="account-card device-access-settings"><div className="device-access-settings-heading"><MaterialIcon name="fingerprint"/><strong>Acceso biométrico</strong></div><p>{enabled?'Activado en este navegador.':'Ingresá con el método de desbloqueo de tu dispositivo.'}</p>{open?<DeviceAccessPanel mode="activate" onSuccess={()=>{setEnabled(true);setOpen(false)}} onFallback={()=>setOpen(false)}/>:<button type="button" className="secondary" onClick={()=>{if(enabled){forgetDeviceAccess();setEnabled(false)}else setOpen(true)}}>{enabled?'Desactivar acceso biométrico':'Activar acceso biométrico'}</button>}</section>
}
