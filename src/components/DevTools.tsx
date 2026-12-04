import { useState } from 'react'
import { DEMO } from '../services/demoAuth'
import { useBuild } from '../hooks/useBuild'
export function DevTools({onDemo,onFirst,onRegister,onLogin,onReset,onHome}: {onDemo:()=>void;onFirst:()=>void;onRegister:()=>void;onLogin:()=>void;onReset:()=>void;onHome:()=>void}) {
  const [open,setOpen] = useState(false)
  const {build,status,check,reload} = useBuild()
  const action = (fn:()=>void) => {setOpen(false);fn()}
  return <>
    <button className="dev-chip" type="button" aria-label="Abrir herramientas de desarrollo" onClick={()=>setOpen(v=>!v)}>DEV · {build}{status==='available'?' ●':''}</button>
    {open && <div className="dev-overlay" onClick={()=>setOpen(false)}>
      <section className="dev-sheet" role="dialog" aria-modal="true" aria-label="Herramientas DEV" onClick={e=>e.stopPropagation()}>
        <div className="dev-head"><div><strong>Herramientas DEV</strong><small>Entorno de prueba · {build}</small></div><button className="text-button" onClick={()=>setOpen(false)} aria-label="Cerrar">✕</button></div>
        <p className="dev-notice">Solo datos ficticios. Esta aplicación no valida identidades ni envía correos reales.</p>
        <div className="dev-credentials"><span>DNI <b>{DEMO.dni}</b></span><span>Contraseña <b>{DEMO.password}</b></span><span>Código <b>{DEMO.code}</b></span></div>
        <div className="dev-actions">
          <button onClick={()=>action(onDemo)}>Ingresar como usuario de prueba <span>›</span></button>
          <button onClick={()=>action(onFirst)}>Simular primer ingreso <span>›</span></button>
          <button onClick={()=>action(onRegister)}>Simular nuevo registro <span>›</span></button>
          <button onClick={()=>action(onLogin)}>Cerrar sesión / Login <span>›</span></button>
          <button onClick={()=>action(onHome)}>Ir al Home de prueba <span>›</span></button>
          <button onClick={()=>action(onReset)}>Restablecer aplicación <span>›</span></button>
        </div>
        <button className="primary" onClick={status==='available'?reload:check}>{status==='available'?'Actualizar aplicación':'Buscar actualización'}</button>
        <small role="status">{{idle:'Comprobación automática activa.',checking:'Comprobando…',current:'Estás en la última versión.',available:'Nueva versión disponible.',error:'No se pudo comprobar la versión.',local:'Desarrollo local.'}[status]}</small>
      </section>
    </div>}
  </>
}
