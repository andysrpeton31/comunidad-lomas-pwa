// DEV diagnostic only: a web page cannot force or inspect Android's installed WebAPK icon.
type Entry={src:string;sizes?:string;purpose?:string;type?:string}
type IconResult={filename:string;purpose:string;sizes:string;ok:boolean;width?:number;height?:number;preview?:string;error?:string}
export type IconReport={valid:boolean;icons:IconResult[];worker:string}
function fresh(url:URL,stamp:string){const u=new URL(url);u.searchParams.set('dev-icon-check',stamp);return u.href}
async function get(url:string,signal:AbortSignal){
  const response=await fetch(url,{cache:'no-store',signal,credentials:'same-origin'})
  if(!response.ok)throw new Error('HTTP '+response.status)
  return response
}
async function inspect(entry:Entry,manifestURL:URL,stamp:string,signal:AbortSignal):Promise<IconResult>{
  const url=new URL(entry.src,manifestURL)
  const result:IconResult={filename:url.pathname.split('/').pop()||entry.src,purpose:entry.purpose||'any',sizes:entry.sizes||'Sin tamaño',ok:false}
  try{
    if(url.origin!==location.origin)throw new Error('Recurso externo no verificado')
    const blob=await (await get(fresh(url,stamp),signal)).blob()
    const bytes=new Uint8Array(await blob.arrayBuffer())
    if(bytes.length<24||![137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v))throw new Error('El recurso no es un PNG válido')
    const view=new DataView(bytes.buffer)
    const width=view.getUint32(16),height=view.getUint32(20)
    if(!result.sizes.split(/\s+/).includes(width+'x'+height)||width!==height)throw new Error('Dimensiones distintas del manifest')
    const bitmap=await createImageBitmap(blob)
    bitmap.close()
    // Use the original canonical URL for the preview; the diagnostic fetch bypasses cache.
    return {...result,ok:true,width,height,preview:url.href}
  }catch(error){return {...result,error:error instanceof Error?error.message:'No disponible'}}
}
export async function checkAppIcons():Promise<IconReport>{
  const controller=new AbortController()
  const timeout=window.setTimeout(()=>controller.abort(),12000)
  try{
    const link=document.querySelector<HTMLLinkElement>('link[rel="manifest"]')
    if(!link)throw new Error('No se encontró el manifest de la aplicación.')
    const url=new URL(link.href)
    if(url.origin!==location.origin)throw new Error('El manifest no pertenece a este sitio.')
    const stamp=String(Date.now())
    const manifest=await (await get(fresh(url,stamp),controller.signal)).json()
    if(!Array.isArray(manifest.icons)||!manifest.icons.length)throw new Error('El manifest no declara iconos.')
    const icons=await Promise.all((manifest.icons as Entry[]).map(entry=>inspect(entry,url,stamp,controller.signal)))
    const required=['any','maskable'].every(purpose=>[192,512].every(size=>icons.some(icon=>icon.ok&&icon.purpose.split(/\s+/).includes(purpose)&&icon.width===size&&icon.height===size)))
    let worker='Service worker no disponible.'
    if('serviceWorker' in navigator){
      try{
        const registration=await navigator.serviceWorker.getRegistration()
        if(registration){
          await Promise.race([registration.update(),new Promise<never>((_,reject)=>window.setTimeout(()=>reject(new Error('timeout')),5000))])
          worker='Comprobación del service worker solicitada correctamente.'
        }
      }catch{worker='No se pudo comprobar el service worker. Podés intentar recargar.'}
    }
    return {valid:required&&icons.every(i=>i.ok),icons,worker}
  }finally{window.clearTimeout(timeout)}
}
