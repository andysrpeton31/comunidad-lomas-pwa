import type { ImgHTMLAttributes } from 'react'
const sizes:Record<string,[number,number]>={padel:[39,36],futbol:[36,36],basket:[36,36],voley:[36,36],deportes:[36,36],salud:[36,36],court:[26,24],'ticket-court':[26,24],google:[16,16],success:[40,40],'home-salud':[18,18],'home-deportes':[18,18],'home-cultura':[18,18],'home-educacion':[18,18],'home-ambiente':[18,18],'home-comunidad':[18,18],'home-agenda':[40,40],'home-turnos':[40,40],'home-cursos':[40,40],'home-consultas':[40,40]}
export function ExplorationIcon({name,className='',...props}:{name:string}&Omit<ImgHTMLAttributes<HTMLImageElement>,'src'|'alt'|'name'>){
 const [width,height]=sizes[name]??[24,24]
 return <img {...props} className={'exploration-icon '+className} width={width} height={height} src={import.meta.env.BASE_URL+'explorations/'+name+'.png'} alt="" aria-hidden="true"/>
}
