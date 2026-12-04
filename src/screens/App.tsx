import { useEffect, useState } from 'react'
import { useBuild } from '../hooks/useBuild'

export function App() {
  const { build, status, check, reload } = useBuild()
  const [standalone, setStandalone] = useState(() => window.matchMedia('(display-mode: standalone)').matches)
  useEffect(() => {
    const media = window.matchMedia('(display-mode: standalone)')
    const update = () => setStandalone(media.matches)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  return (
    <div className="app-shell">
      <header><span className="brand-mark" aria-hidden="true">L</span><strong>Comunidad Lomas</strong><span className="build">DEV · {build}</span></header>
      <main>
        <span className="eyebrow">ENTORNO DE DESARROLLO</span>
        <h1>Prueba de actualización PWA</h1>
        <p>Si estás viendo este título nuevo, recibiste la segunda versión del prototipo sin reinstalar la aplicación.</p>
        <section className="panel" aria-label="Estado del entorno">
          <h2>Estado de la aplicación</h2>
          <dl>
            <div><dt>Modo de acceso</dt><dd>{standalone ? 'Instalada' : 'Navegador'}</dd></div>
            <div><dt>Build</dt><dd>{build}</dd></div>
          </dl>
          <button type="button" onClick={status === 'available' ? reload : check}>
            {status === 'available' ? 'Actualizar aplicación' : 'Buscar actualización'}
          </button>
          <p className="notice" role="status">{({idle:'Las versiones se comprueban automáticamente.',checking:'Comprobando versión…',current:'Estás en la última versión.',available:'Hay una nueva versión disponible.',error:'No se pudo comprobar la versión.',local:'Modo de desarrollo local.'})[status]}</p>
        </section>
        <p className="fine-print">Interfaz e icono provisionales. Sin datos reales ni conexión con sistemas municipales.</p>
      </main>
    </div>
  )
}
