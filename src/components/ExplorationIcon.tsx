import {MaterialIcon} from './MaterialIcon'
const sizes:Record<string,[number,number]>={doc:[26,26],health:[26,26],payments:[26,26],sports:[26,26],education:[26,26],community:[26,26],commerce:[26,26],consumer:[26,26],'quick-health':[40,40],'quick-license':[40,40],'quick-payments':[40,40],'quick-vet':[40,40],personal:[32,32],'tramites-off':[28,28],'tramites-on':[28,28],padel:[39,36],futbol:[36,36],basket:[36,36],voley:[36,36],deportes:[36,36],salud:[36,36],court:[26,24],'ticket-court':[26,24],google:[16,16],success:[40,40],'home-salud':[18,18],'home-deportes':[18,18],'home-cultura':[18,18],'home-educacion':[18,18],'home-ambiente':[18,18],'home-comunidad':[18,18],'home-agenda':[40,40],'home-turnos':[40,40],'home-cursos':[40,40],'home-consultas':[40,40]}
export function ExplorationIcon({name,className=''}:{name:string;className?:string}){
 const [width,height]=sizes[name]??[24,24]
 // Original navigation, back arrow, species pictograms and Google brand mark are intentional exceptions.
 if(name==='dog'||name==='cat')return <img className={'exploration-icon pet-species-icon '+className} width={width} height={height} src={import.meta.env.BASE_URL+'castration/'+name+'.png'} alt="" aria-hidden="true"/>
 if(['tramites-on','tramites-off','google','back'].includes(name))return <img className={'exploration-icon '+className} width={width} height={height} src={import.meta.env.BASE_URL+'explorations/'+name+'.png'} alt="" aria-hidden="true"/>
 return <MaterialIcon name={name} className={'exploration-icon '+className} width={width} height={height} style={name==='delete-red'||name==='chevron-red'?{color:'var(--kit-error)'}:name==='success'?{color:'var(--kit-success)'}:undefined}/>
}
