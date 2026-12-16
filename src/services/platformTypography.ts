export type Platform='ios'|'android'|'default'
export function detectPlatform(agent:string,platform:string,touchPoints:number):Platform{
 if(/iPad|iPhone|iPod/i.test(agent)||(/Mac/i.test(platform)&&touchPoints>1))return 'ios'
 if(/Android/i.test(agent))return 'android'
 return 'default'
}
export function installPlatformTypography(){
 document.documentElement.dataset.platform=detectPlatform(navigator.userAgent,navigator.platform,navigator.maxTouchPoints)
}
