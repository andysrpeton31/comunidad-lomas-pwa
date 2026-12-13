import {useState} from 'react'
import {DiscardManagementDialog} from './ConfirmationDialog'

export function BookingActions({primary,onPrimary,secondary,onSecondary,disabled=false,secondaryDanger=false,primaryDanger=false,confirmDiscard=false}:{primary:string;onPrimary:()=>void;secondary?:string;onSecondary?:()=>void;disabled?:boolean;secondaryDanger?:boolean;primaryDanger?:boolean;confirmDiscard?:boolean}){
 const [discard,setDiscard]=useState(false)
 return <div className="booking-actions"><button className={primaryDanger?"primary booking-danger-primary":"primary"} type="button" disabled={disabled} onClick={onPrimary}>{primary}</button>{secondary&&<button className={secondaryDanger?"booking-cancel-link theater-cancel-guest":"secondary"} type="button" onClick={confirmDiscard?()=>setDiscard(true):onSecondary}>{secondary}</button>}{discard&&confirmDiscard&&<DiscardManagementDialog onClose={()=>setDiscard(false)} onConfirm={()=>{setDiscard(false);onSecondary?.()}}/>}</div>
}

export function BookingDates({days,selected,onSelect,description}:{days:string[];selected:string;onSelect:(day:string)=>void;description:string}){
 return <section className="booking-date-section"><h2>Seleccioná una fecha</h2><p>{description}</p><div className="booking-date-grid">{days.map(day=>{const date=new Date(day+'T00:00:00');return <button key={day} type="button" aria-pressed={selected===day} className={selected===day?'selected':''} onClick={()=>onSelect(day)}><strong>{date.toLocaleDateString('es-AR',{weekday:'short'}).replace('.','')}</strong><span>{date.toLocaleDateString('es-AR',{day:'2-digit',month:'short'}).replace('.','')}</span></button>})}</div></section>
}
export function BookingHours<T extends string|number>({slots,selected,available,onSelect,format}:{slots:readonly T[];selected:T|null;available:(slot:T)=>boolean;onSelect:(slot:T)=>void;format:(slot:T)=>string}){
 return <section className="booking-date-section"><h2>Seleccioná un horario</h2><p>Elegí uno de los horarios disponibles.</p><div className="booking-hour-grid">{slots.map(slot=><button key={slot} type="button" disabled={!available(slot)} aria-pressed={selected===slot} className={selected===slot?'selected':''} onClick={()=>onSelect(slot)}>{format(slot)}</button>)}</div><div className="booking-legend">{['Disponible','No disponible','Seleccionado'].map((label,i)=><span key={label}><i className={'legend-'+i}/>{label}</span>)}</div></section>
}
