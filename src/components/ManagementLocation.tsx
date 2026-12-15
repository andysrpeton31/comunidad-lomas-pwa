import {MaterialIcon} from './MaterialIcon'
/** Shared location presentation for management and report flows. Map preview is illustrative unless known CGM tiles are used. */
export function ManagementLocation({place,address,label='Ubicación',onChange}:{place:string;address:string;label?:string;onChange?:()=>void}){
 const knownCgm=place==='Las Heras 2299'
 const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(place+', '+address+', Argentina')
 return <section className="report-verified management-location-section"><h2>{label}</h2><div className="management-card report-location"><div className="report-location-copy"><strong>{place}</strong><p>{address}</p>{onChange?<button type="button" className="report-location-change" onClick={onChange}>Cambiar</button>:<a className="report-location-change" href={url} target="_blank" rel="noopener noreferrer">Ver en Google Maps</a>}</div><div className="report-location-preview"><a className="management-location-map-link" href={url} target="_blank" rel="noopener noreferrer" aria-label={'Consultar '+place+' en Google Maps'}>{knownCgm?<CgmMapTiles/>:<img className="report-map-reference" src={import.meta.env.BASE_URL+'management/map.png'} alt="Mapa ilustrativo de referencia"/>}{knownCgm&&<MaterialIcon name="location_on" className="account-cgm-pin" size={32}/>}</a>{knownCgm?<a className="report-map-label" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>:<span className="report-map-label">Mapa de referencia</span>}</div></div></section>
}
export function PadelLocation(){return <ManagementLocation place="Parque de Lomas" address="Molina Arrotea y Las Lilas, Lomas de Zamora."/>}

export const CASTRATION_LOCATION={place:'Hospital de Animales',address:'12 de Octubre 1100, Lomas de Zamora'} as const
export function CastrationLocation(){return <ManagementLocation {...CASTRATION_LOCATION}/>}

export const THEATER_LOCATION={place:'Teatro Municipal',address:'Manuel Castro 262, Lomas de Zamora'} as const
export function TheaterLocation(){return <ManagementLocation {...THEATER_LOCATION}/>}

export function CgmMapTiles(){return <span className="account-cgm-tiles" aria-hidden="true">{[39520,39521].flatMap(y=>[22131,22132].map(x=><img key={x+'-'+y} src={'https://tile.openstreetmap.org/16/'+x+'/'+y+'.png'} alt="" width={256} height={256} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" draggable={false}/>))}</span>}
