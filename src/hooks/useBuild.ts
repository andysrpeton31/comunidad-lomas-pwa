import { useCallback, useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'checking' | 'current' | 'available' | 'error' | 'local'
const fullBuild = import.meta.env.VITE_BUILD_ID || 'local'
export const shortBuild=(value:string)=>value.slice(-3).toUpperCase()
const build=shortBuild(fullBuild)

export function useBuild() {
  const [updating,setUpdating]=useState(false)
  const [availableBuild,setAvailableBuild]=useState<string|null>(null)
  const [status, setStatus] = useState<Status>(import.meta.env.DEV ? 'local' : 'idle')
  const checking=useRef(false)
  const check = useCallback(async () => {
    if (import.meta.env.DEV||checking.current) return
    checking.current=true
    setStatus(previous=>previous==='available'?'available':'checking')
    try {
      const response = await fetch(import.meta.env.BASE_URL + 'version.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('Version unavailable')
      const version: { build: string } = await response.json()
      if(typeof version.build!=='string'||!version.build.trim())throw new Error('Invalid version')
      setAvailableBuild(version.build!==fullBuild?shortBuild(version.build):null)
      setStatus(version.build !== fullBuild ? 'available' : 'current')
    } catch {
      setStatus(previous=>previous==='available'?'available':'error')
    } finally {checking.current=false}
  }, [])
  useEffect(() => {
    if (import.meta.env.DEV) return
    void check()
    const interval = window.setInterval(()=>{if(!document.hidden)void check()}, 5000)
    const visible = () => { if (!document.hidden) void check() }
    document.addEventListener('visibilitychange', visible)
    window.addEventListener('focus',visible)
    window.addEventListener('online',visible)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', visible);window.removeEventListener('focus',visible);window.removeEventListener('online',visible) }
  }, [check])
  const reload = useCallback(async () => {
    setUpdating(true)
    // Never let a slow service worker check block a manual reload.
    try { await Promise.race([navigator.serviceWorker?.getRegistration().then(r=>r?.update()),new Promise(resolve=>window.setTimeout(resolve,800))]) } catch { /* Reload even if service worker update fails. */ }
    const url=new URL(window.location.href);url.searchParams.set('update',String(Date.now()));window.location.replace(url.href)
  }, [])
  return { build, status, check, reload, updating, availableBuild }
}
