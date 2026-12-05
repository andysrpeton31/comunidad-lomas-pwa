// Local system-notification test. No Push API subscription, backend or network delivery.
export async function sendTestNotification():Promise<void>{
  if(!window.isSecureContext||!('Notification' in window)||!('serviceWorker' in navigator)){
    throw new Error('Este navegador no admite notificaciones del sistema en este entorno.')
  }
  // Request permission immediately within the user's button gesture.
  let permission=Notification.permission
  if(permission==='default')permission=await Notification.requestPermission()
  if(permission==='denied')throw new Error('Las notificaciones están bloqueadas. Habilitalas en los permisos de Lomas DEV o Chrome y volvé a probar.')
  if(permission!=='granted')throw new Error('No se concedió el permiso para mostrar notificaciones.')
  let timer:number|undefined
  try{
    const registration=await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<never>((_,reject)=>{timer=window.setTimeout(()=>reject(new Error('El service worker todavía no está listo. Actualizá la aplicación y volvé a probar.')),8000)})
    ])
    if(typeof registration.showNotification!=='function')throw new Error('Este navegador no admite notificaciones persistentes.')
    const options: NotificationOptions & {renotify:boolean} = {
      body:'¡Hola, vecino! Esta es una notificación de prueba de Comunidad Lomas.',
      icon:new URL(import.meta.env.BASE_URL+'icons/comunidad-v3-any-192.png',window.location.origin).href,
      tag:'lomas-dev-test',
      renotify:true,
      data:{type:'lomas-dev-test'},
    }
    await registration.showNotification('Comunidad Lomas',options)
  }finally{if(timer!==undefined)window.clearTimeout(timer)}
}
