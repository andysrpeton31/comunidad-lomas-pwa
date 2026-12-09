import { useCallback, useEffect, useState } from 'react'

type Status = 'idle' | 'checking' | 'current' | 'available' | 'error' | 'local'
const build = import.meta.env.VITE_BUILD_ID || 'local'

export function useBuild() {
  const [status, setStatus] = useState<Status>(import.meta.env.DEV ? 'local' : 'idle')
  const check = useCallback(async () => {
    if (import.meta.env.DEV) return
    setStatus('checking')
    try {
      const response = await fetch(import.meta.env.BASE_URL + 'version.json?t=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(5000) })
      if (!response.ok) throw new Error('Version unavailable')
      const version: { build: string } = await response.json()
      setStatus(version.build !== build ? 'available' : 'current')
    } catch {
      setStatus('error')
    }
  }, [])
  useEffect(() => {
    if (import.meta.env.DEV) return
    void check()
    const interval = window.setInterval(()=>{if(!document.hidden)void check()}, 15000)
    const visible = () => { if (!document.hidden) void check() }
    document.addEventListener('visibilitychange', visible)
    return () => { window.clearInterval(interval); document.removeEventListener('visibilitychange', visible) }
  }, [check])
  const reload = useCallback(async () => {
    // Never let a slow service worker check block a manual reload.
    try { await Promise.race([navigator.serviceWorker?.getRegistration().then(r=>r?.update()),new Promise(resolve=>window.setTimeout(resolve,800))]) } catch { /* Reload even if service worker update fails. */ }
    const url=new URL(window.location.href);url.searchParams.set('update',String(Date.now()));window.location.replace(url.href)
  }, [])
  return { build, status, check, reload }
}
