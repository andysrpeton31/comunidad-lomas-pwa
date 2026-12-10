import { useCallback, useEffect, useRef, useState } from 'react'

type Status = 'idle' | 'checking' | 'current' | 'available' | 'error' | 'local'
const fullBuild = import.meta.env.VITE_BUILD_ID || 'local'
export const shortBuild=(value:string)=>value.slice(-3).toUpperCase()
const build=shortBuild(fullBuild)

export function useBuild() {
  const [updating,setUpdating]=useState(false)
  const [updateError,setUpdateError]=useState('')
  const reloading=useRef(false)
  const reloadTimer=useRef<number|undefined>(undefined)
  useEffect(()=>()=>window.clearTimeout(reloadTimer.current),[])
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
  const cancelReload = useCallback(() => {
    window.clearTimeout(reloadTimer.current)
    reloading.current=false
    setUpdating(false)
    setUpdateError('No se pudo completar la actualización. Podés volver a intentarlo.')
    void check()
  }, [check])
  const reload = useCallback(() => {
    if(reloading.current)return
    reloading.current=true
    setUpdateError('')
    setUpdating(true)
    // A navigation request may be delayed or intercepted. Always recover the UI.
    reloadTimer.current=window.setTimeout(cancelReload,5000)
    const url=new URL(window.location.href)
    url.searchParams.set('update',String(Date.now()))
    // version.json and navigations are already network-first. Do not wait for SW registration.
    try { window.location.replace(url.href) } catch { cancelReload() }
  }, [cancelReload])
  return { build, status, check, reload, updating, availableBuild, updateError, cancelReload }
}
